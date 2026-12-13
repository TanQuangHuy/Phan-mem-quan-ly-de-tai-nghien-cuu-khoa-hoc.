package vn.edu.ute.datn.modules.notification.dto;

import java.time.LocalDateTime;

public record NotificationItemResponse(
        String id,
        String category,
        String severity,
        String title,
        String message,
        Long projectId,
        String projectCode,
        String targetPage,
        LocalDateTime timestamp) { }
