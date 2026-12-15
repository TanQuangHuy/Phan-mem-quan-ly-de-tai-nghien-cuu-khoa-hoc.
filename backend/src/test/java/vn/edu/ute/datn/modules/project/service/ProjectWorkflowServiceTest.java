package vn.edu.ute.datn.modules.project.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowCallbackHandler;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.project.dto.ProjectDescriptionRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectResponse;
import vn.edu.ute.datn.modules.project.dto.ScreeningRequest;
import vn.edu.ute.datn.modules.project.entity.AcceptanceGrade;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.entity.ResearchType;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.registration.repository.RegistrationPeriodRepository;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class ProjectWorkflowServiceTest {
    @Mock private ResearchProjectRepository projects;
    @Mock private RegistrationPeriodRepository periods;
    @Mock private UserAccountRepository users;
    @Mock private ProjectAccessService access;
    @Mock private JdbcTemplate jdbc;
    @Mock private AuditService audit;

    private ProjectService service;

    @BeforeEach
    void setUp() {
        service = new ProjectService(projects, periods, users, access, jdbc, audit, JsonMapper.builder().build());
    }

    private ResearchProject sampleProject(ResearchType type, ProjectStatus status) {
        ResearchProject p = new ResearchProject();
        p.initialize("NCKH-2026-0001", "Đề tài AI", "CNTT", type, 12,
                new BigDecimal("45000000"), 1L, "CNTT", 10L, "Cấp thiết", "Mục tiêu", "Nội dung", "Kết quả", "Hiệu quả", null);
        ReflectionTestUtils.setField(p, "id", 1L);
        p.transitionTo(status);
        return p;
    }

    @Test
    void screeningAppliedResearchWithoutBm02ShouldBeRejected() {
        ResearchProject project = sampleProject(ResearchType.UNG_DUNG, ProjectStatus.PROPOSED);
        when(access.requireProject(1L)).thenReturn(project);
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(1L), eq("BM02"))).thenReturn(0);

        assertThatThrownBy(() -> service.markScreened(1L, new ScreeningRequest("Kiểm tra hồ sơ"), 99L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .extracting(ex -> ((ResponseStatusException) ex).getStatusCode())
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void screeningAppliedResearchWithBm02TransitionsToScreenedAndLogsAudit() {
        ResearchProject project = sampleProject(ResearchType.UNG_DUNG, ProjectStatus.PROPOSED);
        when(access.requireProject(1L)).thenReturn(project);
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(1L), eq("BM02"))).thenReturn(1);
        when(users.findAllById(any())).thenReturn(List.of());

        ProjectResponse response = service.markScreened(1L, new ScreeningRequest("Đủ BM01, BM02 và cân đối kinh phí"), 99L, "127.0.0.1");

        assertThat(response.status()).isEqualTo(ProjectStatus.SCREENED);
        verify(audit).record(eq(99L), eq("DOI_TRANG_THAI"), eq("de_tai"), eq("1"), eq("127.0.0.1"), any(Map.class));
    }

    @Test
    void returnProposalTransitionsBackToDraftWithReason() {
        ResearchProject project = sampleProject(ResearchType.CO_BAN, ProjectStatus.PROPOSED);
        when(access.requireProject(1L)).thenReturn(project);
        when(users.findAllById(any())).thenReturn(List.of());

        ProjectResponse response = service.returnProposal(1L, new ScreeningRequest("Bổ sung mục tiêu cụ thể"), 20L, Set.of("BCN_KHOA"), "127.0.0.1");

        assertThat(response.status()).isEqualTo(ProjectStatus.DRAFT);
        assertThat(response.returnReason()).isEqualTo("Bổ sung mục tiêu cụ thể");
    }

    @Test
    void requestAcceptanceRequiresBm11AndBm25() {
        ResearchProject project = sampleProject(ResearchType.CO_BAN, ProjectStatus.IN_PROGRESS);
        when(access.requireProject(1L)).thenReturn(project);
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(1L), eq("BM11"))).thenReturn(1);
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(1L), eq("BM25"))).thenReturn(0);

        assertThatThrownBy(() -> service.requestAcceptance(1L, new ScreeningRequest("Đề nghị nghiệm thu"), 10L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("BM25");
    }

    @Test
    void archivingPassedProjectRequiresFinancialSettlementBeforeCompleting() {
        ResearchProject project = sampleProject(ResearchType.UNG_DUNG, ProjectStatus.EVALUATED);
        project.recordAcceptanceEvaluation(new BigDecimal("88.50"), AcceptanceGrade.GOOD, LocalDate.of(2026, 12, 1));
        project.confirmHandoverAndLiquidate("KH-2026-001");
        when(access.requireProject(1L)).thenReturn(project);

        assertThatThrownBy(() -> service.archive(1L, new ScreeningRequest("Đóng hồ sơ"), 99L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("quyết toán");

        when(users.findAllById(any())).thenReturn(List.of());
        service.settleFinance(1L, new ScreeningRequest("Hoàn tất quyết toán P.KH-TC"), 88L, "127.0.0.1");
        ProjectResponse archived = service.archive(1L, new ScreeningRequest("Đã lưu kho P.QLKH&HTQT"), 99L, "127.0.0.1");

        assertThat(archived.financiallySettled()).isTrue();
        assertThat(archived.archived()).isTrue();
        assertThat(archived.status()).isEqualTo(ProjectStatus.COMPLETED);
    }

    @Test
    void submitDescriptionRejectsMismatchedBm24TenItemBudgetSum() {
        ResearchProject project = sampleProject(ResearchType.UNG_DUNG, ProjectStatus.LIST_APPROVED);
        when(access.requireProject(1L)).thenReturn(project);
        JsonMapper mapper = JsonMapper.builder().build();
        var mismatchedDetails = mapper.readTree("""
                {"du_toan_kinh_phi_10_khoan":[
                  {"stt":1,"khoan_muc":"Công lao động","kinh_phi_vnd":20000000},
                  {"stt":2,"khoan_muc":"Nguyên vật liệu","kinh_phi_vnd":10000000}
                ]}
                """);

        assertThatThrownBy(() -> service.submitDescription(
                1L,
                new ProjectDescriptionRequest(ResearchType.UNG_DUNG, 12, new BigDecimal("45000000"),
                        "Cấp thiết", "Mục tiêu", "Nội dung", "Kết quả", "Hiệu quả", mismatchedDetails),
                10L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("10 khoản mục BM.24");
    }
}
