package vn.edu.ute.datn.modules.audit.entity;

import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "nhat_ky_he_thong")
public class AuditLogEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_nhat_ky")
    private Long id;

    @Column(name = "id_nguoi_dung")
    private Long userId;

    @Column(name = "hanh_dong", nullable = false, length = 100)
    private String action;

    @Column(name = "ten_thuc_the", nullable = false, length = 100)
    private String entityName;

    @Column(name = "id_thuc_the", length = 50)
    private String entityId;

    @Column(name = "dia_chi_ip", length = 45)
    private String ipAddress;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "chi_tiet", columnDefinition = "json")
    private JsonNode details;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public AuditLogEntry() { }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getAction() { return action; }
    public String getEntityName() { return entityName; }
    public String getEntityId() { return entityId; }
    public String getIpAddress() { return ipAddress; }
    public JsonNode getDetails() { return details; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
