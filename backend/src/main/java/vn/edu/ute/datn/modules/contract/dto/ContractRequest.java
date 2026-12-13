package vn.edu.ute.datn.modules.contract.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ContractRequest(
        @NotBlank @Size(max = 100) String contractNumber,
        @NotNull @Positive Long projectId,
        LocalDate signingDeadline,
        LocalDate startDate,
        LocalDate endDate,
        boolean advanceRequested,
        @DecimalMin("0.0") BigDecimal advanceAmount) { }
