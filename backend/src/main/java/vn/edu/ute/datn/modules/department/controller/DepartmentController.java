package vn.edu.ute.datn.modules.department.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import jakarta.servlet.http.HttpServletRequest;
import vn.edu.ute.datn.modules.department.dto.DepartmentRequest;
import vn.edu.ute.datn.modules.department.dto.DepartmentResponse;
import vn.edu.ute.datn.modules.department.service.DepartmentService;

@RestController
@RequestMapping("/api/v1/departments")
public class DepartmentController {
    private final DepartmentService service;

    public DepartmentController(DepartmentService service) { this.service = service; }

    @GetMapping
    public List<DepartmentResponse> list() { return service.list(); }

    @GetMapping("/{code}")
    public DepartmentResponse get(@PathVariable String code) { return service.get(code); }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'QLKH')")
    public DepartmentResponse create(@Valid @RequestBody DepartmentRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }

    @PutMapping("/{code}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QLKH')")
    public DepartmentResponse update(@PathVariable String code, @Valid @RequestBody DepartmentRequest request,
                                     JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(code, request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }
}
