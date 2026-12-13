package vn.edu.ute.datn.modules.council.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import vn.edu.ute.datn.modules.council.entity.CouncilPosition;

public record CouncilAssignmentRequest(
        @NotNull @Positive Long projectId,
        @NotNull @Positive Long userId,
        @NotNull CouncilPosition position) { }
