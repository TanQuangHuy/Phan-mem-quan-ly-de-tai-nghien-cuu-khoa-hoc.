package vn.edu.ute.datn.modules.document.service;

import java.util.Comparator;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.document.dto.FormCatalogResponse;
import vn.edu.ute.datn.modules.document.entity.FormCatalogEntry;
import vn.edu.ute.datn.modules.document.repository.FormCatalogRepository;

@Service
public class FormCatalogService {
    private final FormCatalogRepository forms;

    public FormCatalogService(FormCatalogRepository forms) { this.forms = forms; }

    @Transactional(readOnly = true)
    public List<FormCatalogResponse> list() {
        return forms.findAll().stream().sorted(Comparator.comparing(FormCatalogEntry::getCode))
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public FormCatalogResponse get(String code) {
        return forms.findById(code).map(this::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy biểu mẫu"));
    }

    private FormCatalogResponse toResponse(FormCatalogEntry form) {
        return new FormCatalogResponse(form.getCode(), form.getFullCode(), form.getName(), form.getProcessStep(),
                form.getStorageLocation(), form.getRetentionYears(), form.getCriteria());
    }
}
