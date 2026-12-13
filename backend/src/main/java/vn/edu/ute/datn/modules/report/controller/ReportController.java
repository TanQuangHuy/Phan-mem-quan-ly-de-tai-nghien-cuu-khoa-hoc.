package vn.edu.ute.datn.modules.report.controller;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.report.dto.ReportOverviewResponse;
import vn.edu.ute.datn.modules.report.service.ReportService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {
    private final ReportService service;

    public ReportController(ReportService service) { this.service = service; }

    @GetMapping("/overview")
    public ReportOverviewResponse overview(JwtAuthenticationToken actor) {
        return service.overview(SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }
}
