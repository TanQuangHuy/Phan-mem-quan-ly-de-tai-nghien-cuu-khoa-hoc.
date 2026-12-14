package vn.edu.ute.datn.modules.council.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.edu.ute.datn.modules.assessment.dto.AssessmentRequest;
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.assessment.entity.CouncilAssessment;
import vn.edu.ute.datn.modules.assessment.repository.CouncilAssessmentRepository;
import vn.edu.ute.datn.modules.assessment.service.AssessmentService;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;
import vn.edu.ute.datn.modules.configuration.repository.SystemConfigurationRepository;
import vn.edu.ute.datn.modules.council.dto.CouncilAssignmentRequest;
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
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.entity.ResearchType;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class CouncilAndAssessmentServiceTest {
    @Mock private CouncilRepository councils;
    @Mock private CouncilMemberRepository members;
    @Mock private CouncilProjectSummaryRepository summaries;
    @Mock private CouncilAssessmentRepository assessments;
    @Mock private ResearchProjectRepository projects;
    @Mock private UserAccountRepository users;
    @Mock private SystemConfigurationRepository configurations;
    @Mock private FormCatalogRepository forms;
    @Mock private ProjectAccessService access;
    @Mock private JdbcTemplate jdbc;
    @Mock private AuditService audit;

    private final JsonMapper jsonMapper = JsonMapper.builder().build();
    private CouncilService councilService;
    private AssessmentService assessmentService;

    @BeforeEach
    void setUp() {
        councilService = new CouncilService(councils, members, summaries, assessments, projects, users, configurations, forms, access, jdbc, audit, jsonMapper);
        assessmentService = new AssessmentService(assessments, councils, members, summaries, projects, users, forms, audit);
    }

    private ResearchProject projectInStatus(ProjectStatus status, Long piId) {
        ResearchProject p = new ResearchProject();
        p.initialize("NCKH-2026-0005", "Đề tài IoT", "Điện tử", ResearchType.UNG_DUNG, 12,
                new BigDecimal("40000000"), 1L, "DIEN", piId, null, null, null, null, null, null);
        ReflectionTestUtils.setField(p, "id", 5L);
        p.transitionTo(status);
        return p;
    }

    @Test
    void principalInvestigatorCannotBeAssignedToEvaluateOwnProject() {
        Council council = new Council();
        council.initialize("HD-01", "HĐ Danh mục", CouncilType.DANH_MUC, null, "DIEN", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 10L);
        ResearchProject project = projectInStatus(ProjectStatus.SCREENED, 50L);

        when(councils.findById(10L)).thenReturn(Optional.of(council));
        when(access.requireProject(5L)).thenReturn(project);

        assertThatThrownBy(() -> councilService.addAssignment(
                10L, new CouncilAssignmentRequest(5L, 50L, CouncilPosition.UY_VIEN), 1L, Set.of("QLKH"), "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .extracting(ex -> ((ResponseStatusException) ex).getStatusCode())
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void unassignedUserCannotSubmitCouncilAssessment() {
        Council council = new Council();
        council.initialize("HD-02", "HĐ Tuyển chọn", CouncilType.TUYEN_CHON, null, "CNTT", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 11L);

        when(councils.findById(11L)).thenReturn(Optional.of(council));
        when(members.findByCouncilIdAndUserIdAndProjectId(11L, 999L, 5L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> assessmentService.submit(
                new AssessmentRequest(11L, 5L, AssessmentFormType.BM06, new BigDecimal("80"), EvaluationResult.DAT, null, "Tốt"),
                999L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .extracting(ex -> ((ResponseStatusException) ex).getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    void criterionScoreExceedingConfiguredMaxIsRejected() {
        Council council = new Council();
        council.initialize("HD-03", "HĐ Nghiệm thu", CouncilType.NGHIEM_THU, null, "CNTT", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 12L);
        CouncilMember assignment = new CouncilMember(12L, 77L, 5L, CouncilPosition.UY_VIEN);

        FormCatalogEntry bm14 = new FormCatalogEntry();
        JsonNode criteria = jsonMapper.readTree("[{\"ma\":\"1.1\",\"ten\":\"Mục tiêu\",\"max\":15}]");
        ReflectionTestUtils.setField(bm14, "code", "BM14");
        ReflectionTestUtils.setField(bm14, "criteria", criteria);

        when(councils.findById(12L)).thenReturn(Optional.of(council));
        when(members.findByCouncilIdAndUserIdAndProjectId(12L, 77L, 5L)).thenReturn(Optional.of(assignment));
        when(summaries.findById(new CouncilProjectId(12L, 5L))).thenReturn(Optional.empty());
        when(forms.findById("BM14")).thenReturn(Optional.of(bm14));

        JsonNode invalidScores = jsonMapper.readTree("{\"1.1\":{\"diem\":18}}");
        assertThatThrownBy(() -> assessmentService.submit(
                new AssessmentRequest(12L, 5L, AssessmentFormType.BM14, new BigDecimal("85"), EvaluationResult.GOOD, invalidScores, null),
                77L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("1.1");
    }

    @Test
    void finalizingSelectionCouncilFiltersOutliersOver20AndApprovesProject() {
        Council council = new Council();
        council.initialize("HD-TC-01", "HĐ Tuyển chọn", CouncilType.TUYEN_CHON, null, "DIEN", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 20L);
        ResearchProject project = projectInStatus(ProjectStatus.PRELIMINARY_SUBMITTED, 50L);
        CouncilProjectSummary summary = new CouncilProjectSummary(20L, 5L);

        // Scores: 85, 86, 84, 85, and outlier 40 -> initial avg = 76.00; |40 - 76| = 36 > 20 -> filtered! Valid avg = 85.00
        List<CouncilAssessment> ballots = List.of(
                ballot(20L, 5L, 1L, "85"),
                ballot(20L, 5L, 2L, "86"),
                ballot(20L, 5L, 3L, "84"),
                ballot(20L, 5L, 4L, "85"),
                ballot(20L, 5L, 6L, "40"));

        when(councils.findById(20L)).thenReturn(Optional.of(council));
        when(access.requireProject(5L)).thenReturn(project);
        when(summaries.findById(new CouncilProjectId(20L, 5L))).thenReturn(Optional.of(summary));
        when(members.findByCouncilIdAndProjectId(20L, 5L)).thenReturn(List.of());
        when(assessments.findByCouncilIdAndProjectIdOrderByIdAsc(20L, 5L)).thenReturn(ballots);
        when(configurations.findById("do_lech_diem_khong_hop_le"))
                .thenReturn(Optional.of(new SystemConfiguration("do_lech_diem_khong_hop_le", "20", null)));
        when(configurations.findById("diem_dat_tuyen_chon"))
                .thenReturn(Optional.of(new SystemConfiguration("diem_dat_tuyen_chon", "55", null)));
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(5L), eq("BM07"))).thenReturn(1);
        when(members.findByCouncilIdIn(any())).thenReturn(List.of());
        when(summaries.findByCouncilIds(any())).thenReturn(List.of(summary));
        when(projects.findAllById(any())).thenReturn(List.of(project));

        CouncilResponse res = councilService.summarizeProject(
                20L, 5L, new CouncilSummaryRequest(5, 0, null, null, null, "Đề tài đạt yêu cầu tuyển chọn", null, null, true),
                1L, Set.of("QLKH"), "127.0.0.1");

        CouncilResponse.ProjectSummaryItem item = res.projectSummaries().getFirst();
        assertThat(item.invalidScoreCount()).isEqualTo(1);
        assertThat(item.validScoreCount()).isEqualTo(4);
        assertThat(item.finalAvgScore()).isEqualByComparingTo("85.00");
        assertThat(item.result()).isEqualTo(EvaluationResult.DAT);
        assertThat(project.getStatus()).isEqualTo(ProjectStatus.SELECTION_APPROVED);
        assertThat(project.getSelectionAvgScore()).isEqualByComparingTo("85.00");
    }

    private CouncilAssessment ballot(Long councilId, Long projectId, Long evaluatorId, String score) {
        CouncilAssessment a = new CouncilAssessment();
        a.initialize(councilId, projectId, evaluatorId, AssessmentFormType.BM06, new BigDecimal(score), EvaluationResult.DAT, null, null);
        return a;
    }

    @Test
    void bm06BallotBelowCriterionMinimumCannotBeMarkedPassEvenWhenTotalExceeds55() {
        Council council = new Council();
        council.initialize("HD-TC-02", "HĐ Tuyển chọn", CouncilType.TUYEN_CHON, null, "CNTT", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 21L);
        CouncilMember assignment = new CouncilMember(21L, 88L, 5L, CouncilPosition.UY_VIEN);

        FormCatalogEntry bm06 = new FormCatalogEntry();
        JsonNode criteria = jsonMapper.readTree("[{\"ma\":\"1\",\"min\":3,\"max\":10},{\"ma\":\"2\",\"min\":6,\"max\":10}]");
        ReflectionTestUtils.setField(bm06, "code", "BM06");
        ReflectionTestUtils.setField(bm06, "criteria", criteria);

        when(councils.findById(21L)).thenReturn(Optional.of(council));
        when(members.findByCouncilIdAndUserIdAndProjectId(21L, 88L, 5L)).thenReturn(Optional.of(assignment));
        when(summaries.findById(new CouncilProjectId(21L, 5L))).thenReturn(Optional.empty());
        when(forms.findById("BM06")).thenReturn(Optional.of(bm06));

        // Total is 72 >= 55, but criterion "2" has 5 < min 6 -> cannot submit as DAT
        JsonNode scoreDetails = jsonMapper.readTree("{\"1\":{\"diem\":8},\"2\":{\"diem\":5}}");
        assertThatThrownBy(() -> assessmentService.submit(
                new AssessmentRequest(21L, 5L, AssessmentFormType.BM06, new BigDecimal("72"), EvaluationResult.DAT, scoreDetails, null),
                88L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("tiêu chí 2");
    }

    @Test
    void selectionCouncilSummaryAutoMarksFailWhenValidBallotViolatesCriterionFloor() {
        Council council = new Council();
        council.initialize("HD-TC-03", "HĐ Tuyển chọn", CouncilType.TUYEN_CHON, null, "CNTT", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 22L);
        ResearchProject project = projectInStatus(ProjectStatus.PRELIMINARY_SUBMITTED, 50L);
        CouncilProjectSummary summary = new CouncilProjectSummary(22L, 5L);

        FormCatalogEntry bm06 = new FormCatalogEntry();
        ReflectionTestUtils.setField(bm06, "code", "BM06");
        ReflectionTestUtils.setField(bm06, "criteria", jsonMapper.readTree("[{\"ma\":\"2\",\"min\":6,\"max\":10}]"));

        CouncilAssessment b1 = ballot(22L, 5L, 1L, "75");
        CouncilAssessment b2 = new CouncilAssessment();
        b2.initialize(22L, 5L, 2L, AssessmentFormType.BM06, new BigDecimal("70"),
                EvaluationResult.KHONG_DAT, jsonMapper.readTree("{\"2\":{\"diem\":4}}"), null);

        when(councils.findById(22L)).thenReturn(Optional.of(council));
        when(access.requireProject(5L)).thenReturn(project);
        when(summaries.findById(new CouncilProjectId(22L, 5L))).thenReturn(Optional.of(summary));
        when(members.findByCouncilIdAndProjectId(22L, 5L)).thenReturn(List.of());
        when(assessments.findByCouncilIdAndProjectIdOrderByIdAsc(22L, 5L)).thenReturn(List.of(b1, b2));
        when(forms.findById("BM06")).thenReturn(Optional.of(bm06));
        when(configurations.findById("do_lech_diem_khong_hop_le"))
                .thenReturn(Optional.of(new SystemConfiguration("do_lech_diem_khong_hop_le", "20", null)));
        when(configurations.findById("diem_dat_tuyen_chon"))
                .thenReturn(Optional.of(new SystemConfiguration("diem_dat_tuyen_chon", "55", null)));
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(5L), eq("BM07"))).thenReturn(1);
        when(members.findByCouncilIdIn(any())).thenReturn(List.of());
        when(summaries.findByCouncilIds(any())).thenReturn(List.of(summary));
        when(projects.findAllById(any())).thenReturn(List.of(project));

        CouncilResponse res = councilService.summarizeProject(
                22L, 5L, new CouncilSummaryRequest(2, 0, null, null, null, "Có tiêu chí dưới điểm sàn", null, null, true),
                1L, Set.of("QLKH"), "127.0.0.1");

        assertThat(res.projectSummaries().getFirst().finalAvgScore()).isEqualByComparingTo("72.50");
        assertThat(res.projectSummaries().getFirst().result()).isEqualTo(EvaluationResult.KHONG_DAT);
        assertThat(project.getStatus()).isEqualTo(ProjectStatus.REJECTED);
    }

    @Test
    void acceptanceCouncilRequires5To7MembersQlkhSecretaryAndExternalReviewer() {
        Council council = new Council();
        council.initialize("HD-NT-01", "HĐ Nghiệm thu", CouncilType.NGHIEM_THU, null, "CNTT", null, CouncilStatus.DA_CO_QUYET_DINH, null, null, null, null);
        ReflectionTestUtils.setField(council, "id", 30L);
        ResearchProject project = projectInStatus(ProjectStatus.ACCEPTANCE_REQUESTED, 50L);

        // 1. Non-QLKH secretary is rejected immediately upon assignment
        UserAccount nonQlkh = user(101L, "CNTT", false);
        when(councils.findById(30L)).thenReturn(Optional.of(council));
        when(access.requireProject(5L)).thenReturn(project);
        when(users.findById(101L)).thenReturn(Optional.of(nonQlkh));
        when(users.findRoleCodes(101L)).thenReturn(List.of("GIANG_VIEN"));
        when(summaries.findById(new CouncilProjectId(30L, 5L))).thenReturn(Optional.of(new CouncilProjectSummary(30L, 5L)));

        assertThatThrownBy(() -> councilService.addAssignment(
                30L, new CouncilAssignmentRequest(5L, 101L, CouncilPosition.THU_KY), 1L, Set.of("QLKH"), "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Phòng QLKH&HTQT");

        // 2. Finalizing with 5 members but both reviewers internal is rejected
        List<CouncilMember> allInternalMembers = List.of(
                new CouncilMember(30L, 1L, 5L, CouncilPosition.CHU_TICH),
                new CouncilMember(30L, 2L, 5L, CouncilPosition.PHAN_BIEN_1),
                new CouncilMember(30L, 3L, 5L, CouncilPosition.PHAN_BIEN_2),
                new CouncilMember(30L, 4L, 5L, CouncilPosition.UY_VIEN),
                new CouncilMember(30L, 6L, 5L, CouncilPosition.THU_KY));
        when(members.findByCouncilIdAndProjectId(30L, 5L)).thenReturn(allInternalMembers);
        when(assessments.findByCouncilIdAndProjectIdOrderByIdAsc(30L, 5L)).thenReturn(List.of());
        when(users.findAllById(any())).thenReturn(List.of(
                user(1L, "CK", false),
                user(2L, "CNTT", false),
                user(3L, "DIEN", false),
                user(4L, "KT", false),
                user(6L, "QLKH", false)));

        assertThatThrownBy(() -> councilService.summarizeProject(
                30L, 5L, new CouncilSummaryRequest(5, 0, null, EvaluationResult.GOOD, null, "Tốt", null, null, true),
                1L, Set.of("QLKH"), "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("ngoài Trường ĐHSPKT");
    }

    private UserAccount user(Long id, String dept, boolean external) {
        UserAccount u = new UserAccount();
        u.initialize("u" + id, "hash", "Chuyên gia " + id, "u" + id + "@ute.udn.vn", null,
                dept, "Tiến sĩ", null, null, null, null, null, external, AccountStatus.ACTIVE);
        ReflectionTestUtils.setField(u, "id", id);
        return u;
    }
}
