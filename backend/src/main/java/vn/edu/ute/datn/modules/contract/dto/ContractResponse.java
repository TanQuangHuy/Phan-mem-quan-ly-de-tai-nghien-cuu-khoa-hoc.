package vn.edu.ute.datn.modules.contract.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;

public record ContractResponse(
        Long id,
        String contractNumber,
        Long projectId,
        String projectCode,
        String projectTitle,
        ProjectStatus projectStatus,
        Long principalInvestigatorId,
        BigDecimal assignedBudget,
        boolean advanceRequested,
        BigDecimal advanceAmount,
        BigDecimal remainingBudget,
        LocalDate signingDeadline,
        LocalDate signedDate,
        LocalDate startDate,
        LocalDate endDate,
        boolean liquidated,
        LocalDate liquidationDate,
        String liquidationNote,
        LocalDateTime createdAt) { }
