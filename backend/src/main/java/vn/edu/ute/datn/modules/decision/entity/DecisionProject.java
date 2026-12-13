package vn.edu.ute.datn.modules.decision.entity;

import java.math.BigDecimal;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "quyet_dinh_de_tai")
public class DecisionProject {
    @EmbeddedId
    private DecisionProjectId id;

    @Column(name = "kinh_phi_duoc_giao", nullable = false, precision = 15, scale = 2)
    private BigDecimal assignedBudget = BigDecimal.ZERO;

    public DecisionProject() { }

    public DecisionProject(Long decisionId, Long projectId, BigDecimal assignedBudget) {
        this.id = new DecisionProjectId(decisionId, projectId);
        this.assignedBudget = assignedBudget == null ? BigDecimal.ZERO : assignedBudget;
    }

    public DecisionProjectId getId() { return id; }
    public BigDecimal getAssignedBudget() { return assignedBudget; }
}
