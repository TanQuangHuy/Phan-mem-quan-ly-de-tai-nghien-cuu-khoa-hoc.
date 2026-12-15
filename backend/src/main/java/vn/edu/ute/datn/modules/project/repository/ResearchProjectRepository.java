package vn.edu.ute.datn.modules.project.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;

public interface ResearchProjectRepository extends JpaRepository<ResearchProject, Long> {
    List<ResearchProject> findAllByOrderByCreatedAtDesc();

    @Query(value = """
            select distinct p.* from de_tai p
            where p.id_chu_nhiem = :userId
               or exists (select 1 from thanh_vien_de_tai m where m.id_de_tai = p.id_de_tai and m.id_nguoi_dung = :userId)
               or exists (select 1 from thanh_vien_hoi_dong cm where cm.id_de_tai = p.id_de_tai and cm.id_nguoi_dung = :userId)
            order by p.ngay_tao desc
            """, nativeQuery = true)
    List<ResearchProject> findVisibleToUser(@Param("userId") Long userId);

    @Query(value = """
            select distinct p.* from de_tai p
            where p.ma_khoa = :departmentCode
               or p.id_chu_nhiem = :userId
               or exists (select 1 from thanh_vien_de_tai m where m.id_de_tai = p.id_de_tai and m.id_nguoi_dung = :userId)
               or exists (select 1 from thanh_vien_hoi_dong cm where cm.id_de_tai = p.id_de_tai and cm.id_nguoi_dung = :userId)
            order by p.ngay_tao desc
            """, nativeQuery = true)
    List<ResearchProject> findVisibleToDepartmentManager(@Param("userId") Long userId, @Param("departmentCode") String departmentCode);

    @Query(value = "select count(*) from thanh_vien_de_tai where id_de_tai = :projectId and id_nguoi_dung = :userId", nativeQuery = true)
    long countProjectMember(@Param("projectId") Long projectId, @Param("userId") Long userId);

    @Query(value = "select count(*) from thanh_vien_hoi_dong where id_de_tai = :projectId and id_nguoi_dung = :userId", nativeQuery = true)
    long countAssignedCouncilEvaluator(@Param("projectId") Long projectId, @Param("userId") Long userId);

    default boolean isProjectMember(Long projectId, Long userId) {
        return countProjectMember(projectId, userId) > 0;
    }

    default boolean isAssignedCouncilEvaluator(Long projectId, Long userId) {
        return countAssignedCouncilEvaluator(projectId, userId) > 0;
    }
}
