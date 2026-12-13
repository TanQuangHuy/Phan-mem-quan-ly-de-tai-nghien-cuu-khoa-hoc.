package vn.edu.ute.datn.modules.registration.controller;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import vn.edu.ute.datn.modules.registration.dto.RegistrationPeriodRequest;
import vn.edu.ute.datn.modules.registration.dto.RegistrationPeriodResponse;
import vn.edu.ute.datn.modules.registration.service.RegistrationPeriodService;

@Validated
@RestController
@RequestMapping("/api/v1/registration-periods")
public class RegistrationPeriodController {
    private final RegistrationPeriodService service;

    public RegistrationPeriodController(RegistrationPeriodService service) { this.service = service; }

    @GetMapping
    public List<RegistrationPeriodResponse> list() { return service.list(); }

    @GetMapping("/{id}")
    public RegistrationPeriodResponse get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    @PreAuthorize("hasRole('QLKH')")
    public RegistrationPeriodResponse create(@Valid @RequestBody RegistrationPeriodRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('QLKH')")
    public RegistrationPeriodResponse update(@PathVariable Long id, @Valid @RequestBody RegistrationPeriodRequest request,
                                             JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(id, request, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }

    @PostMapping("/{id}/open")
    @PreAuthorize("hasRole('QLKH')")
    public RegistrationPeriodResponse open(@PathVariable Long id, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.setOpen(id, true, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }

    @PostMapping("/{id}/close")
    @PreAuthorize("hasRole('QLKH')")
    public RegistrationPeriodResponse close(@PathVariable Long id, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.setOpen(id, false, Long.valueOf(actor.getToken().getSubject()), http.getRemoteAddr());
    }
}
