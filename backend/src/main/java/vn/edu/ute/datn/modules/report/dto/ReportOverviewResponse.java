package vn.edu.ute.datn.modules.report.dto;

import java.math.BigDecimal;
import java.util.Map;

public record ReportOverviewResponse(
        int totalProjects,
        int inProgressProjects,
        int completedProjects,
        int settledProjects,
        int archivedProjects,
        BigDecimal totalProposedBudget,
        BigDecimal totalAssignedBudget,
        BigDecimal totalAdvanceBudget,
        BigDecimal totalSpentReported,
        Map<String, Integer> byStatus,
        Map<String, Integer> byDepartment,
        Map<String, Integer> byAcceptanceGrade) { }
