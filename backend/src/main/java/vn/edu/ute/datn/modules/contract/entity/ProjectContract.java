package vn.edu.ute.datn.modules.contract.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "hop_dong")
public class ProjectContract {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_hop_dong")
    private Long id;

    @Column(name = "so_hop_dong", nullable = false, length = 100, unique = true)
    private String contractNumber;

    @Column(name = "id_de_tai", nullable = false, unique = true)
    private Long projectId;

    @Column(name = "ngay_ky")
    private LocalDate signedDate;

    @Column(name = "han_ky")
    private LocalDate signingDeadline;

    @Column(name = "ngay_bat_dau")
    private LocalDate startDate;

    @Column(name = "ngay_ket_thuc")
    private LocalDate endDate;

    @Column(name = "yeu_cau_tam_ung", nullable = false)
    private boolean advanceRequested = false;

    @Column(name = "tien_tam_ung", precision = 15, scale = 2)
    private BigDecimal advanceAmount;

    @Column(name = "da_thanh_ly", nullable = false)
    private boolean liquidated = false;

    @Column(name = "ngay_thanh_ly")
    private LocalDate liquidationDate;

    @Column(name = "ghi_chu_thanh_ly", columnDefinition = "text")
    private String liquidationNote;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public ProjectContract() { }

    public void initialize(String contractNumber, Long projectId, LocalDate signingDeadline,
                           LocalDate startDate, LocalDate endDate, boolean advanceRequested, BigDecimal advanceAmount) {
        this.contractNumber = contractNumber;
        this.projectId = projectId;
        this.signingDeadline = signingDeadline;
        this.startDate = startDate;
        this.endDate = endDate;
        this.advanceRequested = advanceRequested;
        this.advanceAmount = advanceAmount;
        this.liquidated = false;
    }

    public void updateTerms(String contractNumber, LocalDate signingDeadline, LocalDate startDate, LocalDate endDate,
                            boolean advanceRequested, BigDecimal advanceAmount) {
        this.contractNumber = contractNumber;
        this.signingDeadline = signingDeadline;
        this.startDate = startDate;
        this.endDate = endDate;
        this.advanceRequested = advanceRequested;
        this.advanceAmount = advanceAmount;
    }

    public void sign(LocalDate signedDate) {
        this.signedDate = signedDate;
    }

    public void markLiquidated(LocalDate liquidationDate, String liquidationNote) {
        this.liquidated = true;
        this.liquidationDate = liquidationDate;
        this.liquidationNote = liquidationNote;
    }

    public Long getId() { return id; }
    public String getContractNumber() { return contractNumber; }
    public Long getProjectId() { return projectId; }
    public LocalDate getSignedDate() { return signedDate; }
    public LocalDate getSigningDeadline() { return signingDeadline; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public boolean isAdvanceRequested() { return advanceRequested; }
    public BigDecimal getAdvanceAmount() { return advanceAmount; }
    public boolean isLiquidated() { return liquidated; }
    public LocalDate getLiquidationDate() { return liquidationDate; }
    public String getLiquidationNote() { return liquidationNote; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
