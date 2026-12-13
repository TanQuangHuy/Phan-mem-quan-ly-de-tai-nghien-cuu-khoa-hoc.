package vn.edu.ute.datn.modules.contract.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.contract.entity.ProjectContract;

public interface ProjectContractRepository extends JpaRepository<ProjectContract, Long> {
    List<ProjectContract> findAllByOrderByCreatedAtDesc();
    Optional<ProjectContract> findByProjectId(Long projectId);
    boolean existsByProjectId(Long projectId);
}
