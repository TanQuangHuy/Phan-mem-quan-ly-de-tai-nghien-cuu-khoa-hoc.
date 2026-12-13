package vn.edu.ute.datn.modules.document.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.document.dto.FormCatalogResponse;
import vn.edu.ute.datn.modules.document.service.FormCatalogService;

@RestController
@RequestMapping("/api/v1/forms")
public class FormCatalogController {
    private final FormCatalogService service;

    public FormCatalogController(FormCatalogService service) { this.service = service; }

    @GetMapping
    public List<FormCatalogResponse> list() { return service.list(); }

    @GetMapping("/{code}")
    public FormCatalogResponse get(@PathVariable String code) { return service.get(code); }
}
