package vn.edu.ute.datn.modules.notification.controller;

import java.util.List;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.notification.dto.NotificationItemResponse;
import vn.edu.ute.datn.modules.notification.service.NotificationService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) { this.service = service; }

    @GetMapping
    public List<NotificationItemResponse> list(JwtAuthenticationToken actor) {
        return service.listForUser(SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }
}
