package vn.edu.ute.datn.modules.council.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.council.entity.CouncilStatus;
import vn.edu.ute.datn.modules.council.entity.CouncilType;

public record CouncilRequest(
        @NotBlank @Size(max = 50) String code,
        @Size(max = 255) String name,
        @NotNull CouncilType councilType,
        Long decisionId,
        @NotBlank @Size(max = 20) String departmentCode,
        @Size(max = 100) String disciplineGroup,
        CouncilStatus status,
        LocalDate meetingDate,
        LocalTime meetingTime,
        @Size(max = 255) String meetingLocation,
        String note) { }
