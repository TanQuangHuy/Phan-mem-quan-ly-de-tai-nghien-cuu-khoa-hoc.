package vn.edu.ute.datn.modules.document.entity;

import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tai_lieu_du_an")
public class ProjectDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tai_lieu")
    private Long id;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    @Column(name = "ma_bieu_mau", nullable = false, length = 20)
    private String formCode;

    @Column(name = "ten_tap_tin", length = 255)
    private String fileName;

    @Column(name = "duong_dan_tap_tin", length = 500)
    private String filePath;

    @Column(name = "kich_thuoc")
    private Long fileSize;

    @Column(name = "loai_tap_tin", length = 50)
    private String contentType;

    @Column(name = "tai_len_boi", nullable = false)
    private Long uploadedBy;

    @Column(name = "phien_ban", nullable = false)
    private Integer version;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    private DocumentStatus status;

    @Column(name = "id_phien_ban_truoc")
    private Long previousVersionId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "noi_dung", columnDefinition = "json")
    private JsonNode content;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public ProjectDocument() { }

    public void initialize(Long projectId, String formCode, String fileName, String filePath, Long fileSize,
                           String contentType, Long uploadedBy, Integer version, DocumentStatus status,
                           Long previousVersionId, JsonNode content) {
        this.projectId = projectId;
        this.formCode = formCode;
        this.fileName = fileName;
        this.filePath = filePath;
        this.fileSize = fileSize;
        this.contentType = contentType;
        this.uploadedBy = uploadedBy;
        this.version = version;
        this.status = status;
        this.previousVersionId = previousVersionId;
        this.content = content;
    }

    public void markStatus(DocumentStatus status) { this.status = status; }

    public Long getId() { return id; }
    public Long getProjectId() { return projectId; }
    public String getFormCode() { return formCode; }
    public String getFileName() { return fileName; }
    public String getFilePath() { return filePath; }
    public Long getFileSize() { return fileSize; }
    public String getContentType() { return contentType; }
    public Long getUploadedBy() { return uploadedBy; }
    public Integer getVersion() { return version; }
    public DocumentStatus getStatus() { return status; }
    public Long getPreviousVersionId() { return previousVersionId; }
    public JsonNode getContent() { return content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
