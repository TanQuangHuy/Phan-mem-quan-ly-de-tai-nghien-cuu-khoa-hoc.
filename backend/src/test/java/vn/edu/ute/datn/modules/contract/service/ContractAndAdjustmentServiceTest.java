package vn.edu.ute.datn.modules.contract.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowCallbackHandler;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentCreateRequest;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentReviewRequest;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentRequest;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentStatus;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentType;
import vn.edu.ute.datn.modules.adjustment.repository.AdjustmentRequestRepository;
import vn.edu.ute.datn.modules.adjustment.service.AdjustmentService;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;
import vn.edu.ute.datn.modules.configuration.repository.SystemConfigurationRepository;
import vn.edu.ute.datn.modules.contract.dto.ContractRequest;
import vn.edu.ute.datn.modules.contract.dto.ContractResponse;
import vn.edu.ute.datn.modules.contract.entity.ProjectContract;
import vn.edu.ute.datn.modules.contract.repository.ProjectContractRepository;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.entity.ResearchType;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.registration.repository.RegistrationPeriodRepository;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@ExtendWith(MockitoExtension.class)
class ContractAndAdjustmentServiceTest {
    @Mock private ProjectContractRepository contracts;
    @Mock private AdjustmentRequestRepository adjustments;
    @Mock private ResearchProjectRepository projects;
    @Mock private RegistrationPeriodRepository periods;
    @Mock private UserAccountRepository users;
    @Mock private SystemConfigurationRepository configurations;
    @Mock private ProjectAccessService access;
    @Mock private JdbcTemplate jdbc;
    @Mock private AuditService audit;

    private final JsonMapper jsonMapper = JsonMapper.builder().build();
    private ContractService contractService;
    private AdjustmentService adjustmentService;

    @BeforeEach
    void setUp() {
        contractService = new ContractService(contracts, projects, periods, configurations, access, jdbc, audit, jsonMapper);
        adjustmentService = new AdjustmentService(adjustments, projects, users, configurations, access, jdbc, audit, jsonMapper);
    }

    @Test
    void creatingContractWithoutApprovalDecisionBudgetShouldFail() {
        ResearchProject project = new ResearchProject();
        project.initialize("NCKH-2026-0009", "Đề tài Cơ khí", "Cơ khí", ResearchType.UNG_DUNG, 12,
                new BigDecimal("50000000"), 1L, "CK", 10L, null, null, null, null, null, null);
        ReflectionTestUtils.setField(project, "id", 9L);
        project.transitionTo(ProjectStatus.SELECTION_APPROVED);

        when(access.requireProject(9L)).thenReturn(project);
        when(contracts.existsByProjectId(9L)).thenReturn(false);
        when(jdbc.query(anyString(), any(RowMapper.class), eq(9L))).thenReturn(List.of());

        assertThatThrownBy(() -> contractService.create(
                new ContractRequest("HĐ-01", 9L, null, LocalDate.of(2026, 4, 1), LocalDate.of(2027, 4, 1), true, null),
                1L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("BM21");
    }

    @Test
    void contractComputesDefault50PercentAdvanceAndRemainingBalance() throws Exception {
        ResearchProject project = new ResearchProject();
        project.initialize("NCKH-2026-0009", "Đề tài Cơ khí", "Cơ khí", ResearchType.UNG_DUNG, 12,
                new BigDecimal("50000000"), 1L, "CK", 10L, null, null, null, null, null, null);
        ReflectionTestUtils.setField(project, "id", 9L);
        project.transitionTo(ProjectStatus.SELECTION_APPROVED);

        when(access.requireProject(9L)).thenReturn(project);
        when(contracts.existsByProjectId(9L)).thenReturn(false);
        when(jdbc.query(anyString(), any(RowMapper.class), eq(9L))).thenReturn(List.of(new BigDecimal("40000000.00")));
        when(contracts.saveAndFlush(any(ProjectContract.class))).thenAnswer(inv -> {
            ProjectContract c = inv.getArgument(0);
            ReflectionTestUtils.setField(c, "id", 100L);
            return c;
        });
        when(projects.findAllById(any())).thenReturn(List.of(project));
        doAnswer(inv -> {
            RowCallbackHandler rch = inv.getArgument(1);
            ResultSet rs = org.mockito.Mockito.mock(ResultSet.class);
            when(rs.getLong(1)).thenReturn(9L);
            when(rs.getBigDecimal(2)).thenReturn(new BigDecimal("40000000.00"));
            rch.processRow(rs);
            return null;
        }).when(jdbc).query(anyString(), any(RowCallbackHandler.class), any(Object[].class));

        ContractResponse res = contractService.create(
                new ContractRequest("HĐ-2026-009", 9L, null, LocalDate.of(2026, 4, 1), LocalDate.of(2027, 4, 1), true, null),
                1L, "127.0.0.1");

        assertThat(res.assignedBudget()).isEqualByComparingTo("40000000.00");
        assertThat(res.advanceAmount()).isEqualByComparingTo("20000000.00");
        assertThat(res.remainingBudget()).isEqualByComparingTo("20000000.00");
    }

    @Test
    void extensionRequestDoesNotAutoApproveAndAppliesMonthsOnlyAfterBghApproval() {
        ResearchProject project = new ResearchProject();
        project.initialize("NCKH-2026-0010", "Đề tài Xây dựng", "Xây dựng", ResearchType.UNG_DUNG, 12,
                new BigDecimal("35000000"), 1L, "XD", 15L, null, null, null, null, null, null);
        ReflectionTestUtils.setField(project, "id", 10L);
        LocalDate start = LocalDate.now().minusMonths(2);
        LocalDate initialEnd = start.plusMonths(12);
        project.recordContractDates(start, initialEnd);
        project.transitionTo(ProjectStatus.IN_PROGRESS);

        when(access.requireProject(10L)).thenReturn(project);
        when(configurations.findById("so_thang_toi_da_de_nghi_gia_han"))
                .thenReturn(Optional.of(new SystemConfiguration("so_thang_toi_da_de_nghi_gia_han", "6", null)));
        when(adjustments.saveAndFlush(any(AdjustmentRequest.class))).thenAnswer(inv -> {
            AdjustmentRequest r = inv.getArgument(0);
            ReflectionTestUtils.setField(r, "id", 55L);
            return r;
        });
        when(jdbc.queryForObject(anyString(), eq(Integer.class), eq(10L))).thenReturn(1);
        when(projects.findAllById(any())).thenReturn(List.of(project));
        when(users.findAllById(any())).thenReturn(List.of());

        adjustmentService.create(
                new AdjustmentCreateRequest(10L, AdjustmentType.GIA_HAN, "Xin gia hạn thử nghiệm thực địa", "Thời tiết mưa kéo dài", 3, null),
                15L, "127.0.0.1");

        // BR-09: Must NOT auto-extend upon submission
        assertThat(project.getExtensionMonths()).isZero();
        assertThat(project.getEndDate()).isEqualTo(initialEnd);

        AdjustmentRequest savedReq = new AdjustmentRequest();
        savedReq.initialize(10L, 15L, AdjustmentType.GIA_HAN, "Xin gia hạn", "Thời tiết", 3, null);
        ReflectionTestUtils.setField(savedReq, "id", 55L);
        when(adjustments.findById(55L)).thenReturn(Optional.of(savedReq));

        adjustmentService.review(55L, new AdjustmentReviewRequest(AdjustmentStatus.APPROVED, "BGH đồng ý gia hạn 3 tháng", null), 2L, "127.0.0.1");

        assertThat(project.getExtensionMonths()).isEqualTo(3);
        assertThat(project.getEndDate()).isEqualTo(initialEnd.plusMonths(3));
    }

    @Test
    void extensionRequestSubmittedAfterSixMonthsWindowShouldBeRejected() {
        ResearchProject project = new ResearchProject();
        project.initialize("NCKH-2026-0011", "Đề tài Điện", "Điện", ResearchType.UNG_DUNG, 12,
                new BigDecimal("30000000"), 1L, "DIEN", 15L, null, null, null, null, null, null);
        ReflectionTestUtils.setField(project, "id", 11L);
        LocalDate start = LocalDate.now().minusMonths(7);
        project.recordContractDates(start, start.plusMonths(12));
        project.transitionTo(ProjectStatus.IN_PROGRESS);

        when(access.requireProject(11L)).thenReturn(project);
        when(configurations.findById("so_thang_toi_da_de_nghi_gia_han"))
                .thenReturn(Optional.of(new SystemConfiguration("so_thang_toi_da_de_nghi_gia_han", "6", null)));

        assertThatThrownBy(() -> adjustmentService.create(
                new AdjustmentCreateRequest(11L, AdjustmentType.GIA_HAN, "Xin gia hạn muộn", "Chậm thiết bị", 3, null),
                15L, "127.0.0.1"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("6 tháng");
    }
}
