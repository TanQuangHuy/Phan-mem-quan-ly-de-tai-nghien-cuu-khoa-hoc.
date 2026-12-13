package vn.edu.ute.datn.modules.council.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.council.entity.CouncilMember;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;

public interface CouncilMemberRepository extends JpaRepository<CouncilMember, Long> {
    List<CouncilMember> findByCouncilIdOrderByProjectIdAscIdAsc(Long councilId);
    List<CouncilMember> findByCouncilIdIn(Collection<Long> councilIds);
    List<CouncilMember> findByCouncilIdAndProjectId(Long councilId, Long projectId);
    List<CouncilMember> findByUserId(Long userId);
    Optional<CouncilMember> findByCouncilIdAndUserIdAndProjectId(Long councilId, Long userId, Long projectId);
    boolean existsByCouncilIdAndUserIdAndProjectId(Long councilId, Long userId, Long projectId);
    boolean existsByCouncilIdAndProjectIdAndPosition(Long councilId, Long projectId, CouncilPosition position);
}
