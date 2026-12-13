package vn.edu.ute.datn.modules.council.dto;

import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;

public record CouncilSummaryRequest(
        Integer presentMemberCount,
        Integer absentMemberCount,
        String guests,
        EvaluationResult result,
        JsonNode requiredRevisions,
        String conclusion,
        String liquidationReason,
        BigDecimal recoveredBudget,
        boolean finalizeResult) { }
