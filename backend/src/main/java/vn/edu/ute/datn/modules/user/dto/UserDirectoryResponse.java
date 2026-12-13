package vn.edu.ute.datn.modules.user.dto;

public record UserDirectoryResponse(
        Long id,
        String username,
        String fullName,
        String departmentCode,
        String degree,
        String academicTitle,
        String workplace,
        String expertise,
        boolean external) { }
