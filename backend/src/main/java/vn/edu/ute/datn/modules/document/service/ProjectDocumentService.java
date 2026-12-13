package vn.edu.ute.datn.modules.document.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.document.dto.DocumentReviewRequest;
import vn.edu.ute.datn.modules.document.dto.ProjectDocumentJsonRequest;
import vn.edu.ute.datn.modules.document.dto.ProjectDocumentResponse;
import vn.edu.ute.datn.modules.document.entity.DocumentStatus;
import vn.edu.ute.datn.modules.document.entity.FormCatalogEntry;
import vn.edu.ute.datn.modules.document.entity.ProjectDocument;
import vn.edu.ute.datn.modules.document.repository.FormCatalogRepository;
import vn.edu.ute.datn.modules.document.repository.ProjectDocumentRepository;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class ProjectDocumentService {
    private final ProjectDocumentRepository documents;
    private final FormCatalogRepository forms;
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;
    private final ProjectAccessService access;
    private final FileStorageService storage;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public ProjectDocumentService(ProjectDocumentRepository documents, FormCatalogRepository forms,
                                  ResearchProjectRepository projects, UserAccountRepository users,
                                  ProjectAccessService access, FileStorageService storage,
                                  JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.documents = documents;
        this.forms = forms;
        this.projects = projects;
        this.users = users;
        this.access = access;
        this.storage = storage;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ProjectDocumentResponse> listByProject(Long projectId, Long actorId, Set<String> roles) {
        ResearchProject project = access.requireViewableProject(projectId, actorId, roles);
        return toResponses(documents.findByProjectIdOrderByFormCodeAscVersionDesc(projectId), Map.of(projectId, project));
    }

    @Transactional(readOnly = true)
    public List<ProjectDocumentResponse> searchArchive(String projectCode, String formCode, String departmentCode,
                                                       String academicYear, Long actorId, Set<String> roles) {
        List<ProjectDocument> rows = documents.searchArchive(
                clean(projectCode), clean(formCode), clean(departmentCode), clean(academicYear));
        if (rows.isEmpty()) return List.of();
        Map<Long, ResearchProject> projectMap = projects.findAllById(
                        rows.stream().map(ProjectDocument::getProjectId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        List<ProjectDocument> visible = rows.stream()
                .filter(doc -> {
                    ResearchProject p = projectMap.get(doc.getProjectId());
                    return p != null && access.canViewProject(p, actorId, roles);
                })
                .toList();
        return toResponses(visible, projectMap);
    }

    @Transactional
    public ProjectDocumentResponse submitJsonForm(Long projectId, ProjectDocumentJsonRequest request,
                                                  Long actorId, Set<String> roles, String ip) {
        ResearchProject project = requireDocumentContributor(projectId, actorId, roles);
        String code = requireValidFormCode(request.formCode());
        DocumentStatus status = request.draft() ? DocumentStatus.DRAFT : DocumentStatus.SUBMITTED;
        ProjectDocument saved = createNewVersion(projectId, code, null, null, null, null, actorId, status, request.content());
        audit.record(actorId, "NOP_BIEU_MAU", "tai_lieu_du_an", saved.getId().toString(), ip,
                Map.of("id_de_tai", projectId, "ma_bieu_mau", code, "phien_ban", saved.getVersion(), "trang_thai", status.name()));
        return toResponses(List.of(saved), Map.of(projectId, project)).getFirst();
    }

    @Transactional
    public ProjectDocumentResponse uploadDocument(Long projectId, String formCode, MultipartFile file,
                                                  String contentJson, Long actorId, Set<String> roles, String ip) {
        ResearchProject project = requireDocumentContributor(projectId, actorId, roles);
        String code = requireValidFormCode(formCode);
        JsonNode parsedContent = null;
        if (contentJson != null && !contentJson.isBlank()) {
            try {
                parsedContent = objectMapper.readTree(contentJson);
            } catch (Exception ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu JSON đính kèm biểu mẫu không hợp lệ");
            }
        }
        FileStorageService.StoredFile stored = storage.store(file, "projects/" + projectId + "/" + code);
        ProjectDocument saved = createNewVersion(projectId, code, stored.originalName(), stored.relativePath(),
                stored.size(), stored.contentType(), actorId, DocumentStatus.SUBMITTED, parsedContent);
        audit.record(actorId, "TAI_LEN_TAI_LIEU", "tai_lieu_du_an", saved.getId().toString(), ip,
                Map.of("id_de_tai", projectId, "ma_bieu_mau", code, "ten_tap_tin", stored.originalName(), "phien_ban", saved.getVersion()));
        return toResponses(List.of(saved), Map.of(projectId, project)).getFirst();
    }

    @Transactional(readOnly = true)
    public DownloadedDocument download(Long documentId, Long actorId, Set<String> roles) {
        ProjectDocument doc = documents.findById(documentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu"));
        access.requireViewableProject(doc.getProjectId(), actorId, roles);
        Resource resource = storage.loadAsResource(doc.getFilePath());
        String fileName = doc.getFileName() == null ? (doc.getFormCode() + "-v" + doc.getVersion()) : doc.getFileName();
        String contentType = doc.getContentType() == null ? "application/octet-stream" : doc.getContentType();
        return new DownloadedDocument(resource, fileName, contentType);
    }

    @Transactional
    public ProjectDocumentResponse review(Long documentId, DocumentReviewRequest request,
                                          Long actorId, Set<String> roles, String ip) {
        ProjectDocument doc = documents.findById(documentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu"));
        ResearchProject project = access.requireProject(doc.getProjectId());
        access.requireDepartmentManagerOrQlkh(project, actorId, roles);
        if (request.status() != DocumentStatus.APPROVED && request.status() != DocumentStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kết quả duyệt tài liệu chỉ nhận APPROVED hoặc REJECTED");
        }
        if (doc.getStatus() == DocumentStatus.SUPERSEDED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể duyệt phiên bản tài liệu cũ đã bị thay thế");
        }
        DocumentStatus previous = doc.getStatus();
        doc.markStatus(request.status());
        audit.record(actorId, "DUYET_TAI_LIEU", "tai_lieu_du_an", documentId.toString(), ip,
                Map.of("id_de_tai", doc.getProjectId(), "ma_bieu_mau", doc.getFormCode(),
                        "tu", previous.name(), "den", request.status().name(), "ghi_chu", request.note().trim()));
        return toResponses(List.of(doc), Map.of(project.getId(), project)).getFirst();
    }

    private ProjectDocument createNewVersion(Long projectId, String formCode, String fileName, String filePath,
                                             Long fileSize, String contentType, Long actorId,
                                             DocumentStatus status, JsonNode content) {
        Optional<ProjectDocument> latest = documents.findFirstByProjectIdAndFormCodeOrderByVersionDesc(projectId, formCode);
        int nextVersion = latest.map(doc -> doc.getVersion() + 1).orElse(1);
        Long previousId = latest.map(ProjectDocument::getId).orElse(null);
        if (status == DocumentStatus.SUBMITTED) {
            jdbc.update("update tai_lieu_du_an set trang_thai = 'SUPERSEDED' where id_de_tai = ? and ma_bieu_mau = ? and trang_thai in ('DRAFT', 'SUBMITTED', 'APPROVED')",
                    projectId, formCode);
        }
        ProjectDocument doc = new ProjectDocument();
        doc.initialize(projectId, formCode, fileName, filePath, fileSize, contentType, actorId, nextVersion, status, previousId, content);
        return documents.saveAndFlush(doc);
    }

    private ResearchProject requireDocumentContributor(Long projectId, Long actorId, Set<String> roles) {
        ResearchProject project = access.requireProject(projectId);
        if (project.isArchived()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hồ sơ đề tài đã đóng, không thể nộp thêm tài liệu");
        }
        if (roles.contains("QLKH") || roles.contains("KH_TC")) return project;
        if (project.getPrincipalInvestigatorId().equals(actorId) || projects.isProjectMember(projectId, actorId)) {
            return project;
        }
        if (roles.contains("BCN_KHOA")) {
            String dept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
            if (dept != null && dept.equals(project.getDepartmentCode())) return project;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền nộp tài liệu vào hồ sơ đề tài này");
    }

    private String requireValidFormCode(String raw) {
        String code = raw == null ? "" : raw.trim().toUpperCase();
        if (!forms.existsById(code)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã biểu mẫu không tồn tại trong danh mục: " + code);
        }
        return code;
    }

    private String clean(String v) { return v == null || v.isBlank() ? null : v.trim(); }

    private List<ProjectDocumentResponse> toResponses(List<ProjectDocument> list, Map<Long, ResearchProject> projectMap) {
        if (list.isEmpty()) return List.of();
        Map<String, String> formNames = forms.findAll().stream()
                .collect(Collectors.toMap(FormCatalogEntry::getCode, FormCatalogEntry::getName));
        Map<Long, String> uploaderNames = users.findAllById(
                        list.stream().map(ProjectDocument::getUploadedBy).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(UserAccount::getId, UserAccount::getFullName));
        return list.stream().map(d -> {
            ResearchProject p = projectMap.get(d.getProjectId());
            return new ProjectDocumentResponse(
                    d.getId(), d.getProjectId(),
                    p == null ? "" : p.getCode(),
                    p == null ? "" : p.getTitle(),
                    p == null ? "" : p.getDepartmentCode(),
                    d.getFormCode(), formNames.getOrDefault(d.getFormCode(), d.getFormCode()),
                    d.getFileName(), d.getFileSize(), d.getContentType(),
                    d.getFilePath() != null && !d.getFilePath().isBlank(),
                    d.getUploadedBy(), uploaderNames.getOrDefault(d.getUploadedBy(), "—"),
                    d.getVersion(), d.getStatus(), d.getPreviousVersionId(),
                    d.getContent(), d.getCreatedAt());
        }).toList();
    }

    public record DownloadedDocument(Resource resource, String fileName, String contentType) { }
}
