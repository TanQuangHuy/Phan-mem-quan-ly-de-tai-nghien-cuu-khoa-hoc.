package vn.edu.ute.datn.modules.contract.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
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
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;
import vn.edu.ute.datn.modules.configuration.repository.SystemConfigurationRepository;
import vn.edu.ute.datn.modules.contract.dto.ContractRequest;
import vn.edu.ute.datn.modules.contract.dto.ContractResponse;
import vn.edu.ute.datn.modules.contract.dto.ContractSignRequest;
import vn.edu.ute.datn.modules.contract.entity.ProjectContract;
import vn.edu.ute.datn.modules.contract.repository.ProjectContractRepository;
import vn.edu.ute.datn.modules.project.dto.ScreeningRequest;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.registration.entity.RegistrationPeriod;
import vn.edu.ute.datn.modules.registration.repository.RegistrationPeriodRepository;

@Service
public class ContractService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final ProjectContractRepository contracts;
    private final ResearchProjectRepository projects;
    private final RegistrationPeriodRepository periods;
    private final SystemConfigurationRepository configurations;
    private final ProjectAccessService access;
    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final JsonMapper objectMapper;

    public ContractService(ProjectContractRepository contracts, ResearchProjectRepository projects,
                           RegistrationPeriodRepository periods, SystemConfigurationRepository configurations,
                           ProjectAccessService access, JdbcTemplate jdbc, AuditService audit, JsonMapper objectMapper) {
        this.contracts = contracts;
        this.projects = projects;
        this.periods = periods;
        this.configurations = configurations;
        this.access = access;
        this.jdbc = jdbc;
        this.audit = audit;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<ContractResponse> list(Long actorId, Set<String> roles) {
        List<ProjectContract> all = contracts.findAllByOrderByCreatedAtDesc();
        if (all.isEmpty()) return List.of();
        Set<Long> visibleProjectIds = access.listVisibleProjects(actorId, roles).stream()
                .map(ResearchProject::getId).collect(Collectors.toSet());
        List<ProjectContract> visible = all.stream()
                .filter(c -> visibleProjectIds.contains(c.getProjectId()))
                .toList();
        return toResponses(visible);
    }

    @Transactional
    public ContractResponse create(ContractRequest request, Long actorId, String ip) {
        ResearchProject project = access.requireProject(request.projectId());
        if (project.getStatus() != ProjectStatus.SELECTION_APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ lập hợp đồng cho đề tài ở trạng thái đã tuyển chọn chủ nhiệm (SELECTION_APPROVED)");
        }
        if (contracts.existsByProjectId(project.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đề tài này đã được lập hợp đồng");
        }
        BigDecimal assignedBudget = findAssignedBudget(project.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
                        "Đề tài chưa có Quyết định giao nhiệm vụ (BM21) và định mức kinh phí được giao (Bước 6)"));
        validateDates(request.startDate(), request.endDate());

        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        LocalDate start = request.startDate() != null ? request.startDate() : today;
        LocalDate end = request.endDate() != null ? request.endDate() : start.plusMonths(project.getDurationMonths());
        LocalDate deadline = request.signingDeadline() != null ? request.signingDeadline() : today.plusDays(resolveSigningDays(project));
        BigDecimal advance = resolveAdvanceAmount(request.advanceRequested(), request.advanceAmount(), assignedBudget);

        ProjectContract contract = new ProjectContract();
        contract.initialize(request.contractNumber().trim(), project.getId(), deadline, start, end,
                request.advanceRequested(), advance);
        ProjectContract saved = contracts.saveAndFlush(contract);
        audit.record(actorId, "LAP_HOP_DONG", "hop_dong", saved.getId().toString(), ip,
                Map.of("so_hop_dong", saved.getContractNumber(), "id_de_tai", project.getId(),
                        "han_ky", deadline.toString()));
        return toResponses(List.of(saved)).getFirst();
    }

    @Transactional
    public ContractResponse update(Long id, ContractRequest request, Long actorId, String ip) {
        ProjectContract contract = find(id);
        if (contract.isLiquidated()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hợp đồng đã thanh lý, không thể cập nhật điều khoản");
        }
        if (contract.getSignedDate() != null && !contract.getContractNumber().equals(request.contractNumber().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể đổi số hợp đồng sau khi đã ký");
        }
        validateDates(request.startDate(), request.endDate());
        BigDecimal assignedBudget = findAssignedBudget(contract.getProjectId()).orElse(BigDecimal.ZERO);
        BigDecimal advance = resolveAdvanceAmount(request.advanceRequested(), request.advanceAmount(), assignedBudget);
        contract.updateTerms(request.contractNumber().trim(), request.signingDeadline(), request.startDate(),
                request.endDate(), request.advanceRequested(), advance);
        audit.record(actorId, "CAP_NHAT_HOP_DONG", "hop_dong", id.toString(), ip,
                Map.of("so_hop_dong", contract.getContractNumber(), "tien_tam_ung", advance == null ? 0 : advance));
        return toResponses(List.of(contract)).getFirst();
    }

    @Transactional
    public ContractResponse sign(Long id, ContractSignRequest request, Long actorId, Set<String> roles, String ip) {
        ProjectContract contract = find(id);
        ResearchProject project = access.requireProject(contract.getProjectId());
        if (!roles.contains("QLKH") && !project.getPrincipalInvestigatorId().equals(actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ chủ nhiệm đề tài hoặc P.QLKH&HTQT được xác nhận ký hợp đồng");
        }
        if (contract.getSignedDate() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hợp đồng này đã được ký");
        }
        if (project.getStatus() != ProjectStatus.SELECTION_APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Trạng thái đề tài hiện tại không hợp lệ để ký hợp đồng");
        }
        LocalDate signedDate = (request != null && request.signedDate() != null) ? request.signedDate() : LocalDate.now(BUSINESS_ZONE);
        contract.sign(signedDate);
        project.recordContractDates(contract.getStartDate(), contract.getEndDate());
        recordBm22Document(project.getId(), contract, actorId);
        String reason = (request != null && request.note() != null && !request.note().isBlank())
                ? request.note().trim() : "Ký hợp đồng thực hiện đề tài " + contract.getContractNumber();
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                Map.of("tu", ProjectStatus.SELECTION_APPROVED.name(), "den", ProjectStatus.CONTRACT_SIGNED.name(),
                        "ly_do", reason, "so_hop_dong", contract.getContractNumber()));
        return toResponses(List.of(contract)).getFirst();
    }

    @Transactional
    public ContractResponse cancelOverdue(Long id, ScreeningRequest request, Long actorId, String ip) {
        ProjectContract contract = find(id);
        if (contract.getSignedDate() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hợp đồng đã được ký nên không thể hủy do quá hạn ký");
        }
        ResearchProject project = access.requireProject(contract.getProjectId());
        ProjectStatus previous = project.getStatus();
        String reason = "Hủy đề tài do không ký hợp đồng đúng hạn (" + contract.getContractNumber() + "): " + request.reason().trim();
        project.markRejected(reason);
        audit.record(actorId, "DOI_TRANG_THAI", "de_tai", project.getId().toString(), ip,
                Map.of("tu", previous.name(), "den", ProjectStatus.REJECTED.name(), "ly_do", reason));
        return toResponses(List.of(contract)).getFirst();
    }

    @Transactional
    public ContractResponse liquidate(Long id, ScreeningRequest request, Long actorId, String ip) {
        ProjectContract contract = find(id);
        if (contract.isLiquidated()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hợp đồng này đã được ghi nhận thanh lý");
        }
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        contract.markLiquidated(today, request.reason().trim());
        audit.record(actorId, "THANH_LY_HOP_DONG", "hop_dong", id.toString(), ip,
                Map.of("so_hop_dong", contract.getContractNumber(), "ngay_thanh_ly", today.toString(),
                        "ghi_chu", request.reason().trim()));
        return toResponses(List.of(contract)).getFirst();
    }

    private void recordBm22Document(Long projectId, ProjectContract contract, Long actorId) {
        String content = objectMapper.writeValueAsString(Map.of(
                "so_hop_dong", contract.getContractNumber(),
                "ngay_ky", contract.getSignedDate() == null ? "" : contract.getSignedDate().toString(),
                "ngay_bat_dau", contract.getStartDate() == null ? "" : contract.getStartDate().toString(),
                "ngay_ket_thuc", contract.getEndDate() == null ? "" : contract.getEndDate().toString(),
                "tien_tam_ung", contract.getAdvanceAmount() == null ? BigDecimal.ZERO : contract.getAdvanceAmount()));
        jdbc.update("update tai_lieu_du_an set trang_thai = 'SUPERSEDED' where id_de_tai = ? and ma_bieu_mau = 'BM22' and trang_thai in ('SUBMITTED', 'APPROVED')",
                projectId);
        Integer nextVer = jdbc.queryForObject("select coalesce(max(phien_ban), 0) + 1 from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM22'",
                Integer.class, projectId);
        List<Long> prev = jdbc.query("select id_tai_lieu from tai_lieu_du_an where id_de_tai = ? and ma_bieu_mau = 'BM22' order by phien_ban desc limit 1",
                (rs, row) -> rs.getLong(1), projectId);
        jdbc.update("insert into tai_lieu_du_an (id_de_tai, ma_bieu_mau, tai_len_boi, phien_ban, trang_thai, id_phien_ban_truoc, noi_dung) values (?, 'BM22', ?, ?, 'APPROVED', ?, cast(? as json))",
                projectId, actorId, nextVer, prev.isEmpty() ? null : prev.getFirst(), content);
    }

    private int resolveSigningDays(ResearchProject project) {
        Integer fromPeriod = periods.findById(project.getRegistrationPeriodId())
                .map(RegistrationPeriod::getContractSigningDays).orElse(null);
        if (fromPeriod != null && fromPeriod > 0) return fromPeriod;
        return configurations.findById("so_ngay_han_ky_hop_dong")
                .map(SystemConfiguration::getValue)
                .map(v -> {
                    try { return Integer.parseInt(v.trim()); } catch (NumberFormatException ex) { return 30; }
                })
                .orElse(30);
    }

    private BigDecimal resolveAdvanceAmount(boolean requested, BigDecimal explicitAmount, BigDecimal assignedBudget) {
        if (!requested) return BigDecimal.ZERO;
        BigDecimal advance = explicitAmount;
        if (advance == null) {
            BigDecimal pct = configurations.findById("ty_le_tam_ung_phan_tram")
                    .map(SystemConfiguration::getValue)
                    .map(v -> {
                        try { return new BigDecimal(v.trim()); } catch (Exception ex) { return new BigDecimal("50"); }
                    })
                    .orElse(new BigDecimal("50"));
            advance = assignedBudget.multiply(pct).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        }
        if (advance.compareTo(assignedBudget) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Số tiền tạm ứng không được vượt quá kinh phí được giao (" + assignedBudget + ")");
        }
        return advance;
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null && endDate.isBefore(startDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày kết thúc hợp đồng phải bằng hoặc sau ngày bắt đầu");
        }
    }

    private Optional<BigDecimal> findAssignedBudget(Long projectId) {
        List<BigDecimal> rows = jdbc.query("""
                select qdt.kinh_phi_duoc_giao from quyet_dinh_de_tai qdt
                join quyet_dinh qd on qd.id_quyet_dinh = qdt.id_quyet_dinh
                where qd.loai_quyet_dinh = 'GIAO_NHIEM_VU' and qdt.id_de_tai = ?
                order by qd.id_quyet_dinh desc limit 1
                """, (rs, row) -> rs.getBigDecimal(1), projectId);
        return rows.isEmpty() ? Optional.empty() : Optional.ofNullable(rows.getFirst());
    }

    private ProjectContract find(Long id) {
        return contracts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hợp đồng"));
    }

    private List<ContractResponse> toResponses(List<ProjectContract> list) {
        if (list.isEmpty()) return List.of();
        List<Long> projectIds = list.stream().map(ProjectContract::getProjectId).toList();
        Map<Long, ResearchProject> projectMap = projects.findAllById(projectIds).stream()
                .collect(Collectors.toMap(ResearchProject::getId, Function.identity()));
        String placeholders = projectIds.stream().map(ignored -> "?").collect(Collectors.joining(","));
        Map<Long, BigDecimal> budgets = new HashMap<>();
        jdbc.query("""
                select qdt.id_de_tai, qdt.kinh_phi_duoc_giao from quyet_dinh_de_tai qdt
                join quyet_dinh qd on qd.id_quyet_dinh = qdt.id_quyet_dinh
                where qd.loai_quyet_dinh = 'GIAO_NHIEM_VU' and qdt.id_de_tai in (%s)
                order by qd.id_quyet_dinh asc
                """.formatted(placeholders), rs -> {
            budgets.put(rs.getLong(1), rs.getBigDecimal(2));
        }, projectIds.toArray());

        return list.stream().map(c -> {
            ResearchProject p = projectMap.get(c.getProjectId());
            BigDecimal assigned = budgets.getOrDefault(c.getProjectId(), BigDecimal.ZERO);
            BigDecimal advance = c.getAdvanceAmount() == null ? BigDecimal.ZERO : c.getAdvanceAmount();
            BigDecimal remaining = assigned.subtract(advance);
            return new ContractResponse(
                    c.getId(), c.getContractNumber(), c.getProjectId(),
                    p == null ? "" : p.getCode(),
                    p == null ? "" : p.getTitle(),
                    p == null ? null : p.getStatus(),
                    p == null ? null : p.getPrincipalInvestigatorId(),
                    assigned, c.isAdvanceRequested(), advance, remaining,
                    c.getSigningDeadline(), c.getSignedDate(), c.getStartDate(), c.getEndDate(),
                    c.isLiquidated(), c.getLiquidationDate(), c.getLiquidationNote(), c.getCreatedAt());
        }).toList();
    }
}
