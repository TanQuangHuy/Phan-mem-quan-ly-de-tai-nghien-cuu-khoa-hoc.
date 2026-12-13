package vn.edu.ute.datn.modules.council.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.council.dto.CouncilAssignmentRequest;
import vn.edu.ute.datn.modules.council.dto.CouncilRequest;
import vn.edu.ute.datn.modules.council.dto.CouncilResponse;
import vn.edu.ute.datn.modules.council.dto.CouncilSummaryRequest;
import vn.edu.ute.datn.modules.council.service.CouncilService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/councils")
public class CouncilController {
    private final CouncilService service;

    public CouncilController(CouncilService service) { this.service = service; }

    @GetMapping
    public List<CouncilResponse> list(JwtAuthenticationToken actor) {
        return service.list(SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('QLKH', 'BGH', 'BCN_KHOA')")
    public CouncilResponse create(@Valid @RequestBody CouncilRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('QLKH', 'BGH')")
    public CouncilResponse update(@PathVariable Long id, @Valid @RequestBody CouncilRequest request,
                                  JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/assignments")
    @PreAuthorize("hasAnyRole('QLKH', 'BGH', 'BCN_KHOA')")
    public CouncilResponse addAssignment(@PathVariable Long id, @Valid @RequestBody CouncilAssignmentRequest request,
                                         JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.addAssignment(id, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @DeleteMapping("/{id}/assignments/{assignmentId}")
    @PreAuthorize("hasAnyRole('QLKH', 'BGH', 'BCN_KHOA')")
    public CouncilResponse removeAssignment(@PathVariable Long id, @PathVariable Long assignmentId,
                                            JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.removeAssignment(id, assignmentId, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/projects/{projectId}/summarize")
    public CouncilResponse summarize(@PathVariable Long id, @PathVariable Long projectId,
                                     @Valid @RequestBody CouncilSummaryRequest request,
                                     JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.summarizeProject(id, projectId, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }
}
