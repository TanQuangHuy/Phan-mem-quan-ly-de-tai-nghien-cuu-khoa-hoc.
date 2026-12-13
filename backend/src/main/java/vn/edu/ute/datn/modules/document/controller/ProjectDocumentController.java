package vn.edu.ute.datn.modules.document.controller;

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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.ute.datn.modules.document.dto.DocumentReviewRequest;
import vn.edu.ute.datn.modules.document.dto.ProjectDocumentJsonRequest;
import vn.edu.ute.datn.modules.document.dto.ProjectDocumentResponse;
import vn.edu.ute.datn.modules.document.service.ProjectDocumentService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
public class ProjectDocumentController {
    private final ProjectDocumentService service;

    public ProjectDocumentController(ProjectDocumentService service) { this.service = service; }

    @GetMapping("/api/v1/projects/{projectId}/documents")
    public List<ProjectDocumentResponse> listByProject(@PathVariable Long projectId, JwtAuthenticationToken actor) {
        return service.listByProject(projectId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping("/api/v1/projects/{projectId}/documents/json")
    public ProjectDocumentResponse submitJsonForm(@PathVariable Long projectId,
                                                  @Valid @RequestBody ProjectDocumentJsonRequest request,
                                                  JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.submitJsonForm(projectId, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @PostMapping(value = "/api/v1/projects/{projectId}/documents/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProjectDocumentResponse upload(@PathVariable Long projectId,
                                          @RequestParam("formCode") String formCode,
                                          @RequestParam("file") MultipartFile file,
                                          @RequestParam(value = "contentJson", required = false) String contentJson,
                                          JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.uploadDocument(projectId, formCode, file, contentJson,
                SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @GetMapping("/api/v1/documents/{documentId}/download")
    public ResponseEntity<Resource> download(@PathVariable Long documentId, JwtAuthenticationToken actor) {
        ProjectDocumentService.DownloadedDocument dl = service.download(documentId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
        String encoded = URLEncoder.encode(dl.fileName(), StandardCharsets.UTF_8).replace("+", "%20");
        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(dl.contentType());
        } catch (Exception ex) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename*=UTF-8''" + encoded)
                .body(dl.resource());
    }

    @PostMapping("/api/v1/documents/{documentId}/review")
    @PreAuthorize("hasAnyRole('QLKH', 'BCN_KHOA')")
    public ProjectDocumentResponse review(@PathVariable Long documentId,
                                          @Valid @RequestBody DocumentReviewRequest request,
                                          JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.review(documentId, request, SecurityUtils.userId(actor), SecurityUtils.roles(actor), http.getRemoteAddr());
    }

    @GetMapping("/api/v1/documents/archive")
    public List<ProjectDocumentResponse> searchArchive(@RequestParam(required = false) String projectCode,
                                                       @RequestParam(required = false) String formCode,
                                                       @RequestParam(required = false) String departmentCode,
                                                       @RequestParam(required = false) String academicYear,
                                                       JwtAuthenticationToken actor) {
        return service.searchArchive(projectCode, formCode, departmentCode, academicYear,
                SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }
}
