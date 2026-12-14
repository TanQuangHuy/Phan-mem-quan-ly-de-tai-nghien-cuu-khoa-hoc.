-- ============================================================================
-- DU LIEU TAI KHOAN MAU CHO CAC VAI TRO NGHIEP VU (MAT KHAU MAC DINH: 123456)
-- Luu y: Doi ten USE `datn1` hoac USE `datn` phu hop voi ten database dang chay.
-- ============================================================================
SET NAMES utf8mb4;

INSERT IGNORE INTO `nguoi_dung`
  (`ten_dang_nhap`, `mat_khau_hash`, `ho_ten`, `email`, `so_dien_thoai`, `ma_khoa`, `hoc_vi`, `chuc_danh_khoa_hoc`, `don_vi_cong_tac`, `chuyen_mon`, `la_nguoi_ngoai_truong`, `trang_thai`)
VALUES
  ('admin', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'Quản trị Hệ thống', 'admin@ute.udn.vn', '0905100001', 'CNTT', 'Thạc sĩ', NULL, 'Trường ĐH Sư phạm Kỹ thuật – ĐHĐN', 'Hệ thống thông tin', 0, 'ACTIVE'),
  ('qlkh', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'TS. Lê Văn Quản Lý', 'qlkh@ute.udn.vn', '0905100002', 'QLKH', 'Tiến sĩ', 'Giảng viên chính', 'Phòng QLKH & HTQT – Trường ĐHSPKT', 'Quản lý Khoa học', 0, 'ACTIVE'),
  ('bgh', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'PGS.TS. Phan Cao Thọ', 'bgh@ute.udn.vn', '0905100003', 'BGH', 'Tiến sĩ', 'Phó Giáo sư', 'Ban Giám hiệu – Trường ĐHSPKT', 'Cơ khí động lực', 0, 'ACTIVE'),
  ('bcn_cntt', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'TS. Nguyễn Trưởng Khoa', 'bcn.cntt@ute.udn.vn', '0905100004', 'CNTT', 'Tiến sĩ', 'Giảng viên chính', 'Khoa CNTT – Trường ĐHSPKT', 'Công nghệ phần mềm', 0, 'ACTIVE'),
  ('khtc', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'CN. Trần Kế Toán', 'khtc@ute.udn.vn', '0905100005', 'KHTC', 'Cử nhân', NULL, 'Phòng Kế hoạch – Tài chính', 'Tài chính kế toán', 0, 'ACTIVE'),
  ('gv_minhanh', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'TS. Nguyễn Minh Anh', 'minhanh@ute.udn.vn', '0905100006', 'CNTT', 'Tiến sĩ', 'Giảng viên chính', 'Khoa CNTT – Trường ĐHSPKT', 'Trí tuệ nhân tạo', 0, 'ACTIVE'),
  ('hd_quochung', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'PGS.TS. Trần Quốc Hưng', 'quochung@ute.udn.vn', '0905100007', 'CK', 'Tiến sĩ', 'Phó Giáo sư', 'Khoa Cơ khí – Trường ĐHSPKT', 'Cơ điện tử', 0, 'ACTIVE'),
  ('hd_ngoaitruong', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'PGS.TS. Lê Hoàng Nam', 'namlh@dut.udn.vn', '0905100008', NULL, 'Tiến sĩ', 'Phó Giáo sư', 'Trường ĐH Bách khoa – ĐHĐN', 'Khoa học dữ liệu', 1, 'ACTIVE'),
  ('hd_thanhson', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'TS. Phạm Thanh Sơn', 'thanhson@ute.udn.vn', '0905100010', 'DIEN', 'Tiến sĩ', 'Giảng viên chính', 'Khoa Điện – Trường ĐHSPKT', 'Tự động hóa', 0, 'ACTIVE'),
  ('hd_thuylinh', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'TS. Đặng Thùy Linh', 'thuylinh@ute.udn.vn', '0905100011', 'DTVT', 'Tiến sĩ', 'Giảng viên chính', 'Khoa Điện tử – Viễn thông – Trường ĐHSPKT', 'Hệ thống nhúng & IoT', 0, 'ACTIVE'),
  ('sv_khang', '$2a$12$/DdrLmmpOZgbxVN8HM0uzOp0BhDSPz658BcT.Z74Wnt2KnNzw6mWy', 'SV. Võ Hoàng Khang', 'khangvh.sv@ute.udn.vn', '0905100009', 'CNTT', 'Sinh viên', NULL, 'Khoa CNTT – Trường ĐHSPKT', 'Công nghệ thông tin', 0, 'ACTIVE');

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'ADMIN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'admin';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'QLKH' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'qlkh';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'BGH' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'bgh';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'BCN_KHOA' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'bcn_cntt';
INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'GIANG_VIEN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'bcn_cntt';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'KH_TC' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'khtc';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'GIANG_VIEN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'gv_minhanh';
INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'CHU_NHIEM' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'gv_minhanh';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'HOI_DONG' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_quochung';
INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'GIANG_VIEN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_quochung';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'HOI_DONG' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_ngoaitruong';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'HOI_DONG' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_thanhson';
INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'GIANG_VIEN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_thanhson';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'HOI_DONG' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_thuylinh';
INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'GIANG_VIEN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'hd_thuylinh';

INSERT IGNORE INTO `nguoi_dung_vai_tro` (`id_nguoi_dung`, `ma_vai_tro`)
SELECT `id_nguoi_dung`, 'SINH_VIEN' FROM `nguoi_dung` WHERE `ten_dang_nhap` = 'sv_khang';
