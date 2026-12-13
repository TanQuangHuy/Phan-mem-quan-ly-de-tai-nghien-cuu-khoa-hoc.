package vn.edu.ute.datn.modules.project.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.project.entity.AcceptanceGrade;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchType;

public record ProjectResponse(
        Long id,
        String code,
        String title,
        String researchField,
        ResearchType researchType,
        Integer durationMonths,
        BigDecimal proposedBudget,
        BigDecimal assignedBudget,
        Long registrationPeriodId,
        String departmentCode,
        Long principalInvestigatorId,
        String principalInvestigatorName,
        ProjectStatus status,
        String urgency,
        String objectives,
        String mainContent,
        String expectedResults,
        String expectedImpact,
        JsonNode proposalDetails,
        LocalDate startDate,
        LocalDate endDate,
        Integer extensionMonths,
        LocalDateTime submittedAt,
        String returnReason,
        String rejectionReason,
        BigDecimal selectionAvgScore,
        BigDecimal acceptanceAvgScore,
        AcceptanceGrade acceptanceGrade,
        LocalDate acceptanceDate,
        String completionCertificateNo,
        boolean financiallySettled,
        LocalDate financialSettlementDate,
        boolean archived,
        LocalDate archivedDate,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) { }
