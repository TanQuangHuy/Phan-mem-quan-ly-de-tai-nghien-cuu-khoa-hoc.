package vn.edu.ute.datn.modules.user.controller;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.user.dto.UserDirectoryResponse;
import vn.edu.ute.datn.modules.user.dto.UserRequest;
import vn.edu.ute.datn.modules.user.dto.UserResponse;
import vn.edu.ute.datn.modules.user.service.UserService;

@Validated
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    private final UserService service;

    public UserController(UserService service) { this.service = service; }

    @GetMapping("/directory")
    @PreAuthorize("isAuthenticated()")
    public List<UserDirectoryResponse> directory() { return service.listDirectory(); }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> list() { return service.list(); }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse create(@Valid @RequestBody UserRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserRequest request,
                               JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(id, request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }
}
