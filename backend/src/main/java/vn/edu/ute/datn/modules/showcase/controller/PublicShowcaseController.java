package vn.edu.ute.datn.modules.showcase.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.showcase.dto.PublicShowcaseResponse;
import vn.edu.ute.datn.modules.showcase.service.PublicShowcaseService;

@RestController
@RequestMapping("/api/v1/public")
public class PublicShowcaseController {
    private final PublicShowcaseService service;

    public PublicShowcaseController(PublicShowcaseService service) {
        this.service = service;
    }

    @GetMapping("/showcase")
    public PublicShowcaseResponse showcase() {
        return service.getShowcase();
    }
}
