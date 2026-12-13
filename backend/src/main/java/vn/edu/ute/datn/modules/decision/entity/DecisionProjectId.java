package vn.edu.ute.datn.modules.decision.entity;

import java.io.Serializable;
import java.util.Objects;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class DecisionProjectId implements Serializable {
    @Column(name = "id_quyet_dinh", nullable = false)
    private Long decisionId;

    @Column(name = "id_de_tai", nullable = false)
    private Long projectId;

    public DecisionProjectId() { }

    public DecisionProjectId(Long decisionId, Long projectId) {
        this.decisionId = decisionId;
        this.projectId = projectId;
    }

    public Long getDecisionId() { return decisionId; }
    public Long getProjectId() { return projectId; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof DecisionProjectId that)) return false;
        return Objects.equals(decisionId, that.decisionId) && Objects.equals(projectId, that.projectId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(decisionId, projectId);
    }
}
