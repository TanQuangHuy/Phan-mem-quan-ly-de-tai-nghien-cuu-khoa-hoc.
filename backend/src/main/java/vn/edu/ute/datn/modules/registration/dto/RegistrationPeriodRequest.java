package vn.edu.ute.datn.modules.registration.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.registration.entity.ProjectLevel;

public record RegistrationPeriodRequest(
        @NotBlank @Size(max = 255) String name,
        @NotBlank @Size(max = 20) String academicYear,
        @NotNull ProjectLevel projectLevel,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal fundingPool,
        @Positive Integer contractSigningDays,
        String description) { }
