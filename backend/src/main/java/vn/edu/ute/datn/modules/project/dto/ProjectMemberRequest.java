package vn.edu.ute.datn.modules.project.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.project.entity.ProjectMemberRole;

public record ProjectMemberRequest(
        @NotNull @Positive Long userId,
        @NotNull ProjectMemberRole memberRole,
        String taskDescription,
        @DecimalMin("0.0") BigDecimal workingDays,
        @Size(max = 255) String workplaceAtTime,
        @DecimalMin("0.0") BigDecimal coefficient,
        @DecimalMin("0.0") BigDecimal amount) { }
