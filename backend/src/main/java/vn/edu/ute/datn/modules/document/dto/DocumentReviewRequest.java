package vn.edu.ute.datn.modules.document.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import vn.edu.ute.datn.modules.document.entity.DocumentStatus;

public record DocumentReviewRequest(
        @NotNull DocumentStatus status,
        @NotBlank String note) { }
