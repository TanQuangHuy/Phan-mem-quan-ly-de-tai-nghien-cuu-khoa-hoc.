package vn.edu.ute.datn.modules.adjustment.entity;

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
@Table(name = "yeu_cau_dieu_chinh")
public class AdjustmentRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_yeu_cau")
    private Long id;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    @Column(name = "id_nguoi_gui", nullable = false)
    private Long requesterId;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_yeu_cau", nullable = false, length = 20)
    private AdjustmentType requestType;

    @Column(name = "noi_dung_de_xuat", nullable = false, columnDefinition = "text")
    private String proposedContent;

    @Column(name = "ly_do", nullable = false, columnDefinition = "text")
    private String reason;

    @Column(name = "so_thang_gia_han")
    private Integer extensionMonths;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "chi_tiet_thay_doi", columnDefinition = "json")
    private JsonNode changeDetails;

    @Column(name = "id_hoi_dong_danh_gia")
    private Long evaluationCouncilId;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    private AdjustmentStatus status = AdjustmentStatus.SUBMITTED;

    @Column(name = "id_nguoi_duyet")
    private Long reviewerId;

    @Column(name = "ngay_duyet")
    private LocalDateTime reviewedAt;

    @Column(name = "phan_hoi", columnDefinition = "text")
    private String feedback;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public AdjustmentRequest() { }

    public void initialize(Long projectId, Long requesterId, AdjustmentType requestType, String proposedContent,
                           String reason, Integer extensionMonths, JsonNode changeDetails) {
        this.projectId = projectId;
        this.requesterId = requesterId;
        this.requestType = requestType;
        this.proposedContent = proposedContent;
        this.reason = reason;
        this.extensionMonths = extensionMonths;
        this.changeDetails = changeDetails;
        this.status = AdjustmentStatus.SUBMITTED;
    }

    public void linkEvaluationCouncil(Long councilId) {
        this.evaluationCouncilId = councilId;
    }

    public void review(AdjustmentStatus decision, Long reviewerId, LocalDateTime reviewedAt, String feedback) {
        this.status = decision;
        this.reviewerId = reviewerId;
        this.reviewedAt = reviewedAt;
        this.feedback = feedback;
    }

    public Long getId() { return id; }
    public Long getProjectId() { return projectId; }
    public Long getRequesterId() { return requesterId; }
    public AdjustmentType getRequestType() { return requestType; }
    public String getProposedContent() { return proposedContent; }
    public String getReason() { return reason; }
    public Integer getExtensionMonths() { return extensionMonths; }
    public JsonNode getChangeDetails() { return changeDetails; }
    public Long getEvaluationCouncilId() { return evaluationCouncilId; }
    public AdjustmentStatus getStatus() { return status; }
    public Long getReviewerId() { return reviewerId; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public String getFeedback() { return feedback; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
