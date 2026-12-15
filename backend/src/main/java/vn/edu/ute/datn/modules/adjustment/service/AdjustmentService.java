package vn.edu.ute.datn.modules.adjustment.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentCreateRequest;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentResponse;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentReviewRequest;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentRequest;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentStatus;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentType;
import vn.edu.ute.datn.modules.adjustment.repository.AdjustmentRequestRepository;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;
import vn.edu.ute.datn.modules.configuration.repository.SystemConfigurationRepository;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class AdjustmentService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final AdjustmentRequestRepository requests;
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;
    private final SystemConfigurationRepository configurations;
    private final ProjectAccessService access;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public AdjustmentService(AdjustmentRequestRepository requests, ResearchProjectRepository projects,
                             UserAccountRepository users, SystemConfigurationRepository configurations,
                             ProjectAccessService access, JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.requests = requests;
        this.projects = projects;
        this.users = users;
        this.configurations = configurations;
        this.access = access;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<AdjustmentResponse> list(Long projectId, Long actorId, Set<String> roles) {
        if (projectId != null) {
            access.requireViewableProject(projectId, actorId, roles);
            return toResponses(requests.findByProjectIdOrderByCreatedAtDesc(projectId));
        }
        Set<Long> visibleIds = access.listVisibleProjects(actorId, roles).stream()
                .map(ResearchProject::getId).collect(Collectors.toSet());
        List<AdjustmentRequest> visible = requests.findAllByOrderByCreatedAtDesc().stream()
                .filter(r -> visibleIds.contains(r.getProjectId()))
                .toList();
        return toResponses(visible);
    }

    @Transactional
    public AdjustmentResponse create(AdjustmentCreateRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(request.projectId());
        access.requireOwner(project, actorId);
        if (project.getStatus() != ProjectStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ đề tài đang trong giai đoạn thực hiện (IN_PROGRESS) mới được gửi yêu cầu điều chỉnh / gia hạn / xin dừng");
        }
        if (request.requestType() == AdjustmentType.GIA_HAN) {
            if (request.extensionMonths() == null || request.extensionMonths() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Yêu cầu gia hạn bắt buộc nhập số tháng gia hạn lớn hơn 0");
            }
            int maxWindowMonths = configInt("so_thang_toi_da_de_nghi_gia_han", 6);
            if (project.getStartDate() != null) {
                LocalDate deadline = project.getStartDate().plusMonths(maxWindowMonths);
                LocalDate today = LocalDate.now(BUSINESS_ZONE);
                if (today.isAfter(deadline)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Theo Bước 9 Quy trình QT.01-KHCN, đề nghị gia hạn chỉ được gửi trong vòng "
                                    + maxWindowMonths + " tháng kể từ thời điểm triển khai ("
                                    + project.getStartDate() + ", hạn cuối nhận đơn: " + deadline + ")");
                }
            }
        }
        Integer extMonths = request.requestType() == AdjustmentType.GIA_HAN ? request.extensionMonths() : null;
        AdjustmentRequest entity = new AdjustmentRequest();
        entity.initialize(project.getId(), actorId, request.requestType(), request.proposedContent().trim(),
                request.reason().trim(), extMonths, request.changeDetails());
        AdjustmentRequest saved = requests.saveAndFlush(entity);

        if (request.requestType() == AdjustmentType.DIEU_CHINH || request.requestType() == AdjustmentType.GIA_HAN) {
            recordBm08Document(project.getId(), saved, actorId);
        }

        if (request.requestType() == AdjustmentType.DIEU_CHINH) {
            project.transitionTo(ProjectStatus.MODIFICATION_REQUESTED);
            audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                    Map.of("tu", ProjectStatus.IN_PROGRESS.name(), "den", ProjectStatus.MODIFICATION_REQUESTED.name(),
                            "ly_do", "Chủ nhiệm gửi đề nghị điều chỉnh thuyết minh (BM08): " + request.reason().trim()));
        } else if (request.requestType() == AdjustmentType.DUNG_DE_TAI) {
            project.transitionTo(ProjectStatus.CANCELLATION_REQUESTED);
            audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                    Map.of("tu", ProjectStatus.IN_PROGRESS.name(), "den", ProjectStatus.CANCELLATION_REQUESTED.name(),
                            "ly_do", "Chủ nhiệm gửi đơn đề nghị dừng/thanh lý đề tài: " + request.reason().trim()));
        } else {
            audit.record(actorId, "GUI_DE_NGHI_GIA_HAN", "yeu_cau_dieu_chinh", saved.getId().toString(), ip,
                    Map.of("id_de_tai", project.getId(), "so_thang_gia_han", extMonths, "ly_do", request.reason().trim()));
        }
        return toResponses(List.of(saved)).getFirst();
    }

    @Transactional
    public AdjustmentResponse linkCouncil(Long id, Long councilId, Long actorId, String ip) {
        AdjustmentRequest req = find(id);
        if (req.getStatus() != AdjustmentStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Yêu cầu này đã được xử lý");
        }
        req.linkEvaluationCouncil(councilId);
        audit.record(actorId, "GAN_HOI_DONG_TIEN_DO", "yeu_cau_dieu_chinh", id.toString(), ip,
                Map.of("id_hoi_dong", councilId, "id_de_tai", req.getProjectId()));
        return toResponses(List.of(req)).getFirst();
    }

    @Transactional
    public AdjustmentResponse review(Long id, AdjustmentReviewRequest request, Long actorId, String ip) {
        AdjustmentRequest req = find(id);
        if (req.getStatus() != AdjustmentStatus.SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Yêu cầu này đã được xem xét trước đó");
        }
        if (request.status() != AdjustmentStatus.APPROVED && request.status() != AdjustmentStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Kết quả duyệt chỉ nhận APPROVED hoặc REJECTED");
        }
        if (request.evaluationCouncilId() != null) {
            req.linkEvaluationCouncil(request.evaluationCouncilId());
        }
        ResearchProject project = access.requireProject(req.getProjectId());
        req.review(request.status(), actorId, LocalDateTime.now(BUSINESS_ZONE), request.feedback().trim());
        boolean approved = request.status() == AdjustmentStatus.APPROVED;

        switch (req.getRequestType()) {
            case DIEU_CHINH -> {
                ProjectStatus previous = project.getStatus();
                if (approved) {
                    applyApprovedBm24Changes(project, req, actorId);
                }
                if (previous == ProjectStatus.MODIFICATION_REQUESTED) {
                    project.transitionTo(ProjectStatus.IN_PROGRESS);
                    audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                            Map.of("tu", previous.name(), "den", ProjectStatus.IN_PROGRESS.name(),
                                    "ly_do", (approved ? "BGH chấp thuận điều chỉnh BM08: " : "BGH từ chối điều chỉnh BM08: ")
                                            + request.feedback().trim()));
                }
            }
            case GIA_HAN -> {
                if (approved && req.getExtensionMonths() != null) {
                    project.applyExtension(req.getExtensionMonths());
                }
                audit.record(actorId, approved ? "CHAP_THUAN_GIA_HAN" : "TU_CHOI_GIA_HAN",
                        "yeu_cau_dieu_chinh", id.toString(), ip,
                        Map.of("id_de_tai", project.getId(),
                                "so_thang_gia_han", req.getExtensionMonths() == null ? 0 : req.getExtensionMonths(),
                                "phan_hoi", request.feedback().trim()));
            }
            case DUNG_DE_TAI -> {
                if (!approved && project.getStatus() == ProjectStatus.CANCELLATION_REQUESTED) {
                    project.transitionTo(ProjectStatus.IN_PROGRESS);
                    audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                            Map.of("tu", ProjectStatus.CANCELLATION_REQUESTED.name(), "den", ProjectStatus.IN_PROGRESS.name(),
                                    "ly_do", "BGH không chấp thuận dừng đề tài, tiếp tục thực hiện: " + request.feedback().trim()));
                } else {
                    audit.record(actorId, "XAC_NHAN_CHUYEN_THANH_LY_SOM", "yeu_cau_dieu_chinh", id.toString(), ip,
                            Map.of("id_de_tai", project.getId(), "phan_hoi", request.feedback().trim()));
                }
            }
        }
        return toResponses(List.of(req)).getFirst();
    }

    private void applyApprovedBm24Changes(ResearchProject project, AdjustmentRequest req, Long actorId) {
        JsonNode d = req.getChangeDetails();
        String newTitle = d != null && d.hasNonNull("tieu_de_moi") ? d.get("tieu_de_moi").stringValue(null) : null;
        String newContent = d != null && d.hasNonNull("noi_dung_moi") ? d.get("noi_dung_moi").stringValue(null) : null;
        String newResults = d != null && d.hasNonNull("ket_qua_moi") ? d.get("ket_qua_moi").stringValue(null) : null;
        project.applyApprovedModification(newTitle, newContent, newResults, null, null, null);

        Map<String, Object> bm24Snapshot = new HashMap<>();
        bm24Snapshot.put("giai_doan", "DIEU_CHINH_BM08");
        bm24Snapshot.put("id_yeu_cau", req.getId());
        bm24Snapshot.put("tieu_de", project.getTitle());
        bm24Snapshot.put("noi_dung_chinh", project.getMainContent());
        bm24Snapshot.put("ket_qua_du_kien", project.getExpectedResults());
        bm24Snapshot.put("noi_dung_de_xuat", req.getProposedContent());
        String json = objectMapper.writeValueAsString(bm24Snapshot);
        jdbc.update("update tai_lieu_du_an set trang_thai = 'SUPERSEDED' where id_de_tai = ? and ma_bieu_mau = 'BM24' and trang_thai in ('SUBMITTED', 'APPROVED')",
                project.getId());
        Integer nextVer = jdbc.queryForObject("select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM24'",
                Integer.class, project.getId());
        List<Long> prev = jdbc.query("select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM24' order by phien_ban desc limit 1",
                (rs, row) -> rs.getLong(1), project.getId());
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, 'BM24', ?, ?, 'APPROVED', ?, cast(? as json))",
                project.getId(), actorId, nextVer, prev.isEmpty() ? null : prev.getFirst(), json);
    }

    private void recordBm08Document(Long projectId, AdjustmentRequest req, Long actorId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("loai_yeu_cau", req.getRequestType().name());
        payload.put("noi_dung_de_xuat", req.getProposedContent());
        payload.put("ly_do", req.getReason());
        payload.put("so_thang_gia_han", req.getExtensionMonths());
        payload.put("chi_tiet_thay_doi", req.getChangeDetails());
        String json = objectMapper.writeValueAsString(payload);
        Integer nextVer = jdbc.queryForObject("select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM08'",
                Integer.class, projectId);
        List<Long> prev = jdbc.query("select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM08' order by phien_ban desc limit 1",
                (rs, row) -> rs.getLong(1), projectId);
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, 'BM08', ?, ?, 'SUBMITTED', ?, cast(? as json))",
                projectId, actorId, nextVer, prev.isEmpty() ? null : prev.getFirst(), json);
    }

    private AdjustmentRequest find(Long id) {
        return requests.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu điều chỉnh"));
    }

    private int configInt(String key, int fallback) {
        return configurations.findById(key)
                .map(SystemConfiguration::getValue)
                .map(v -> {
                    try { return Integer.parseInt(v.trim()); } catch (NumberFormatException ex) { return fallback; }
                })
                .orElse(fallback);
    }

    private List<AdjustmentResponse> toResponses(List<AdjustmentRequest> list) {
        if (list.isEmpty()) return List.of();
        Map<Long, ResearchProject> projectMap = projects.findAllById(
                        list.stream().map(AdjustmentRequest::getProjectId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        Set<Long> userIds = new HashSet<>();
        list.forEach(r -> {
            userIds.add(r.getRequesterId());
            if (r.getReviewerId() != null) userIds.add(r.getReviewerId());
        });
        Map<Long, String> userNames = users.findAllById(userIds).stream()
                .collect(Collectors.toMap(UserAccount::getId, UserAccount::getFullName));

        return list.stream().map(r -> {
            ResearchProject p = projectMap.get(r.getProjectId());
            return new AdjustmentResponse(
                    r.getId(), r.getProjectId(),
                    p == null ? "" : p.getCode(), p == null ? "" : p.getTitle(),
                    r.getRequesterId(), userNames.getOrDefault(r.getRequesterId(), "—"),
                    r.getRequestType(), r.getProposedContent(), r.getReason(),
                    r.getExtensionMonths(), r.getChangeDetails(), r.getEvaluationCouncilId(),
                    r.getStatus(), r.getReviewerId(),
                    r.getReviewerId() == null ? null : userNames.getOrDefault(r.getReviewerId(), "—"),
                    r.getReviewedAt(), r.getFeedback(), r.getCreatedAt());
        }).toList();
    }
}
