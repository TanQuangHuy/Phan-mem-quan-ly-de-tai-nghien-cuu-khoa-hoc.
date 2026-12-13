package vn.edu.ute.datn.modules.adjustment.dto;

import tools.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentType;

public record AdjustmentCreateRequest(
        @NotNull @Positive Long projectId,
        @NotNull AdjustmentType requestType,
        @NotBlank String proposedContent,
        @NotBlank String reason,
        Integer extensionMonths,
        JsonNode changeDetails) { }
