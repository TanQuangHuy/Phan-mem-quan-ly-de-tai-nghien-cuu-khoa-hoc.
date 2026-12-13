package vn.edu.ute.datn.modules.council.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.council.entity.Council;

public interface CouncilRepository extends JpaRepository<Council, Long> {
    List<Council> findAllByOrderByCreatedAtDesc();
}
