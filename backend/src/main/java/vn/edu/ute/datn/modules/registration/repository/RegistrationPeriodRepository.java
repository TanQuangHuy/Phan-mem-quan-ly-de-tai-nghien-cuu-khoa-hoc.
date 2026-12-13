package vn.edu.ute.datn.modules.registration.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.registration.entity.RegistrationPeriod;

public interface RegistrationPeriodRepository extends JpaRepository<RegistrationPeriod, Long> { }
