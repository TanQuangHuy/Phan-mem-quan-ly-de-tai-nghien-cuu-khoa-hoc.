package vn.edu.ute.datn.modules.audit.service;

import java.util.Map;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AuditService {
    private final JdbcTemplate jdbc;
    private final JsonMapper objectMapper;

    public AuditService(JdbcTemplate jdbc, JsonMapper objectMapper) {
        this.jdbc = jdbc;
        this.objectMapper = objectMapper;
    }

    public void record(Long actorId, String action, String entity, String entityId, String ip, Map<String, ?> details) {
        String json = objectMapper.writeValueAsString(details);
        jdbc.update("insert into nhat_ky_he_thong (id_nguoi_dung, hanh_dong, ten_thuc_the, id_thuc_the, dia_chi_ip, chi_tiet) values (?, ?, ?, ?, ?, cast(? as json))",
                actorId, action, entity, entityId, ip, json);
    }
}
