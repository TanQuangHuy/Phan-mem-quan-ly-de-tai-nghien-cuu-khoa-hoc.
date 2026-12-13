package vn.edu.ute.datn.modules.document.dto;

import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;
import vn.edu.ute.datn.modules.document.entity.DocumentStatus;

public record ProjectDocumentResponse(
        Long id,
        Long projectId,
        String projectCode,
        String projectTitle,
        String departmentCode,
        String formCode,
        String formName,
        String fileName,
        Long fileSize,
        String contentType,
        boolean hasPhysicalFile,
        Long uploadedBy,
        String uploadedByName,
        Integer version,
        DocumentStatus status,
        Long previousVersionId,
        JsonNode content,
        LocalDateTime createdAt) { }
