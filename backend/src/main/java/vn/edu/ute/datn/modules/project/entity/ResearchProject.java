package vn.edu.ute.datn.modules.project.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "de_tai")
public class ResearchProject {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "id_de_tai")
    private Long id;
    @Column(name = "ma_de_tai", nullable = false, length = 50, unique = true)
    private String code;
    @Column(name = "tieu_de", nullable = false, length = 500)
    private String title;
    @Column(name = "linh_vuc", nullable = false, length = 100)
    private String researchField;
    @Enumerated(EnumType.STRING) @Column(name = "loai_nghien_cuu", length = 20)
    private ResearchType researchType;
    @Column(name = "thoi_gian_thuc_hien", nullable = false)
    private Integer durationMonths;
    @Column(name = "tong_khoan", nullable = false, precision = 15, scale = 2)
    private BigDecimal proposedBudget;
    @Column(name = "id_dot", nullable = false)
    private Long registrationPeriodId;
    @Column(name = "ma_khoa", nullable = false, length = 20)
    private String departmentCode;
    @Column(name = "id_chu_nhiem", nullable = false)
    private Long principalInvestigatorId;
    @Convert(converter = ProjectStatusConverter.class)
    @Column(name = "trang_thai", nullable = false, length = 50)
    private ProjectStatus status;
    @Column(name = "tinh_cap_thiet", columnDefinition = "text")
    private String urgency;
    @Column(name = "muc_tieu", columnDefinition = "text")
    private String objectives;
    @Column(name = "noi_dung_chinh", columnDefinition = "text")
    private String mainContent;
    @Column(name = "ket_qua_du_kien", columnDefinition = "text")
    private String expectedResults;
    @Column(name = "hieu_qua_du_kien", columnDefinition = "text")
    private String expectedImpact;
    @JdbcTypeCode(SqlTypes.JSON) @Column(name = "thuyet_minh", columnDefinition = "json")
    private JsonNode proposalDetails;
    @Column(name = "thoi_gian_bat_dau")
    private LocalDate startDate;
    @Column(name = "thoi_gian_ket_thuc")
    private LocalDate endDate;
    @Column(name = "so_thang_gia_han", nullable = false)
    private Integer extensionMonths = 0;
    @Column(name = "ngay_nop")
    private LocalDateTime submittedAt;
    @Column(name = "ly_do_tra_lai", columnDefinition = "text")
    private String returnReason;
    @Column(name = "ly_do_loai", columnDefinition = "text")
    private String rejectionReason;
    @Column(name = "diem_tb_tuyen_chon", precision = 5, scale = 2)
    private BigDecimal selectionAvgScore;
    @Column(name = "diem_tb_nghiem_thu", precision = 5, scale = 2)
    private BigDecimal acceptanceAvgScore;
    @Enumerated(EnumType.STRING) @Column(name = "xep_loai_nghiem_thu", length = 20)
    private AcceptanceGrade acceptanceGrade;
    @Column(name = "ngay_nghiem_thu")
    private LocalDate acceptanceDate;
    @Column(name = "so_xac_nhan_hoan_thanh", length = 50)
    private String completionCertificateNo;
    @Column(name = "da_quyet_toan", nullable = false)
    private boolean financiallySettled = false;
    @Column(name = "ngay_quyet_toan")
    private LocalDate financialSettlementDate;
    @Column(name = "da_dong_ho_so", nullable = false)
    private boolean archived = false;
    @Column(name = "ngay_dong_ho_so")
    private LocalDate archivedDate;
    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;
    @Column(name = "ngay_cap_nhat", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    public ResearchProject() { }

    public void initialize(String code, String title, String researchField, ResearchType researchType,
                           Integer durationMonths, BigDecimal proposedBudget, Long registrationPeriodId,
                           String departmentCode, Long principalInvestigatorId, String urgency, String objectives,
                           String mainContent, String expectedResults, String expectedImpact, JsonNode proposalDetails) {
        this.code = code; this.title = title; this.researchField = researchField; this.researchType = researchType;
        this.durationMonths = durationMonths; this.proposedBudget = proposedBudget; this.registrationPeriodId = registrationPeriodId;
        this.departmentCode = departmentCode; this.principalInvestigatorId = principalInvestigatorId;
        this.urgency = urgency; this.objectives = objectives; this.mainContent = mainContent;
        this.expectedResults = expectedResults; this.expectedImpact = expectedImpact; this.proposalDetails = proposalDetails;
        this.status = ProjectStatus.DRAFT;
        this.extensionMonths = 0;
        this.financiallySettled = false;
        this.archived = false;
    }

    public void updateDraft(String title, String researchField, ResearchType researchType, Integer durationMonths,
                            BigDecimal proposedBudget, Long registrationPeriodId, String departmentCode,
                            String urgency, String objectives, String mainContent, String expectedResults,
                            String expectedImpact, JsonNode proposalDetails) {
        this.title = title; this.researchField = researchField; this.researchType = researchType;
        this.durationMonths = durationMonths; this.proposedBudget = proposedBudget; this.registrationPeriodId = registrationPeriodId;
        this.departmentCode = departmentCode; this.urgency = urgency; this.objectives = objectives;
        this.mainContent = mainContent; this.expectedResults = expectedResults; this.expectedImpact = expectedImpact;
        this.proposalDetails = proposalDetails;
    }

    public void updateDescription(ResearchType researchType, Integer durationMonths, BigDecimal proposedBudget,
                                  String urgency, String objectives, String mainContent, String expectedResults,
                                  String expectedImpact, JsonNode proposalDetails) {
        this.researchType = researchType;
        if (durationMonths != null) this.durationMonths = durationMonths;
        if (proposedBudget != null) this.proposedBudget = proposedBudget;
        this.urgency = urgency;
        this.objectives = objectives;
        this.mainContent = mainContent;
        this.expectedResults = expectedResults;
        this.expectedImpact = expectedImpact;
        this.proposalDetails = proposalDetails;
    }

    public void applyApprovedModification(String newTitle, String newMainContent, String newExpectedResults,
                                          Long newPrincipalInvestigatorId, BigDecimal newProposedBudget,
                                          JsonNode updatedProposalDetails) {
        if (newTitle != null && !newTitle.isBlank()) this.title = newTitle.trim();
        if (newMainContent != null && !newMainContent.isBlank()) this.mainContent = newMainContent.trim();
        if (newExpectedResults != null && !newExpectedResults.isBlank()) this.expectedResults = newExpectedResults.trim();
        if (newPrincipalInvestigatorId != null) this.principalInvestigatorId = newPrincipalInvestigatorId;
        if (newProposedBudget != null) this.proposedBudget = newProposedBudget;
        if (updatedProposalDetails != null) this.proposalDetails = updatedProposalDetails;
    }

    public void applyExtension(int addedMonths) {
        this.extensionMonths = (this.extensionMonths == null ? 0 : this.extensionMonths) + addedMonths;
        if (this.endDate != null) {
            this.endDate = this.endDate.plusMonths(addedMonths);
        }
    }

    public void setCode(String code) { this.code = code; }
    public void submit(LocalDateTime time) { this.status = ProjectStatus.PROPOSED; this.submittedAt = time; this.returnReason = null; }
    public void returnToDraft(String reason) { this.status = ProjectStatus.DRAFT; this.returnReason = reason; }
    public void markScreened() { this.status = ProjectStatus.SCREENED; this.returnReason = null; }
    public void transitionTo(ProjectStatus nextStatus) { this.status = nextStatus; }
    public void markRejected(String reason) { this.status = ProjectStatus.REJECTED; this.rejectionReason = reason; }
    public void recordSelectionResult(BigDecimal avgScore, boolean passed, String rejectionReason) {
        this.selectionAvgScore = avgScore;
        if (passed) {
            this.status = ProjectStatus.SELECTION_APPROVED;
        } else {
            this.status = ProjectStatus.REJECTED;
            this.rejectionReason = rejectionReason;
        }
    }
    public void recordContractDates(LocalDate startDate, LocalDate endDate) {
        if (startDate != null) this.startDate = startDate;
        if (endDate != null) this.endDate = endDate;
        this.status = ProjectStatus.CONTRACT_SIGNED;
    }
    public void recordAcceptanceEvaluation(BigDecimal avgScore, AcceptanceGrade grade, LocalDate evaluationDate) {
        this.acceptanceAvgScore = avgScore;
        this.acceptanceGrade = grade;
        this.acceptanceDate = evaluationDate;
        this.status = ProjectStatus.EVALUATED;
    }
    public void confirmHandoverAndLiquidate(String completionCertificateNo) {
        if (completionCertificateNo != null && !completionCertificateNo.isBlank()) {
            this.completionCertificateNo = completionCertificateNo.trim();
        }
        this.status = ProjectStatus.LIQUIDATED;
    }
    public void markFinanciallySettled(LocalDate date) {
        this.financiallySettled = true;
        this.financialSettlementDate = date;
    }
    public void archiveDossier(LocalDate date, boolean markCompleted) {
        this.archived = true;
        this.archivedDate = date;
        if (markCompleted) {
            this.status = ProjectStatus.COMPLETED;
        }
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getTitle() { return title; }
    public String getResearchField() { return researchField; }
    public ResearchType getResearchType() { return researchType; }
    public Integer getDurationMonths() { return durationMonths; }
    public BigDecimal getProposedBudget() { return proposedBudget; }
    public Long getRegistrationPeriodId() { return registrationPeriodId; }
    public String getDepartmentCode() { return departmentCode; }
    public Long getPrincipalInvestigatorId() { return principalInvestigatorId; }
    public ProjectStatus getStatus() { return status; }
    public String getUrgency() { return urgency; }
    public String getObjectives() { return objectives; }
    public String getMainContent() { return mainContent; }
    public String getExpectedResults() { return expectedResults; }
    public String getExpectedImpact() { return expectedImpact; }
    public JsonNode getProposalDetails() { return proposalDetails; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public Integer getExtensionMonths() { return extensionMonths; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public String getReturnReason() { return returnReason; }
    public String getRejectionReason() { return rejectionReason; }
    public BigDecimal getSelectionAvgScore() { return selectionAvgScore; }
    public BigDecimal getAcceptanceAvgScore() { return acceptanceAvgScore; }
    public AcceptanceGrade getAcceptanceGrade() { return acceptanceGrade; }
    public LocalDate getAcceptanceDate() { return acceptanceDate; }
    public String getCompletionCertificateNo() { return completionCertificateNo; }
    public boolean isFinanciallySettled() { return financiallySettled; }
    public LocalDate getFinancialSettlementDate() { return financialSettlementDate; }
    public boolean isArchived() { return archived; }
    public LocalDate getArchivedDate() { return archivedDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
