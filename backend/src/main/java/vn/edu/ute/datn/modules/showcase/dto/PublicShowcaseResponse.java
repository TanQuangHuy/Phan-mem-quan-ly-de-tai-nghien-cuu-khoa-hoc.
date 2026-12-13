package vn.edu.ute.datn.modules.showcase.dto;

import java.time.LocalDate;
import java.util.List;
import vn.edu.ute.datn.modules.project.entity.AcceptanceGrade;
import vn.edu.ute.datn.modules.project.entity.ProjectStatus;
import vn.edu.ute.datn.modules.project.entity.ResearchType;
import vn.edu.ute.datn.modules.registration.entity.ProjectLevel;

public record PublicShowcaseResponse(
        PublicStats stats,
        List<PublicProjectItem> featuredProjects,
        List<PublicProjectItem> publishedProjects,
        List<PublicPeriodItem> openPeriods,
        List<PublicDepartmentItem> departments) {

    public record PublicStats(
            int totalPublishedProjects,
            int completedProjects,
            int activeDepartments,
            int openRegistrationPeriods) { }

    public record PublicProjectItem(
            Long id,
            String code,
            String title,
            String researchField,
            ResearchType researchType,
            Integer durationMonths,
            String departmentCode,
            String departmentName,
            String academicYear,
            ProjectLevel projectLevel,
            String principalInvestigatorName,
            String principalInvestigatorDegree,
            ProjectStatus status,
            AcceptanceGrade acceptanceGrade,
            LocalDate acceptanceDate,
            String urgency,
            String objectives,
            String mainContent,
            String expectedResults,
            String expectedImpact,
            boolean featured) { }

    public record PublicPeriodItem(
            Long id,
            String name,
            String academicYear,
            ProjectLevel projectLevel,
            LocalDate startDate,
            LocalDate endDate,
            String description) { }

    public record PublicDepartmentItem(
            String code,
            String name) { }
}
