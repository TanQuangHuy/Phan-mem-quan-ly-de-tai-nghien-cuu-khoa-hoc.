package vn.edu.ute.datn.modules.council.repository;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.ute.datn.modules.council.entity.CouncilProjectId;
import vn.edu.ute.datn.modules.council.entity.CouncilProjectSummary;

public interface CouncilProjectSummaryRepository extends JpaRepository<CouncilProjectSummary, CouncilProjectId> {
    @Query("select s from CouncilProjectSummary s where s.id.councilId in :councilIds")
    List<CouncilProjectSummary> findByCouncilIds(@Param("councilIds") Collection<Long> councilIds);

    @Query("select s from CouncilProjectSummary s where s.id.councilId = :councilId")
    List<CouncilProjectSummary> findByCouncilId(@Param("councilId") Long councilId);
}
