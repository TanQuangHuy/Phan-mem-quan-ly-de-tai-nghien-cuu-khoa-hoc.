package vn.edu.ute.datn.modules.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import java.time.LocalDateTime;

@Entity
@Table(name = "nguoi_dung")
public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_nguoi_dung")
    private Long id;

    @Column(name = "ten_dang_nhap", nullable = false, length = 50)
    private String username;

    @Column(name = "mat_khau_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "ho_ten", nullable = false, length = 100)
    private String fullName;

    @Column(name = "email", nullable = false, length = 100)
    private String email;

    @Column(name = "so_dien_thoai", length = 20)
    private String phone;

    @Column(name = "ma_khoa", length = 20)
    private String departmentCode;

    @Column(name = "hoc_vi", length = 50)
    private String degree;

    @Column(name = "chuc_danh_khoa_hoc", length = 50)
    private String academicTitle;

    @Column(name = "nam_sinh")
    private Short birthYear;

    @Column(name = "don_vi_cong_tac", length = 255)
    private String workplace;

    @Column(name = "chuyen_mon", length = 255)
    private String expertise;

    @Column(name = "dia_chi_lien_he", length = 255)
    private String contactAddress;

    @Column(name = "la_nguoi_ngoai_truong", nullable = false)
    private boolean external;

    @Enumerated(EnumType.STRING)
    @Column(name = "trang_thai", nullable = false, length = 8)
    private AccountStatus status;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public UserAccount() { }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getDepartmentCode() { return departmentCode; }
    public String getDegree() { return degree; }
    public String getAcademicTitle() { return academicTitle; }
    public Short getBirthYear() { return birthYear; }
    public String getWorkplace() { return workplace; }
    public String getExpertise() { return expertise; }
    public String getContactAddress() { return contactAddress; }
    public boolean isExternal() { return external; }
    public AccountStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void initialize(String username, String passwordHash, String fullName, String email, String phone,
                           String departmentCode, String degree, String academicTitle, Short birthYear,
                           String workplace, String expertise, String contactAddress, boolean external, AccountStatus status) {
        this.username = username; this.passwordHash = passwordHash; this.fullName = fullName; this.email = email;
        this.phone = phone; this.departmentCode = departmentCode; this.degree = degree; this.academicTitle = academicTitle;
        this.birthYear = birthYear; this.workplace = workplace; this.expertise = expertise;
        this.contactAddress = contactAddress; this.external = external; this.status = status;
    }

    public void updateProfile(String fullName, String email, String phone, String departmentCode, String degree,
                              String academicTitle, Short birthYear, String workplace, String expertise,
                              String contactAddress, boolean external, AccountStatus status) {
        this.fullName = fullName; this.email = email; this.phone = phone; this.departmentCode = departmentCode;
        this.degree = degree; this.academicTitle = academicTitle; this.birthYear = birthYear;
        this.workplace = workplace; this.expertise = expertise; this.contactAddress = contactAddress;
        this.external = external; this.status = status;
    }

    public void changePassword(String passwordHash) { this.passwordHash = passwordHash; }
}
