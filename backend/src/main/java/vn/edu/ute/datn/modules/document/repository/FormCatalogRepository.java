package vn.edu.ute.datn.modules.document.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.ute.datn.modules.document.entity.FormCatalogEntry;

public interface FormCatalogRepository extends JpaRepository<FormCatalogEntry, String> { }
