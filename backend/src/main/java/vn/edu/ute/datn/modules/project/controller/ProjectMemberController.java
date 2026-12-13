package vn.edu.ute.datn.modules.project.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.project.dto.ProjectMemberRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectMemberResponse;
import vn.edu.ute.datn.modules.project.service.ProjectMemberService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/members")
public class ProjectMemberController {
    private final ProjectMemberService service;

    public ProjectMemberController(ProjectMemberService service) { this.service = service; }

    @GetMapping
    public List<ProjectMemberResponse> list(@PathVariable Long projectId, JwtAuthenticationToken actor) {
        return service.list(projectId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    public ProjectMemberResponse add(@PathVariable Long projectId, @Valid @RequestBody ProjectMemberRequest request,
                                     JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.add(projectId, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PutMapping("/{memberId}")
    public ProjectMemberResponse update(@PathVariable Long projectId, @PathVariable Long memberId,
                                        @Valid @RequestBody ProjectMemberRequest request,
                                        JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(projectId, memberId, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @DeleteMapping("/{memberId}")
    public void remove(@PathVariable Long projectId, @PathVariable Long memberId,
                       JwtAuthenticationToken actor, HttpServletRequest http) {
        service.remove(projectId, memberId, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }
}
