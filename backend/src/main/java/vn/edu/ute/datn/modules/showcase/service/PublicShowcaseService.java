package vn.edu.ute.datn.modules.showcase.service;

import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.ute.datn.modules.department.entity.Department;
import vn.edu.ute.datn.modules.department.entity.DepartmentType;
import vn.edu.ute.datn.modules.department.repository.DepartmentRepository;
import vn.edu.ute.datn.modules.project.entity.AcceptanceGrade;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchProject;
import vn.edu.ute.datn.modules.project.repository.ResearchProjectRepository;
import vn.edu.ute.datn.modules.registration.entity.ProjectLevel;
import vn.edu.ute.datn.modules.registration.entity.RegistrationPeriod;
import vn.edu.ute.datn.modules.registration.repository.RegistrationPeriodRepository;
import vn.edu.ute.datn.modules.showcase.dto.PublicShowcaseResponse;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;

@Service
public class PublicShowcaseService {
    private static final Set<ProjectStatus> PUBLIC_VISIBLE_STATUSES = EnumSet.of(
            ProjectStatus.LIST_APPROVED,
            ProjectStatus.SELECTION_APPROVED,
            ProjectStatus.CONTRACT_SIGNED,
            ProjectStatus.IN_PROGRESS,
            ProjectStatus.EVALUATED,
            ProjectStatus.LIQUIDATED,
            ProjectStatus.COMPLETED);

    private final ResearchProjectRepository projects;
    private final DepartmentRepository departments;
    private final RegistrationPeriodRepository periods;
    private final UserAccountRepository users;

    public PublicShowcaseService(ResearchProjectRepository projects, DepartmentRepository departments,
                                 RegistrationPeriodRepository periods, UserAccountRepository users) {
        this.projects = projects;
        this.departments = departments;
        this.periods = periods;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public PublicShowcaseResponse getShowcase() {
        List<Department> allDepts = departments.findAll();
        Map<String, String> deptNames = allDepts.stream()
                .collect(Collectors.toMap(Department::getCode, Department::getName));

        List<RegistrationPeriod> allPeriods = periods.findAll();
        Map<Long, RegistrationPeriod> periodMap = allPeriods.stream()
                .collect(Collectors.toMap(RegistrationPeriod::getId, Function.identity()));

        List<ResearchProject> publishedRaw = projects.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> PUBLIC_VISIBLE_STATUSES.contains(p.getStatus()))
                .filter(p -> p.getAcceptanceGrade() != AcceptanceGrade.KHONG_DAT)
                .toList();

        Map<Long, UserAccount> piMap = publishedRaw.isEmpty() ? Map.of()
                : users.findAllById(publishedRaw.stream().map(ResearchProject::getPrincipalInvestigatorId).collect(Collectors.toSet()))
                        .stream().collect(Collectors.toMap(UserAccount::getId, Function.identity()));

        List<PublicShowcaseResponse.PublicProjectItem> sortedPublished = publishedRaw.stream()
                .sorted(Comparator.comparingInt(this::priorityRank).reversed())
                .map(p -> toPublicItem(p, deptNames, periodMap, piMap))
                .toList();

        List<PublicShowcaseResponse.PublicProjectItem> featured = sortedPublished.stream()
                .limit(6)
                .toList();

        List<PublicShowcaseResponse.PublicPeriodItem> openPeriods = allPeriods.stream()
                .filter(RegistrationPeriod::isOpen)
                .sorted(Comparator.comparing(RegistrationPeriod::getStartDate).reversed())
                .map(rp -> new PublicShowcaseResponse.PublicPeriodItem(
                        rp.getId(), rp.getName(), rp.getAcademicYear(), rp.getProjectLevel(),
                        rp.getStartDate(), rp.getEndDate(), rp.getDescription()))
                .toList();

        List<PublicShowcaseResponse.PublicDepartmentItem> academicDepts = allDepts.stream()
                .filter(d -> d.getType() == DepartmentType.KHOA || d.getType() == DepartmentType.TRUNG_TAM)
                .sorted(Comparator.comparing(Department::getName))
                .map(d -> new PublicShowcaseResponse.PublicDepartmentItem(d.getCode(), d.getName()))
                .toList();

        int completedCount = (int) publishedRaw.stream()
                .filter(p -> p.getStatus() == ProjectStatus.COMPLETED
                        || p.getStatus() == ProjectStatus.LIQUIDATED
                        || p.getStatus() == ProjectStatus.EVALUATED)
                .count();

        PublicShowcaseResponse.PublicStats stats = new PublicShowcaseResponse.PublicStats(
                sortedPublished.size(),
                completedCount,
                academicDepts.size(),
                openPeriods.size());

        return new PublicShowcaseResponse(stats, featured, sortedPublished, openPeriods, academicDepts);
    }

    private int priorityRank(ResearchProject p) {
        int score = 0;
        if (p.getStatus() == ProjectStatus.COMPLETED) score += 50;
        else if (p.getStatus() == ProjectStatus.LIQUIDATED || p.getStatus() == ProjectStatus.EVALUATED) score += 40;
        else if (p.getStatus() == ProjectStatus.IN_PROGRESS) score += 25;
        if (p.getAcceptanceGrade() == AcceptanceGrade.EXCELLENT) score += 30;
        else if (p.getAcceptanceGrade() == AcceptanceGrade.GOOD) score += 20;
        else if (p.getAcceptanceGrade() == AcceptanceGrade.FAIR) score += 10;
        return score;
    }

    private PublicShowcaseResponse.PublicProjectItem toPublicItem(
            ResearchProject p,
            Map<String, String> deptNames,
            Map<Long, RegistrationPeriod> periodMap,
            Map<Long, UserAccount> piMap) {
        RegistrationPeriod rp = periodMap.get(p.getRegistrationPeriodId());
        UserAccount pi = piMap.get(p.getPrincipalInvestigatorId());
        boolean isFeatured = p.getStatus() == ProjectStatus.COMPLETED
                || p.getAcceptanceGrade() == AcceptanceGrade.EXCELLENT
                || p.getAcceptanceGrade() == AcceptanceGrade.GOOD
                || p.getStatus() == ProjectStatus.IN_PROGRESS;
        return new PublicShowcaseResponse.PublicProjectItem(
                p.getId(),
                p.getCode(),
                p.getTitle(),
                p.getResearchField(),
                p.getResearchType(),
                p.getDurationMonths(),
                p.getDepartmentCode(),
                deptNames.getOrDefault(p.getDepartmentCode(), p.getDepartmentCode()),
                rp != null ? rp.getAcademicYear() : "—",
                rp != null ? rp.getProjectLevel() : ProjectLevel.CAP_TRUONG,
                pi != null ? pi.getFullName() : "Giảng viên UTE",
                pi != null ? pi.getDegree() : null,
                p.getStatus(),
                p.getAcceptanceGrade(),
                p.getAcceptanceDate(),
                p.getUrgency(),
                p.getObjectives(),
                p.getMainContent(),
                p.getExpectedResults(),
                p.getExpectedImpact(),
                isFeatured);
    }
}
