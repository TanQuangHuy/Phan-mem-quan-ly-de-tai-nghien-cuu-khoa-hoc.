package vn.edu.ute.datn.modules.assessment.dto;

import java.time.LocalDate;
import java.util.List;
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;
import vn.edu.ute.datn.modules.council.entity.CouncilStatus;
import vn.edu.ute.datn.modules.council.entity.CouncilType;

public record EvaluatorAssignmentResponse(
        Long councilId,
        String councilCode,
        String councilName,
        CouncilType councilType,
        CouncilStatus councilStatus,
        LocalDate meetingDate,
        Long projectId,
        String projectCode,
        String projectTitle,
        CouncilPosition position,
        boolean finalized,
        List<AssessmentFormType> applicableForms,
        List<AssessmentResponse> submittedAssessments) { }
