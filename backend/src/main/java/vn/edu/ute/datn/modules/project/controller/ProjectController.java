package vn.edu.ute.datn.modules.project.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.project.dto.HandoverConfirmationRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectDescriptionRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectResponse;
import vn.edu.ute.datn.modules.project.dto.ScreeningRequest;
import vn.edu.ute.datn.modules.project.service.ProjectService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {
    private final ProjectService service;

    public ProjectController(ProjectService service) { this.service = service; }

    @GetMapping
    public List<ProjectResponse> list(JwtAuthenticationToken actor) {
        return service.list(SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @GetMapping("/{id}")
    public ProjectResponse get(@PathVariable Long id, JwtAuthenticationToken actor) {
        return service.get(id, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN')")
    public ProjectResponse create(@Valid @RequestBody ProjectRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM')")
    public ProjectResponse update(@PathVariable Long id, @Valid @RequestBody ProjectRequest request,
                                  JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.updateDraft(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM')")
    public ProjectResponse submit(@PathVariable Long id, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.submit(id, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/return-proposal")
    @PreAuthorize("hasAnyRole('QLKH', 'BCN_KHOA')")
    public ProjectResponse returnProposal(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                          JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.returnProposal(id, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/screen")
    @PreAuthorize("hasRole('QLKH')")
    public ProjectResponse screen(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                  JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.markScreened(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/submit-description")
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM')")
    public ProjectResponse submitDescription(@PathVariable Long id, @Valid @RequestBody ProjectDescriptionRequest request,
                                             JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.submitDescription(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/start-implementation")
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM', 'QLKH')")
    public ProjectResponse startImplementation(@PathVariable Long id, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.startImplementation(id, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/request-acceptance")
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM')")
    public ProjectResponse requestAcceptance(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                             JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.requestAcceptance(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/require-revision")
    @PreAuthorize("hasRole('QLKH')")
    public ProjectResponse requireRevision(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                           JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.requireRevision(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/confirm-handover")
    @PreAuthorize("hasRole('QLKH')")
    public ProjectResponse confirmHandover(@PathVariable Long id, @Valid @RequestBody HandoverConfirmationRequest request,
                                           JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.confirmHandover(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/settle-finance")
    @PreAuthorize("hasRole('KH_TC')")
    public ProjectResponse settleFinance(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                         JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.settleFinance(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/archive")
    @PreAuthorize("hasRole('QLKH')")
    public ProjectResponse archive(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                   JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.archive(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }
}
