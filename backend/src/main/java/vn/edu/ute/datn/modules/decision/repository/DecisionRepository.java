package vn.edu.ute.datn.modules.decision.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.decision.entity.Decision;

public interface DecisionRepository extends JpaRepository<Decision, Long> {
    List<Decision> findAllByOrderByCreatedAtDesc();
}
