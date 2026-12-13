package vn.edu.ute.datn.modules.assessment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;

public record AssessmentResponse(
        Long id,
        Long councilId,
        String councilCode,
        Long projectId,
        String projectCode,
        String projectTitle,
        Long evaluatorId,
        String evaluatorName,
        CouncilPosition position,
        AssessmentFormType formType,
        BigDecimal totalScore,
        EvaluationResult resultStatus,
        JsonNode scoreDetails,
        String note,
        LocalDateTime createdAt) { }
