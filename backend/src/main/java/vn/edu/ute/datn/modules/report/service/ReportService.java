package vn.edu.ute.datn.modules.report.service;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.report.dto.ReportOverviewResponse;

@Service
public class ReportService {
    private final ProjectAccessService access;
    private final JdbcTemplate jdbc;

    public ReportService(ProjectAccessService access, JdbcTemplate jdbc) {
        this.access = access;
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    public ReportOverviewResponse overview(Long actorId, Set<String> roles) {
        List<ResearchProject> projects = access.listVisibleProjects(actorId, roles);
        if (projects.isEmpty()) {
            return new ReportOverviewResponse(0, 0, 0, 0, 0,
                    BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO,
                    Map.of(), Map.of(), Map.of());
        }

        List<Long> ids = projects.stream().map(ResearchProject::getId).toList();
        String placeholders = ids.stream().map(ignored -> "?").collect(Collectors.joining(","));

        BigDecimal totalProposed = projects.stream()
                .map(ResearchProject::getProposedBudget)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalAssigned = querySum("""
                select coalesce(sum(qdt.kinh_phi_duoc_giao), 0)
                from quyet_dinh_de_tai qdt
                join quyet_dinh qd on qd.id_quyet_dinh = qdt.id_quyet_dinh
                where qd.loai_quyet_dinh = 'GIAO_NHIEM_VU' and qdt.id_de_tai in (%s)
                """.formatted(placeholders), ids);

        BigDecimal totalAdvance = querySum("""
                select coalesce(sum(tien_tam_ung), 0) from hop_dong where id_de_tai in (%s)
                """.formatted(placeholders), ids);

        BigDecimal totalSpent = querySum("""
                select coalesce(sum(max_spent), 0) from (
                    select max(chi_phi_da_dung) as max_spent from bao_cao_tien_do
                    where loai_bieu_mau = 'BM09' and id_de_tai in (%s) group by id_de_tai
                ) t
                """.formatted(placeholders), ids);

        Map<String, Integer> byStatus = new LinkedHashMap<>();
        Map<String, Integer> byDepartment = new LinkedHashMap<>();
        Map<String, Integer> byGrade = new LinkedHashMap<>();
        int inProgress = 0;
        int completed = 0;
        int settled = 0;
        int archived = 0;

        for (ResearchProject p : projects) {
            byStatus.merge(p.getStatus().name(), 1, Integer::sum);
            byDepartment.merge(p.getDepartmentCode(), 1, Integer::sum);
            if (p.getAcceptanceGrade() != null) {
                byGrade.merge(p.getAcceptanceGrade().name(), 1, Integer::sum);
            }
            if (p.getStatus() == ProjectStatus.IN_PROGRESS || p.getStatus() == ProjectStatus.MODIFICATION_REQUESTED) {
                inProgress++;
            }
            if (p.getStatus() == ProjectStatus.COMPLETED) completed++;
            if (p.isFinanciallySettled()) settled++;
            if (p.isArchived()) archived++;
        }

        return new ReportOverviewResponse(
                projects.size(), inProgress, completed, settled, archived,
                totalProposed, totalAssigned, totalAdvance, totalSpent,
                byStatus, byDepartment, byGrade);
    }

    private BigDecimal querySum(String sql, List<Long> ids) {
        BigDecimal val = jdbc.queryForObject(sql, BigDecimal.class, ids.toArray());
        return val == null ? BigDecimal.ZERO : val;
    }
}
