package vn.edu.ute.datn.modules.configuration.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.configuration.entity.SystemConfiguration;

public interface SystemConfigurationRepository extends JpaRepository<SystemConfiguration, String> { }
