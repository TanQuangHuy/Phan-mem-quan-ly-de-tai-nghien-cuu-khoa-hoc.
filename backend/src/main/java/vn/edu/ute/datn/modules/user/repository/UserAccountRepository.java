package vn.edu.ute.datn.modules.user.repository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.edu.ute.datn.modules.user.entity.UserAccount;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByUsername(String username);

    @Query(value = "select ma_vai_tro from nguoi_dung_vai_tro where id_nguoi_dung = :userId", nativeQuery = true)
    List<String> findRoleCodes(@Param("userId") Long userId);

    @Query(value = "select id_nguoi_dung, ma_vai_tro from nguoi_dung_vai_tro where id_nguoi_dung in (:userIds)", nativeQuery = true)
    List<Object[]> findRoleRows(@Param("userIds") Collection<Long> userIds);
}
