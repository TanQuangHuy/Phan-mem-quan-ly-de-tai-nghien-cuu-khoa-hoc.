package vn.edu.ute.datn.modules.decision.repository;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.ute.datn.modules.decision.entity.DecisionProject;
import vn.edu.ute.datn.modules.decision.entity.DecisionProjectId;

public interface DecisionProjectRepository extends JpaRepository<DecisionProject, DecisionProjectId> {
    @Query("select dp from DecisionProject dp where dp.id.decisionId in :decisionIds")
    List<DecisionProject> findByDecisionIds(@Param("decisionIds") Collection<Long> decisionIds);

    @Query("select dp from DecisionProject dp where dp.id.projectId = :projectId")
    List<DecisionProject> findByProjectId(@Param("projectId") Long projectId);

    @Modifying
    @Query("delete from DecisionProject dp where dp.id.decisionId = :decisionId")
    void deleteByDecisionId(@Param("decisionId") Long decisionId);
}
