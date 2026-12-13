package vn.edu.ute.datn.modules.notification.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentRequest;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentStatus;
import vn.edu.ute.datn.modules.adjustment.repository.AdjustmentRequestRepository;
import vn.edu.ute.datn.modules.assessment.dto.EvaluatorAssignmentResponse;
import vn.edu.ute.datn.modules.assessment.service.AssessmentService;
import vn.edu.ute.datn.modules.audit.entity.AuditLogEntry;
import vn.edu.ute.datn.modules.audit.repository.AuditLogRepository;
import vn.edu.ute.datn.modules.contract.entity.ProjectContract;
import vn.edu.ute.datn.modules.contract.repository.ProjectContractRepository;
import vn.edu.ute.datn.modules.notification.dto.NotificationItemResponse;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;

@Service
public class NotificationService {
    private final ProjectAccessService access;
    private final AssessmentService assessments;
    private final ProjectContractRepository contracts;
    private final AdjustmentRequestRepository adjustments;
    private final AuditLogRepository auditLogs;

    public NotificationService(ProjectAccessService access, AssessmentService assessments,
                               ProjectContractRepository contracts, AdjustmentRequestRepository adjustments,
                               AuditLogRepository auditLogs) {
        this.access = access;
        this.assessments = assessments;
        this.contracts = contracts;
        this.adjustments = adjustments;
        this.auditLogs = auditLogs;
    }

    @Transactional(readOnly = true)
    public List<NotificationItemResponse> listForUser(Long actorId, Set<String> roles) {
        List<NotificationItemResponse> items = new ArrayList<>();
        List<ResearchProject> visibleProjects = access.listVisibleProjects(actorId, roles);
        Map<Long, ResearchProject> projectMap = visibleProjects.stream()
                .collect(Collectors.toMap(ResearchProject::getId, Function.identity()));

        // 1. Personal PI notifications
        for (ResearchProject p : visibleProjects) {
            if (p.getPrincipalInvestigatorId().equals(actorId)) {
                if (p.getStatus() == ProjectStatus.DRAFT && p.getReturnReason() != null) {
                    items.add(new NotificationItemResponse("ret-" + p.getId(), "ACTION_REQUIRED", "WARNING",
                            "Đề xuất cần chỉnh sửa lại: " + p.getCode(),
                            "Lý do trả lại: " + p.getReturnReason(), p.getId(), p.getCode(), "projects", p.getUpdatedAt()));
                } else if (p.getStatus() == ProjectStatus.LIST_APPROVED) {
                    items.add(new NotificationItemResponse("bm24-" + p.getId(), "ACTION_REQUIRED", "INFO",
                            "Nộp thuyết minh dự tuyển BM24: " + p.getCode(),
                            "Đề tài đã được duyệt vào danh mục. Vui lòng hoàn thiện và nộp thuyết minh BM24.",
                            p.getId(), p.getCode(), "projects", p.getUpdatedAt()));
                } else if (p.getStatus() == ProjectStatus.REVISION_REQUIRED) {
                    items.add(new NotificationItemResponse("rev-" + p.getId(), "ACTION_REQUIRED", "WARNING",
                            "Hoàn thiện hồ sơ sau nghiệm thu: " + p.getCode(),
                            "Vui lòng nộp Báo cáo giải trình (BM23) và Biên bản bàn giao sản phẩm (BM12).",
                            p.getId(), p.getCode(), "documents", p.getUpdatedAt()));
                }
            }
            if (roles.contains("QLKH") && p.getStatus() == ProjectStatus.PROPOSED) {
                items.add(new NotificationItemResponse("scr-" + p.getId(), "WORKFLOW_QUEUE", "INFO",
                        "Đề xuất chờ kiểm tra thông tin (Bước 3): " + p.getCode(),
                        p.getTitle(), p.getId(), p.getCode(), "projects", p.getUpdatedAt()));
            }
            if (roles.contains("QLKH") && p.getStatus() == ProjectStatus.ACCEPTANCE_REQUESTED) {
                items.add(new NotificationItemResponse("acc-" + p.getId(), "WORKFLOW_QUEUE", "INFO",
                        "Hồ sơ đề nghị nghiệm thu chờ lập hội đồng: " + p.getCode(),
                        p.getTitle(), p.getId(), p.getCode(), "councils", p.getUpdatedAt()));
            }
            if (roles.contains("KH_TC") && !p.isFinanciallySettled()
                    && (p.getStatus() == ProjectStatus.LIQUIDATED || p.getStatus() == ProjectStatus.LIQUIDATED_EARLY
                    || p.getStatus() == ProjectStatus.EVALUATED)) {
                items.add(new NotificationItemResponse("fin-" + p.getId(), "WORKFLOW_QUEUE", "INFO",
                        "Hồ sơ chờ xác nhận quyết toán kinh phí: " + p.getCode(),
                        p.getTitle(), p.getId(), p.getCode(), "projects", p.getUpdatedAt()));
            }
        }

        // 2. Unsigned contracts alert for PI & QLKH
        for (ProjectContract c : contracts.findAllByOrderByCreatedAtDesc()) {
            ResearchProject p = projectMap.get(c.getProjectId());
            if (p != null && c.getSignedDate() == null && p.getStatus() == ProjectStatus.SELECTION_APPROVED
                    && (p.getPrincipalInvestigatorId().equals(actorId) || roles.contains("QLKH"))) {
                items.add(new NotificationItemResponse("cnt-" + c.getId(), "ACTION_REQUIRED", "WARNING",
                        "Hợp đồng chờ ký (" + c.getContractNumber() + ") · " + p.getCode(),
                        "Hạn ký hợp đồng: " + (c.getSigningDeadline() == null ? "Theo thông báo" : c.getSigningDeadline()),
                        p.getId(), p.getCode(), "contracts", c.getCreatedAt()));
            }
        }

        // 3. Council assessment ballots awaiting evaluator
        for (EvaluatorAssignmentResponse a : assessments.listMyAssignments(actorId)) {
            if (!a.finalized() && a.submittedAssessments().size() < a.applicableForms().size()) {
                items.add(new NotificationItemResponse("ev-" + a.councilId() + "-" + a.projectId(),
                        "ACTION_REQUIRED", "INFO",
                        "Phiếu chấm hội đồng " + a.councilCode() + " · " + a.projectCode(),
                        "Vị trí: " + a.position() + " · Vui lòng hoàn thành phiếu đánh giá.",
                        a.projectId(), a.projectCode(), "assessments", LocalDateTime.now()));
            }
        }

        // 4. Pending adjustments for BGH / QLKH
        if (roles.contains("BGH") || roles.contains("QLKH")) {
            for (AdjustmentRequest adj : adjustments.findAllByOrderByCreatedAtDesc()) {
                if (adj.getStatus() == AdjustmentStatus.SUBMITTED && projectMap.containsKey(adj.getProjectId())) {
                    ResearchProject p = projectMap.get(adj.getProjectId());
                    items.add(new NotificationItemResponse("adj-" + adj.getId(), "WORKFLOW_QUEUE", "WARNING",
                            "Đề nghị " + adj.getRequestType() + " chờ xét duyệt · " + p.getCode(),
                            adj.getProposedContent(), p.getId(), p.getCode(), "adjustments", adj.getCreatedAt()));
                }
            }
        }

        // 5. Recent status transition activities on visible projects
        for (AuditLogEntry log : auditLogs.search("DOI_TRANG_THAI", "de_tai", null)) {
            if (items.size() >= 35) break;
            if (log.getEntityId() == null) continue;
            try {
                Long pid = Long.valueOf(log.getEntityId());
                ResearchProject p = projectMap.get(pid);
                if (p == null) continue;
                String from = log.getDetails() != null ? log.getDetails().path("tu").stringValue("") : "";
                String to = log.getDetails() != null ? log.getDetails().path("den").stringValue("") : "";
                String reason = log.getDetails() != null ? log.getDetails().path("ly_do").stringValue("") : "";
                items.add(new NotificationItemResponse("log-" + log.getId(), "ACTIVITY", "SUCCESS",
                        "Cập nhật trạng thái đề tài " + p.getCode() + ": " + from + " → " + to,
                        reason, p.getId(), p.getCode(), "projects", log.getCreatedAt()));
            } catch (NumberFormatException ignored) { }
        }

        items.sort(Comparator.comparing(
                (NotificationItemResponse n) -> n.timestamp() == null ? LocalDateTime.MIN : n.timestamp()).reversed());
        return items;
    }
}
