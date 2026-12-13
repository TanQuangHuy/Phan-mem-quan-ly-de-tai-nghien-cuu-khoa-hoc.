package vn.edu.ute.datn.modules.audit.dto;

import java.time.LocalDateTime;
import tools.jackson.databind.JsonNode;

public record AuditLogResponse(
        Long id,
        Long userId,
        String actorName,
        String action,
        String entityName,
        String entityId,
        String ipAddress,
        JsonNode details,
        LocalDateTime createdAt) { }
