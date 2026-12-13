package vn.edu.ute.datn.modules.adjustment.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.adjustment.entity.AdjustmentRequest;

public interface AdjustmentRequestRepository extends JpaRepository<AdjustmentRequest, Long> {
    List<AdjustmentRequest> findAllByOrderByCreatedAtDesc();
    List<AdjustmentRequest> findByProjectIdOrderByCreatedAtDesc(Long projectId);
}
