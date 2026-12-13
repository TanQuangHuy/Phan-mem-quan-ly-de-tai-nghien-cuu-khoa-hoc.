package vn.edu.ute.datn.modules.auth.service;

import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.ute.datn.modules.auth.dto.LoginRequest;
import vn.edu.ute.datn.modules.auth.dto.LoginResponse;
import vn.edu.ute.datn.modules.user.dto.UserResponse;
import vn.edu.ute.datn.modules.user.entity.SystemRole;
import vn.edu.ute.datn.modules.user.entity.UserAccount;
import vn.edu.ute.datn.modules.user.entity.AccountStatus;
import vn.edu.ute.datn.modules.user.repository.UserAccountRepository;
import java.util.Set;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final String issuer;
    private final long expirationSeconds;

    public AuthService(UserAccountRepository users, PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder,
                       @Value("${app.jwt.issuer}") String issuer,
                       @Value("${app.jwt.expiration}") long expirationSeconds) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.issuer = issuer;
        this.expirationSeconds = expirationSeconds;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        UserAccount user = users.findByUsername(request.username())
                .filter(account -> account.getStatus() == AccountStatus.ACTIVE)
                .filter(account -> passwordEncoder.matches(request.password(), account.getPasswordHash()))
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        List<String> roles = users.findRoleCodes(user.getId());
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer).issuedAt(now).expiresAt(now.plusSeconds(expirationSeconds))
                .subject(user.getId().toString()).claim("username", user.getUsername())
                .claim("roles", roles).build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new LoginResponse(token, "Bearer", expirationSeconds, user.getId(), user.getUsername(), user.getFullName(), roles);
    }

    @Transactional(readOnly = true)
    public UserResponse currentProfile(Long userId) {
        UserAccount a = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        Set<SystemRole> roles = Set.copyOf(users.findRoleCodes(userId).stream().map(SystemRole::valueOf).toList());
        return new UserResponse(a.getId(), a.getUsername(), a.getFullName(), a.getEmail(), a.getPhone(), a.getDepartmentCode(),
                a.getDegree(), a.getAcademicTitle(), a.getBirthYear(), a.getWorkplace(), a.getExpertise(), a.getContactAddress(),
                a.isExternal(), a.getStatus(), roles, a.getCreatedAt());
    }
}
