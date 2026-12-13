package vn.edu.ute.datn.modules.department.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "khoa")
public class Department {
    @Id
    @Column(name = "ma_khoa", nullable = false, length = 20)
    private String code;

    @Column(name = "ten_khoa", nullable = false, length = 255)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_khoa", nullable = false, length = 20)
    private DepartmentType type;

    public Department() { }

    public String getCode() { return code; }
    public String getName() { return name; }
    public DepartmentType getType() { return type; }
    public void setCode(String code) { this.code = code; }
    public void update(String name, DepartmentType type) { this.name = name; this.type = type; }
}
