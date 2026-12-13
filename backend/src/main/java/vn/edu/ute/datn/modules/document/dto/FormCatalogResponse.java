package vn.edu.ute.datn.modules.document.dto;

import tools.jackson.databind.JsonNode;

public record FormCatalogResponse(String code, String fullCode, String name, String processStep,
                                  String storageLocation, Integer retentionYears, JsonNode criteria) { }
