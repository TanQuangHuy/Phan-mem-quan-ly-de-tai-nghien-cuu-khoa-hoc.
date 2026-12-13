package vn.edu.ute.datn.modules.department.dto;

import vn.edu.ute.datn.modules.department.entity.DepartmentType;

public record DepartmentResponse(String code, String name, DepartmentType type) { }
