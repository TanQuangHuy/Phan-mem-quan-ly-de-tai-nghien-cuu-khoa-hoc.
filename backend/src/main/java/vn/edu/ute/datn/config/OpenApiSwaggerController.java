package vn.edu.ute.datn.config;

import java.lang.reflect.Method;
import java.lang.reflect.Parameter;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.RecordComponent;
import java.lang.reflect.Type;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import tools.jackson.databind.JsonNode;

@RestController
public class OpenApiSwaggerController {
    private final RequestMappingHandlerMapping handlerMapping;

    public OpenApiSwaggerController(
            @Qualifier("requestMappingHandlerMapping") RequestMappingHandlerMapping handlerMapping) {
        this.handlerMapping = handlerMapping;
    }

    @GetMapping("/swagger-ui.html")
    public ResponseEntity<Void> redirectToSwaggerUi() {
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, "/swagger-ui/index.html")
                .build();
    }

    @GetMapping(value = "/swagger-ui/index.html", produces = MediaType.TEXT_HTML_VALUE)
    public String swaggerUiHtml() {
        return """
                <!doctype html>
                <html lang="vi">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>Swagger UI · Quản lý Đề tài NCKH (UTE)</title>
                  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui.css" />
                  <style>
                    body { margin: 0; background: #f8fafc; font-family: 'Segoe UI', system-ui, sans-serif; }
                    .ute-swagger-banner {
                      background: linear-gradient(90deg, #0d3e92 0%, #1b6ce3 100%);
                      color: #fff; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between;
                    }
                    .ute-swagger-banner strong { font-size: 16px; display: block; }
                    .ute-swagger-banner small { opacity: 0.88; font-size: 12.5px; }
                    .topbar { display: none !important; }
                  </style>
                </head>
                <body>
                  <div class="ute-swagger-banner">
                    <div>
                      <strong>HỆ THỐNG QUẢN LÝ ĐỀ TÀI NCKH — API DOCUMENTATION (OPENAPI 3.0)</strong>
                      <small>Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng · Đăng nhập tại POST /api/v1/auth/login rồi dán accessToken vào nút Authorize</small>
                    </div>
                  </div>
                  <div id="swagger-ui"></div>
                  <script src="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui-bundle.js"></script>
                  <script>
                    window.onload = function () {
                      window.ui = SwaggerUIBundle({
                        url: '/v3/api-docs',
                        dom_id: '#swagger-ui',
                        deepLinking: true,
                        persistAuthorization: true,
                        displayRequestDuration: true,
                        docExpansion: 'list',
                        filter: true
                      });
                    };
                  </script>
                </body>
                </html>
                """;
    }

    @GetMapping(value = "/v3/api-docs", produces = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Object> openApiSpec(HttpServletRequest request) {
        String serverUrl = request.getScheme() + "://" + request.getServerName()
                + ((request.getServerPort() == 80 || request.getServerPort() == 443) ? "" : ":" + request.getServerPort());

        Map<String, Object> root = new LinkedHashMap<>();
        root.put("openapi", "3.0.3");
        root.put("info", Map.of(
                "title", "Hệ thống Quản lý Đề tài Nghiên cứu Khoa học (DATN - UTE)",
                "version", "1.0.0",
                "description", "Tài liệu RESTful API đầy đủ cho 14 bước quy trình QT.01-KHCN. Sử dụng POST /api/v1/auth/login để lấy JWT token và bấm Authorize để thử nghiệm các API cần phân quyền."));
        root.put("servers", List.of(Map.of("url", serverUrl, "description", "Local Backend Server")));

        Map<String, Map<String, Object>> paths = new LinkedHashMap<>();
        Map<String, Object> schemas = new LinkedHashMap<>();

        List<Map.Entry<RequestMappingInfo, HandlerMethod>> entries = new ArrayList<>(handlerMapping.getHandlerMethods().entrySet());
        entries.sort(Comparator.comparing(e -> firstPath(e.getKey())));

        for (Map.Entry<RequestMappingInfo, HandlerMethod> entry : entries) {
            HandlerMethod hm = entry.getValue();
            Class<?> beanType = hm.getBeanType();
            if (!beanType.getPackageName().startsWith("vn.edu.ute.datn")
                    || beanType == OpenApiSwaggerController.class) {
                continue;
            }
            Set<String> patternValues = entry.getKey().getPatternValues();
            Set<RequestMethod> methods = entry.getKey().getMethodsCondition().getMethods();
            if (methods.isEmpty()) methods = Set.of(RequestMethod.GET);

            for (String path : patternValues) {
                Map<String, Object> pathItem = paths.computeIfAbsent(path, ignored -> new LinkedHashMap<>());
                for (RequestMethod rm : methods) {
                    String httpMethod = rm.name().toLowerCase(Locale.ROOT);
                    pathItem.put(httpMethod, buildOperation(path, rm, hm, schemas));
                }
            }
        }

        root.put("paths", paths);
        root.put("components", Map.of(
                "securitySchemes", Map.of(
                        "bearerAuth", Map.of(
                                "type", "http",
                                "scheme", "bearer",
                                "bearerFormat", "JWT",
                                "description", "Nhập JWT accessToken nhận được từ POST /api/v1/auth/login")),
                "schemas", schemas));
        return root;
    }

    private Map<String, Object> buildOperation(String path, RequestMethod rm, HandlerMethod hm, Map<String, Object> schemas) {
        Method method = hm.getMethod();
        Class<?> controller = hm.getBeanType();
        Map<String, Object> op = new LinkedHashMap<>();

        String tag = resolveTag(controller.getPackageName());
        op.put("tags", List.of(tag));
        op.put("operationId", controller.getSimpleName() + "_" + method.getName() + "_" + rm.name());
        op.put("summary", rm.name() + " " + path + " (" + method.getName() + ")");

        PreAuthorize preAuth = method.getAnnotation(PreAuthorize.class);
        if (preAuth == null) preAuth = controller.getAnnotation(PreAuthorize.class);
        boolean isPublic = path.equals("/api/v1/auth/login") || path.startsWith("/api/v1/public/");
        if (preAuth != null) {
            op.put("description", "Phân quyền yêu cầu: `" + preAuth.value() + "`");
        } else if (isPublic) {
            op.put("description", "API công khai (không cần JWT token)");
        }

        if (!isPublic) {
            op.put("security", List.of(Map.of("bearerAuth", List.of())));
        }

        List<Map<String, Object>> parameters = new ArrayList<>();
        Map<String, Object> multipartProps = new LinkedHashMap<>();
        List<String> multipartRequired = new ArrayList<>();
        Type jsonBodyType = null;

        for (Parameter param : method.getParameters()) {
            if (param.getType() == JwtAuthenticationToken.class
                    || param.getType() == HttpServletRequest.class) {
                continue;
            }
            PathVariable pv = param.getAnnotation(PathVariable.class);
            if (pv != null) {
                String name = !pv.value().isBlank() ? pv.value() : (!pv.name().isBlank() ? pv.name() : param.getName());
                parameters.add(Map.of(
                        "name", name,
                        "in", "path",
                        "required", true,
                        "schema", buildTypeSchema(param.getParameterizedType(), schemas, new HashSet<>())));
                continue;
            }
            RequestParam rp = param.getAnnotation(RequestParam.class);
            if (rp != null) {
                String name = !rp.value().isBlank() ? rp.value() : (!rp.name().isBlank() ? rp.name() : param.getName());
                if (param.getType() == MultipartFile.class) {
                    multipartProps.put(name, Map.of("type", "string", "format", "binary"));
                    if (rp.required()) multipartRequired.add(name);
                } else if (hasMultipartParameter(method)) {
                    multipartProps.put(name, buildTypeSchema(param.getParameterizedType(), schemas, new HashSet<>()));
                    if (rp.required()) multipartRequired.add(name);
                } else {
                    parameters.add(Map.of(
                            "name", name,
                            "in", "query",
                            "required", rp.required() && rp.defaultValue().equals("\n\t\t\n\t\t\n\ue000\ue001\ue002\n\t\t\t\t\n"),
                            "schema", buildTypeSchema(param.getParameterizedType(), schemas, new HashSet<>())));
                }
                continue;
            }
            if (param.isAnnotationPresent(RequestBody.class)) {
                jsonBodyType = param.getParameterizedType();
            }
        }

        if (!parameters.isEmpty()) {
            op.put("parameters", parameters);
        }

        if (!multipartProps.isEmpty()) {
            Map<String, Object> mpSchema = new LinkedHashMap<>();
            mpSchema.put("type", "object");
            mpSchema.put("properties", multipartProps);
            if (!multipartRequired.isEmpty()) mpSchema.put("required", multipartRequired);
            op.put("requestBody", Map.of(
                    "required", true,
                    "content", Map.of(MediaType.MULTIPART_FORM_DATA_VALUE, Map.of("schema", mpSchema))));
        } else if (jsonBodyType != null) {
            RequestBody rb = Arrays.stream(method.getParameters())
                    .filter(p -> p.isAnnotationPresent(RequestBody.class))
                    .findFirst().map(p -> p.getAnnotation(RequestBody.class)).orElse(null);
            op.put("requestBody", Map.of(
                    "required", rb == null || rb.required(),
                    "content", Map.of(MediaType.APPLICATION_JSON_VALUE,
                            Map.of("schema", buildTypeSchema(jsonBodyType, schemas, new HashSet<>())))));
        }

        Type returnType = method.getGenericReturnType();
        Map<String, Object> response200 = new LinkedHashMap<>();
        response200.put("description", "Thành công");
        if (returnType != void.class && returnType != Void.class && returnType != ResponseEntity.class) {
            Type actualReturn = unwrapResponseEntity(returnType);
            if (actualReturn != Void.class && actualReturn != org.springframework.core.io.Resource.class) {
                response200.put("content", Map.of(MediaType.APPLICATION_JSON_VALUE,
                        Map.of("schema", buildTypeSchema(actualReturn, schemas, new HashSet<>()))));
            }
        }
        op.put("responses", Map.of(
                "200", response200,
                "400", Map.of("description", "Dữ liệu đầu vào không hợp lệ"),
                "401", Map.of("description", "Chưa xác thực JWT"),
                "403", Map.of("description", "Không đủ quyền truy cập"),
                "409", Map.of("description", "Vi phạm điều kiện chuyển trạng thái nghiệp vụ")));
        return op;
    }

    private Map<String, Object> buildTypeSchema(Type type, Map<String, Object> schemas, Set<Class<?>> visiting) {
        if (type instanceof ParameterizedType pt) {
            Type raw = pt.getRawType();
            if (raw instanceof Class<?> rawClass) {
                if (Collection.class.isAssignableFrom(rawClass)) {
                    Type elemType = pt.getActualTypeArguments()[0];
                    return Map.of("type", "array", "items", buildTypeSchema(elemType, schemas, visiting));
                }
                if (Map.class.isAssignableFrom(rawClass)) {
                    Type valType = pt.getActualTypeArguments()[1];
                    return Map.of("type", "object", "additionalProperties", buildTypeSchema(valType, schemas, visiting));
                }
            }
        }
        if (!(type instanceof Class<?> clazz) || clazz == Object.class || JsonNode.class.isAssignableFrom(clazz)) {
            return Map.of("type", "object");
        }
        if (clazz == String.class || clazz == CharSequence.class) return Map.of("type", "string");
        if (clazz == boolean.class || clazz == Boolean.class) return Map.of("type", "boolean");
        if (clazz == int.class || clazz == Integer.class || clazz == short.class || clazz == Short.class) {
            return Map.of("type", "integer", "format", "int32");
        }
        if (clazz == long.class || clazz == Long.class) return Map.of("type", "integer", "format", "int64");
        if (clazz == BigDecimal.class || Number.class.isAssignableFrom(clazz)
                || clazz == double.class || clazz == float.class) {
            return Map.of("type", "number");
        }
        if (clazz == LocalDate.class) return Map.of("type", "string", "format", "date", "example", "2026-03-15");
        if (clazz == LocalDateTime.class) return Map.of("type", "string", "format", "date-time");
        if (clazz == LocalTime.class) return Map.of("type", "string", "example", "08:30:00");
        if (clazz.isEnum()) {
            List<String> values = Arrays.stream(clazz.getEnumConstants()).map(Object::toString).toList();
            return Map.of("type", "string", "enum", values);
        }
        if (clazz.isArray()) {
            return Map.of("type", "array", "items", buildTypeSchema(clazz.getComponentType(), schemas, visiting));
        }

        String schemaName = clazz.getSimpleName();
        if (clazz.getEnclosingClass() != null) {
            schemaName = clazz.getEnclosingClass().getSimpleName() + "_" + clazz.getSimpleName();
        }
        if (!schemas.containsKey(schemaName) && !visiting.contains(clazz)) {
            visiting.add(clazz);
            Map<String, Object> objSchema = new LinkedHashMap<>();
            objSchema.put("type", "object");
            Map<String, Object> props = new LinkedHashMap<>();
            List<String> reqFields = new ArrayList<>();
            if (clazz.isRecord()) {
                for (RecordComponent rc : clazz.getRecordComponents()) {
                    props.put(rc.getName(), buildTypeSchema(rc.getGenericType(), schemas, visiting));
                    if (rc.isAnnotationPresent(NotNull.class) || rc.isAnnotationPresent(NotBlank.class)
                            || rc.getType().isPrimitive()) {
                        reqFields.add(rc.getName());
                    }
                }
            }
            objSchema.put("properties", props);
            if (!reqFields.isEmpty()) objSchema.put("required", reqFields);
            schemas.put(schemaName, objSchema);
            visiting.remove(clazz);
        }
        return Map.of("$ref", "#/components/schemas/" + schemaName);
    }

    private boolean hasMultipartParameter(Method method) {
        return Arrays.stream(method.getParameters()).anyMatch(p -> p.getType() == MultipartFile.class);
    }

    private Type unwrapResponseEntity(Type type) {
        if (type instanceof ParameterizedType pt && pt.getRawType() == ResponseEntity.class) {
            return pt.getActualTypeArguments()[0];
        }
        return type;
    }

    private String firstPath(RequestMappingInfo info) {
        return info.getPatternValues().stream().findFirst().orElse("");
    }

    private String resolveTag(String pkg) {
        if (pkg.contains(".auth")) return "01. Auth (Đăng nhập & Hồ sơ)";
        if (pkg.contains(".showcase")) return "02. Public Showcase (Trang chủ công khai)";
        if (pkg.contains(".registration")) return "03. Registration Periods (Đợt đăng ký - B1)";
        if (pkg.contains(".project")) return "04. Projects & Members (Đề tài & Thành viên - B1..B14)";
        if (pkg.contains(".document")) return "05. Documents & Forms (Biểu mẫu BM01..BM25)";
        if (pkg.contains(".council")) return "06. Councils (Hội đồng & Biên bản)";
        if (pkg.contains(".assessment")) return "07. Assessments (Phiếu chấm hội đồng)";
        if (pkg.contains(".decision")) return "08. Decisions (Quyết định & Kinh phí - B6)";
        if (pkg.contains(".contract")) return "09. Contracts (Hợp đồng & Tạm ứng - B7)";
        if (pkg.contains(".progress")) return "10. Progress Reports (Báo cáo tiến độ - B9)";
        if (pkg.contains(".adjustment")) return "11. Adjustments (Điều chỉnh & Gia hạn - B8..B9)";
        if (pkg.contains(".notification")) return "12. Notifications (Thông báo & Nhắc việc)";
        if (pkg.contains(".report")) return "13. Reports & Statistics (Thống kê)";
        if (pkg.contains(".audit")) return "14. Audit Logs (Nhật ký hệ thống)";
        if (pkg.contains(".department")) return "15. Departments (Khoa / Đơn vị)";
        if (pkg.contains(".user")) return "16. Users (Quản trị tài khoản)";
        if (pkg.contains(".configuration")) return "17. System Configuration (Cấu hình)";
        return "API";
    }
}
