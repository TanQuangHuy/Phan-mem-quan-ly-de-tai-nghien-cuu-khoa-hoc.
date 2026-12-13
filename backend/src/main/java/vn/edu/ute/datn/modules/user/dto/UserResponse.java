package vn.edu.ute.datn.modules.user.dto;

import java.time.LocalDateTime;
import java.util.Set;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.entity.SystemRole;

public record UserResponse(Long id, String username, String fullName, String email, String phone,
                           String departmentCode, String degree, String academicTitle, Short birthYear,
                           String workplace, String expertise, String contactAddress, boolean external,
                           AccountStatus status, Set<SystemRole> roles, LocalDateTime createdAt) { }
