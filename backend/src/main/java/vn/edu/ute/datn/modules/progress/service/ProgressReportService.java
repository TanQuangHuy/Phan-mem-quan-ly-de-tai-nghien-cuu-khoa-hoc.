package vn.edu.ute.datn.modules.progress.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.progress.dto.ProgressReportRequest;
import vn.edu.ute.datn.modules.progress.dto.ProgressReportResponse;
import vn.edu.ute.datn.modules.progress.dto.ProgressReviewRequest;
import vn.edu.ute.datn.modules.progress.entity.ProgressFormType;
import vn.edu.ute.datn.modules.progress.entity.ProgressReport;
import vn.edu.ute.datn.modules.progress.entity.ProgressStatus;
import vn.edu.ute.datn.modules.progress.repository.ProgressReportRepository;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class ProgressReportService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final ProgressReportRepository reports;
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;
    private final ProjectAccessService access;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public ProgressReportService(ProgressReportRepository reports, ResearchProjectRepository projects,
                                 UserAccountRepository users, ProjectAccessService access,
                                 JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.reports = reports;
        this.projects = projects;
        this.users = users;
        this.access = access;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ProgressReportResponse> list(Long projectId, Long actorId, Set<String> roles) {
        if (projectId != null) {
            access.requireViewableProject(projectId, actorId, roles);
            return toResponses(reports.findByProjectIdOrderByReportDateDescIdDesc(projectId));
        }
        Set<Long> visibleIds = access.listVisibleProjects(actorId, roles).stream()
                .map(ResearchProject::getId).collect(Collectors.toSet());
        List<ProgressReport> visible = reports.findAllByOrderByReportDateDescIdDesc().stream()
                .filter(r -> visibleIds.contains(r.getProjectId()))
                .toList();
        return toResponses(visible);
    }

    @Transactional
    public ProgressReportResponse create(ProgressReportRequest request, Long actorId, Set<String> roles, String ip) {
        ResearchProject project = access.requireProject(request.projectId());
        if (request.formType() == ProgressFormType.BM09) {
            access.requireOwner(project, actorId);
            if (project.getStatus() != ProjectStatus.IN_PROGRESS
                    && project.getStatus() != ProjectStatus.MODIFICATION_REQUESTED) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Chỉ chủ nhiệm đề tài đang triển khai mới được nộp báo cáo tiến độ BM09");
            }
        } else {
            if (!roles.contains("QLKH")) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Chỉ P.QLKH&HTQT được lập biên bản kiểm tra tình hình thực hiện đề tài (BM10)");
            }
        }

        LocalDate reportDate = request.reportDate() != null ? request.reportDate() : LocalDate.now(BUSINESS_ZONE);
        ProgressStatus initialStatus = request.formType() == ProgressFormType.BM10
                ? ProgressStatus.APPROVED : ProgressStatus.SUBMITTED;
        ProgressReport report = new ProgressReport();
        report.initialize(project.getId(), reportDate, request.formType(), actorId,
                request.implementedContent().trim(), clean(request.producedOutputs()), request.spentAmount(),
                clean(request.selfAssessment()), request.details(), request.councilId(),
                request.meetingDate(), clean(request.meetingLocation()), clean(request.conclusion()), initialStatus);
        ProgressReport saved = reports.saveAndFlush(report);
        recordFormSnapshot(project.getId(), request.formType().name(), saved, actorId);
        audit.record(actorId, "LAP_BAO_CAO_TIEN_DO", "bao_cao_tien_do", saved.getId().toString(), ip,
                Map.of("id_de_tai", project.getId(), "loai_bieu_mau", request.formType().name()));
        return toResponses(List.of(saved)).getFirst();
    }

    @Transactional
    public ProgressReportResponse review(Long id, ProgressReviewRequest request, Long actorId, String ip) {
        ProgressReport report = reports.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo tiến độ"));
        if (request.status() != ProgressStatus.APPROVED && request.status() != ProgressStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kết quả xem xét báo cáo chỉ nhận APPROVED hoặc REJECTED");
        }
        report.review(request.status(), request.conclusion().trim());
        audit.record(actorId, "XEM_XET_BAO_CAO_TIEN_DO", "bao_cao_tien_do", id.toString(), ip,
                Map.of("id_de_tai", report.getProjectId(), "trang_thai", request.status().name()));
        return toResponses(List.of(report)).getFirst();
    }

    private void recordFormSnapshot(Long projectId, String formCode, ProgressReport r, Long actorId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("ngay_bao_cao", r.getReportDate().toString());
        payload.put("noi_dung_thuc_hien", r.getImplementedContent());
        payload.put("san_pham_da_xuat", r.getProducedOutputs());
        payload.put("chi_phi_da_dung", r.getSpentAmount());
        payload.put("tu_danh_gia", r.getSelfAssessment());
        payload.put("ket_luan", r.getConclusion());
        String content = objectMapper.writeValueAsString(payload);
        Integer nextVer = jdbc.queryForObject("select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ?",
                Integer.class, projectId, formCode);
        List<Long> prev = jdbc.query("select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ? order by phien_ban desc limit 1",
                (rs, row) -> rs.getLong(1), projectId, formCode);
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, ?, ?, ?, 'SUBMITTED', ?, cast(? as json))",
                projectId, formCode, actorId, nextVer, prev.isEmpty() ? null : prev.getFirst(), content);
    }

    private String clean(String v) { return v == null || v.isBlank() ? null : v.trim(); }

    private List<ProgressReportResponse> toResponses(List<ProgressReport> list) {
        if (list.isEmpty()) return List.of();
        Map<Long, ResearchProject> projectMap = projects.findAllById(
                        list.stream().map(ProgressReport::getProjectId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        Map<Long, String> userNames = users.findAllById(
                        list.stream().map(ProgressReport::getCreatedBy).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(UserAccount::getId, UserAccount::getFullName));

        return list.stream().map(r -> {
            ResearchProject p = projectMap.get(r.getProjectId());
            return new ProgressReportResponse(
                    r.getId(), r.getProjectId(),
                    p == null ? "" : p.getCode(), p == null ? "" : p.getTitle(),
                    r.getReportDate(), r.getFormType(), r.getCreatedBy(),
                    userNames.getOrDefault(r.getCreatedBy(), "—"),
                    r.getImplementedContent(), r.getProducedOutputs(), r.getSpentAmount(),
                    r.getSelfAssessment(), r.getDetails(), r.getCouncilId(),
                    r.getMeetingDate(), r.getMeetingLocation(), r.getConclusion(),
                    r.getStatus(), r.getCreatedAt());
        }).toList();
    }
}
