package vn.edu.ute.datn.modules.project.service;

import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class ProjectAccessService {
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;

    public ProjectAccessService(ResearchProjectRepository projects, UserAccountRepository users) {
        this.projects = projects;
        this.users = users;
    }

    public ResearchProject requireProject(Long projectId) {
        return projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đề tài"));
    }

    public boolean canViewAll(Set<String> roles) {
        return roles.contains("ADMIN") || roles.contains("QLKH") || roles.contains("BGH") || roles.contains("KH_TC");
    }

    public List<ResearchProject> listVisibleProjects(Long actorId, Set<String> roles) {
        if (canViewAll(roles)) {
            return projects.findAllByOrderByCreatedAtDesc();
        }
        if (roles.contains("BCN_KHOA")) {
            String dept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
            if (dept != null && !dept.isBlank()) {
                return projects.findVisibleToDepartmentManager(actorId, dept);
            }
        }
        return projects.findVisibleToUser(actorId);
    }

    public ResearchProject requireViewableProject(Long projectId, Long actorId, Set<String> roles) {
        ResearchProject project = requireProject(projectId);
        if (canViewProject(project, actorId, roles)) {
            return project;
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đề tài hoặc không có quyền truy cập");
    }

    public boolean canViewProject(ResearchProject project, Long actorId, Set<String> roles) {
        if (canViewAll(roles)) return true;
        if (project.getPrincipalInvestigatorId().equals(actorId)) return true;
        if (roles.contains("BCN_KHOA")) {
            String dept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
            if (dept != null && dept.equals(project.getDepartmentCode())) return true;
        }
        return projects.isProjectMember(project.getId(), actorId)
                || projects.isAssignedCouncilEvaluator(project.getId(), actorId);
    }

    public void requireOwner(ResearchProject project, Long actorId) {
        if (!project.getPrincipalInvestigatorId().equals(actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ chủ nhiệm đề tài được thực hiện thao tác này");
        }
    }

    public void requireDepartmentManagerOrQlkh(ResearchProject project, Long actorId, Set<String> roles) {
        if (roles.contains("QLKH")) return;
        if (roles.contains("BCN_KHOA")) {
            String dept = users.findById(actorId).map(UserAccount::getDepartmentCode).orElse(null);
            if (dept != null && dept.equals(project.getDepartmentCode())) return;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ P.QLKH&HTQT hoặc BCN Khoa chủ quản được thực hiện thao tác này");
    }
}
