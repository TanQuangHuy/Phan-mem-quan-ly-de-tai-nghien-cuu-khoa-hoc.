package vn.edu.ute.datn.security;

import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

public final class SecurityUtils {
    private SecurityUtils() { }

    public static Long userId(JwtAuthenticationToken actor) {
        return Long.valueOf(actor.getToken().getSubject());
    }

    public static Set<String> roles(JwtAuthenticationToken actor) {
        return actor.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .map(auth -> auth.startsWith("ROLE_") ? auth.substring(5) : auth)
                .collect(Collectors.toUnmodifiableSet());
    }

    public static boolean hasAnyRole(JwtAuthenticationToken actor, String... targetRoles) {
        Set<String> granted = roles(actor);
        for (String role : targetRoles) {
            if (granted.contains(role)) return true;
        }
        return false;
    }
}
