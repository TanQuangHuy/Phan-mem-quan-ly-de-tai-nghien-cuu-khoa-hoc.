package vn.edu.ute.datn.modules.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ConfigurationRequest(
        @NotBlank @Size(max = 100) String key,
        @NotBlank @Size(max = 500) String value,
        @Size(max = 255) String description) { }
