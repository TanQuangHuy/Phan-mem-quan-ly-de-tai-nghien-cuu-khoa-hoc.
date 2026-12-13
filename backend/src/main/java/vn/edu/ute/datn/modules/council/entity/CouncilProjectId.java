package vn.edu.ute.datn.modules.council.entity;

import java.io.Serializable;
import java.util.Objects;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class CouncilProjectId implements Serializable {
    @Column(name = "id_hoi_dong", nullable = false)
    private Long councilId;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    public CouncilProjectId() { }

    public CouncilProjectId(Long councilId, Long projectId) {
        this.councilId = councilId;
        this.projectId = projectId;
    }

    public Long getCouncilId() { return councilId; }
    public Long getProjectId() { return projectId; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof CouncilProjectId that)) return false;
        return Objects.equals(councilId, that.councilId) && Objects.equals(projectId, that.projectId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(councilId, projectId);
    }
}
