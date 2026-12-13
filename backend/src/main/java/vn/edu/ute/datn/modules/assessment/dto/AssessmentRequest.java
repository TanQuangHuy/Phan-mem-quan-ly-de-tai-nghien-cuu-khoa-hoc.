package vn.edu.ute.datn.modules.assessment.dto;

import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;

public record AssessmentRequest(
        @NotNull @Positive Long councilId,
        @NotNull @Positive Long projectId,
        @NotNull AssessmentFormType formType,
        @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal totalScore,
        EvaluationResult resultStatus,
        JsonNode scoreDetails,
        String note) { }
