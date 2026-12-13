package vn.edu.ute.datn.modules.configuration.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.configuration.dto.ConfigurationRequest;
import vn.edu.ute.datn.modules.configuration.dto.ConfigurationResponse;
import vn.edu.ute.datn.modules.configuration.service.SystemConfigurationService;

@RestController
@RequestMapping("/api/v1/configuration")
public class SystemConfigurationController {
    private final SystemConfigurationService service;
    public SystemConfigurationController(SystemConfigurationService service) { this.service = service; }
    @GetMapping @PreAuthorize("hasRole('ADMIN')")
    public List<ConfigurationResponse> list() { return service.list(); }
    @PutMapping @PreAuthorize("hasRole('ADMIN')")
    public ConfigurationResponse save(@Valid @RequestBody ConfigurationRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.save(request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }
    @DeleteMapping("/{key}") @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable String key, JwtAuthenticationToken actor, HttpServletRequest http) {
        service.delete(key, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }
}
