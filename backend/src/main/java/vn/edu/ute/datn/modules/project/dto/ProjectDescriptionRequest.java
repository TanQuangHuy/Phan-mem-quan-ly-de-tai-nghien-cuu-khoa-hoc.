package vn.edu.ute.datn.modules.project.dto;

import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import vn.edu.ute.datn.modules.project.entity.ResearchType;

public record ProjectDescriptionRequest(
        @NotNull(message = "Loại nghiên cứu là bắt buộc khi nộp thuyết minh BM24")
        ResearchType researchType,
        @Positive Integer durationMonths,
        @DecimalMin("0.0") BigDecimal proposedBudget,
        String urgency,
        String objectives,
        String mainContent,
        String expectedResults,
        String expectedImpact,
        JsonNode proposalDetails) { }
