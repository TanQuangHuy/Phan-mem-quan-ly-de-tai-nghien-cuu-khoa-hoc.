package vn.edu.ute.datn.modules.contract.controller;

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
import vn.edu.ute.datn.modules.contract.dto.ContractRequest;
import vn.edu.ute.datn.modules.contract.dto.ContractResponse;
import vn.edu.ute.datn.modules.contract.dto.ContractSignRequest;
import vn.edu.ute.datn.modules.contract.service.ContractService;
import vn.edu.ute.datn.modules.project.dto.ScreeningRequest;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/contracts")
public class ContractController {
    private final ContractService service;

    public ContractController(ContractService service) { this.service = service; }

    @GetMapping
    public List<ContractResponse> list(JwtAuthenticationToken actor) {
        return service.list(SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    @PreAuthorize("hasRole('QLKH')")
    public ContractResponse create(@Valid @RequestBody ContractRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('QLKH', 'KH_TC')")
    public ContractResponse update(@PathVariable Long id, @Valid @RequestBody ContractRequest request,
                                   JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/sign")
    @PreAuthorize("hasAnyRole('GIANG_VIEN', 'SINH_VIEN', 'CHU_NHIEM', 'QLKH')")
    public ContractResponse sign(@PathVariable Long id, @RequestBody(required = false) ContractSignRequest request,
                                 JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.sign(id, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/cancel-overdue")
    @PreAuthorize("hasAnyRole('QLKH', 'BGH')")
    public ContractResponse cancelOverdue(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                          JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.cancelOverdue(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping("/{id}/liquidate")
    @PreAuthorize("hasRole('QLKH')")
    public ContractResponse liquidate(@PathVariable Long id, @Valid @RequestBody ScreeningRequest request,
                                      JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.liquidate(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }
}
