package vn.edu.ute.datn.modules.registration.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import vn.edu.ute.datn.modules.registration.entity.ProjectLevel;

public record RegistrationPeriodResponse(Long id, String name, String academicYear, ProjectLevel projectLevel,
                                         LocalDate startDate, LocalDate endDate, boolean open,
                                         BigDecimal fundingPool, Integer contractSigningDays,
                                         String description, Long createdBy, LocalDateTime createdAt) { }
