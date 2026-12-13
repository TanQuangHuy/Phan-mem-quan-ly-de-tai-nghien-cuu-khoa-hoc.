package vn.edu.ute.datn.modules.assessment.entity;

import java.math.BigDecimal;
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
import vn.edu.ute.datn.modules.council.entity.EvaluationResult;

@Entity
@Table(name = "danh_gia_hoi_dong")
public class CouncilAssessment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_danh_gia")
    private Long id;

    @Column(name = "id_hoi_dong", nullable = false)
    private Long councilId;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    @Column(name = "id_nguoi_danh_gia", nullable = false)
    private Long evaluatorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_bieu_mau", nullable = false, length = 10)
    private AssessmentFormType formType;

    @Column(name = "diem_tong", precision = 5, scale = 2)
    private BigDecimal totalScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai_ket_qua", length = 20)
    private EvaluationResult resultStatus;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "chi_tiet_diem", columnDefinition = "json")
    private JsonNode scoreDetails;

    @Column(name = "ghi_chu", columnDefinition = "text")
    private String note;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public CouncilAssessment() { }

    public void initialize(Long councilId, Long projectId, Long evaluatorId, AssessmentFormType formType,
                           BigDecimal totalScore, EvaluationResult resultStatus, JsonNode scoreDetails, String note) {
        this.councilId = councilId;
        this.projectId = projectId;
        this.evaluatorId = evaluatorId;
        this.formType = formType;
        updateEvaluation(totalScore, resultStatus, scoreDetails, note);
    }

    public void updateEvaluation(BigDecimal totalScore, EvaluationResult resultStatus, JsonNode scoreDetails, String note) {
        this.totalScore = totalScore;
        this.resultStatus = resultStatus;
        this.scoreDetails = scoreDetails;
        this.note = note;
    }

    public Long getId() { return id; }
    public Long getCouncilId() { return councilId; }
    public Long getProjectId() { return projectId; }
    public Long getEvaluatorId() { return evaluatorId; }
    public AssessmentFormType getFormType() { return formType; }
    public BigDecimal getTotalScore() { return totalScore; }
    public EvaluationResult getResultStatus() { return resultStatus; }
    public JsonNode getScoreDetails() { return scoreDetails; }
    public String getNote() { return note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
