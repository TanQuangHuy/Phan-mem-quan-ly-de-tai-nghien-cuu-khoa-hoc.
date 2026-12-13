# Technology Stack

## 1. Project overview

**Project:** Software for Managing Scientific Research Projects at the University of Technology and Education – The University of Danang.

The system digitizes the lifecycle of institutional and student-level research projects: registration, proposal intake, screening, list approval, proposal evaluation, assignment, contracting, implementation monitoring, adjustment, acceptance, liquidation, completion confirmation, and record archiving.

## 2. Architecture

The application follows a **Client–Server architecture**:

- **Frontend:** ReactJS single-page web application.
- **Backend:** Spring Boot application exposing RESTful APIs.
- **Database:** MySQL relational database (`datn`).
- **Authentication and authorization:** Spring Security and JWT.
- **File/document handling:** document metadata and version records are stored in MySQL; physical files are stored by the backend in a configured file-storage location. The SQL schema stores file paths and metadata, not file binaries.
- **Integration:** Frontend communicates with Backend over HTTP(S) using JSON.

```text
[User / Browser]
       |
       | HTTPS + JSON (REST)
       v
[ReactJS Frontend]
       |
       | API requests + JWT
       v
[Spring Boot Backend]
  | Controllers
  | Services (business rules / workflow)
  | Repositories (data access)
  | Spring Security + JWT
  | File storage adapter
       |
       | JDBC
       v
[MySQL Database: datn]
```

## 3. Frontend

| Technology | Purpose |
|---|---|
| ReactJS | Build reusable, role-oriented user interfaces and SPA screens. |
| TypeScript (recommended) | Add static typing for API contracts, forms, and UI state. The project documents specify ReactJS; TypeScript is a project implementation recommendation. |
| Vite (recommended) | Frontend development server and production build tool. |
| React Router (recommended) | Client-side routing and route protection by authenticated role. |
| Axios or Fetch API (choose one) | Call RESTful APIs and attach the JWT to protected requests. |
| Form validation library (optional) | Validate registration, proposal, review, and reporting forms before submission. |
| CSS framework / component library (optional) | Establish consistent layouts, forms, tables, dialogs, and responsive behavior. |

### Suggested frontend conventions

- Organize by business feature rather than placing every screen in one generic folder.
- Keep API calls in `services/` or feature-specific API modules.
- Keep shared TypeScript contracts in `types/`.
- Keep authentication state and role-aware route guards separate from page components.
- Do not treat hiding a button as authorization; the backend must enforce every permission.

## 4. Backend

| Technology | Purpose |
|---|---|
| Java | Main backend programming language. |
| Spring Boot | Application framework and REST API hosting. |
| Spring Web | Define REST controllers and HTTP endpoints. |
| Spring Security | Authenticate requests and enforce role/permission checks. |
| JWT | Carry authenticated identity and granted system roles between requests. |
| Spring Data JPA / Hibernate (recommended implementation) | Map Java entities to relational tables and implement persistence. |
| MySQL Connector/J | Connect Spring Boot to MySQL. |
| Bean Validation (recommended) | Validate incoming request DTOs. |
| Maven or Gradle (choose one) | Dependency management and build automation. |

### Backend layering

1. **Controller:** receives HTTP requests, validates request shape, returns response DTOs.
2. **Service:** owns business rules, workflow transitions, transaction boundaries, and permission-sensitive operations.
3. **Repository:** reads and writes database records.
4. **Entity:** maps to database tables.
5. **DTO:** defines API request/response contracts; avoid exposing persistence entities directly.
6. **Security:** JWT filter, authentication entry point, access-denied handling, and role checks.
7. **Exception handling:** consistent API error responses.

## 5. Database

- **DBMS:** MySQL 8.0.16 or later, as stated in the SQL script.
- **Database name:** `datn`.
- **Storage engine:** InnoDB.
- **Character set / collation:** `utf8mb4` / `utf8mb4_unicode_ci`.
- **Data model:** relational schema with primary keys, foreign keys, unique constraints, indexes, ENUM workflow values, and JSON columns for variable form content and scoring details.
- **Main areas:** organization and accounts, system roles, registration rounds, research projects, project members, form catalog and project documents, decisions and contracts, councils and assessments, progress reports, adjustment requests, system configuration, and audit logs.

### Database design notes

- System-wide roles are stored in `nguoi_dung_vai_tro`; project-specific roles are represented by `thanh_vien_de_tai` and council positions by `thanh_vien_hoi_dong`.
- `de_tai.trang_thai` is the project workflow state. State changes must be validated in the service layer and recorded in `nhat_ky_he_thong` with action `DOI_TRANG_THAI`.
- `quyet_dinh_de_tai.kinh_phi_duoc_giao` is the source of the assigned project budget; do not duplicate it in another project column.
- `tai_lieu_du_an` stores document/form metadata, version, status, optional JSON form content, and optional file path.
- `bieu_mau_danh_muc.tieu_chi` and assessment `chi_tiet_diem` are JSON-driven so the UI can render configurable evaluation criteria.
- Derived values described in SQL comments (for example remaining advance balance) should be calculated in services rather than persisted redundantly.

## 6. Security and access control

System roles defined by the database:

`ADMIN`, `QLKH`, `BCN_KHOA`, `BGH`, `KH_TC`, `HOI_DONG`, `GIANG_VIEN`, `CHU_NHIEM`, `THANH_VIEN`, `SINH_VIEN`.

Implementation requirements:

- Hash passwords; never store plaintext passwords.
- Issue and validate JWTs on protected API requests.
- Enforce role and resource ownership checks on the backend.
- Validate that a council member is assigned to the specific council and project before accepting an assessment.
- Apply least-privilege access to project documents and personal data.
- Record important actions and workflow changes in `nhat_ky_he_thong`.
- Use HTTPS in deployment and keep secrets outside source control.

## 7. Development and deployment tools

The SQL file establishes MySQL. The following are practical project recommendations, not additional technologies mandated by the supplied project documents:

- Git for source control.
- Postman or an equivalent API client for REST API testing.
- JUnit / Spring Boot Test for backend tests.
- Vitest / React Testing Library for frontend tests, if adopted.
- Docker may be used for repeatable local environments, but it is not required by the supplied specification.

## 8. Environment configuration

Keep environment-specific values outside committed source code.

**Backend configuration examples:** database URL, database username/password, JWT signing secret, token expiry, upload directory, CORS allowed origins.

**Frontend configuration examples:** backend API base URL.

Do not commit `.env` files containing real credentials. Provide a safe `.env.example` or equivalent template.
