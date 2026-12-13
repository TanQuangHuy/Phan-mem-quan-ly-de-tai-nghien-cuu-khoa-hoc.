package vn.edu.ute.datn.modules.decision.controller;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.ute.datn.modules.decision.dto.DecisionRequest;
import vn.edu.ute.datn.modules.decision.dto.DecisionResponse;
import vn.edu.ute.datn.modules.decision.service.DecisionService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
@RequestMapping("/api/v1/decisions")
public class DecisionController {
    private final DecisionService service;

    public DecisionController(DecisionService service) { this.service = service; }

    @GetMapping
    public List<DecisionResponse> list(JwtAuthenticationToken actor) {
        return service.list(SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('BGH', 'QLKH')")
    public DecisionResponse create(@Valid @RequestBody DecisionRequest request, JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.create(request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('BGH', 'QLKH')")
    public DecisionResponse update(@PathVariable Long id, @Valid @RequestBody DecisionRequest request,
                                   JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.update(id, request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @PostMapping(value = "/{id}/file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('BGH', 'QLKH')")
    public DecisionResponse uploadFile(@PathVariable Long id, @RequestParam("file") MultipartFile file,
                                       JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.uploadFile(id, file, SecurityUtils.userId(actor), http.getRemoteAddr());
    }

    @GetMapping("/{id}/file")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        DecisionService.DownloadedDecisionFile dl = service.downloadFile(id);
        String encoded = URLEncoder.encode(dl.fileName(), StandardCharsets.UTF_8).replace("+", "%20");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename*=UTF-8''" + encoded)
                .body(dl.resource());
    }
}
