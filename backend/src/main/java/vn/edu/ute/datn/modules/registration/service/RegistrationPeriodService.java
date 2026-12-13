package vn.edu.ute.datn.modules.registration.service;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.registration.dto.RegistrationPeriodRequest;
import vn.edu.ute.datn.modules.registration.dto.RegistrationPeriodResponse;
import vn.edu.ute.datn.modules.registration.entity.RegistrationPeriod;
import vn.edu.ute.datn.modules.registration.repository.RegistrationPeriodRepository;
import vn.edu.ute.datn.modules.audit.service.AuditService;

@Service
public class RegistrationPeriodService {
    private final RegistrationPeriodRepository periods;
    private final AuditService audit;

    public RegistrationPeriodService(RegistrationPeriodRepository periods, AuditService audit) { this.periods = periods; this.audit = audit; }

    @Transactional(readOnly = true)
    public List<RegistrationPeriodResponse> list() {
        return periods.findAll().stream()
                .sorted((a, b) -> b.getStartDate().compareTo(a.getStartDate()))
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RegistrationPeriodResponse get(Long id) { return toResponse(find(id)); }

    @Transactional
    public RegistrationPeriodResponse create(RegistrationPeriodRequest request, Long actorId, String ip) {
        validateDates(request);
        RegistrationPeriod period = new RegistrationPeriod();
        period.update(request.name().trim(), request.academicYear().trim(), request.projectLevel(), request.startDate(),
                request.endDate(), request.fundingPool(), request.contractSigningDays(), request.description());
        period.setCreatedBy(actorId);
        period.setOpen(false);
        RegistrationPeriod saved = periods.save(period);
        audit.record(actorId, "TAO_DOT_DANG_KY", "dot_dang_ky", saved.getId().toString(), ip,
                Map.of("ten_dot", saved.getName(), "nam_hoc", saved.getAcademicYear()));
        return toResponse(saved);
    }

    @Transactional
    public RegistrationPeriodResponse update(Long id, RegistrationPeriodRequest request, Long actorId, String ip) {
        validateDates(request);
        RegistrationPeriod period = find(id);
        period.update(request.name().trim(), request.academicYear().trim(), request.projectLevel(), request.startDate(),
                request.endDate(), request.fundingPool(), request.contractSigningDays(), request.description());
        audit.record(actorId, "CAP_NHAT_DOT_DANG_KY", "dot_dang_ky", id.toString(), ip,
                Map.of("ten_dot", period.getName(), "nam_hoc", period.getAcademicYear()));
        return toResponse(period);
    }

    @Transactional
    public RegistrationPeriodResponse setOpen(Long id, boolean open, Long actorId, String ip) {
        RegistrationPeriod period = find(id);
        boolean previous = period.isOpen();
        period.setOpen(open);
        audit.record(actorId, open ? "MO_DOT_DANG_KY" : "DONG_DOT_DANG_KY", "dot_dang_ky", id.toString(), ip,
                Map.of("tu", previous, "den", open));
        return toResponse(period);
    }

    private void validateDates(RegistrationPeriodRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày kết thúc phải bằng hoặc sau ngày bắt đầu");
        }
    }

    private RegistrationPeriod find(Long id) {
        return periods.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đợt đăng ký"));
    }

    private RegistrationPeriodResponse toResponse(RegistrationPeriod p) {
        return new RegistrationPeriodResponse(p.getId(), p.getName(), p.getAcademicYear(), p.getProjectLevel(),
                p.getStartDate(), p.getEndDate(), p.isOpen(), p.getFundingPool(), p.getContractSigningDays(),
                p.getDescription(), p.getCreatedBy(), p.getCreatedAt());
    }
}
