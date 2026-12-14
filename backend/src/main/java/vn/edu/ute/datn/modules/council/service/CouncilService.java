package vn.edu.ute.datn.modules.council.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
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
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.assessment.entity.CouncilAssessment;
import vn.edu.ute.datn.modules.assessment.repository.CouncilAssessmentRepository;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;
import vn.edu.ute.datn.modules.configuration.repository.SystemConfigurationRepository;
import vn.edu.ute.datn.modules.council.dto.CouncilAssignmentRequest;
import vn.edu.ute.datn.modules.council.dto.CouncilRequest;
import vn.edu.ute.datn.modules.council.dto.CouncilResponse;
import vn.edu.ute.datn.modules.council.dto.CouncilSummaryRequest;
import vn.edu.ute.datn.modules.council.entity.Council;
import vn.edu.ute.datn.modules.council.entity.CouncilMember;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;
import vn.edu.ute.datn.modules.council.entity.CouncilProjectId;
import vn.edu.ute.datn.modules.council.entity.CouncilProjectSummary;
import vn.edu.ute.datn.modules.council.entity.CouncilStatus;
import vn.edu.ute.datn.modules.council.entity.CouncilType;
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;
import vn.edu.ute.datn.modules.council.repository.CouncilMemberRepository;
import vn.edu.ute.datn.modules.council.repository.CouncilProjectSummaryRepository;
import vn.edu.ute.datn.modules.council.repository.CouncilRepository;
import vn.edu.ute.datn.modules.document.entity.FormCatalogEntry;
import vn.edu.ute.datn.modules.document.repository.FormCatalogRepository;
import vn.edu.ute.datn.modules.project.entity.AcceptanceGrade;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class CouncilService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final CouncilRepository councils;
    private final CouncilMemberRepository members;
    private final CouncilProjectSummaryRepository summaries;
    private final CouncilAssessmentRepository assessments;
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;
    private final SystemConfigurationRepository configurations;
    private final FormCatalogRepository forms;
    private final ProjectAccessService access;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public CouncilService(CouncilRepository councils, CouncilMemberRepository members,
                          CouncilProjectSummaryRepository summaries, CouncilAssessmentRepository assessments,
                          ResearchProjectRepository projects, UserAccountRepository users,
                          SystemConfigurationRepository configurations, FormCatalogRepository forms,
                          ProjectAccessService access, JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.councils = councils;
        this.members = members;
        this.summaries = summaries;
        this.assessments = assessments;
        this.projects = projects;
        this.users = users;
        this.configurations = configurations;
        this.forms = forms;
        this.access = access;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<CouncilResponse> list(Long actorId, Set<String> roles) {
        List<Council> all = councils.findAllByOrderByCreatedAtDesc();
        if (all.isEmpty()) return List.of();
        List<CouncilResponse> full = toResponses(all);
        if (access.canViewAll(roles)) {
            return full;
        }
        String userDept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
        Set<Long> visibleProjectIds = access.listVisibleProjects(actorId, roles).stream()
                .map(ResearchProject::getId).collect(Collectors.toSet());
        return full.stream().filter(c -> {
            if (roles.contains("BCN_KHOA") && userDept != null && userDept.equals(c.departmentCode())) return true;
            boolean isMember = c.assignments().stream().anyMatch(a -> a.userId().equals(actorId));
            boolean hasVisibleProject = c.projectSummaries().stream().anyMatch(s -> visibleProjectIds.contains(s.projectId()));
            return isMember || hasVisibleProject;
        }).toList();
    }

    @Transactional
    public CouncilResponse create(CouncilRequest request, Long actorId, Set<String> roles, String ip) {
        if (!roles.contains("QLKH") && !roles.contains("BGH")) {
            if (roles.contains("BCN_KHOA") && request.councilType() == CouncilType.NGHIEM_THU) {
                String userDept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
                if (userDept == null || !userDept.equals(request.departmentCode().trim())) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN, "BCN Khoa chỉ được đề xuất hội đồng nghiệm thu thuộc đơn vị mình");
                }
            } else {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền tạo loại hội đồng này");
            }
        }
        CouncilStatus initialStatus = (!roles.contains("QLKH") && !roles.contains("BGH"))
                ? CouncilStatus.DE_XUAT : request.status();
        Council council = new Council();
        council.initialize(request.code().trim(), clean(request.name()), request.councilType(), request.decisionId(),
                request.departmentCode().trim(), clean(request.disciplineGroup()), initialStatus,
                request.meetingDate(), request.meetingTime(), clean(request.meetingLocation()), clean(request.note()));
        Council saved = councils.saveAndFlush(council);
        audit.record(actorId, "TAO_HOI_DONG", "hoi_dong", saved.getId().toString(), ip,
                Map.of("ma_hoi_dong", saved.getCode(), "loai_hoi_dong", saved.getCouncilType().name(),
                        "trang_thai", saved.getStatus().name()));
        return toResponses(List.of(saved)).getFirst();
    }

    @Transactional
    public CouncilResponse update(Long id, CouncilRequest request, Long actorId, String ip) {
        Council council = find(id);
        if (request.councilType() == CouncilType.NGHIEM_THU
                && council.getStatus() == CouncilStatus.DE_XUAT
                && request.status() == CouncilStatus.DA_CO_QUYET_DINH) {
            List<CouncilMember> allCouncilMembers = members.findByCouncilIdIn(List.of(id));
            Map<Long, List<CouncilMember>> byProject = allCouncilMembers.stream()
                    .collect(Collectors.groupingBy(CouncilMember::getProjectId));
            for (List<CouncilMember> projectMembers : byProject.values()) {
                validateAcceptanceCouncilComposition(projectMembers);
            }
        }
        council.update(clean(request.name()), request.councilType(), request.decisionId(),
                request.departmentCode().trim(), clean(request.disciplineGroup()), request.status(),
                request.meetingDate(), request.meetingTime(), clean(request.meetingLocation()), clean(request.note()));
        audit.record(actorId, "CAP_NHAT_HOI_DONG", "hoi_dong", id.toString(), ip,
                Map.of("ma_hoi_dong", council.getCode(), "trang_thai", council.getStatus().name()));
        return toResponses(List.of(council)).getFirst();
    }

    @Transactional
    public CouncilResponse addAssignment(Long councilId, CouncilAssignmentRequest request,
                                         Long actorId, Set<String> roles, String ip) {
        Council council = find(councilId);
        ResearchProject project = access.requireProject(request.projectId());
        authorizeAssignmentEditor(council, project, actorId, roles);
        validateProjectEligibleForCouncil(council.getCouncilType(), project);

        if (project.getPrincipalInvestigatorId().equals(request.userId())
                || projects.isProjectMember(project.getId(), request.userId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Thành viên hội đồng không được là chủ nhiệm hoặc thành viên tham gia đề tài đang chấm");
        }
        UserAccount evaluator = users.findById(request.userId())
                .filter(u -> u.getStatus() == AccountStatus.ACTIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người đánh giá đang hoạt động"));

        CouncilProjectId summaryId = new CouncilProjectId(councilId, project.getId());
        CouncilProjectSummary summary = summaries.findById(summaryId)
                .orElseGet(() -> summaries.save(new CouncilProjectSummary(councilId, project.getId())));
        if (summary.isFinalized()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Biên bản hội đồng của đề tài này đã chốt, không thể thay đổi phân công");
        }
        if (members.existsByCouncilIdAndUserIdAndProjectId(councilId, request.userId(), project.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Người dùng này đã được phân công chấm đề tài trong hội đồng");
        }
        if (request.position() != CouncilPosition.UY_VIEN
                && members.existsByCouncilIdAndProjectIdAndPosition(councilId, project.getId(), request.position())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Vị trí " + request.position() + " đã được phân công cho đề tài này trong hội đồng");
        }
        if (council.getCouncilType() == CouncilType.NGHIEM_THU) {
            List<CouncilMember> existingForProject = members.findByCouncilIdAndProjectId(councilId, project.getId());
            if (existingForProject.size() >= 7) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Theo quy định BM.11/BM.13 (QT.01-KHCN), Hội đồng nghiệm thu tối đa 07 thành viên cho một đề tài");
            }
            if (request.position() == CouncilPosition.THU_KY && !isScienceOfficeSecretary(evaluator)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Theo quy định BM.11/BM.13 (QT.01-KHCN), Ủy viên Thư ký hội đồng nghiệm thu phải là cán bộ thuộc Phòng QLKH&HTQT");
            }
        }
        members.saveAndFlush(new CouncilMember(councilId, evaluator.getId(), project.getId(), request.position()));
        audit.record(actorId, "PHAN_CONG_HOI_DONG", "thanh_vien_hoi_dong", councilId + ":" + project.getId(), ip,
                Map.of("id_hoi_dong", councilId, "id_de_tai", project.getId(),
                        "id_nguoi_dung", evaluator.getId(), "vi_tri", request.position().name()));
        return toResponses(List.of(council)).getFirst();
    }

    @Transactional
    public CouncilResponse removeAssignment(Long councilId, Long assignmentId, Long actorId, Set<String> roles, String ip) {
        Council council = find(councilId);
        CouncilMember assignment = members.findById(assignmentId)
                .filter(m -> m.getCouncilId().equals(councilId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phân công hội đồng"));
        ResearchProject project = access.requireProject(assignment.getProjectId());
        authorizeAssignmentEditor(council, project, actorId, roles);

        CouncilProjectSummary summary = summaries.findById(new CouncilProjectId(councilId, project.getId())).orElse(null);
        if (summary != null && summary.isFinalized()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Biên bản đã chốt, không thể xóa thành viên hội đồng");
        }
        if (assessments.existsByCouncilIdAndProjectIdAndEvaluatorId(councilId, project.getId(), assignment.getUserId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Thành viên này đã gửi phiếu đánh giá, không thể xóa phân công");
        }
        members.delete(assignment);
        members.flush();
        audit.record(actorId, "XOA_PHAN_CONG_HOI_DONG", "thanh_vien_hoi_dong", assignmentId.toString(), ip,
                Map.of("id_hoi_dong", councilId, "id_de_tai", project.getId(), "id_nguoi_dung", assignment.getUserId()));
        return toResponses(List.of(council)).getFirst();
    }

    @Transactional
    public CouncilResponse summarizeProject(Long councilId, Long projectId, CouncilSummaryRequest request,
                                            Long actorId, Set<String> roles, String ip) {
        Council council = find(councilId);
        ResearchProject project = access.requireProject(projectId);
        authorizeMinutesRecorder(councilId, projectId, actorId, roles);

        CouncilProjectSummary summary = summaries.findById(new CouncilProjectId(councilId, projectId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Đề tài chưa được gắn vào hội đồng này"));
        if (summary.isFinalized()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Biên bản đánh giá đề tài này đã được chốt trước đó");
        }

        List<CouncilMember> assignedMembers = members.findByCouncilIdAndProjectId(councilId, projectId);
        List<CouncilAssessment> ballots = assessments.findByCouncilIdAndProjectIdOrderByIdAsc(councilId, projectId);

        TallyResult tally = computeTally(council.getCouncilType(), assignedMembers.size(), ballots, request);
        EvaluationResult resolvedResult = request.result() != null ? request.result() : tally.suggestedResult();

        if (council.getCouncilType() == CouncilType.TUYEN_CHON && resolvedResult == EvaluationResult.DAT) {
            if (tally.floorViolation() != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Không đủ điều kiện phê duyệt tuyển chọn (BM.07): " + tally.floorViolation()
                                + " (quy định QT.01-KHCN yêu cầu >= 55 điểm và không có tiêu chí nào dưới mức điểm tối thiểu)");
            }
            BigDecimal passScore = configDecimal("diem_dat_tuyen_chon", "55");
            if (tally.finalAvg() != null && tally.finalAvg().compareTo(passScore) < 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Không đủ điều kiện phê duyệt tuyển chọn (BM.07): Điểm TB hợp lệ (" + tally.finalAvg() + ") dưới " + passScore + " điểm");
            }
        }

        if (request.finalizeResult() && council.getCouncilType() == CouncilType.NGHIEM_THU) {
            validateAcceptanceCouncilComposition(assignedMembers);
        }

        summary.updateMinutes(
                tally.presentCount(), tally.absentCount(), clean(request.guests()),
                tally.passVotes(), tally.failVotes(), tally.totalScore(), tally.totalScoreCount(),
                tally.initialAvg(), tally.validCount(), tally.invalidCount(), tally.validTotal(),
                tally.finalAvg(), resolvedResult, request.requiredRevisions(),
                clean(request.conclusion()), clean(request.liquidationReason()), request.recoveredBudget());

        if (request.finalizeResult()) {
            if (council.getCouncilType() != CouncilType.TIEN_DO && resolvedResult == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần có kết quả đánh giá hội đồng trước khi chốt biên bản");
            }
            summary.finalizeSummary(LocalDateTime.now(BUSINESS_ZONE));
            council.markMet();
            applyFinalizedOutcomeToProject(council, project, summary, actorId, ip);
        } else {
            audit.record(actorId, "CAP_NHAT_BIEN_BAN_HOI_DONG", "hoi_dong_de_tai", councilId + ":" + projectId, ip,
                    Map.of("ma_hoi_dong", council.getCode(), "ma_de_tai", project.getCode()));
        }
        return toResponses(List.of(council)).getFirst();
    }

    private void applyFinalizedOutcomeToProject(Council council, ResearchProject project,
                                                CouncilProjectSummary summary, Long actorId, String ip) {
        ProjectStatus previous = project.getStatus();
        String conclusionNote = summary.getConclusion() != null ? summary.getConclusion() : ("Theo biên bản hội đồng " + council.getCode());

        switch (council.getCouncilType()) {
            case DANH_MUC -> {
                recordMinutesDocument(project.getId(), "BM05", council, summary, actorId);
                if (summary.getResult() == EvaluationResult.DAT) {
                    project.transitionTo(ProjectStatus.LIST_APPROVED);
                    audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                            Map.of("tu", previous.name(), "den", ProjectStatus.LIST_APPROVED.name(),
                                    "ly_do", "Đạt tại HĐ xác định danh mục (BM05): " + conclusionNote));
                } else {
                    String reason = "Loại tại Bước 4 (HĐ xác định danh mục " + council.getCode() + "): " + conclusionNote;
                    project.markRejected(reason);
                    audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                            Map.of("tu", previous.name(), "den", ProjectStatus.REJECTED.name(), "ly_do", reason));
                }
            }
            case TUYEN_CHON -> {
                recordMinutesDocument(project.getId(), "BM07", council, summary, actorId);
                boolean passed = summary.getResult() == EvaluationResult.DAT;
                String rejectReason = passed ? null : ("Loại tại Bước 5 (HĐ tuyển chọn CNĐT " + council.getCode() + "): " + conclusionNote);
                project.recordSelectionResult(summary.getFinalAvgScore(), passed, rejectReason);
                audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                        Map.of("tu", previous.name(), "den", project.getStatus().name(),
                                "ly_do", passed ? ("Đạt tuyển chọn CNĐT (BM07): " + conclusionNote) : rejectReason));
            }
            case NGHIEM_THU -> {
                recordMinutesDocument(project.getId(), "BM16", council, summary, actorId);
                AcceptanceGrade grade = mapToAcceptanceGrade(summary.getResult());
                LocalDate evalDate = council.getMeetingDate() != null ? council.getMeetingDate() : LocalDate.now(BUSINESS_ZONE);
                project.recordAcceptanceEvaluation(summary.getFinalAvgScore(), grade, evalDate);
                audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                        Map.of("tu", previous.name(), "den", ProjectStatus.EVALUATED.name(),
                                "ly_do", "Hội đồng nghiệm thu đánh giá (" + grade.name() + "): " + conclusionNote));
            }
            case THANH_LY -> {
                recordMinutesDocument(project.getId(), "BM19", council, summary, actorId);
                ProjectStatus target = previous == ProjectStatus.CANCELLATION_REQUESTED
                        ? ProjectStatus.LIQUIDATED_EARLY : ProjectStatus.LIQUIDATED;
                project.transitionTo(target);
                LocalDate today = LocalDate.now(BUSINESS_ZONE);
                String liqNote = summary.getLiquidationReason() != null ? summary.getLiquidationReason() : conclusionNote;
                jdbc.update("update hop_dong set da_thanh_ly = 1, ngay_thanh_ly = coalesce(ngay_thanh_ly, ?), ghi_chu_thanh_ly = ? where id_de_tai = ?",
                        today, liqNote, project.getId());
                audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                        Map.of("tu", previous.name(), "den", target.name(),
                                "ly_do", "Biên bản HĐ thanh lý (BM19): " + liqNote));
            }
            case TIEN_DO -> {
                LocalDate meetingDate = council.getMeetingDate() != null ? council.getMeetingDate() : LocalDate.now(BUSINESS_ZONE);
                jdbc.update("""
                        insert into bao_cao_tien_do (id_de_tai, ngay_bao_cao, loai_bieu_mau, nguoi_lap, noi_dung_thuc_hien,
                            chi_phi_da_dung, id_hoi_dong, ngay_hop, dia_diem_hop, ket_luan, trang_thai)
                        values (?, ?, 'BM10', ?, ?, 0, ?, ?, ?, ?, 'APPROVED')
                        """, project.getId(), meetingDate, actorId,
                        "Kiểm tra tình hình thực hiện đề tài theo hội đồng " + council.getCode(),
                        council.getId(), meetingDate, council.getMeetingLocation(), conclusionNote);
                audit.record(actorId, "CHOT_BIEN_BAN_TIEN_DO", "hoi_dong_de_tai", council.getId() + ":" + project.getId(), ip,
                        Map.of("ma_hoi_dong", council.getCode(), "ma_de_tai", project.getCode(), "ket_luan", conclusionNote));
            }
        }
    }

    private void recordMinutesDocument(Long projectId, String formCode, Council council,
                                       CouncilProjectSummary summary, Long actorId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("ma_hoi_dong", council.getCode());
        payload.put("ten_hoi_dong", council.getName());
        payload.put("ngay_hop", council.getMeetingDate() == null ? null : council.getMeetingDate().toString());
        payload.put("ket_qua", summary.getResult());
        payload.put("diem_tb_cuoi_cung", summary.getFinalAvgScore());
        payload.put("so_phieu_dat", summary.getPassVoteCount());
        payload.put("so_phieu_khong_dat", summary.getFailVoteCount());
        payload.put("ket_luan_kien_nghi", summary.getConclusion());
        payload.put("noi_dung_sua_doi", summary.getRequiredRevisions());
        String content = objectMapper.writeValueAsString(payload);
        jdbc.update("update tai_lieu_du_an set trang_thai = 'SUPERSEDED' where id_de_tai = ? and ma_bieu_mau = ? and trang_thai in ('SUBMITTED', 'APPROVED')",
                projectId, formCode);
        Integer nextVer = jdbc.queryForObject("select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ?",
                Integer.class, projectId, formCode);
        List<Long> prev = jdbc.query("select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ? order by phien_ban desc limit 1",
                (rs, row) -> rs.getLong(1), projectId, formCode);
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, ?, ?, ?, 'APPROVED', ?, cast(? as json))",
                projectId, formCode, actorId, nextVer, prev.isEmpty() ? null : prev.getFirst(), content);
    }

    private TallyResult computeTally(CouncilType type, int assignedCount,
                                     List<CouncilAssessment> ballots, CouncilSummaryRequest req) {
        if (type == CouncilType.DANH_MUC) {
            List<CouncilAssessment> bm04 = ballots.stream().filter(b -> b.getFormType() == AssessmentFormType.BM04).toList();
            int pass = (int) bm04.stream().filter(b -> b.getResultStatus() == EvaluationResult.DAT).count();
            int fail = (int) bm04.stream().filter(b -> b.getResultStatus() == EvaluationResult.KHONG_DAT).count();
            int present = req.presentMemberCount() != null ? req.presentMemberCount() : (bm04.isEmpty() ? assignedCount : bm04.size());
            int absent = req.absentMemberCount() != null ? req.absentMemberCount() : Math.max(0, assignedCount - present);
            EvaluationResult suggested = (present > 0 && !bm04.isEmpty())
                    ? ((pass * 3 > present * 2) ? EvaluationResult.DAT : EvaluationResult.KHONG_DAT)
                    : null;
            return new TallyResult(present, absent, pass, fail, null, null, null, null, null, null, null, suggested, null);
        }

        if (type == CouncilType.TUYEN_CHON || type == CouncilType.NGHIEM_THU) {
            AssessmentFormType targetForm = type == CouncilType.TUYEN_CHON ? AssessmentFormType.BM06 : AssessmentFormType.BM14;
            List<CouncilAssessment> scoredBallots = ballots.stream()
                    .filter(b -> b.getFormType() == targetForm && b.getTotalScore() != null)
                    .toList();
            int present = req.presentMemberCount() != null ? req.presentMemberCount() : (scoredBallots.isEmpty() ? assignedCount : scoredBallots.size());
            int absent = req.absentMemberCount() != null ? req.absentMemberCount() : Math.max(0, assignedCount - present);
            if (scoredBallots.isEmpty()) {
                return new TallyResult(present, absent, null, null, null, 0, null, 0, 0, null, null, null, null);
            }
            BigDecimal sum = scoredBallots.stream().map(CouncilAssessment::getTotalScore).reduce(BigDecimal.ZERO, BigDecimal::add);
            int count = scoredBallots.size();
            BigDecimal initialAvg = sum.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
            BigDecimal maxDev = configDecimal("do_lech_diem_khong_hop_le", "20");
            List<CouncilAssessment> validBallots = scoredBallots.stream()
                    .filter(b -> b.getTotalScore().subtract(initialAvg).abs().compareTo(maxDev) <= 0)
                    .toList();
            int validCount = validBallots.size();
            int invalidCount = count - validCount;
            BigDecimal validSum = validBallots.stream().map(CouncilAssessment::getTotalScore).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal finalAvg = validCount > 0
                    ? validSum.divide(BigDecimal.valueOf(validCount), 2, RoundingMode.HALF_UP)
                    : initialAvg;

            EvaluationResult suggested;
            String floorViolation = null;
            if (type == CouncilType.TUYEN_CHON) {
                BigDecimal passScore = configDecimal("diem_dat_tuyen_chon", "55");
                floorViolation = findBm06CriterionFloorViolation(validBallots);
                suggested = (finalAvg.compareTo(passScore) >= 0 && floorViolation == null)
                        ? EvaluationResult.DAT : EvaluationResult.KHONG_DAT;
            } else {
                suggested = gradeAcceptanceScore(finalAvg);
            }
            return new TallyResult(present, absent, null, null, sum, count, initialAvg,
                    validCount, invalidCount, validSum, finalAvg, suggested, floorViolation);
        }

        int present = req.presentMemberCount() != null ? req.presentMemberCount() : assignedCount;
        int absent = req.absentMemberCount() != null ? req.absentMemberCount() : Math.max(0, assignedCount - present);
        return new TallyResult(present, absent, null, null, null, null, null, null, null, null, null, null, null);
    }

    /**
     * BM.06/BM.07 (Trang 21–22): Kiểm tra các phiếu BM06 hợp lệ không có tiêu chí nào dưới điểm tối thiểu.
     */
    private String findBm06CriterionFloorViolation(List<CouncilAssessment> validBallots) {
        if (validBallots.isEmpty()) return null;
        JsonNode criteria = forms.findById(AssessmentFormType.BM06.name()).map(FormCatalogEntry::getCriteria).orElse(null);
        if (criteria == null || !criteria.isArray()) return null;
        for (CouncilAssessment ballot : validBallots) {
            JsonNode details = ballot.getScoreDetails();
            if (details == null || !details.isObject()) continue;
            for (JsonNode item : criteria) {
                String key = item.hasNonNull("ma") ? item.get("ma").stringValue(null) : null;
                if (key == null || !item.has("min") || !details.has(key)) continue;
                JsonNode entry = details.get(key);
                JsonNode scoreNode = entry.isObject() ? entry.get("diem") : entry;
                if (scoreNode != null && scoreNode.isNumber()) {
                    BigDecimal val = scoreNode.decimalValue();
                    BigDecimal min = item.get("min").decimalValue();
                    if (val.compareTo(min) < 0) {
                        return "phiếu hợp lệ có tiêu chí " + key + " đạt " + val + " điểm < mức tối thiểu (" + min + " điểm)";
                    }
                }
            }
        }
        return null;
    }

    /**
     * BM.11 Mục 7 (Trang 26) & BM.13 (Trang 29):
     * Hội đồng nghiệm thu 05–07 thành viên: 01 Chủ tịch, 02 Phản biện (>= 01 Phản biện ngoài Trường ĐHSPKT),
     * các Ủy viên, 01 Ủy viên Thư ký thuộc P.QLKH&HTQT.
     */
    private void validateAcceptanceCouncilComposition(List<CouncilMember> projectMembers) {
        int size = projectMembers.size();
        if (size < 5 || size > 7) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Theo quy định BM.11/BM.13 (QT.01-KHCN), Hội đồng nghiệm thu phải có từ 05 đến 07 thành viên (hiện phân công " + size + " thành viên)");
        }
        Map<Long, UserAccount> userMap = users.findAllById(
                        projectMembers.stream().map(CouncilMember::getUserId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(UserAccount::getId, Function.identity()));

        long chairCount = projectMembers.stream().filter(m -> m.getPosition() == CouncilPosition.CHU_TICH).count();
        if (chairCount != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Theo quy định BM.11/BM.13 (QT.01-KHCN), Hội đồng nghiệm thu bắt buộc có đúng 01 Chủ tịch hội đồng");
        }

        List<CouncilMember> secretaries = projectMembers.stream()
                .filter(m -> m.getPosition() == CouncilPosition.THU_KY).toList();
        if (secretaries.size() != 1 || !isScienceOfficeSecretary(userMap.get(secretaries.getFirst().getUserId()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Theo quy định BM.11/BM.13 (QT.01-KHCN), Hội đồng nghiệm thu bắt buộc có 01 Ủy viên Thư ký thuộc Phòng QLKH&HTQT");
        }

        List<CouncilMember> reviewers = projectMembers.stream()
                .filter(m -> m.getPosition() == CouncilPosition.PHAN_BIEN_1 || m.getPosition() == CouncilPosition.PHAN_BIEN_2)
                .toList();
        boolean hasExternalReviewer = reviewers.stream()
                .map(m -> userMap.get(m.getUserId()))
                .anyMatch(u -> u != null && u.isExternal());
        if (reviewers.size() != 2 || !hasExternalReviewer) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Theo quy định BM.11/BM.13 (QT.01-KHCN), Hội đồng nghiệm thu bắt buộc có đủ 02 Ủy viên Phản biện, trong đó ít nhất 01 Phản biện ngoài Trường ĐHSPKT");
        }
    }

    private boolean isScienceOfficeSecretary(UserAccount user) {
        if (user == null || user.isExternal()) return false;
        if ("QLKH".equalsIgnoreCase(user.getDepartmentCode())) return true;
        List<String> roleCodes = users.findRoleCodes(user.getId());
        return roleCodes != null && roleCodes.contains("QLKH");
    }

    private EvaluationResult gradeAcceptanceScore(BigDecimal score) {
        if (score.compareTo(configDecimal("xep_loai_xuat_sac_tu", "95")) >= 0) return EvaluationResult.EXCELLENT;
        if (score.compareTo(configDecimal("xep_loai_tot_tu", "85")) >= 0) return EvaluationResult.GOOD;
        if (score.compareTo(configDecimal("xep_loai_kha_tu", "70")) >= 0) return EvaluationResult.FAIR;
        if (score.compareTo(configDecimal("xep_loai_dat_tu", "50")) >= 0) return EvaluationResult.AVERAGE;
        return EvaluationResult.KHONG_DAT;
    }

    private AcceptanceGrade mapToAcceptanceGrade(EvaluationResult result) {
        if (result == null || result == EvaluationResult.KHONG_DAT) return AcceptanceGrade.KHONG_DAT;
        return switch (result) {
            case EXCELLENT -> AcceptanceGrade.EXCELLENT;
            case GOOD -> AcceptanceGrade.GOOD;
            case FAIR -> AcceptanceGrade.FAIR;
            case AVERAGE, DAT -> AcceptanceGrade.AVERAGE;
            case KHONG_DAT -> AcceptanceGrade.KHONG_DAT;
        };
    }

    private BigDecimal configDecimal(String key, String fallback) {
        return configurations.findById(key)
                .map(SystemConfiguration::getValue)
                .map(v -> {
                    try { return new BigDecimal(v.trim()); } catch (Exception ex) { return new BigDecimal(fallback); }
                })
                .orElseGet(() -> new BigDecimal(fallback));
    }

    private void validateProjectEligibleForCouncil(CouncilType type, ResearchProject project) {
        ProjectStatus st = project.getStatus();
        boolean ok = switch (type) {
            case DANH_MUC -> st == ProjectStatus.SCREENED;
            case TUYEN_CHON -> st == ProjectStatus.PRELIMINARY_SUBMITTED || st == ProjectStatus.LIST_APPROVED;
            case TIEN_DO -> st == ProjectStatus.IN_PROGRESS || st == ProjectStatus.MODIFICATION_REQUESTED;
            case NGHIEM_THU -> st == ProjectStatus.ACCEPTANCE_REQUESTED;
            case THANH_LY -> st == ProjectStatus.CANCELLATION_REQUESTED || st == ProjectStatus.EVALUATED
                    || st == ProjectStatus.IN_PROGRESS || st == ProjectStatus.REVISION_REQUIRED;
        };
        if (!ok) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Trạng thái đề tài hiện tại (" + st + ") không phù hợp để đưa vào hội đồng " + type);
        }
    }

    private void authorizeAssignmentEditor(Council council, ResearchProject project, Long actorId, Set<String> roles) {
        if (roles.contains("QLKH") || roles.contains("BGH")) return;
        if (roles.contains("BCN_KHOA") && council.getCouncilType() == CouncilType.NGHIEM_THU
                && council.getStatus() == CouncilStatus.DE_XUAT) {
            String dept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
            if (dept != null && dept.equals(council.getDepartmentCode()) && dept.equals(project.getDepartmentCode())) {
                return;
            }
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền phân công thành viên cho hội đồng này");
    }

    private void authorizeMinutesRecorder(Long councilId, Long projectId, Long actorId, Set<String> roles) {
        if (roles.contains("QLKH")) return;
        boolean chairOrSecretary = members.findByCouncilIdAndUserIdAndProjectId(councilId, actorId, projectId)
                .map(m -> m.getPosition() == CouncilPosition.CHU_TICH || m.getPosition() == CouncilPosition.THU_KY)
                .orElse(false);
        if (!chairOrSecretary) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Chỉ P.QLKH&HTQT, Chủ tịch hoặc Thư ký hội đồng của đề tài này được tổng hợp và chốt biên bản");
        }
    }

    private Council find(Long id) {
        return councils.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hội đồng"));
    }

    private String clean(String v) { return v == null || v.isBlank() ? null : v.trim(); }

    private List<CouncilResponse> toResponses(List<Council> list) {
        List<Long> ids = list.stream().map(Council::getId).toList();
        List<CouncilMember> allMembers = members.findByCouncilIdIn(ids);
        List<CouncilProjectSummary> allSummaries = summaries.findByCouncilIds(ids);

        Set<Long> projectIds = allSummaries.stream().map(s -> s.getId().getProjectId()).collect(Collectors.toSet());
        allMembers.forEach(m -> projectIds.add(m.getProjectId()));
        Map<Long, ResearchProject> projectMap = projectIds.isEmpty() ? Map.of()
                : projects.findAllById(projectIds).stream().collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        Map<Long, UserAccount> userMap = allMembers.isEmpty() ? Map.of()
                : users.findAllById(allMembers.stream().map(CouncilMember::getUserId).collect(Collectors.toSet()))
                        .stream().collect(Collectors.toMap(UserAccount::getId, Function.identity()));

        Map<Long, List<CouncilMember>> membersByCouncil = allMembers.stream().collect(Collectors.groupingBy(CouncilMember::getCouncilId));
        Map<Long, List<CouncilProjectSummary>> summariesByCouncil = allSummaries.stream()
                .collect(Collectors.groupingBy(s -> s.getId().getCouncilId()));

        return list.stream().map(c -> {
            List<CouncilResponse.AssignmentItem> assignmentItems = membersByCouncil.getOrDefault(c.getId(), List.of()).stream()
                    .map(m -> {
                        ResearchProject p = projectMap.get(m.getProjectId());
                        UserAccount u = userMap.get(m.getUserId());
                        return new CouncilResponse.AssignmentItem(
                                m.getId(), m.getProjectId(),
                                p == null ? "" : p.getCode(), p == null ? "" : p.getTitle(),
                                m.getUserId(), u == null ? "—" : u.getFullName(),
                                u != null && u.isExternal(), u == null ? null : u.getWorkplace(),
                                m.getPosition());
                    }).toList();

            List<CouncilResponse.ProjectSummaryItem> summaryItems = summariesByCouncil.getOrDefault(c.getId(), List.of()).stream()
                    .map(s -> {
                        ResearchProject p = projectMap.get(s.getId().getProjectId());
                        return new CouncilResponse.ProjectSummaryItem(
                                s.getId().getProjectId(),
                                p == null ? "" : p.getCode(), p == null ? "" : p.getTitle(),
                                p == null ? null : p.getStatus(),
                                s.getPresentMemberCount(), s.getAbsentMemberCount(), s.getGuests(),
                                s.getPassVoteCount(), s.getFailVoteCount(), s.getTotalScore(),
                                s.getTotalScoreCount(), s.getInitialAvgScore(), s.getValidScoreCount(),
                                s.getInvalidScoreCount(), s.getValidTotalScore(), s.getFinalAvgScore(),
                                s.getResult(), s.getRequiredRevisions(), s.getConclusion(),
                                s.getLiquidationReason(), s.getRecoveredBudget(),
                                s.isFinalized(), s.getFinalizedAt());
                    }).toList();

            return new CouncilResponse(c.getId(), c.getCode(), c.getName(), c.getCouncilType(), c.getDecisionId(),
                    c.getDepartmentCode(), c.getDisciplineGroup(), c.getStatus(), c.getMeetingDate(),
                    c.getMeetingTime(), c.getMeetingLocation(), c.getNote(), assignmentItems, summaryItems, c.getCreatedAt());
        }).toList();
    }

    private record TallyResult(
            Integer presentCount, Integer absentCount, Integer passVotes, Integer failVotes,
            BigDecimal totalScore, Integer totalScoreCount, BigDecimal initialAvg,
            Integer validCount, Integer invalidCount, BigDecimal validTotal,
            BigDecimal finalAvg, EvaluationResult suggestedResult, String floorViolation) { }
}
