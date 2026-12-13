package vn.edu.ute.datn.modules.user.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.user.dto.UserDirectoryResponse;
import vn.edu.ute.datn.modules.user.dto.UserRequest;
import vn.edu.ute.datn.modules.user.dto.UserResponse;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.entity.SystemRole;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;
import vn.edu.ute.datn.modules.audit.service.AuditService;

@Service
public class UserService {
    private final UserAccountRepository users;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final AuditService audit;

    public UserService(UserAccountRepository users, JdbcTemplate jdbc, PasswordEncoder encoder, AuditService audit) {
        this.users = users;
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<UserDirectoryResponse> listDirectory() {
        return users.findAll().stream()
                .filter(account -> account.getStatus() == AccountStatus.ACTIVE)
                .sorted(Comparator.comparing(UserAccount::getFullName, String.CASE_INSENSITIVE_ORDER))
                .map(a -> new UserDirectoryResponse(a.getId(), a.getUsername(), a.getFullName(), a.getDepartmentCode(),
                        a.getDegree(), a.getAcademicTitle(), a.getWorkplace(), a.getExpertise(), a.isExternal()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        List<UserAccount> accounts = users.findAll().stream()
                .sorted(Comparator.comparing(UserAccount::getFullName, String.CASE_INSENSITIVE_ORDER)).toList();
        Map<Long, Set<SystemRole>> roles = roleMap(accounts.stream().map(UserAccount::getId).toList());
        return accounts.stream().map(account -> toResponse(account, roles.getOrDefault(account.getId(), Set.of()))).toList();
    }

    @Transactional(readOnly = true)
    public UserResponse get(Long id) {
        UserAccount account = find(id);
        return toResponse(account, Set.copyOf(users.findRoleCodes(id).stream().map(SystemRole::valueOf).toList()));
    }

    @Transactional
    public UserResponse create(UserRequest request, Long actorId, String ip) {
        validatePassword(request.password());
        UserAccount account = new UserAccount();
        account.initialize(request.username().trim(), encoder.encode(request.password()), request.fullName().trim(), request.email().trim(),
                blankToNull(request.phone()), blankToNull(request.departmentCode()), blankToNull(request.degree()),
                blankToNull(request.academicTitle()), request.birthYear(), blankToNull(request.workplace()),
                blankToNull(request.expertise()), blankToNull(request.contactAddress()), request.external(), request.status());
        UserAccount saved = users.saveAndFlush(account);
        replaceRoles(saved.getId(), request.roles());
        audit.record(actorId, "TAO_NGUOI_DUNG", "nguoi_dung", saved.getId().toString(), ip,
                Map.of("ten_dang_nhap", saved.getUsername(), "vai_tro", request.roles().stream().map(SystemRole::name).toList()));
        return toResponse(saved, Set.copyOf(request.roles()));
    }

    @Transactional
    public UserResponse update(Long id, UserRequest request, Long actorId, String ip) {
        UserAccount account = find(id);
        if (!account.getUsername().equals(request.username().trim())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đổi tên đăng nhập qua thao tác cập nhật hồ sơ");
        }
        account.updateProfile(request.fullName().trim(), request.email().trim(), blankToNull(request.phone()),
                blankToNull(request.departmentCode()), blankToNull(request.degree()), blankToNull(request.academicTitle()),
                request.birthYear(), blankToNull(request.workplace()), blankToNull(request.expertise()),
                blankToNull(request.contactAddress()), request.external(), request.status());
        if (request.password() != null && !request.password().isBlank()) {
            validatePassword(request.password());
            account.changePassword(encoder.encode(request.password()));
        }
        replaceRoles(id, request.roles());
        audit.record(actorId, "CAP_NHAT_NGUOI_DUNG", "nguoi_dung", id.toString(), ip,
                Map.of("ten_dang_nhap", account.getUsername(), "trang_thai", account.getStatus().name(),
                        "vai_tro", request.roles().stream().map(SystemRole::name).toList()));
        return toResponse(account, Set.copyOf(request.roles()));
    }

    private void replaceRoles(Long id, Set<SystemRole> roles) {
        jdbc.update("delete from nguoi_dung_vai_tro where id_nguoi_dung = ?", id);
        for (SystemRole role : roles) {
            jdbc.update("insert into nguoi_dung_vai_tro (id_nguoi_dung, ma_vai_tro) values (?, ?)", id, role.name());
        }
    }

    private Map<Long, Set<SystemRole>> roleMap(List<Long> ids) {
        if (ids.isEmpty()) return Map.of();
        return users.findRoleRows(ids).stream().collect(Collectors.groupingBy(
                row -> ((Number) row[0]).longValue(),
                Collectors.mapping(row -> SystemRole.valueOf(row[1].toString()), Collectors.toSet())));
    }

    private UserAccount find(Long id) {
        return users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
    }

    private void validatePassword(String password) {
        if (password == null || password.isBlank() || password.length() > 128) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu không được để trống và tối đa 128 ký tự");
        }
    }

    private String blankToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }

    private UserResponse toResponse(UserAccount a, Set<SystemRole> roles) {
        return new UserResponse(a.getId(), a.getUsername(), a.getFullName(), a.getEmail(), a.getPhone(), a.getDepartmentCode(),
                a.getDegree(), a.getAcademicTitle(), a.getBirthYear(), a.getWorkplace(), a.getExpertise(), a.getContactAddress(),
                a.isExternal(), a.getStatus(), roles, a.getCreatedAt());
    }
}
