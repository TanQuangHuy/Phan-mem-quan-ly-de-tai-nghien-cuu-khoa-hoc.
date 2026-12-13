package vn.edu.ute.datn.modules.progress.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import tools.jackson.databind.JsonNode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.progress.entity.ProgressFormType;

public record ProgressReportRequest(
        @NotNull @Positive Long projectId,
        LocalDate reportDate,
        @NotNull ProgressFormType formType,
        @NotBlank String implementedContent,
        String producedOutputs,
        @NotNull @DecimalMin("0.0") BigDecimal spentAmount,
        String selfAssessment,
        JsonNode details,
        Long councilId,
        LocalDate meetingDate,
        @Size(max = 255) String meetingLocation,
        String conclusion) { }
