package vn.edu.ute.datn.modules.configuration.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "cau_hinh_he_thong")
public class SystemConfiguration {
    @Id @Column(name = "khoa_cau_hinh", nullable = false, length = 100)
    private String key;
    @Column(name = "gia_tri", nullable = false, length = 500)
    private String value;
    @Column(name = "mo_ta", length = 255)
    private String description;
    protected SystemConfiguration() { }
    public SystemConfiguration(String key, String value, String description) { this.key = key; this.value = value; this.description = description; }
    public String getKey() { return key; }
    public String getValue() { return value; }
    public String getDescription() { return description; }
    public void update(String value, String description) { this.value = value; this.description = description; }
}
