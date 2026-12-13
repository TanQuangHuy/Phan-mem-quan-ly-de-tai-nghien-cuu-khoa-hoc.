package vn.edu.ute.datn.modules.user.dto;

import java.util.Set;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.entity.SystemRole;

public record UserRequest(
        @NotBlank @Size(max = 50) String username,
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 100) String email,
        @Size(max = 20) String phone,
        @Size(max = 20) String departmentCode,
        @Size(max = 50) String degree,
        @Size(max = 50) String academicTitle,
        Short birthYear,
        @Size(max = 255) String workplace,
        @Size(max = 255) String expertise,
        @Size(max = 255) String contactAddress,
        boolean external,
        @NotNull AccountStatus status,
        @NotEmpty Set<SystemRole> roles,
        @Size(max = 128) String password) { }
