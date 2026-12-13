package vn.edu.ute.datn.modules.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record HandoverConfirmationRequest(
        @NotBlank(message = "Số giấy xác nhận hoàn thành (BM20) không được để trống")
        @Size(max = 50)
        String completionCertificateNo,
        @NotBlank(message = "Ghi chú / căn cứ bàn giao không được để trống")
        String note) { }
