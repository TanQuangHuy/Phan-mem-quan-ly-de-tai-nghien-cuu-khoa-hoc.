package vn.edu.ute.datn.modules.council.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;
import vn.edu.ute.datn.modules.council.entity.CouncilStatus;
import vn.edu.ute.datn.modules.council.entity.CouncilType;
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;

public record CouncilResponse(
        Long id,
        String code,
        String name,
        CouncilType councilType,
        Long decisionId,
        String departmentCode,
        String disciplineGroup,
        CouncilStatus status,
        LocalDate meetingDate,
        LocalTime meetingTime,
        String meetingLocation,
        String note,
        List<AssignmentItem> assignments,
        List<ProjectSummaryItem> projectSummaries,
        LocalDateTime createdAt) {

    public record AssignmentItem(
            Long id,
            Long projectId,
            String projectCode,
            String projectTitle,
            Long userId,
            String fullName,
            boolean external,
            String workplace,
            CouncilPosition position) { }

    public record ProjectSummaryItem(
            Long projectId,
            String projectCode,
            String projectTitle,
            ProjectStatus projectStatus,
            Integer presentMemberCount,
            Integer absentMemberCount,
            String guests,
            Integer passVoteCount,
            Integer failVoteCount,
            BigDecimal totalScore,
            Integer totalScoreCount,
            BigDecimal initialAvgScore,
            Integer validScoreCount,
            Integer invalidScoreCount,
            BigDecimal validTotalScore,
            BigDecimal finalAvgScore,
            EvaluationResult result,
            JsonNode requiredRevisions,
            String conclusion,
            String liquidationReason,
            BigDecimal recoveredBudget,
            boolean finalized,
            LocalDateTime finalizedAt) { }
}
