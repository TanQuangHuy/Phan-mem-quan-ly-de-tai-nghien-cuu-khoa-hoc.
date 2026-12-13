package vn.edu.ute.datn.modules.progress.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.progress.entity.ProgressReport;

public interface ProgressReportRepository extends JpaRepository<ProgressReport, Long> {
    List<ProgressReport> findAllByOrderByReportDateDescIdDesc();
    List<ProgressReport> findByProjectIdOrderByReportDateDescIdDesc(Long projectId);
}
