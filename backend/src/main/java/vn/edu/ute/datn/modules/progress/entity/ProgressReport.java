package vn.edu.ute.datn.modules.progress.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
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
@Table(name = "bao_cao_tien_do")
public class ProgressReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_bao_cao")
    private Long id;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    @Column(name = "ngay_bao_cao", nullable = false)
    private LocalDate reportDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_bieu_mau", nullable = false, length = 10)
    private ProgressFormType formType = ProgressFormType.BM09;

    @Column(name = "nguoi_lap", nullable = false)
    private Long createdBy;

    @Column(name = "noi_dung_thuc_hien", nullable = false, columnDefinition = "text")
    private String implementedContent;

    @Column(name = "san_pham_da_xuat", columnDefinition = "text")
    private String producedOutputs;

    @Column(name = "chi_phi_da_dung", nullable = false, precision = 15, scale = 2)
    private BigDecimal spentAmount = BigDecimal.ZERO;

    @Column(name = "tu_danh_gia", columnDefinition = "text")
    private String selfAssessment;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "chi_tiet", columnDefinition = "json")
    private JsonNode details;

    @Column(name = "id_hoi_dong")
    private Long councilId;

    @Column(name = "ngay_hop")
    private LocalDate meetingDate;

    @Column(name = "dia_diem_hop", length = 255)
    private String meetingLocation;

    @Column(name = "ket_luan", columnDefinition = "text")
    private String conclusion;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    private ProgressStatus status = ProgressStatus.SUBMITTED;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public ProgressReport() { }

    public void initialize(Long projectId, LocalDate reportDate, ProgressFormType formType, Long createdBy,
                           String implementedContent, String producedOutputs, BigDecimal spentAmount,
                           String selfAssessment, JsonNode details, Long councilId, LocalDate meetingDate,
                           String meetingLocation, String conclusion, ProgressStatus status) {
        this.projectId = projectId;
        this.reportDate = reportDate;
        this.formType = formType;
        this.createdBy = createdBy;
        this.implementedContent = implementedContent;
        this.producedOutputs = producedOutputs;
        this.spentAmount = spentAmount == null ? BigDecimal.ZERO : spentAmount;
        this.selfAssessment = selfAssessment;
        this.details = details;
        this.councilId = councilId;
        this.meetingDate = meetingDate;
        this.meetingLocation = meetingLocation;
        this.conclusion = conclusion;
        this.status = status;
    }

    public void review(ProgressStatus status, String conclusion) {
        this.status = status;
        this.conclusion = conclusion;
    }

    public Long getId() { return id; }
    public Long getProjectId() { return projectId; }
    public LocalDate getReportDate() { return reportDate; }
    public ProgressFormType getFormType() { return formType; }
    public Long getCreatedBy() { return createdBy; }
    public String getImplementedContent() { return implementedContent; }
    public String getProducedOutputs() { return producedOutputs; }
    public BigDecimal getSpentAmount() { return spentAmount; }
    public String getSelfAssessment() { return selfAssessment; }
    public JsonNode getDetails() { return details; }
    public Long getCouncilId() { return councilId; }
    public LocalDate getMeetingDate() { return meetingDate; }
    public String getMeetingLocation() { return meetingLocation; }
    public String getConclusion() { return conclusion; }
    public ProgressStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
