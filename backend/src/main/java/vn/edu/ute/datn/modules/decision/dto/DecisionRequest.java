package vn.edu.ute.datn.modules.decision.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.decision.entity.DecisionType;

public record DecisionRequest(
        @NotBlank @Size(max = 100) String decisionNumber,
        @NotNull DecisionType decisionType,
        LocalDate signedDate,
        @Valid List<ProjectAllocationRequest> allocations) {

    public record ProjectAllocationRequest(
            @NotNull @Positive Long projectId,
            @NotNull @DecimalMin("0.0") BigDecimal assignedBudget) { }
}
