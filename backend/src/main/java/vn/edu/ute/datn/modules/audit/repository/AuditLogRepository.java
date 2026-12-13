package vn.edu.ute.datn.modules.audit.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.ute.datn.modules.audit.entity.AuditLogEntry;

public interface AuditLogRepository extends JpaRepository<AuditLogEntry, Long> {
    @Query(value = """
            select * from nhat_ky_he_thong
            where (:action is null or hanh_dong = :action)
              and (:entityName is null or ten_thuc_the = :entityName)
              and (:entityId is null or id_thuc_the = :entityId)
            order by ngay_tao desc, id_nhat_ky desc
            limit 200
            """, nativeQuery = true)
    List<AuditLogEntry> search(@Param("action") String action,
                               @Param("entityName") String entityName,
                               @Param("entityId") String entityId);

    List<AuditLogEntry> findByEntityNameAndEntityIdOrderByCreatedAtDescIdDesc(String entityName, String entityId);
}
