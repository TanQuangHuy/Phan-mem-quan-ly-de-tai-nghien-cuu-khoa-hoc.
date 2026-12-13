package vn.edu.ute.datn.modules.decision.entity;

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
@Table(name = "quyet_dinh")
public class Decision {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_quyet_dinh")
    private Long id;

    @Column(name = "so_quyet_dinh", nullable = false, length = 100)
    private String decisionNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "loai_quyet_dinh", nullable = false, length = 30)
    private DecisionType decisionType;

    @Column(name = "ngay_ky")
    private LocalDate signedDate;

    @Column(name = "ten_tap_tin", length = 255)
    private String fileName;

    @Column(name = "duong_dan_tap_tin", length = 500)
    private String filePath;

    @Column(name = "ngay_tao", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public Decision() { }

    public void update(String decisionNumber, DecisionType decisionType, LocalDate signedDate) {
        this.decisionNumber = decisionNumber;
        this.decisionType = decisionType;
        this.signedDate = signedDate;
    }

    public void attachFile(String fileName, String filePath) {
        this.fileName = fileName;
        this.filePath = filePath;
    }

    public Long getId() { return id; }
    public String getDecisionNumber() { return decisionNumber; }
    public DecisionType getDecisionType() { return decisionType; }
    public LocalDate getSignedDate() { return signedDate; }
    public String getFileName() { return fileName; }
    public String getFilePath() { return filePath; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
