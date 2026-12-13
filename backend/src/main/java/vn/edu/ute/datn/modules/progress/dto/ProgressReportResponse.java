package vn.edu.ute.datn.modules.progress.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.progress.entity.ProgressFormType;
import vn.edu.ute.datn.modules.progress.entity.ProgressStatus;

public record ProgressReportResponse(
        Long id,
        Long projectId,
        String projectCode,
        String projectTitle,
        LocalDate reportDate,
        ProgressFormType formType,
        Long createdBy,
        String createdByName,
        String implementedContent,
        String producedOutputs,
        BigDecimal spentAmount,
        String selfAssessment,
        JsonNode details,
        Long councilId,
        LocalDate meetingDate,
        String meetingLocation,
        String conclusion,
        ProgressStatus status,
        LocalDateTime createdAt) { }
