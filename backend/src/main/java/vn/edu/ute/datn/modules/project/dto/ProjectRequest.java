package vn.edu.ute.datn.modules.project.dto;

import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.project.entity.ResearchType;

public record ProjectRequest(
        @NotBlank @Size(max = 500) String title,
        @NotBlank @Size(max = 100) String researchField,
        ResearchType researchType,
        @NotNull @Positive Integer durationMonths,
        @NotNull @DecimalMin("0.0") BigDecimal proposedBudget,
        @NotNull @Positive Long registrationPeriodId,
        @NotBlank @Size(max = 20) String departmentCode,
        String urgency, String objectives, String mainContent,
        String expectedResults, String expectedImpact, JsonNode proposalDetails) { }
