package vn.edu.ute.datn.modules.adjustment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentStatus;

public record AdjustmentReviewRequest(
        @NotNull AdjustmentStatus status,
        @NotBlank String feedback,
        Long evaluationCouncilId) { }
