package vn.edu.ute.datn.modules.audit.controller;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.audit.dto.AuditLogResponse;
import vn.edu.ute.datn.modules.audit.service.AuditQueryService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
public class AuditController {
    private final AuditQueryService service;

    public AuditController(AuditQueryService service) { this.service = service; }

    @GetMapping("/api/v1/audit-logs")
    @PreAuthorize("hasAnyRole('ADMIN', 'QLKH', 'BGH')")
    public List<AuditLogResponse> search(@RequestParam(required = false) String action,
                                         @RequestParam(required = false) String entityName,
                                         @RequestParam(required = false) String entityId) {
        return service.search(action, entityName, entityId);
    }

    @GetMapping("/api/v1/projects/{projectId}/history")
    public List<AuditLogResponse> projectHistory(@PathVariable Long projectId, JwtAuthenticationToken actor) {
        return service.listProjectHistory(projectId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }
}
