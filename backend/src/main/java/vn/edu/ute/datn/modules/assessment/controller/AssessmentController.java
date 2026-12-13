package vn.edu.ute.datn.modules.assessment.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.ute.datn.modules.assessment.dto.AssessmentRequest;
import vn.edu.ute.datn.modules.assessment.dto.AssessmentResponse;
import vn.edu.ute.datn.modules.assessment.dto.EvaluatorAssignmentResponse;
import vn.edu.ute.datn.modules.assessment.service.AssessmentService;
import vn.edu.ute.datn.security.SecurityUtils;

@RestController
public class AssessmentController {
    private final AssessmentService service;

    public AssessmentController(AssessmentService service) { this.service = service; }

    @GetMapping("/api/v1/assessments/my-assignments")
    public List<EvaluatorAssignmentResponse> myAssignments(JwtAuthenticationToken actor) {
        return service.listMyAssignments(SecurityUtils.userId(actor));
    }

    @GetMapping("/api/v1/councils/{councilId}/projects/{projectId}/assessments")
    public List<AssessmentResponse> listByCouncilProject(@PathVariable Long councilId, @PathVariable Long projectId,
                                                         JwtAuthenticationToken actor) {
        return service.listByCouncilAndProject(councilId, projectId, SecurityUtils.userId(actor), SecurityUtils.roles(actor));
    }

    @PostMapping("/api/v1/assessments")
    public AssessmentResponse submit(@Valid @RequestBody AssessmentRequest request,
                                     JwtAuthenticationToken actor, HttpServletRequest http) {
        return service.submit(request, SecurityUtils.userId(actor), http.getRemoteAddr());
    }
}
