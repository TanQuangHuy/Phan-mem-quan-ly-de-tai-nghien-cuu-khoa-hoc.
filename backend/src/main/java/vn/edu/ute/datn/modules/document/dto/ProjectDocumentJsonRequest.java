package vn.edu.ute.datn.modules.document.dto;

import tools.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectDocumentJsonRequest(
        @NotBlank @Size(max = 20) String formCode,
        @NotNull(message = "Nội dung biểu mẫu không được để trống") JsonNode content,
        boolean draft) { }
