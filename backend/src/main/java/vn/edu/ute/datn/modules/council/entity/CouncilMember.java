package vn.edu.ute.datn.modules.council.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "thanh_vien_hoi_dong")
public class CouncilMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "id_hoi_dong", nullable = false)
    private Long councilId;

    @Column(name = "id_nguoi_dung", nullable = false)
    private Long userId;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    @Enumerated(EnumType.STRING)
    @Column(name = "vi_tri_trong_hoi", nullable = false, length = 20)
    private CouncilPosition position;

    public CouncilMember() { }

    public CouncilMember(Long councilId, Long userId, Long projectId, CouncilPosition position) {
        this.councilId = councilId;
        this.userId = userId;
        this.projectId = projectId;
        this.position = position;
    }

    public void updatePosition(CouncilPosition position) { this.position = position; }

    public Long getId() { return id; }
    public Long getCouncilId() { return councilId; }
    public Long getUserId() { return userId; }
    public Long getProjectId() { return projectId; }
    public CouncilPosition getPosition() { return position; }
}
