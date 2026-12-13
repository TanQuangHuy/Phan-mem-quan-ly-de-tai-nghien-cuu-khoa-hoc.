package vn.edu.ute.datn.modules.configuration.service;

import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.configuration.dto.ConfigurationRequest;
import vn.edu.ute.datn.modules.configuration.dto.ConfigurationResponse;
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;
import vn.edu.ute.datn.modules.configuration.repository.SystemConfigurationRepository;

@Service
public class SystemConfigurationService {
    private final SystemConfigurationRepository repository;
    private final AuditService audit;
    public SystemConfigurationService(SystemConfigurationRepository repository, AuditService audit) { this.repository = repository; this.audit = audit; }
    @Transactional(readOnly = true)
    public List<ConfigurationResponse> list() { return repository.findAll().stream().sorted((a,b) -> a.getKey().compareToIgnoreCase(b.getKey())).map(this::response).toList(); }
    @Transactional
    public ConfigurationResponse save(ConfigurationRequest request, Long actorId, String ip) {
        SystemConfiguration entry = repository.findById(request.key()).orElseGet(() -> new SystemConfiguration(request.key(), request.value(), request.description()));
        boolean created = !repository.existsById(request.key());
        if (!created) entry.update(request.value(), request.description());
        SystemConfiguration saved = repository.save(entry);
        audit.record(actorId, created ? "TAO_CAU_HINH" : "CAP_NHAT_CAU_HINH", "cau_hinh_he_thong", saved.getKey(), ip,
                Map.of("gia_tri", saved.getValue(), "mo_ta", saved.getDescription() == null ? "" : saved.getDescription()));
        return response(saved);
    }
    @Transactional
    public void delete(String key, Long actorId, String ip) {
        SystemConfiguration entry = repository.findById(key).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cấu hình"));
        repository.delete(entry);
        audit.record(actorId, "XOA_CAU_HINH", "cau_hinh_he_thong", key, ip, Map.of("gia_tri", entry.getValue()));
    }
    private ConfigurationResponse response(SystemConfiguration e) { return new ConfigurationResponse(e.getKey(), e.getValue(), e.getDescription()); }
}
