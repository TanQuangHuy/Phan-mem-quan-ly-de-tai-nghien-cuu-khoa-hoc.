package vn.edu.ute.datn.modules.adjustment.controller;

import java.util.List;
import java.util.Map;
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
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentCreateRequest;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentResponse;
import vn.edu.ute.datn.modules.adjustment.dto.AdjustmentReviewRequest;
import vn.edu.ute.datn.modules.adjustment.service.AdjustmentService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/adjustments")
public class AdjustmentController {
    private final AdjustmentService service;

    public AdjustmentController(AdjustmentService service) { this.service = service; }

    @GetMapping
    public List<AdjustmentResponse> list(@RequestParam(required = false) Long projectId, JwtAuthenticationToken actor) {
        return service.list(projectId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM')")
    public AdjustmentResponse create(@Valid @RequestBody AdjustmentCreateRequest request,
                                     JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/link-council")
    @PreAuthorize("hasRole('QLKH')")
    public AdjustmentResponse linkCouncil(@PathVariable Long id, @RequestBody Map<String, Long> body,
                                          JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.linkCouncil(id, body.get("councilId"), SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('BGH', 'QLKH')")
    public AdjustmentResponse review(@PathVariable Long id, @Valid @RequestBody AdjustmentReviewRequest request,
                                     JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.review(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }
}
