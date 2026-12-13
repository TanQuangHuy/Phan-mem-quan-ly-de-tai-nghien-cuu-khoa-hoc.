package vn.edu.ute.datn.modules.audit.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.ute.datn.modules.audit.dto.AuditLogResponse;
import vn.edu.ute.datn.modules.audit.entity.AuditLogEntry;
import vn.edu.ute.datn.modules.audit.repository.AuditLogRepository;
import vn.edu.ute.datn.modules.project.service.ProjectAccessService;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class AuditQueryService {
    private final AuditLogRepository repository;
    private final UserAccountRepository users;
    private final ProjectAccessService access;

    public AuditQueryService(AuditLogRepository repository, UserAccountRepository users, ProjectAccessService access) {
        this.repository = repository;
        this.users = users;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> search(String action, String entityName, String entityId) {
        return toResponses(repository.search(clean(action), clean(entityName), clean(entityId)));
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> listProjectHistory(Long projectId, Long actorId, Set<String> roles) {
        access.requireViewableProject(projectId, actorId, roles);
        return toResponses(repository.findByEntityNameAndEntityIdOrderByCreatedAtDescIdDesc("de_tai", projectId.toString()));
    }

    private String clean(String v) { return v == null || v.isBlank() ? null : v.trim(); }

    private List<AuditLogResponse> toResponses(List<AuditLogEntry> list) {
        if (list.isEmpty()) return List.of();
        Set<Long> actorIds = list.stream().map(AuditLogEntry::getUserId).filter(Objects::nonNull).collect(Collectors.toSet());
        Map<Long, String> names = actorIds.isEmpty() ? Map.of()
                : users.findAllById(actorIds).stream().collect(Collectors.toMap(UserAccount::getId, UserAccount::getFullName));
        return list.stream().map(e -> new AuditLogResponse(
                e.getId(), e.getUserId(),
                e.getUserId() == null ? "Hệ thống" : names.getOrDefault(e.getUserId(), "ID #" + e.getUserId()),
                e.getAction(), e.getEntityName(), e.getEntityId(), e.getIpAddress(),
                e.getDetails(), e.getCreatedAt())).toList();
    }
}
