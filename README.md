# Phần mềm Quản lý Đề tài Nghiên cứu Khoa học

Hệ thống Web số hóa toàn bộ quy trình **QT.01-KHCN (14 bước)** quản lý đề tài KH&CN tại **Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng**, gồm Frontend **ReactJS + TypeScript + Vite**, Backend **Spring Boot + Spring Security (JWT) + Spring Data JPA** và cơ sở dữ liệu **MySQL 8.0+** (`database/database.sql` — 19 bảng).

## 1. Yêu cầu môi trường

- **Node.js 24 LTS** và `npm`
- **JDK 21**, **Maven 3.9+**
- **MySQL Server 8.0.16+** (hỗ trợ `CHECK` constraint và kiểu `JSON`)

## 2. Khởi tạo cơ sở dữ liệu

Nạp schema 19 bảng và dữ liệu danh mục chuẩn (Khoa/Phòng, 25 Biểu mẫu + Tiêu chí JSON, Cấu hình hệ thống):

```powershell
Get-Content -Raw .\database\database.sql | mysql -u root -p
```

## 3. Chạy Backend (Spring Boot)

1. Sao chép `backend/.env.example` thành `backend/.env` và điền thông tin kết nối MySQL, `JWT_SECRET` tối thiểu 32 byte, cùng cấu hình tài khoản quản trị đầu tiên (`BOOTSTRAP_ADMIN_ENABLED=true` nếu bảng `nguoi_dung` đang trống).
2. Nạp biến môi trường và khởi chạy:

```powershell
Set-Location .\backend
Get-Content .env | Where-Object { $_ -match '^\s*[^#].+=' } | ForEach-Object { $name, $value = $_.Split('=', 2); [Environment]::SetEnvironmentVariable($name, $value, 'Process') }
mvn spring-boot:run
```

- API Base URL: `http://localhost:8080/api/v1`
- Health check: `http://localhost:8080/actuator/health`

## 4. Chạy Frontend (React + Vite)

```powershell
Set-Location .\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Mở `http://localhost:5173`.

### Chế độ Demo trực tiếp trên trình duyệt (không cần MySQL)

Đăng nhập với tài khoản **`demo`** / mật khẩu **`demo`**. Giao diện tích hợp bộ **chuyển đổi vai trò Demo** trên thanh tiêu đề để kiểm thử nhanh góc nhìn của từng tác nhân (`QLKH`, `BGH`, `BCN_KHOA`, `CHU_NHIEM`, `HOI_DONG`, `KH_TC`, `ADMIN`).

## 5. Kiến trúc Module & API Nghiệp vụ đã hoàn thiện

| Nhóm nghiệp vụ | Bảng CSDL ánh xạ | REST API chính (`/api/v1`) | Phân quyền chính |
|---|---|---|---|
| **Xác thực & Hồ sơ cá nhân** | `nguoi_dung`, `nguoi_dung_vai_tro` | `POST /auth/login`, `GET /auth/me` | Công khai (`login`), Đã đăng nhập (`me`) |
| **Quản trị người dùng** | `nguoi_dung`, `nguoi_dung_vai_tro` | `GET/POST /users`, `GET/PUT /users/{id}`, `GET /users/directory` | `ADMIN` (CRUD), Đã đăng nhập (`directory`) |
| **Khoa / Đơn vị** | `khoa` | `GET/POST /departments`, `GET/PUT /departments/{code}` | Xem: Đã đăng nhập; Sửa: `ADMIN`, `QLKH` |
| **Đợt đăng ký (Bước 1)** | `dot_dang_ky` | `GET/POST /registration-periods`, `PUT /{id}`, `POST /{id}/open\|close` | Xem: Đã đăng nhập; Quản lý: `QLKH` |
| **Đề tài & 14 bước quy trình** | `de_tai` | `GET/POST /projects`, `GET/PUT /projects/{id}`, `POST /projects/{id}/submit`, `return-proposal`, `screen`, `submit-description`, `start-implementation`, `request-acceptance`, `require-revision`, `confirm-handover`, `settle-finance`, `archive` | `GIANG_VIEN`/`SINH_VIEN`/`CHU_NHIEM`, `BCN_KHOA`, `QLKH`, `KH_TC` theo từng bước |
| **Thành viên đề tài** | `thanh_vien_de_tai` | `GET/POST /projects/{projectId}/members`, `PUT/DELETE /{memberId}` | Chủ nhiệm đề tài (giai đoạn mở) hoặc `QLKH` |
| **Biểu mẫu & Kho lưu trữ** | `bieu_mau_danh_muc`, `tai_lieu_du_an` | `GET /forms`, `GET /projects/{id}/documents`, `POST .../json`, `POST .../upload`, `GET /documents/{id}/download`, `POST /documents/{id}/review`, `GET /documents/archive` | Theo quyền truy cập đề tài; Duyệt: `QLKH`, `BCN_KHOA` |
| **Quyết định & Kinh phí (Bước 6)** | `quyet_dinh`, `quyet_dinh_de_tai` | `GET/POST /decisions`, `PUT /decisions/{id}`, `POST/GET /decisions/{id}/file` | Quản lý: `BGH`, `QLKH` |
| **Hợp đồng & Tạm ứng (Bước 7)** | `hop_dong` | `GET/POST /contracts`, `PUT /contracts/{id}`, `POST /contracts/{id}/sign`, `cancel-overdue`, `liquidate` | Lập/Thanh lý: `QLKH`; Tạm ứng: `QLKH`, `KH_TC`; Ký: `CHU_NHIEM`, `QLKH` |
| **Hội đồng chuyên môn (Bước 4, 5, 9, 11, 12)** | `hoi_dong`, `thanh_vien_hoi_dong`, `hoi_dong_de_tai` | `GET/POST /councils`, `PUT /councils/{id}`, `POST/DELETE /councils/{id}/assignments`, `POST /councils/{id}/projects/{projectId}/summarize` | `QLKH`, `BGH`, `BCN_KHOA` (đề xuất HĐ nghiệm thu), Chủ tịch/Thư ký HĐ |
| **Phiếu đánh giá tiêu chí động** | `danh_gia_hoi_dong` | `GET /assessments/my-assignments`, `GET /councils/{cid}/projects/{pid}/assessments`, `POST /assessments` | Chỉ thành viên được phân công đúng `(id_hoi_dong, id_de_tai)` |
| **Báo cáo tiến độ (Bước 9)** | `bao_cao_tien_do` | `GET/POST /progress-reports`, `POST /progress-reports/{id}/review` | BM09: `CHU_NHIEM`; BM10 & Duyệt: `QLKH` |
| **Điều chỉnh, Gia hạn, Xin dừng (Bước 8, 9)** | `yeu_cau_dieu_chinh` | `GET/POST /adjustments`, `POST /adjustments/{id}/link-council`, `POST /adjustments/{id}/review` | Gửi: `CHU_NHIEM`; Xét duyệt: `BGH`, `QLKH` |
| **Thông báo & Nhắc việc** | Truy vấn tổng hợp quy trình | `GET /notifications` | Cá nhân hóa theo người dùng & vai trò |
| **Thống kê & Nhật ký hệ thống** | `nhat_ky_he_thong` & tổng hợp | `GET /reports/overview`, `GET /audit-logs`, `GET /projects/{id}/history` | Thống kê: theo phạm vi quyền; Nhật ký tổng: `ADMIN`, `QLKH`, `BGH` |
| **Cấu hình hệ thống** | `cau_hinh_he_thong` | `GET/PUT /configuration`, `DELETE /configuration/{key}` | `ADMIN` |

## 6. Nguyên tắc toàn vẹn & Bảo mật đã áp dụng

- **Hibernate `ddl-auto: validate`**: Ánh xạ chính xác 19/19 bảng của `database/database.sql`, không tự ý biến đổi schema.
- **Kiểm soát trạng thái tại Backend**: Mọi bước chuyển `de_tai.trang_thai` đều được kiểm tra điều kiện tiên quyết (BM02 cho nghiên cứu ứng dụng, QĐ BM21 trước khi lập HĐ BM22, BM11 + BM25 trước khi nghiệm thu, BM12/BM23 trước khi bàn giao, quyết toán P.KH-TC trước khi hoàn tất lưu trữ) và ghi `DOI_TRANG_THAI` vào `nhat_ky_he_thong` trong cùng giao dịch (`@Transactional`).
- **Tách quyền quản trị và phê duyệt**: `ADMIN` quản trị tài khoản, danh mục và cấu hình; không mặc nhiên có quyền phê duyệt nghiệp vụ NCKH.
- **Lưu trữ tệp an toàn**: Tệp tải lên được lưu tại `UPLOAD_DIRECTORY` bên ngoài thư mục tĩnh của Frontend, kiểm tra chống Path Traversal và xác thực quyền xem đề tài khi tải xuống.
