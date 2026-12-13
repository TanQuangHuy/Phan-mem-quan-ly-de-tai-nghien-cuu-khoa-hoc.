package vn.edu.ute.datn.modules.progress.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.progress.dto.ProgressReportRequest;
import vn.edu.ute.datn.modules.progress.dto.ProgressReportResponse;
import vn.edu.ute.datn.modules.progress.dto.ProgressReviewRequest;
import vn.edu.ute.datn.modules.progress.service.ProgressReportService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/progress-reports")
public class ProgressReportController {
    private final ProgressReportService service;

    public ProgressReportController(ProgressReportService service) { this.service = service; }

    @GetMapping
    public List<ProgressReportResponse> list(@RequestParam(required = false) Long projectId, JwtAuthenticationToken actor) {
        return service.list(projectId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM', 'QLKH')")
    public ProgressReportResponse create(@Valid @RequestBody ProgressReportRequest request,
                                         JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('QLKH')")
    public ProgressReportResponse review(@PathVariable Long id, @Valid @RequestBody ProgressReviewRequest request,
                                         JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.review(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }
}
