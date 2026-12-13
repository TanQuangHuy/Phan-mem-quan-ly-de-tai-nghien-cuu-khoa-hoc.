package vn.edu.ute.datn.modules.document.entity;

import tools.jackson.databind.JsonNode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "bieu_mau_danh_muc")
public class FormCatalogEntry {
    @Id
    @Column(name = "ma_bieu_mau", length = 20)
    private String code;
    @Column(name = "ma_day_du", nullable = false, length = 40)
    private String fullCode;
    @Column(name = "ten_bieu_mau", nullable = false, length = 255)
    private String name;
    @Column(name = "buoc_quy_trinh", length = 20)
    private String processStep;
    @Column(name = "noi_luu", length = 255)
    private String storageLocation;
    @Column(name = "thoi_gian_luu_nam")
    private Integer retentionYears;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "tieu_chi", columnDefinition = "json")
    private JsonNode criteria;

    public FormCatalogEntry() { }
    public String getCode() { return code; }
    public String getFullCode() { return fullCode; }
    public String getName() { return name; }
    public String getProcessStep() { return processStep; }
    public String getStorageLocation() { return storageLocation; }
    public Integer getRetentionYears() { return retentionYears; }
    public JsonNode getCriteria() { return criteria; }
}
