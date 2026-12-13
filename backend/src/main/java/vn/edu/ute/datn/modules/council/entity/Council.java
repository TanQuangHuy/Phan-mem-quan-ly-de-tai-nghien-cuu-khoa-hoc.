package vn.edu.ute.datn.modules.council.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "hoi_dong")
public class Council {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_hoi_dong")
    private Long id;

    @Column(name = "ma_hoi_dong", nullable = false, length = 50, unique = true)
    private String code;

    @Column(name = "ten_hoi_dong", length = 255)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_hoi_dong", nullable = false, length = 20)
    private CouncilType councilType;

    @Column(name = "id_quyet_dinh")
    private Long decisionId;

    @Column(name = "ma_khoa", nullable = false, length = 20)
    private String departmentCode;

    @Column(name = "nhom_nganh", length = 100)
    private String disciplineGroup;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 20)
    private CouncilStatus status = CouncilStatus.DE_XUAT;

    @Column(name = "ngay_hop")
    private LocalDate meetingDate;

    @Column(name = "gio_hop")
    private LocalTime meetingTime;

    @Column(name = "dia_diem_hop", length = 255)
    private String meetingLocation;

    @Column(name = "ghi_chu", columnDefinition = "text")
    private String note;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public Council() { }

    public void initialize(String code, String name, CouncilType councilType, Long decisionId, String departmentCode,
                           String disciplineGroup, CouncilStatus status, LocalDate meetingDate, LocalTime meetingTime,
                           String meetingLocation, String note) {
        this.code = code;
        update(name, councilType, decisionId, departmentCode, disciplineGroup, status, meetingDate, meetingTime, meetingLocation, note);
    }

    public void update(String name, CouncilType councilType, Long decisionId, String departmentCode,
                       String disciplineGroup, CouncilStatus status, LocalDate meetingDate, LocalTime meetingTime,
                       String meetingLocation, String note) {
        this.name = name;
        this.councilType = councilType;
        this.decisionId = decisionId;
        this.departmentCode = departmentCode;
        this.disciplineGroup = disciplineGroup;
        this.status = status != null ? status : (decisionId != null ? CouncilStatus.DA_CO_QUYET_DINH : CouncilStatus.DE_XUAT);
        this.meetingDate = meetingDate;
        this.meetingTime = meetingTime;
        this.meetingLocation = meetingLocation;
        this.note = note;
    }

    public void markMet() {
        if (this.status == CouncilStatus.DE_XUAT || this.status == CouncilStatus.DA_CO_QUYET_DINH) {
            this.status = CouncilStatus.DA_HOP;
        }
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public CouncilType getCouncilType() { return councilType; }
    public Long getDecisionId() { return decisionId; }
    public String getDepartmentCode() { return departmentCode; }
    public String getDisciplineGroup() { return disciplineGroup; }
    public CouncilStatus getStatus() { return status; }
    public LocalDate getMeetingDate() { return meetingDate; }
    public LocalTime getMeetingTime() { return meetingTime; }
    public String getMeetingLocation() { return meetingLocation; }
    public String getNote() { return note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
