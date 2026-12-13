package vn.edu.ute.datn.modules.adjustment.dto;

import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentStatus;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentType;

public record AdjustmentResponse(
        Long id,
        Long projectId,
        String projectCode,
        String projectTitle,
        Long requesterId,
        String requesterName,
        AdjustmentType requestType,
        String proposedContent,
        String reason,
        Integer extensionMonths,
        JsonNode changeDetails,
        Long evaluationCouncilId,
        AdjustmentStatus status,
        Long reviewerId,
        String reviewerName,
        LocalDateTime reviewedAt,
        String feedback,
        LocalDateTime createdAt) { }
