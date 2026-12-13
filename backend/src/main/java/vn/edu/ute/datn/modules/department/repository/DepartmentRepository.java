package vn.edu.ute.datn.modules.department.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.department.entity.Department;

public interface DepartmentRepository extends JpaRepository<Department, String> { }
