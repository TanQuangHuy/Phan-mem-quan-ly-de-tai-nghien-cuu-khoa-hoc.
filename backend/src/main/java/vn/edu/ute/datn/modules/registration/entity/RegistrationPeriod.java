package vn.edu.ute.datn.modules.registration.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "dot_dang_ky")
public class RegistrationPeriod {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_dot")
    private Long id;

    @Column(name = "ten_dot", nullable = false, length = 255)
    private String name;

    @Column(name = "nam_hoc", nullable = false, length = 20)
    private String academicYear;

    @Enumerated(EnumType.STRING)
    @Column(name = "cap_de_tai", nullable = false, length = 20)
    private ProjectLevel projectLevel;

    @Column(name = "ngay_bat_dau", nullable = false)
    private LocalDate startDate;

    @Column(name = "ngay_ket_thuc", nullable = false)
    private LocalDate endDate;

    @Column(name = "trang_thai_mo", nullable = false)
    private boolean open;

    @Column(name = "quy_kinh_phi", precision = 15, scale = 2)
    private BigDecimal fundingPool;

    @Column(name = "so_ngay_han_ky_hop_dong")
    private Integer contractSigningDays;

    @Column(name = "mo_ta", columnDefinition = "text")
    private String description;

    @Column(name = "tao_boi", nullable = false)
    private Long createdBy;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public RegistrationPeriod() { }

    public void update(String name, String academicYear, ProjectLevel projectLevel, LocalDate startDate,
                       LocalDate endDate, BigDecimal fundingPool, Integer contractSigningDays, String description) {
        this.name = name;
        this.academicYear = academicYear;
        this.projectLevel = projectLevel;
        this.startDate = startDate;
        this.endDate = endDate;
        this.fundingPool = fundingPool;
        this.contractSigningDays = contractSigningDays;
        this.description = description;
    }

    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }
    public void setOpen(boolean open) { this.open = open; }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getAcademicYear() { return academicYear; }
    public ProjectLevel getProjectLevel() { return projectLevel; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public boolean isOpen() { return open; }
    public BigDecimal getFundingPool() { return fundingPool; }
    public Integer getContractSigningDays() { return contractSigningDays; }
    public String getDescription() { return description; }
    public Long getCreatedBy() { return createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
