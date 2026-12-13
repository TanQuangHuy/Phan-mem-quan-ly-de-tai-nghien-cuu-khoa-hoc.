package vn.edu.ute.datn.modules.project.service;

import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import vn.edu.ute.datn.modules.project.dto.ProjectMemberRequest;
import vn.edu.ute.datn.modules.project.dto.ProjectMemberResponse;
import vn.edu.ute.datn.modules.project.entity.ProjectMember;
import vn.edu.ute.datn.modules.project.entity.ProjectMemberRole;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ProjectMemberRepository;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class ProjectMemberService {
    private static final Set<ProjectStatus> OWNER_EDITABLE_STATUSES = EnumSet.of(
            ProjectStatus.DRAFT, ProjectStatus.LIST_APPROVED,
            ProjectStatus.PRELIMINARY_SUBMITTED, ProjectStatus.SELECTION_APPROVED);

    private final ProjectMemberRepository members;
    private final ResearchProjectRepository projects;
    private final UserAccountRepository users;
    private final ProjectAccessService access;
    private final AuditService audit;

    public ProjectMemberService(ProjectMemberRepository members, ResearchProjectRepository projects,
                                UserAccountRepository users, ProjectAccessService access, AuditService audit) {
        this.members = members;
        this.projects = projects;
        this.users = users;
        this.access = access;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<ProjectMemberResponse> list(Long projectId, Long actorId, Set<String> roles) {
        access.requireViewableProject(projectId, actorId, roles);
        List<ProjectMember> rows = members.findByProjectIdOrderByIdAsc(projectId);
        Map<Long, UserAccount> userMap = users.findAllById(rows.stream().map(ProjectMember::getUserId).toList())
                .stream().collect(Collectors.toMap(UserAccount::getId, Function.identity()));
        return rows.stream().map(m -> toResponse(m, userMap.get(m.getUserId()))).toList();
    }

    @Transactional
    public ProjectMemberResponse add(Long projectId, ProjectMemberRequest request, Long actorId, Set<String> roles, String ip) {
        ResearchProject project = requireEditableProject(projectId, actorId, roles);
        if (request.memberRole() == ProjectMemberRole.CHU_NHIEM && !request.userId().equals(project.getPrincipalInvestigatorId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chủ nhiệm đề tài phải trùng với chủ nhiệm chính của hồ sơ");
        }
        if (members.existsByProjectIdAndUserId(projectId, request.userId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Người dùng này đã có trong danh sách thành viên đề tài");
        }
        if (projects.isAssignedCouncilEvaluator(projectId, request.userId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Thành viên hội đồng chấm đề tài không được tham gia làm thành viên đề tài đó");
        }
        UserAccount user = requireActiveUser(request.userId());
        ProjectMember member = new ProjectMember();
        String workplace = request.workplaceAtTime() == null || request.workplaceAtTime().isBlank()
                ? user.getWorkplace() : request.workplaceAtTime().trim();
        member.initialize(projectId, request.userId(), request.memberRole(), clean(request.taskDescription()),
                request.workingDays(), workplace, request.coefficient(), request.amount());
        ProjectMember saved = members.save(member);
        audit.record(actorId, "THEM_THANH_VIEN_DE_TAI", "thanh_vien_de_tai", saved.getId().toString(), ip,
                Map.of("id_de_tai", projectId, "id_nguoi_dung", request.userId(), "vai_tro", request.memberRole().name()));
        return toResponse(saved, user);
    }

    @Transactional
    public ProjectMemberResponse update(Long projectId, Long memberId, ProjectMemberRequest request,
                                        Long actorId, Set<String> roles, String ip) {
        ResearchProject project = requireEditableProject(projectId, actorId, roles);
        ProjectMember member = findMember(projectId, memberId);
        if (member.getUserId().equals(project.getPrincipalInvestigatorId()) && request.memberRole() != ProjectMemberRole.CHU_NHIEM) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đổi vai trò của chủ nhiệm đề tài tại bảng thành viên");
        }
        if (!member.getUserId().equals(project.getPrincipalInvestigatorId()) && request.memberRole() == ProjectMemberRole.CHU_NHIEM) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đề tài đã có chủ nhiệm chính");
        }
        UserAccount user = users.findById(member.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));
        member.updateDetails(request.memberRole(), clean(request.taskDescription()), request.workingDays(),
                clean(request.workplaceAtTime()), request.coefficient(), request.amount());
        audit.record(actorId, "CAP_NHAT_THANH_VIEN_DE_TAI", "thanh_vien_de_tai", member.getId().toString(), ip,
                Map.of("id_de_tai", projectId, "id_nguoi_dung", member.getUserId(), "vai_tro", request.memberRole().name()));
        return toResponse(member, user);
    }

    @Transactional
    public void remove(Long projectId, Long memberId, Long actorId, Set<String> roles, String ip) {
        ResearchProject project = requireEditableProject(projectId, actorId, roles);
        ProjectMember member = findMember(projectId, memberId);
        if (member.getUserId().equals(project.getPrincipalInvestigatorId()) || member.getMemberRole() == ProjectMemberRole.CHU_NHIEM) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể xóa chủ nhiệm đề tài khỏi danh sách thành viên");
        }
        members.delete(member);
        audit.record(actorId, "XOA_THANH_VIEN_DE_TAI", "thanh_vien_de_tai", memberId.toString(), ip,
                Map.of("id_de_tai", projectId, "id_nguoi_dung", member.getUserId()));
    }

    private ResearchProject requireEditableProject(Long projectId, Long actorId, Set<String> roles) {
        ResearchProject project = access.requireProject(projectId);
        if (roles.contains("QLKH") && !project.isArchived()) {
            return project;
        }
        if (project.getPrincipalInvestigatorId().equals(actorId)) {
            if (!OWNER_EDITABLE_STATUSES.contains(project.getStatus())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Chỉ được chỉnh sửa thành viên ở giai đoạn nháp hoặc hoàn thiện thuyết minh BM24");
            }
            return project;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền cập nhật thành viên của đề tài này");
    }

    private ProjectMember findMember(Long projectId, Long memberId) {
        ProjectMember member = members.findById(memberId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thành viên đề tài"));
        if (!member.getProjectId().equals(projectId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Thành viên không thuộc đề tài này");
        }
        return member;
    }

    private UserAccount requireActiveUser(Long userId) {
        return users.findById(userId)
                .filter(u -> u.getStatus() == AccountStatus.ACTIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng đang hoạt động"));
    }

    private String clean(String value) { return value == null || value.isBlank() ? null : value.trim(); }

    private ProjectMemberResponse toResponse(ProjectMember m, UserAccount u) {
        return new ProjectMemberResponse(m.getId(), m.getProjectId(), m.getUserId(),
                u == null ? "—" : u.getFullName(), u == null ? "" : u.getUsername(),
                u == null ? null : u.getDepartmentCode(), u == null ? null : u.getDegree(),
                m.getMemberRole(), m.getTaskDescription(), m.getWorkingDays(),
                m.getWorkplaceAtTime(), m.getCoefficient(), m.getAmount());
    }
}
