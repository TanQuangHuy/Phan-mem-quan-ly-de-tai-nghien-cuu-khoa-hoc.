package vn.edu.ute.datn.modules.project.entity;

import java.math.BigDecimal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "thanh_vien_de_tai")
public class ProjectMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    @Column(name = "id_nguoi_dung", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "vai_tro_thanh_vien", nullable = false, length = 30)
    private ProjectMemberRole memberRole;

    @Column(name = "nhiem_vu", columnDefinition = "text")
    private String taskDescription;

    @Column(name = "so_ngay_lam_viec", nullable = false, precision = 8, scale = 2)
    private BigDecimal workingDays = BigDecimal.ZERO;

    @Column(name = "don_vi_cong_tac_tai_thoi_diem", length = 255)
    private String workplaceAtTime;

    @Column(name = "he_so", precision = 6, scale = 3)
    private BigDecimal coefficient;

    @Column(name = "thanh_tien", precision = 15, scale = 2)
    private BigDecimal amount;

    public ProjectMember() { }

    public void initialize(Long projectId, Long userId, ProjectMemberRole memberRole, String taskDescription,
                           BigDecimal workingDays, String workplaceAtTime, BigDecimal coefficient, BigDecimal amount) {
        this.projectId = projectId;
        this.userId = userId;
        this.memberRole = memberRole;
        updateDetails(memberRole, taskDescription, workingDays, workplaceAtTime, coefficient, amount);
    }

    public void updateDetails(ProjectMemberRole memberRole, String taskDescription, BigDecimal workingDays,
                              String workplaceAtTime, BigDecimal coefficient, BigDecimal amount) {
        this.memberRole = memberRole;
        this.taskDescription = taskDescription;
        this.workingDays = workingDays == null ? BigDecimal.ZERO : workingDays;
        this.workplaceAtTime = workplaceAtTime;
        this.coefficient = coefficient;
        this.amount = amount;
    }

    public Long getId() { return id; }
    public Long getProjectId() { return projectId; }
    public Long getUserId() { return userId; }
    public ProjectMemberRole getMemberRole() { return memberRole; }
    public String getTaskDescription() { return taskDescription; }
    public BigDecimal getWorkingDays() { return workingDays; }
    public String getWorkplaceAtTime() { return workplaceAtTime; }
    public BigDecimal getCoefficient() { return coefficient; }
    public BigDecimal getAmount() { return amount; }
}
