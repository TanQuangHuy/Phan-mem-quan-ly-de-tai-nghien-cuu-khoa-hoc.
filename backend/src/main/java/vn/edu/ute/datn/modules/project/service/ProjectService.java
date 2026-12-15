package vn.edu.ute.datn.modules.project.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.project.dto.HandoverConfirmationRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectDescriptionRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectResponse;
import vn.edu.ute.datn.modules.project.dto.ScreeningRequest;
import vn.edu.ute.datn.modules.project.entity.AcceptanceGrade;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.entity.ResearchType;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.registration.entity.RegistrationPeriod;
import vn.edu.ute.datn.modules.registration.repository.RegistrationPeriodRepository;
import vn.edu.ute.datn.modules.user.entity.SystemRole;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class ProjectService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private final ResearchProjectRepository projects;
    private final RegistrationPeriodRepository periods;
    private final UserAccountRepository users;
    private final ProjectAccessService access;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public ProjectService(ResearchProjectRepository projects, RegistrationPeriodRepository periods,
                          UserAccountRepository users, ProjectAccessService access,
                          JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.projects = projects;
        this.periods = periods;
        this.users = users;
        this.access = access;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> list(Long actorId, Set<String> roles) {
        List<ResearchProject> results = access.listVisibleProjects(actorId, roles);
        return toResponses(results);
    }

    @Transactional(readOnly = true)
    public ProjectResponse get(Long id, Long actorId, Set<String> roles) {
        ResearchProject project = access.requireViewableProject(id, actorId, roles);
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse create(ProjectRequest request, Long actorId, String ip) {
        List<String> roleCodes = users.findRoleCodes(actorId);
        if (!roleCodes.contains(SystemRole.GIANG_VIEN.name()) && !roleCodes.contains(SystemRole.SINH_VIEN.name())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ giảng viên hoặc sinh viên được tạo đề xuất đề tài");
        }
        RegistrationPeriod period = requireOpenPeriod(request.registrationPeriodId());
        ResearchProject project = new ResearchProject();
        project.initialize("TMP-" + UUID.randomUUID(), request.title().trim(), request.researchField().trim(), request.researchType(),
                request.durationMonths(), request.proposedBudget(), period.getId(), request.departmentCode().trim(), actorId,
                clean(request.urgency()), clean(request.objectives()), clean(request.mainContent()),
                clean(request.expectedResults()), clean(request.expectedImpact()), request.proposalDetails());
        ResearchProject saved = projects.saveAndFlush(project);
        String code = String.format(Locale.ROOT, "NCKH-%d-%04d", period.getStartDate().getYear(), saved.getId());
        saved.setCode(code);
        projects.flush();
        jdbc.update("insert into thanh_vien_de_tai (id_de_tai, id_nguoi_dung, vai_tro_thanh_vien, so_ngay_lam_viec) values (?, ?, 'CHU_NHIEM', 0)",
                saved.getId(), actorId);
        saveDraftForm(saved.getId(), "BM01", actorId, serializeBm01(saved));
        audit.record(actorId, "TAO_DE_TAI", "de_tai", saved.getId().toString(), ip,
                Map.of("ma_de_tai", code, "trang_thai", ProjectStatus.DRAFT.name()));
        return toResponses(List.of(saved)).getFirst();
    }

    @Transactional
    public ProjectResponse updateDraft(Long id, ProjectRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        access.requireOwner(project, actorId);
        if (project.getStatus() != ProjectStatus.DRAFT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ được chỉnh sửa đề tài ở trạng thái nháp");
        }
        RegistrationPeriod period = requirePeriod(request.registrationPeriodId());
        project.updateDraft(request.title().trim(), request.researchField().trim(), request.researchType(),
                request.durationMonths(), request.proposedBudget(), period.getId(), request.departmentCode().trim(),
                clean(request.urgency()), clean(request.objectives()), clean(request.mainContent()),
                clean(request.expectedResults()), clean(request.expectedImpact()), request.proposalDetails());
        saveDraftForm(project.getId(), "BM01", actorId, serializeBm01(project));
        audit.record(actorId, "CAP_NHAT_DE_TAI", "de_tai", id.toString(), ip, Map.of("ma_de_tai", project.getCode()));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse submit(Long id, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        access.requireOwner(project, actorId);
        if (project.getStatus() != ProjectStatus.DRAFT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài không còn ở trạng thái nháp");
        }
        requireOpenPeriod(project.getRegistrationPeriodId());
        if (project.getResearchType() == ResearchType.UNG_DUNG && !hasActiveForm(id, "BM02")) {
            // Note: Step 2 BR-01 requires BM02 for applied research before/during faculty submission;
            // allow submitting BM01 or pre-attaching BM02, and remind/check at screening if missing.
        }
        project.submit(LocalDateTime.now(BUSINESS_ZONE));
        submitFormVersion(project.getId(), "BM01", actorId, serializeBm01(project));
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", ProjectStatus.DRAFT.name(), "den", ProjectStatus.PROPOSED.name(), "ly_do", "Chủ nhiệm nộp đề xuất BM01"));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse returnProposal(Long id, ScreeningRequest request, Long actorId, Set<String> roles, String ip) {
        ResearchProject project = access.requireProject(id);
        access.requireDepartmentManagerOrQlkh(project, actorId, roles);
        if (project.getStatus() != ProjectStatus.PROPOSED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ đề xuất ở trạng thái PROPOSED mới được trả về chỉnh sửa");
        }
        String reason = request.reason().trim();
        project.returnToDraft(reason);
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", ProjectStatus.PROPOSED.name(), "den", ProjectStatus.DRAFT.name(), "ly_do", reason));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse markScreened(Long id, ScreeningRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        if (project.getStatus() != ProjectStatus.PROPOSED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ đề xuất đã nộp mới được xác nhận kiểm tra");
        }
        if (project.getResearchType() == ResearchType.UNG_DUNG && !hasActiveForm(id, "BM02")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đề tài nghiên cứu ứng dụng bắt buộc phải nộp kèm BM02 (Giấy xác nhận phối hợp và sử dụng sản phẩm) trước khi qua bước kiểm tra");
        }
        project.markScreened();
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", ProjectStatus.PROPOSED.name(), "den", ProjectStatus.SCREENED.name(), "ly_do", request.reason().trim()));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse submitDescription(Long id, ProjectDescriptionRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        access.requireOwner(project, actorId);
        ProjectStatus current = project.getStatus();
        if (current != ProjectStatus.LIST_APPROVED && current != ProjectStatus.PRELIMINARY_SUBMITTED
                && current != ProjectStatus.SELECTION_APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ được nộp thuyết minh BM24 khi đề tài đã được duyệt danh mục hoặc sau tuyển chọn");
        }
        String stage = current == ProjectStatus.SELECTION_APPROVED ? "HOAN_CHINH" : "DU_TUYEN";
        BigDecimal targetBudget = request.proposedBudget() != null ? request.proposedBudget() : project.getProposedBudget();
        validateBm24TenBudgetItems(request.proposalDetails(), targetBudget);
        project.updateDescription(request.researchType(), request.durationMonths(), request.proposedBudget(),
                clean(request.urgency()), clean(request.objectives()), clean(request.mainContent()),
                clean(request.expectedResults()), clean(request.expectedImpact()), request.proposalDetails());
        submitFormVersion(project.getId(), "BM24", actorId, serializeBm24(project, stage));
        if (current == ProjectStatus.LIST_APPROVED) {
            project.transitionTo(ProjectStatus.PRELIMINARY_SUBMITTED);
            audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                    Map.of("tu", ProjectStatus.LIST_APPROVED.name(), "den", ProjectStatus.PRELIMINARY_SUBMITTED.name(),
                            "ly_do", "Chủ nhiệm nộp thuyết minh dự tuyển BM24"));
        } else {
            audit.record(actorId, "NOP_THUYET_MINH_BM24", "de_tai", id.toString(), ip,
                    Map.of("ma_de_tai", project.getCode(), "giai_doan", stage));
        }
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse startImplementation(Long id, Long actorId, Set<String> roles, String ip) {
        ResearchProject project = access.requireProject(id);
        if (!roles.contains("QLKH") && !project.getPrincipalInvestigatorId().equals(actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ chủ nhiệm đề tài hoặc P.QLKH&HTQT được xác nhận triển khai đề tài");
        }
        if (project.getStatus() != ProjectStatus.CONTRACT_SIGNED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài phải ở trạng thái đã ký hợp đồng (CONTRACT_SIGNED) trước khi triển khai");
        }
        project.transitionTo(ProjectStatus.IN_PROGRESS);
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", ProjectStatus.CONTRACT_SIGNED.name(), "den", ProjectStatus.IN_PROGRESS.name(),
                        "ly_do", "Bắt đầu triển khai thực hiện đề tài theo hợp đồng"));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse requestAcceptance(Long id, ScreeningRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        access.requireOwner(project, actorId);
        if (project.getStatus() != ProjectStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ đề tài đang thực hiện (IN_PROGRESS) mới được gửi đề nghị nghiệm thu");
        }
        if (!hasActiveForm(id, "BM11") || !hasActiveForm(id, "BM25")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cần nộp đủ BM11 (Đề nghị nghiệm thu) và BM25 (Báo cáo tổng kết đề tài) trong hồ sơ tài liệu trước khi gửi yêu cầu nghiệm thu");
        }
        project.transitionTo(ProjectStatus.ACCEPTANCE_REQUESTED);
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", ProjectStatus.IN_PROGRESS.name(), "den", ProjectStatus.ACCEPTANCE_REQUESTED.name(),
                        "ly_do", request.reason().trim()));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse requireRevision(Long id, ScreeningRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        if (project.getStatus() != ProjectStatus.EVALUATED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ đề tài vừa được hội đồng nghiệm thu đánh giá mới chuyển sang yêu cầu chỉnh sửa");
        }
        if (project.getAcceptanceGrade() == AcceptanceGrade.KHONG_DAT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài nghiệm thu không đạt chuyển sang thủ tục thanh lý, không yêu cầu hoàn thiện sau nghiệm thu");
        }
        project.transitionTo(ProjectStatus.REVISION_REQUIRED);
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", ProjectStatus.EVALUATED.name(), "den", ProjectStatus.REVISION_REQUIRED.name(),
                        "ly_do", request.reason().trim()));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse confirmHandover(Long id, HandoverConfirmationRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        ProjectStatus previous = project.getStatus();
        if (previous != ProjectStatus.EVALUATED && previous != ProjectStatus.REVISION_REQUIRED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài chưa ở bước hoàn thiện và bàn giao sau nghiệm thu");
        }
        if (project.getAcceptanceGrade() == AcceptanceGrade.KHONG_DAT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài đánh giá không đạt phải thực hiện qua hội đồng thanh lý");
        }
        if (!hasActiveForm(id, "BM12")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cần có BM12 (Biên bản bàn giao sản phẩm) trong hồ sơ trước khi xác nhận bàn giao");
        }
        if (previous == ProjectStatus.REVISION_REQUIRED && !hasActiveForm(id, "BM23")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài yêu cầu chỉnh sửa cần nộp BM23 (Báo cáo giải trình hoàn thiện hồ sơ) trước khi xác nhận bàn giao");
        }
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        String certNo = request.completionCertificateNo().trim();
        project.confirmHandoverAndLiquidate(certNo);
        submitFormVersion(id, "BM20", actorId, objectMapper.writeValueAsString(Map.of(
                "so_xac_nhan_hoan_thanh", certNo,
                "ngay_xac_nhan", today.toString(),
                "ghi_chu", request.note().trim())));
        jdbc.update("update hop_dong set da_thanh_ly = 1, ngay_thanh_ly = coalesce(ngay_thanh_ly, ?), ghi_chu_thanh_ly = coalesce(ghi_chu_thanh_ly, ?) where id_de_tai = ?",
                today, request.note().trim(), id);
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                Map.of("tu", previous.name(), "den", ProjectStatus.LIQUIDATED.name(),
                        "ly_do", "Hoàn thiện bàn giao sản phẩm, cấp BM20 (" + certNo + ") và thanh lý hợp đồng"));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse settleFinance(Long id, ScreeningRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        if (project.isFinanciallySettled()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài này đã được xác nhận quyết toán kinh phí");
        }
        Set<ProjectStatus> allowed = Set.of(ProjectStatus.EVALUATED, ProjectStatus.REVISION_REQUIRED,
                ProjectStatus.LIQUIDATED, ProjectStatus.LIQUIDATED_EARLY);
        if (!allowed.contains(project.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ quyết toán đề tài đã qua bước nghiệm thu hoặc thanh lý");
        }
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        project.markFinanciallySettled(today);
        audit.record(actorId, "QUYET_TOAN_KINH_PHI", "de_tai", id.toString(), ip,
                Map.of("ma_de_tai", project.getCode(), "ngay_quyet_toan", today.toString(), "ly_do", request.reason().trim()));
        return toResponses(List.of(project)).getFirst();
    }

    @Transactional
    public ProjectResponse archive(Long id, ScreeningRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(id);
        if (project.isArchived()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hồ sơ đề tài này đã được đóng và lưu trữ");
        }
        ProjectStatus previous = project.getStatus();
        if (previous != ProjectStatus.LIQUIDATED && previous != ProjectStatus.LIQUIDATED_EARLY
                && previous != ProjectStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ đóng và lưu trữ hồ sơ khi đề tài đã hoàn tất bàn giao/thanh lý hoặc đã kết thúc xét duyệt (bị loại)");
        }
        boolean passedAcceptance = previous == ProjectStatus.LIQUIDATED
                && project.getAcceptanceGrade() != null
                && project.getAcceptanceGrade() != AcceptanceGrade.KHONG_DAT;
        if (passedAcceptance && !project.isFinanciallySettled()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đề tài nghiệm thu đạt cần được P.KH-TC xác nhận quyết toán kinh phí (Bước 13) trước khi đóng hồ sơ hoàn tất");
        }
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        project.archiveDossier(today, passedAcceptance);
        if (passedAcceptance) {
            audit.record(actorId, "DOI_TRANG_THAI", "de_tai", id.toString(), ip,
                    Map.of("tu", previous.name(), "den", ProjectStatus.COMPLETED.name(),
                            "ly_do", "Lưu trữ hồ sơ và hoàn tất quy trình quản lý đề tài: " + request.reason().trim()));
        } else {
            audit.record(actorId, "DONG_HO_SO_LUU_TRU", "de_tai", id.toString(), ip,
                    Map.of("trang_thai", previous.name(), "ngay_dong_ho_so", today.toString(), "ly_do", request.reason().trim()));
        }
        return toResponses(List.of(project)).getFirst();
    }

    private boolean hasActiveForm(Long projectId, String formCode) {
        Integer count = jdbc.queryForObject(
                "select count(*) from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ? and trang_thai in ('SUBMITTED', 'APPROVED')",
                Integer.class, projectId, formCode);
        return count != null && count > 0;
    }

    private RegistrationPeriod requireOpenPeriod(Long id) {
        RegistrationPeriod period = requirePeriod(id);
        if (!period.isOpen()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Đợt đăng ký đã đóng");
        return period;
    }

    private RegistrationPeriod requirePeriod(Long id) {
        return periods.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đợt đăng ký"));
    }

    private String clean(String value) { return value == null || value.isBlank() ? null : value.trim(); }

    /**
     * BM.24 Mục 19 (Trang 47–48): Nếu có bảng dự toán chi tiết 10 khoản mục thì không khoản nào âm
     * và tổng cộng 10 khoản mục phải khớp với tổng kinh phí dự toán đề tài.
     */
    private void validateBm24TenBudgetItems(JsonNode proposalDetails, BigDecimal expectedTotal) {
        if (proposalDetails == null || !proposalDetails.isObject()) return;
        JsonNode items = proposalDetails.get("du_toan_kinh_phi_10_khoan");
        if (items == null || !items.isArray() || items.isEmpty()) return;
        BigDecimal sum = BigDecimal.ZERO;
        for (JsonNode item : items) {
            if (item == null || !item.isObject()) continue;
            JsonNode valNode = item.get("kinh_phi_vnd");
            if (valNode != null && valNode.isNumber()) {
                BigDecimal amount = valNode.decimalValue();
                if (amount.compareTo(BigDecimal.ZERO) < 0) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Khoản mục kinh phí trong thuyết minh BM.24 không được nhỏ hơn 0");
                }
                sum = sum.add(amount);
            }
        }
        if (expectedTotal != null && sum.compareTo(expectedTotal) != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tổng cộng bảng dự toán 10 khoản mục BM.24 (" + sum.toPlainString()
                            + " VNĐ) phải khớp với tổng kinh phí đề xuất (" + expectedTotal.toPlainString() + " VNĐ)");
        }
    }

    private void saveDraftForm(Long projectId, String formCode, Long actorId, String content) {
        List<Long> drafts = jdbc.query(
                "select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ? and trang_thai = 'DRAFT' order by phien_ban desc limit 1",
                (result, row) -> result.getLong(1), projectId, formCode);
        if (!drafts.isEmpty()) {
            jdbc.update("update tai_lieu_du_an set noi_dung = cast(? as json) where id_tai_lieu = ?", content, drafts.getFirst());
            return;
        }
        createFormVersion(projectId, formCode, actorId, content, "DRAFT");
    }

    private void submitFormVersion(Long projectId, String formCode, Long actorId, String content) {
        jdbc.update("update tai_lieu_du_an set trang_thai = 'SUPERSEDED' where id_de_tai = ? and ma_bieu_mau = ? and trang_thai in ('SUBMITTED', 'APPROVED')",
                projectId, formCode);
        List<Long> drafts = jdbc.query(
                "select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ? and trang_thai = 'DRAFT' order by phien_ban desc limit 1",
                (result, row) -> result.getLong(1), projectId, formCode);
        if (!drafts.isEmpty()) {
            jdbc.update("update tai_lieu_du_an set noi_dung = cast(? as json), trang_thai = 'SUBMITTED' where id_tai_lieu = ?",
                    content, drafts.getFirst());
        } else {
            createFormVersion(projectId, formCode, actorId, content, "SUBMITTED");
        }
    }

    private void createFormVersion(Long projectId, String formCode, Long actorId, String content, String status) {
        Integer version = jdbc.queryForObject(
                "select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ?",
                Integer.class, projectId, formCode);
        List<Long> previous = jdbc.query(
                "select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = ? order by phien_ban desc limit 1",
                (result, row) -> result.getLong(1), projectId, formCode);
        Long previousId = previous.isEmpty() ? null : previous.getFirst();
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, ?, ?, ?, ?, ?, cast(? as json))",
                projectId, formCode, actorId, version, status, previousId, content);
    }

    private String serializeBm01(ResearchProject project) {
        Map<String, Object> content = new HashMap<>();
        content.put("ma_de_tai", project.getCode());
        content.put("tieu_de", project.getTitle());
        content.put("linh_vuc", project.getResearchField());
        content.put("loai_nghien_cuu", project.getResearchType());
        content.put("thoi_gian_thuc_hien", project.getDurationMonths());
        content.put("tong_khoan", project.getProposedBudget());
        content.put("tinh_cap_thiet", project.getUrgency());
        content.put("muc_tieu", project.getObjectives());
        content.put("noi_dung_chinh", project.getMainContent());
        content.put("ket_qua_du_kien", project.getExpectedResults());
        content.put("hieu_qua_du_kien", project.getExpectedImpact());
        content.put("thuyet_minh", project.getProposalDetails());
        return objectMapper.writeValueAsString(content);
    }

    private String serializeBm24(ResearchProject project, String stage) {
        Map<String, Object> content = new HashMap<>();
        content.put("giai_doan", stage);
        content.put("ma_de_tai", project.getCode());
        content.put("tieu_de", project.getTitle());
        content.put("linh_vuc", project.getResearchField());
        content.put("loai_nghien_cuu", project.getResearchType());
        content.put("thoi_gian_thuc_hien", project.getDurationMonths());
        content.put("tong_khoan", project.getProposedBudget());
        content.put("tinh_cap_thiet", project.getUrgency());
        content.put("muc_tieu", project.getObjectives());
        content.put("noi_dung_chinh", project.getMainContent());
        content.put("ket_qua_du_kien", project.getExpectedResults());
        content.put("hieu_qua_du_kien", project.getExpectedImpact());
        content.put("chi_tiet_thuyet_minh", project.getProposalDetails());
        return objectMapper.writeValueAsString(content);
    }

    private List<ProjectResponse> toResponses(List<ResearchProject> list) {
        if (list.isEmpty()) return List.of();
        List<Long> projectIds = list.stream().map(ResearchProject::getId).toList();
        Map<Long, String> piNames = users.findAllById(list.stream().map(ResearchProject::getPrincipalInvestigatorId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(UserAccount::getId, UserAccount::getFullName));
        Map<Long, BigDecimal> assignedBudgets = loadAssignedBudgets(projectIds);
        return list.stream().map(p -> new ProjectResponse(
                p.getId(), p.getCode(), p.getTitle(), p.getResearchField(), p.getResearchType(),
                p.getDurationMonths(), p.getProposedBudget(), assignedBudgets.get(p.getId()),
                p.getRegistrationPeriodId(), p.getDepartmentCode(),
                p.getPrincipalInvestigatorId(), piNames.getOrDefault(p.getPrincipalInvestigatorId(), "—"),
                p.getStatus(), p.getUrgency(), p.getObjectives(), p.getMainContent(),
                p.getExpectedResults(), p.getExpectedImpact(), p.getProposalDetails(),
                p.getStartDate(), p.getEndDate(), p.getExtensionMonths(), p.getSubmittedAt(),
                p.getReturnReason(), p.getRejectionReason(), p.getSelectionAvgScore(),
                p.getAcceptanceAvgScore(), p.getAcceptanceGrade(), p.getAcceptanceDate(),
                p.getCompletionCertificateNo(), p.isFinanciallySettled(), p.getFinancialSettlementDate(),
                p.isArchived(), p.getArchivedDate(), p.getCreatedAt(), p.getUpdatedAt()
        )).toList();
    }

    private Map<Long, BigDecimal> loadAssignedBudgets(List<Long> projectIds) {
        if (projectIds.isEmpty()) return Map.of();
        String placeholders = projectIds.stream().map(ignored -> "?").collect(Collectors.joining(","));
        String sql = """
                select qdt.id_de_tai, qdt.kinh_phi_duoc_giao
                from quyet_dinh_de_tai qdt
                join quyet_dinh qd on qd.id_quyet_dinh = qdt.id_quyet_dinh
                where qd.loai_quyet_dinh = 'GIAO_NHIEM_VU' and qdt.id_de_tai in (%s)
                order by qd.id_quyet_dinh asc
                """.formatted(placeholders);
        Map<Long, BigDecimal> result = new HashMap<>();
        jdbc.query(sql, rs -> {
            result.put(rs.getLong(1), rs.getBigDecimal(2));
        }, projectIds.toArray());
        return result;
    }
}
