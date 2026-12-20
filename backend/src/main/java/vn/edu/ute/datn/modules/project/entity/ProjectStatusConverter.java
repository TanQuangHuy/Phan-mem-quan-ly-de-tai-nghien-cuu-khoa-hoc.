package vn.edu.ute.datn.modules.project.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ProjectStatusConverter implements AttributeConverter<ProjectStatus, String> {

    @Override
    public String convertToDatabaseColumn(ProjectStatus attribute) {
        return attribute == null ? null : attribute.getDbValue();
    }

    @Override
    public ProjectStatus convertToEntityAttribute(String dbData) {
        return ProjectStatus.fromDbValue(dbData);
    }
}
