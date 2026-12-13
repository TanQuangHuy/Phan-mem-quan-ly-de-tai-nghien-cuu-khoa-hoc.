package vn.edu.ute.datn.modules.document.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.ute.datn.modules.document.entity.ProjectDocument;

public interface ProjectDocumentRepository extends JpaRepository<ProjectDocument, Long> {
    List<ProjectDocument> findByProjectIdOrderByFormCodeAscVersionDesc(Long projectId);

    Optional<ProjectDocument> findFirstByProjectIdAndFormCodeOrderByVersionDesc(Long projectId, String formCode);

    @Query(value = """
            select tl.* from tai_lieu_du_an tl
            join de_tai dt on dt.id_de_tai = tl.id_de_tai
            join dot_dang_ky dot on dot.id_dot = dt.id_dot
            where (:projectCode is null or lower(dt.ma_de_tai) like lower(concat('%', :projectCode, '%')))
              and (:formCode is null or tl.ma_bieu_mau = :formCode)
              and (:departmentCode is null or dt.ma_khoa = :departmentCode)
              and (:academicYear is null or dot.nam_hoc = :academicYear)
            order by tl.ngay_tao desc
            limit 200
            """, nativeQuery = true)
    List<ProjectDocument> searchArchive(@Param("projectCode") String projectCode,
                                        @Param("formCode") String formCode,
                                        @Param("departmentCode") String departmentCode,
                                        @Param("academicYear") String academicYear);
}
