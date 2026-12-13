package vn.edu.ute.datn.modules.progress.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import vn.edu.ute.datn.modules.progress.entity.ProgressStatus;

public record ProgressReviewRequest(
        @NotNull ProgressStatus status,
        @NotBlank String conclusion) { }
