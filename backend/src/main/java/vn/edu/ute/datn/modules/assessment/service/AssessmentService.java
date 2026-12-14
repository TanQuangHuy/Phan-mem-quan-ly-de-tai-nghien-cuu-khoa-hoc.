package vn.edu.ute.datn.modules.assessment.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import tools.jackson.databind.JsonNode;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.assessment.dto.AssessmentRequest;
import vn.edu.ute.datn.modules.assessment.dto.AssessmentResponse;
import vn.edu.ute.datn.modules.assessment.dto.EvaluatorAssignmentResponse;
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.assessment.entity.CouncilAssessment;
import vn.edu.ute.datn.modules.assessment.repository.CouncilAssessmentRepository;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.council.entity.Council;
import vn.edu.ute.datn.modules.council.entity.CouncilMember;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;
import vn.edu.ute.datn.modules.council.entity.CouncilProjectId;
import vn.edu.ute.datn.modules.council.entity.CouncilProjectSummary;
import vn.edu.ute.datn.modules.council.entity.CouncilType;
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;
import vn.edu.ute.datn.modules.council.repository.CouncilMemberRepository;
import vn.edu.ute.datn.modules.council.repository.CouncilProjectSummaryRepository;
import vn.edu.ute.datn.modules.council.repository.CouncilRepository;
import vn.edu.ute.datn.modules.document.entity.FormCatalogEntry;
import vn.edu.ute.datn.modules.document.repository.FormCatalogRepository;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class AssessmentService {
    private final CouncilAssessmentRepository assessments;
    private final CouncilRepository councils;
    private final CouncilMemberRepository members;
    private final CouncilProjectSummaryRepository summaries;
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;
    private final FormCatalogRepository forms;
    private final AuditService audit;

    public AssessmentService(CouncilAssessmentRepository assessments, CouncilRepository councils,
                             CouncilMemberRepository members, CouncilProjectSummaryRepository summaries,
                             ResearchProjectRepository projects, UserAccountRepository users,
                             FormCatalogRepository forms, AuditService audit) {
        this.assessments = assessments;
        this.councils = councils;
        this.members = members;
        this.summaries = summaries;
        this.projects = projects;
        this.users = users;
        this.forms = forms;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<EvaluatorAssignmentResponse> listMyAssignments(Long actorId) {
        List<CouncilMember> myRows = members.findByUserId(actorId);
        if (myRows.isEmpty()) return List.of();
        Map<Long, Council> councilMap = councils.findAllById(
                        myRows.stream().map(CouncilMember::getCouncilId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(Council::getId, Function.identity()));
        Map<Long, ResearchProject> projectMap = projects.findAllById(
                        myRows.stream().map(CouncilMember::getProjectId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        List<CouncilAssessment> myBallots = assessments.findByEvaluatorIdOrderByCreatedAtDesc(actorId);
        List<AssessmentResponse> myBallotResponses = toResponses(myBallots);

        List<EvaluatorAssignmentResponse> result = new ArrayList<>();
        for (CouncilMember row : myRows) {
            Council c = councilMap.get(row.getCouncilId());
            ResearchProject p = projectMap.get(row.getProjectId());
            if (c == null || p == null) continue;
            boolean finalized = summaries.findById(new CouncilProjectId(c.getId(), p.getId()))
                    .map(CouncilProjectSummary::isFinalized).orElse(false);
            List<AssessmentFormType> applicable = applicableFormsFor(c.getCouncilType(), row.getPosition());
            List<AssessmentResponse> submitted = myBallotResponses.stream()
                    .filter(b -> b.councilId().equals(c.getId()) && b.projectId().equals(p.getId()))
                    .toList();
            result.add(new EvaluatorAssignmentResponse(
                    c.getId(), c.getCode(), c.getName(), c.getCouncilType(), c.getStatus(), c.getMeetingDate(),
                    p.getId(), p.getCode(), p.getTitle(), row.getPosition(), finalized, applicable, submitted));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<AssessmentResponse> listByCouncilAndProject(Long councilId, Long projectId,
                                                            Long actorId, Set<String> roles) {
        boolean canViewAllBallots = roles.contains("QLKH") || roles.contains("BGH") || roles.contains("ADMIN")
                || members.findByCouncilIdAndUserIdAndProjectId(councilId, actorId, projectId)
                        .map(m -> m.getPosition() == CouncilPosition.CHU_TICH || m.getPosition() == CouncilPosition.THU_KY)
                        .orElse(false);
        List<CouncilAssessment> rows = assessments.findByCouncilIdAndProjectIdOrderByIdAsc(councilId, projectId);
        if (!canViewAllBallots) {
            rows = rows.stream().filter(r -> r.getEvaluatorId().equals(actorId)).toList();
        }
        return toResponses(rows);
    }

    @Transactional
    public AssessmentResponse submit(AssessmentRequest request, Long actorId, String ip) {
        Council council = councils.findById(request.councilId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hội đồng"));
        CouncilMember assignment = members.findByCouncilIdAndUserIdAndProjectId(request.councilId(), actorId, request.projectId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Bạn không thuộc danh sách thành viên hội đồng được phân công đánh giá đề tài này"));

        CouncilProjectSummary summary = summaries.findById(new CouncilProjectId(request.councilId(), request.projectId()))
                .orElse(null);
        if (summary != null && summary.isFinalized()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Biên bản hội đồng đã chốt, không thể chỉnh sửa phiếu chấm");
        }

        List<AssessmentFormType> allowedForms = applicableFormsFor(council.getCouncilType(), assignment.getPosition());
        if (!allowedForms.contains(request.formType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Loại biểu mẫu " + request.formType() + " không phù hợp với vị trí " + assignment.getPosition()
                            + " trong hội đồng " + council.getCouncilType());
        }

        validateCriteriaBounds(request.formType(), request.scoreDetails(), request.totalScore());
        EvaluationResult resolvedResult = resolveAndValidateResultStatus(
                request.formType(), request.scoreDetails(), request.totalScore(), request.resultStatus());

        CouncilAssessment entity = assessments.findByCouncilIdAndProjectIdAndEvaluatorIdAndFormType(
                request.councilId(), request.projectId(), actorId, request.formType()).orElse(null);
        boolean created = entity == null;
        if (created) {
            entity = new CouncilAssessment();
            entity.initialize(request.councilId(), request.projectId(), actorId, request.formType(),
                    request.totalScore(), resolvedResult, request.scoreDetails(), clean(request.note()));
        } else {
            entity.updateEvaluation(request.totalScore(), resolvedResult, request.scoreDetails(), clean(request.note()));
        }
        CouncilAssessment saved = assessments.saveAndFlush(entity);
        audit.record(actorId, created ? "GUI_PHIEU_DANH_GIA" : "CAP_NHAT_PHIEU_DANH_GIA",
                "danh_gia_hoi_dong", saved.getId().toString(), ip,
                Map.of("id_hoi_dong", request.councilId(), "id_de_tai", request.projectId(),
                        "loai_bieu_mau", request.formType().name()));
        return toResponses(List.of(saved)).getFirst();
    }

    private void validateCriteriaBounds(AssessmentFormType formType, JsonNode scoreDetails, BigDecimal totalScore) {
        if ((formType == AssessmentFormType.BM06 || formType == AssessmentFormType.BM14) && totalScore == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phiếu chấm điểm " + formType + " bắt buộc có tổng điểm");
        }
        if (scoreDetails == null || !scoreDetails.isObject()) return;
        JsonNode criteria = forms.findById(formType.name()).map(FormCatalogEntry::getCriteria).orElse(null);
        if (criteria == null || !criteria.isArray()) return;
        for (JsonNode item : criteria) {
            String key = item.hasNonNull("ma") ? item.get("ma").stringValue(null) : null;
            if (key == null || !scoreDetails.has(key)) continue;
            JsonNode entry = scoreDetails.get(key);
            JsonNode scoreNode = entry.isObject() ? entry.get("diem") : entry;
            if (scoreNode != null && scoreNode.isNumber() && item.has("max")) {
                BigDecimal val = scoreNode.decimalValue();
                BigDecimal max = item.get("max").decimalValue();
                if (val.compareTo(BigDecimal.ZERO) < 0 || val.compareTo(max) > 0) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Điểm tiêu chí " + key + " (" + val + ") vượt ngoài khoảng cho phép [0, " + max + "]");
                }
            }
        }
    }

    /**
     * BM.06-QT.01-KHCN (Trang 21): Phê duyệt >= 55 điểm, trong đó không có tiêu chí nào dưới mức điểm tối thiểu.
     */
    private EvaluationResult resolveAndValidateResultStatus(AssessmentFormType formType, JsonNode scoreDetails,
                                                            BigDecimal totalScore, EvaluationResult requestedResult) {
        if (formType != AssessmentFormType.BM06) {
            return requestedResult;
        }
        String minViolation = findBm06MinimumViolation(scoreDetails);
        boolean belowPassTotal = totalScore == null || totalScore.compareTo(new BigDecimal("55")) < 0;
        if (minViolation != null) {
            if (requestedResult == EvaluationResult.DAT) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Theo quy định BM.06 (QT.01-KHCN), " + minViolation + " nên phiếu không đủ điều kiện xếp loại Đạt (Phê duyệt)");
            }
            return EvaluationResult.KHONG_DAT;
        }
        if (belowPassTotal) {
            if (requestedResult == EvaluationResult.DAT) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Theo quy định BM.06 (QT.01-KHCN), tổng điểm (" + totalScore + ") dưới 55 điểm nên không đủ điều kiện Phê duyệt");
            }
            return EvaluationResult.KHONG_DAT;
        }
        return requestedResult != null ? requestedResult : EvaluationResult.DAT;
    }

    private String findBm06MinimumViolation(JsonNode scoreDetails) {
        if (scoreDetails == null || !scoreDetails.isObject()) return null;
        JsonNode criteria = forms.findById(AssessmentFormType.BM06.name()).map(FormCatalogEntry::getCriteria).orElse(null);
        if (criteria == null || !criteria.isArray()) return null;
        for (JsonNode item : criteria) {
            String key = item.hasNonNull("ma") ? item.get("ma").stringValue(null) : null;
            if (key == null || !item.has("min") || !scoreDetails.has(key)) continue;
            JsonNode entry = scoreDetails.get(key);
            JsonNode scoreNode = entry.isObject() ? entry.get("diem") : entry;
            if (scoreNode != null && scoreNode.isNumber()) {
                BigDecimal val = scoreNode.decimalValue();
                BigDecimal min = item.get("min").decimalValue();
                if (val.compareTo(min) < 0) {
                    return "tiêu chí " + key + " đạt " + val + " điểm thấp hơn mức tối thiểu (" + min + " điểm)";
                }
            }
        }
        return null;
    }

    private List<AssessmentFormType> applicableFormsFor(CouncilType councilType, CouncilPosition position) {
        return switch (councilType) {
            case DANH_MUC -> List.of(AssessmentFormType.BM04);
            case TUYEN_CHON -> List.of(AssessmentFormType.BM06);
            case NGHIEM_THU -> (position == CouncilPosition.PHAN_BIEN_1 || position == CouncilPosition.PHAN_BIEN_2)
                    ? List.of(AssessmentFormType.BM14, AssessmentFormType.BM15)
                    : List.of(AssessmentFormType.BM14);
            case THANH_LY -> List.of(AssessmentFormType.BM18);
            case TIEN_DO -> List.of();
        };
    }

    private String clean(String v) { return v == null || v.isBlank() ? null : v.trim(); }

    private List<AssessmentResponse> toResponses(List<CouncilAssessment> list) {
        if (list.isEmpty()) return List.of();
        Map<Long, Council> councilMap = councils.findAllById(
                        list.stream().map(CouncilAssessment::getCouncilId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(Council::getId, Function.identity()));
        Map<Long, ResearchProject> projectMap = projects.findAllById(
                        list.stream().map(CouncilAssessment::getProjectId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        Map<Long, UserAccount> userMap = users.findAllById(
                        list.stream().map(CouncilAssessment::getEvaluatorId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(UserAccount::getId, Function.identity()));
        Map<String, CouncilPosition> positions = members.findByCouncilIdIn(councilMap.keySet()).stream()
                .collect(Collectors.toMap(
                        m -> m.getCouncilId() + ":" + m.getProjectId() + ":" + m.getUserId(),
                        CouncilMember::getPosition, (a, b) -> a));

        return list.stream().map(a -> {
            Council c = councilMap.get(a.getCouncilId());
            ResearchProject p = projectMap.get(a.getProjectId());
            UserAccount u = userMap.get(a.getEvaluatorId());
            CouncilPosition pos = positions.get(a.getCouncilId() + ":" + a.getProjectId() + ":" + a.getEvaluatorId());
            return new AssessmentResponse(
                    a.getId(), a.getCouncilId(), c == null ? "" : c.getCode(),
                    a.getProjectId(), p == null ? "" : p.getCode(), p == null ? "" : p.getTitle(),
                    a.getEvaluatorId(), u == null ? "—" : u.getFullName(), pos,
                    a.getFormType(), a.getTotalScore(), a.getResultStatus(),
                    a.getScoreDetails(), a.getNote(), a.getCreatedAt());
        }).toList();
    }
}
