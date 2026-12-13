package vn.edu.ute.datn.modules.assessment.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.assessment.entity.AssessmentFormType;
import vn.edu.ute.datn.modules.assessment.entity.CouncilAssessment;

public interface CouncilAssessmentRepository extends JpaRepository<CouncilAssessment, Long> {
    List<CouncilAssessment> findByCouncilIdAndProjectIdOrderByIdAsc(Long councilId, Long projectId);
    List<CouncilAssessment> findByCouncilIdOrderByProjectIdAscIdAsc(Long councilId);
    List<CouncilAssessment> findByEvaluatorIdOrderByCreatedAtDesc(Long evaluatorId);
    Optional<CouncilAssessment> findByCouncilIdAndProjectIdAndEvaluatorIdAndFormType(
            Long councilId, Long projectId, Long evaluatorId, AssessmentFormType formType);
    boolean existsByCouncilIdAndProjectIdAndEvaluatorId(Long councilId, Long projectId, Long evaluatorId);
}
