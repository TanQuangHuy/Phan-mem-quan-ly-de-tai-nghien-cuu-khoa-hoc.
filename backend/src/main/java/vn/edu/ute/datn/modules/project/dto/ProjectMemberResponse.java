package vn.edu.ute.datn.modules.project.dto;

import java.math.BigDecimal;
import vn.edu.ute.datn.modules.project.entity.ProjectMemberRole;

public record ProjectMemberResponse(
        Long id,
        Long projectId,
        Long userId,
        String fullName,
        String username,
        String departmentCode,
        String degree,
        ProjectMemberRole memberRole,
        String taskDescription,
        BigDecimal workingDays,
        String workplaceAtTime,
        BigDecimal coefficient,
        BigDecimal amount) { }
