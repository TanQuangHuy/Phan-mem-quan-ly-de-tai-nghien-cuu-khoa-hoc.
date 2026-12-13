package vn.edu.ute.datn.modules.decision.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import vn.edu.ute.datn.modules.decision.entity.DecisionType;

public record DecisionResponse(
        Long id,
        String decisionNumber,
        DecisionType decisionType,
        LocalDate signedDate,
        String fileName,
        boolean hasFile,
        List<ProjectAllocationResponse> allocations,
        LocalDateTime createdAt) {

    public record ProjectAllocationResponse(
            Long projectId,
            String projectCode,
            String projectTitle,
            BigDecimal assignedBudget) { }
}
