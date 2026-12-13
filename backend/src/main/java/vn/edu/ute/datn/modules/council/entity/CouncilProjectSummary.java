package vn.edu.ute.datn.modules.council.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

@Entity
@Table(name = "hoi_dong_de_tai")
public class CouncilProjectSummary {
    @EmbeddedId
    private CouncilProjectId id;

    @Column(name = "so_thanh_vien_co_mat")
    private Integer presentMemberCount;

    @Column(name = "so_thanh_vien_vang_mat")
    private Integer absentMemberCount;

    @Column(name = "khach_moi", columnDefinition = "text")
    private String guests;

    @Column(name = "so_phieu_dat")
    private Integer passVoteCount;

    @Column(name = "so_phieu_khong_dat")
    private Integer failVoteCount;

    @Column(name = "tong_so_diem", precision = 8, scale = 2)
    private BigDecimal totalScore;

    @Column(name = "tong_so_dau_diem")
    private Integer totalScoreCount;

    @Column(name = "diem_tb_ban_dau", precision = 5, scale = 2)
    private BigDecimal initialAvgScore;

    @Column(name = "so_dau_diem_hop_le")
    private Integer validScoreCount;

    @Column(name = "so_dau_diem_khong_hop_le")
    private Integer invalidScoreCount;

    @Column(name = "tong_diem_hop_le", precision = 8, scale = 2)
    private BigDecimal validTotalScore;

    @Column(name = "diem_tb_cuoi_cung", precision = 5, scale = 2)
    private BigDecimal finalAvgScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "ket_qua", length = 20)
    private EvaluationResult result;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "noi_dung_sua_doi", columnDefinition = "json")
    private JsonNode requiredRevisions;

    @Column(name = "ket_luan_kien_nghi", columnDefinition = "text")
    private String conclusion;

    @Column(name = "ly_do_thanh_ly", columnDefinition = "text")
    private String liquidationReason;

    @Column(name = "kinh_phi_thu_hoi", precision = 15, scale = 2)
    private BigDecimal recoveredBudget;

    @Column(name = "da_chot", nullable = false)
    private boolean finalized = false;

    @Column(name = "ngay_chot")
    private LocalDateTime finalizedAt;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public CouncilProjectSummary() { }

    public CouncilProjectSummary(Long councilId, Long projectId) {
        this.id = new CouncilProjectId(councilId, projectId);
        this.finalized = false;
    }

    public void updateMinutes(Integer presentMemberCount, Integer absentMemberCount, String guests,
                              Integer passVoteCount, Integer failVoteCount, BigDecimal totalScore,
                              Integer totalScoreCount, BigDecimal initialAvgScore, Integer validScoreCount,
                              Integer invalidScoreCount, BigDecimal validTotalScore, BigDecimal finalAvgScore,
                              EvaluationResult result, JsonNode requiredRevisions, String conclusion,
                              String liquidationReason, BigDecimal recoveredBudget) {
        this.presentMemberCount = presentMemberCount;
        this.absentMemberCount = absentMemberCount;
        this.guests = guests;
        this.passVoteCount = passVoteCount;
        this.failVoteCount = failVoteCount;
        this.totalScore = totalScore;
        this.totalScoreCount = totalScoreCount;
        this.initialAvgScore = initialAvgScore;
        this.validScoreCount = validScoreCount;
        this.invalidScoreCount = invalidScoreCount;
        this.validTotalScore = validTotalScore;
        this.finalAvgScore = finalAvgScore;
        this.result = result;
        this.requiredRevisions = requiredRevisions;
        this.conclusion = conclusion;
        this.liquidationReason = liquidationReason;
        this.recoveredBudget = recoveredBudget;
    }

    public void finalizeSummary(LocalDateTime time) {
        this.finalized = true;
        this.finalizedAt = time;
    }

    public CouncilProjectId getId() { return id; }
    public Integer getPresentMemberCount() { return presentMemberCount; }
    public Integer getAbsentMemberCount() { return absentMemberCount; }
    public String getGuests() { return guests; }
    public Integer getPassVoteCount() { return passVoteCount; }
    public Integer getFailVoteCount() { return failVoteCount; }
    public BigDecimal getTotalScore() { return totalScore; }
    public Integer getTotalScoreCount() { return totalScoreCount; }
    public BigDecimal getInitialAvgScore() { return initialAvgScore; }
    public Integer getValidScoreCount() { return validScoreCount; }
    public Integer getInvalidScoreCount() { return invalidScoreCount; }
    public BigDecimal getValidTotalScore() { return validTotalScore; }
    public BigDecimal getFinalAvgScore() { return finalAvgScore; }
    public EvaluationResult getResult() { return result; }
    public JsonNode getRequiredRevisions() { return requiredRevisions; }
    public String getConclusion() { return conclusion; }
    public String getLiquidationReason() { return liquidationReason; }
    public BigDecimal getRecoveredBudget() { return recoveredBudget; }
    public boolean isFinalized() { return finalized; }
    public LocalDateTime getFinalizedAt() { return finalizedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
