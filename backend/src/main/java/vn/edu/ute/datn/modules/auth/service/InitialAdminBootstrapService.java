package vn.edu.ute.datn.modules.auth.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InitialAdminBootstrapService {
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;

    public InitialAdminBootstrapService(JdbcTemplate jdbc, PasswordEncoder encoder) {
        this.jdbc = jdbc;
        this.encoder = encoder;
    }

    @Transactional
    public void create(String username, String password, String fullName, String email) {
        if (username.isBlank() || password.isBlank() || fullName.isBlank() || email.isBlank()) {
            throw new IllegalStateException("Bootstrap admin is enabled but one or more BOOTSTRAP_ADMIN values are empty");
        }
        Integer count = jdbc.queryForObject("select count(*) from nguoi_dung", Integer.class);
        if (count != null && count > 0) return;
        jdbc.update("insert into nguoi_dung (ten_dang_nhap, mat_khau_hash, ho_ten, email, trang_thai) values (?, ?, ?, ?, 'ACTIVE')",
                username, encoder.encode(password), fullName, email);
        Long userId = jdbc.queryForObject("select id_nguoi_dung from nguoi_dung where ten_dang_nhap = ?", Long.class, username);
        jdbc.update("insert into nguoi_dung_vai_tro (id_nguoi_dung, ma_vai_tro) values (?, 'ADMIN')", userId);
    }
}
