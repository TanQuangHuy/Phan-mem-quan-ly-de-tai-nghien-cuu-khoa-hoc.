package vn.edu.ute.datn.modules.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ScreeningRequest(@NotBlank @Size(max = 1000) String reason) { }
