package vn.edu.ute.datn.modules.department.service;

import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.ute.datn.modules.department.dto.DepartmentResponse;
import vn.edu.ute.datn.modules.department.repository.DepartmentRepository;
import vn.edu.ute.datn.modules.department.dto.DepartmentRequest;
import vn.edu.ute.datn.modules.department.entity.Department;
import vn.edu.ute.datn.modules.audit.service.AuditService;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DepartmentService {
    private final DepartmentRepository departments;
    private final AuditService audit;

    public DepartmentService(DepartmentRepository departments, AuditService audit) { this.departments = departments; this.audit = audit; }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> list() {
        return departments.findAll().stream()
                .sorted((left, right) -> left.getName().compareToIgnoreCase(right.getName()))
                .map(department -> new DepartmentResponse(department.getCode(), department.getName(), department.getType()))
                .toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse get(String code) {
        return departments.findById(code)
                .map(department -> new DepartmentResponse(department.getCode(), department.getName(), department.getType()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn vị"));
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest request, Long actorId, String ip) {
        if (departments.existsById(request.code())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã đơn vị đã tồn tại");
        }
        Department department = new Department();
        department.update(request.name(), request.type());
        department.setCode(request.code());
        Department saved = departments.save(department);
        audit.record(actorId, "TAO_DON_VI", "khoa", saved.getCode(), ip,
                Map.of("ten_khoa", saved.getName(), "loai_khoa", saved.getType().name()));
        return new DepartmentResponse(saved.getCode(), saved.getName(), saved.getType());
    }

    @Transactional
    public DepartmentResponse update(String code, DepartmentRequest request, Long actorId, String ip) {
        if (!code.equals(request.code())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã đơn vị trong đường dẫn và nội dung phải giống nhau");
        }
        Department department = departments.findById(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn vị"));
        department.update(request.name(), request.type());
        audit.record(actorId, "CAP_NHAT_DON_VI", "khoa", code, ip,
                Map.of("ten_khoa", department.getName(), "loai_khoa", department.getType().name()));
        return new DepartmentResponse(department.getCode(), department.getName(), department.getType());
    }
}
