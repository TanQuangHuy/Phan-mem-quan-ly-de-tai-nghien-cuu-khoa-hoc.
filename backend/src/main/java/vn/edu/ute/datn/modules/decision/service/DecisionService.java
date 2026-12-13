package vn.edu.ute.datn.modules.decision.service;

import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.decision.dto.DecisionRequest;
import vn.edu.ute.datn.modules.decision.dto.DecisionResponse;
import vn.edu.ute.datn.modules.decision.entity.Decision;
import vn.edu.ute.datn.modules.decision.entity.DecisionProject;
import vn.edu.ute.datn.modules.decision.entity.DecisionType;
import vn.edu.ute.datn.modules.decision.repository.DecisionProjectRepository;
import vn.edu.ute.datn.modules.decision.repository.DecisionRepository;
import vn.edu.ute.datn.modules.document.service.FileStorageService;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;

@Service
public class DecisionService {
    private static final Set<ProjectStatus> ELIGIBLE_FOR_TASK_ASSIGNMENT = EnumSet.of(
            ProjectStatus.SELECTION_APPROVED, ProjectStatus.CONTRACT_SIGNED, ProjectStatus.IN_PROGRESS,
            ProjectStatus.MODIFICATION_REQUESTED, ProjectStatus.ACCEPTANCE_REQUESTED, ProjectStatus.EVALUATED,
            ProjectStatus.REVISION_REQUIRED, ProjectStatus.LIQUIDATED, ProjectStatus.COMPLETED);

    private final DecisionRepository decisions;
    private final DecisionProjectRepository decisionProjects;
    private final ResearchProjectRepository projects;
    private final ProjectAccessService access;
    private final FileStorageService storage;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public DecisionService(DecisionRepository decisions, DecisionProjectRepository decisionProjects,
                           ResearchProjectRepository projects, ProjectAccessService access,
                           FileStorageService storage, JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.decisions = decisions;
        this.decisionProjects = decisionProjects;
        this.projects = projects;
        this.access = access;
        this.storage = storage;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<DecisionResponse> list(Long actorId, Set<String> roles) {
        List<Decision> all = decisions.findAllByOrderByCreatedAtDesc();
        if (all.isEmpty()) return List.of();
        List<DecisionResponse> responses = toResponses(all);
        if (access.canViewAll(roles) || roles.contains("BCN_KHOA")) {
            return responses;
        }
        Set<Long> visibleProjectIds = access.listVisibleProjects(actorId, roles).stream()
                .map(ResearchProject::getId).collect(Collectors.toSet());
        return responses.stream()
                .filter(d -> d.allocations().stream().anyMatch(a -> visibleProjectIds.contains(a.projectId())))
                .toList();
    }

    @Transactional
    public DecisionResponse create(DecisionRequest request, Long actorId, String ip) {
        Decision decision = new Decision();
        decision.update(request.decisionNumber().trim(), request.decisionType(), request.signedDate());
        Decision saved = decisions.saveAndFlush(decision);
        saveAllocations(saved, request.allocations(), actorId);
        audit.record(actorId, "TAO_QUYET_DINH", "quyet_dinh", saved.getId().toString(), ip,
                Map.of("so_quyet_dinh", saved.getDecisionNumber(), "loai_quyet_dinh", saved.getDecisionType().name()));
        return toResponses(List.of(saved)).getFirst();
    }

    @Transactional
    public DecisionResponse update(Long id, DecisionRequest request, Long actorId, String ip) {
        Decision decision = find(id);
        decision.update(request.decisionNumber().trim(), request.decisionType(), request.signedDate());
        decisionProjects.deleteByDecisionId(id);
        decisionProjects.flush();
        saveAllocations(decision, request.allocations(), actorId);
        audit.record(actorId, "CAP_NHAT_QUYET_DINH", "quyet_dinh", id.toString(), ip,
                Map.of("so_quyet_dinh", decision.getDecisionNumber(), "loai_quyet_dinh", decision.getDecisionType().name()));
        return toResponses(List.of(decision)).getFirst();
    }

    @Transactional
    public DecisionResponse uploadFile(Long id, MultipartFile file, Long actorId, String ip) {
        Decision decision = find(id);
        FileStorageService.StoredFile stored = storage.store(file, "decisions/" + id);
        decision.attachFile(stored.originalName(), stored.relativePath());
        audit.record(actorId, "DINH_KEM_TEP_QUYET_DINH", "quyet_dinh", id.toString(), ip,
                Map.of("so_quyet_dinh", decision.getDecisionNumber(), "ten_tap_tin", stored.originalName()));
        return toResponses(List.of(decision)).getFirst();
    }

    @Transactional(readOnly = true)
    public DownloadedDecisionFile downloadFile(Long id) {
        Decision decision = find(id);
        Resource resource = storage.loadAsResource(decision.getFilePath());
        String name = decision.getFileName() == null ? ("quyet-dinh-" + id + ".pdf") : decision.getFileName();
        return new DownloadedDecisionFile(resource, name);
    }

    private void saveAllocations(Decision decision, List<DecisionRequest.ProjectAllocationRequest> allocations, Long actorId) {
        if (allocations == null || allocations.isEmpty()) {
            if (decision.getDecisionType() == DecisionType.GIAO_NHIEM_VU) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Quyết định giao nhiệm vụ (BM21) phải đính kèm ít nhất một đề tài và kinh phí được giao");
            }
            return;
        }
        for (DecisionRequest.ProjectAllocationRequest item : allocations) {
            ResearchProject project = access.requireProject(item.projectId());
            if (decision.getDecisionType() == DecisionType.GIAO_NHIEM_VU
                    && !ELIGIBLE_FOR_TASK_ASSIGNMENT.contains(project.getStatus())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Đề tài " + project.getCode() + " chưa qua bước tuyển chọn chủ nhiệm (SELECTION_APPROVED) nên chưa thể giao nhiệm vụ");
            }
            decisionProjects.save(new DecisionProject(decision.getId(), project.getId(), item.assignedBudget()));
            if (decision.getDecisionType() == DecisionType.GIAO_NHIEM_VU) {
                recordBm21Document(project.getId(), decision, item.assignedBudget(), actorId);
            }
        }
    }

    private void recordBm21Document(Long projectId, Decision decision, java.math.BigDecimal assignedBudget, Long actorId) {
        String content = objectMapper.writeValueAsString(Map.of(
                "so_quyet_dinh", decision.getDecisionNumber(),
                "ngay_ky", decision.getSignedDate() == null ? "" : decision.getSignedDate().toString(),
                "kinh_phi_duoc_giao", assignedBudget));
        jdbc.update("update tai_lieu_du_an set trang_thai = 'SUPERSEDED' where id_de_tai = ? and ma_bieu_mau = 'BM21' and trang_thai in ('SUBMITTED', 'APPROVED')",
                projectId);
        Integer nextVer = jdbc.queryForObject("select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM21'",
                Integer.class, projectId);
        List<Long> prev = jdbc.query("select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM21' order by phien_ban desc limit 1",
                (rs, row) -> rs.getLong(1), projectId);
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, 'BM21', ?, ?, 'APPROVED', ?, cast(? as json))",
                projectId, actorId, nextVer, prev.isEmpty() ? null : prev.getFirst(), content);
    }

    private Decision find(Long id) {
        return decisions.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy quyết định"));
    }

    private List<DecisionResponse> toResponses(List<Decision> list) {
        List<Long> decisionIds = list.stream().map(Decision::getId).toList();
        List<DecisionProject> links = decisionProjects.findByDecisionIds(decisionIds);
        Map<Long, ResearchProject> projectMap = projects.findAllById(
                        links.stream().map(dp -> dp.getId().getProjectId()).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        Map<Long, List<DecisionProject>> byDecision = links.stream()
                .collect(Collectors.groupingBy(dp -> dp.getId().getDecisionId()));
        return list.stream().map(d -> {
            List<DecisionResponse.ProjectAllocationResponse> allocs = byDecision.getOrDefault(d.getId(), List.of()).stream()
                    .map(dp -> {
                        ResearchProject p = projectMap.get(dp.getId().getProjectId());
                        return new DecisionResponse.ProjectAllocationResponse(
                                dp.getId().getProjectId(),
                                p == null ? "" : p.getCode(),
                                p == null ? "" : p.getTitle(),
                                dp.getAssignedBudget());
                    }).toList();
            return new DecisionResponse(d.getId(), d.getDecisionNumber(), d.getDecisionType(),
                    d.getSignedDate(), d.getFileName(), d.getFilePath() != null && !d.getFilePath().isBlank(),
                    allocs, d.getCreatedAt());
        }).toList();
    }

    public record DownloadedDecisionFile(Resource resource, String fileName) { }
}
