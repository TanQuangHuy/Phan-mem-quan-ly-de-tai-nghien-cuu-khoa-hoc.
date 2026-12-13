package vn.edu.ute.datn.modules.auth.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class BootstrapAdminRunner {
    @Bean
    ApplicationRunner bootstrapAdmin(InitialAdminBootstrapService bootstrap,
                                     @Value("${app.bootstrap-admin.enabled}") boolean enabled,
                                     @Value("${app.bootstrap-admin.username}") String username,
                                     @Value("${app.bootstrap-admin.password}") String password,
                                     @Value("${app.bootstrap-admin.full-name}") String fullName,
                                     @Value("${app.bootstrap-admin.email}") String email) {
        return arguments -> {
            if (enabled) bootstrap.create(username, password, fullName, email);
        };
    }
}
