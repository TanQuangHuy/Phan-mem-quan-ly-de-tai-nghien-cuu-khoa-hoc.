# Folder Structure

## 1. Repository layout

The reference image separates Frontend and Backend into independent applications. This project should follow the same separation, adapted to the actual stack: **ReactJS frontend + Spring Boot backend + MySQL**. The backend is Java/Spring Boot, not a Node.js backend.

```text
datn-research-management/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── @types/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── departments/
│   │   │   ├── registration-periods/
│   │   │   ├── research-projects/
│   │   │   ├── project-members/
│   │   │   ├── documents/
│   │   │   ├── decisions/
│   │   │   ├── contracts/
│   │   │   ├── councils/
│   │   │   ├── assessments/
│   │   │   ├── progress-reports/
│   │   │   ├── adjustment-requests/
│   │   │   ├── notifications/
│   │   │   └── reports/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── vn/edu/ute/datn/
│   │   │   │       ├── config/
│   │   │   │       ├── security/
│   │   │   │       ├── common/
│   │   │   │       │   ├── exception/
│   │   │   │       │   ├── response/
│   │   │   │       │   └── util/
│   │   │   │       ├── modules/
│   │   │   │       │   ├── auth/
│   │   │   │       │   ├── user/
│   │   │   │       │   ├── department/
│   │   │   │       │   ├── registration/
│   │   │   │       │   ├── project/
│   │   │   │       │   ├── document/
│   │   │   │       │   ├── decision/
│   │   │   │       │   ├── contract/
│   │   │   │       │   ├── council/
│   │   │   │       │   ├── assessment/
│   │   │   │       │   ├── progress/
│   │   │   │       │   ├── adjustment/
│   │   │   │       │   ├── configuration/
│   │   │   │       │   └── audit/
│   │   │   │       └── DatnApplication.java
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       ├── application-dev.yml
│   │   │       ├── application-prod.yml
│   │   │       └── db/
│   │   │           └── migration/
│   │   └── test/
│   │       └── java/vn/edu/ute/datn/
│   ├── uploads/                 # local development only; configure outside repo in production
│   ├── pom.xml
│   └── .env.example
│
├── database/
│   ├── DATN_lite.sql
│   ├── README.md
│   └── seed/
├── docs/
│   ├── technology-stack.md
│   ├── folder-structure.md
│   ├── business-requirements.md
│   └── database-design.docx
├── .gitignore
└── README.md
```

> `vn/edu/ute/datn` is a suggested Java package namespace. Change it if the project already has an established package name. Do not put uploaded user files inside a publicly served frontend folder.

## 2. Frontend feature convention

A feature can contain its own pages, components, API functions, types, and validation rules. Example:

```text
features/research-projects/
├── api/
│   └── projectApi.ts
├── components/
│   ├── ProjectForm.tsx
│   ├── ProjectStatusBadge.tsx
│   └── ProjectTable.tsx
├── hooks/
│   └── useProjects.ts
├── pages/
│   ├── ProjectListPage.tsx
│   ├── ProjectDetailPage.tsx
│   └── ProjectCreatePage.tsx
├── types/
│   └── project.types.ts
└── validators/
    └── project.schema.ts
```

Use `components/` at the application root only for genuinely shared UI components. Keep feature-specific components inside their feature.

## 3. Backend module convention

Each Spring module should follow a consistent layered structure. Example for `project`:

```text
modules/project/
├── controller/
│   └── ProjectController.java
├── service/
│   ├── ProjectService.java
│   └── ProjectServiceImpl.java
├── repository/
│   └── ProjectRepository.java
├── entity/
│   └── ResearchProject.java
├── dto/
│   ├── request/
│   └── response/
├── mapper/
├── specification/
└── enums/
```

Not every module needs every folder. Add only what the module uses. Business workflow transitions belong in the service layer, not in controllers or frontend components.

## 4. Database-to-module mapping

| Database tables | Suggested backend module |
|---|---|
| `khoa` | `department` |
| `nguoi_dung`, `nguoi_dung_vai_tro` | `user`, `auth` |
| `dot_dang_ky` | `registration` |
| `de_tai`, `thanh_vien_de_tai` | `project` |
| `bieu_mau_danh_muc`, `tai_lieu_du_an` | `document` |
| `quyet_dinh`, `quyet_dinh_de_tai` | `decision` |
| `hop_dong` | `contract` |
| `hoi_dong`, `thanh_vien_hoi_dong`, `hoi_dong_de_tai` | `council` |
| `danh_gia_hoi_dong` | `assessment` |
| `bao_cao_tien_do` | `progress` |
| `yeu_cau_dieu_chinh` | `adjustment` |
| `cau_hinh_he_thong` | `configuration` |
| `nhat_ky_he_thong` | `audit` |

## 5. Naming and dependency rules

- React components: `PascalCase.tsx`; hooks: `useSomething.ts`; utilities: `camelCase.ts`.
- Java classes: `PascalCase`; methods and fields: `camelCase`; constants: `UPPER_SNAKE_CASE`.
- Keep API request/response DTOs separate from JPA entities.
- Controllers should be thin; services own business rules and transactions.
- Repositories should not be called directly from controllers.
- Avoid circular dependencies between feature modules.
- Keep authorization checks on the backend even when frontend routes are role-protected.
- Keep SQL schema/seed scripts and database notes in `database/`.
