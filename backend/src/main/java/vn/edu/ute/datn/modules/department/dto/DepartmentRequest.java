package vn.edu.ute.datn.modules.department.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import vn.edu.ute.datn.modules.department.entity.DepartmentType;

public record DepartmentRequest(
        @NotBlank(message = "Mã đơn vị không được để trống") @Size(max = 20, message = "Mã đơn vị tối đa 20 ký tự") String code,
        @NotBlank(message = "Tên đơn vị không được để trống") @Size(max = 255, message = "Tên đơn vị tối đa 255 ký tự") String name,
        @NotNull(message = "Loại đơn vị không được để trống") DepartmentType type) { }
