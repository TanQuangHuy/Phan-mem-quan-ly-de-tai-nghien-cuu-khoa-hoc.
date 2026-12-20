-- ============================================================================
-- DATN (BAN GON) - QUAN LY DE TAI KH&CN CAP TRUONG - UTE, DAI HOC DA NANG
-- Xuat phat tu Db.sql goc (20 bang) -> 19 bang. MySQL 8.0.16+ | InnoDB | utf8mb4
-- Nguyen tac: giu ten bang/cot goc; chi bo phan thua, sua loi that su; phan phuc tap xu ly o service.
-- Import vao CSDL moi/trong. Bang tao dung thu tu FK nen KHONG can tat FOREIGN_KEY_CHECKS.
-- ============================================================================
CREATE DATABASE IF NOT EXISTS `datn1` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `datn1`;
SET NAMES utf8mb4;

-- ---------- 1. Nguoi dung & phan quyen ----------
CREATE TABLE `khoa` (
  `ma_khoa` VARCHAR(20) NOT NULL,
  `ten_khoa` VARCHAR(255) NOT NULL,
  `loai_khoa` ENUM('KHOA','PHONG','TRUNG_TAM') NOT NULL,
  PRIMARY KEY (`ma_khoa`)
) ENGINE=InnoDB;

-- Phan quyen toan he thong CHI dung nguoi_dung_vai_tro (bo cot loai_nguoi_dung va bang vai_tro).
-- Vai tro theo tung de tai / hoi dong lay tu thanh_vien_de_tai, thanh_vien_hoi_dong.
CREATE TABLE `nguoi_dung` (
  `id_nguoi_dung` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ten_dang_nhap` VARCHAR(50) NOT NULL,
  `mat_khau_hash` VARCHAR(255) NOT NULL,
  `ho_ten` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `so_dien_thoai` VARCHAR(20) NULL,
  `ma_khoa` VARCHAR(20) NULL,
  `hoc_vi` VARCHAR(50) NULL,
  `chuc_danh_khoa_hoc` VARCHAR(50) NULL,
  `nam_sinh` SMALLINT NULL,
  `don_vi_cong_tac` VARCHAR(255) NULL COMMENT 'Nguoi ngoai truong: ten co quan',
  `chuyen_mon` VARCHAR(255) NULL,
  `dia_chi_lien_he` VARCHAR(255) NULL,
  `la_nguoi_ngoai_truong` TINYINT(1) NOT NULL DEFAULT 0,
  `trang_thai` ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_nguoi_dung`),
  UNIQUE KEY `uq_nd_ten_dang_nhap` (`ten_dang_nhap`),
  UNIQUE KEY `uq_nd_email` (`email`),
  KEY `idx_nd_khoa` (`ma_khoa`),
  CONSTRAINT `fk_nd_khoa` FOREIGN KEY (`ma_khoa`) REFERENCES `khoa` (`ma_khoa`) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE `nguoi_dung_vai_tro` (
  `id_nguoi_dung` BIGINT UNSIGNED NOT NULL,
  `ma_vai_tro` ENUM('ADMIN','QLKH','BCN_KHOA','BGH','KH_TC','HOI_DONG','GIANG_VIEN','CHU_NHIEM','THANH_VIEN','SINH_VIEN') NOT NULL,
  PRIMARY KEY (`id_nguoi_dung`,`ma_vai_tro`),
  CONSTRAINT `fk_ndvt_nd` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- 2. Dot dang ky, de tai ----------
CREATE TABLE `dot_dang_ky` (
  `id_dot` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ten_dot` VARCHAR(255) NOT NULL,
  `nam_hoc` VARCHAR(20) NOT NULL,
  `cap_de_tai` ENUM('CAP_TRUONG','CAP_SINH_VIEN') NOT NULL DEFAULT 'CAP_TRUONG',
  `ngay_bat_dau` DATE NOT NULL,
  `ngay_ket_thuc` DATE NOT NULL,
  `trang_thai_mo` TINYINT(1) NOT NULL DEFAULT 1,
  `quy_kinh_phi` DECIMAL(15,2) NULL COMMENT 'Quy KHCN phan bo cho dot (buoc 3: can doi kinh phi)',
  `so_ngay_han_ky_hop_dong` INT NULL COMMENT 'NULL = dung cau_hinh_he_thong',
  `mo_ta` TEXT NULL,
  `tao_boi` BIGINT UNSIGNED NOT NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_dot`),
  KEY `idx_dot_tao_boi` (`tao_boi`),
  CONSTRAINT `fk_dot_tao_boi` FOREIGN KEY (`tao_boi`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_dot_ngay` CHECK (`ngay_ket_thuc` >= `ngay_bat_dau`)
) ENGINE=InnoDB;

-- Trang thai doi o service; moi lan doi ghi 1 dong vao nhat_ky_he_thong (hanh_dong='DOI_TRANG_THAI', chi_tiet={tu,den,ly_do}).
-- Kinh phi duoc giao = quyet_dinh_de_tai.kinh_phi_duoc_giao (bo cot khoan_duoc_cap de khong luu trung).
CREATE TABLE `de_tai` (
  `id_de_tai` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ma_de_tai` VARCHAR(50) NOT NULL,
  `tieu_de` VARCHAR(500) NOT NULL,
  `linh_vuc` VARCHAR(100) NOT NULL,
  `loai_nghien_cuu` ENUM('CO_BAN','UNG_DUNG','TRIEN_KHAI') NULL COMMENT 'BM01 chua co muc nay; bat buoc truoc khi nop BM24',
  `thoi_gian_thuc_hien` INT NOT NULL DEFAULT 12 COMMENT 'thang',
  `tong_khoan` DECIMAL(15,2) NOT NULL DEFAULT 0 COMMENT 'Kinh phi de xuat (BM01 muc 8, BM24 muc 19)',
  `id_dot` BIGINT UNSIGNED NOT NULL,
  `ma_khoa` VARCHAR(20) NOT NULL COMMENT 'Khoa/don vi cua chu nhiem (co quan chu tri luon la Truong)',
  `id_chu_nhiem` BIGINT UNSIGNED NOT NULL,
  `trang_thai` ENUM('DRAFT','PROPOSED','SCREENED','LIST_APPROVED','PRELIMINARY_SUBMITTED','SELECTION_APPROVED','CONTRACT_SIGNED','IN_PROGRESS','MODIFICATION_REQUESTED','ACCEPTANCE_REQUESTED','EVALUATED','REVISION_REQUIRED','LIQUIDATED','COMPLETED','REJECTED','CANCELLATION_REQUESTED','LIQUIDATED_EARLY') NOT NULL DEFAULT 'DRAFT',
  `tinh_cap_thiet` TEXT NULL,
  `muc_tieu` TEXT NULL,
  `noi_dung_chinh` TEXT NULL,
  `ket_qua_du_kien` TEXT NULL,
  `hieu_qua_du_kien` TEXT NULL,
  `thuyet_minh` JSON NULL COMMENT 'BM24 dang van ban dai/bang: tong quan, pham vi, phuong phap, tien do, san pham, chuyen giao, dia chi ung dung, dkien kinh phi 10 khoan...',
  `thoi_gian_bat_dau` DATE NULL,
  `thoi_gian_ket_thuc` DATE NULL,
  `so_thang_gia_han` INT NOT NULL DEFAULT 0,
  `ngay_nop` DATETIME NULL,
  `ly_do_tra_lai` TEXT NULL,
  `ly_do_loai` TEXT NULL,
  `diem_tb_tuyen_chon` DECIMAL(5,2) NULL COMMENT 'Ban sao tu hoi_dong_de_tai (BM07)',
  `diem_tb_nghiem_thu` DECIMAL(5,2) NULL COMMENT 'Ban sao tu hoi_dong_de_tai (BM16)',
  `xep_loai_nghiem_thu` ENUM('EXCELLENT','GOOD','FAIR','AVERAGE','KHONG_DAT') NULL COMMENT 'Xuat sac>=95, Tot 85-94, Kha 70-84, AVERAGE=Dat 50-69, KHONG_DAT<50',
  `ngay_nghiem_thu` DATE NULL,
  `so_xac_nhan_hoan_thanh` VARCHAR(50) NULL COMMENT 'BM20: KH-20xx-xxx',
  `da_quyet_toan` TINYINT(1) NOT NULL DEFAULT 0,
  `ngay_quyet_toan` DATE NULL,
  `da_dong_ho_so` TINYINT(1) NOT NULL DEFAULT 0,
  `ngay_dong_ho_so` DATE NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_de_tai`),
  UNIQUE KEY `uq_dt_ma` (`ma_de_tai`),
  KEY `idx_dt_dot` (`id_dot`),
  KEY `idx_dt_khoa_tt` (`ma_khoa`,`trang_thai`),
  KEY `idx_dt_chu_nhiem` (`id_chu_nhiem`),
  KEY `idx_dt_trang_thai` (`trang_thai`),
  CONSTRAINT `fk_dt_dot` FOREIGN KEY (`id_dot`) REFERENCES `dot_dang_ky` (`id_dot`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_dt_khoa` FOREIGN KEY (`ma_khoa`) REFERENCES `khoa` (`ma_khoa`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_dt_chu_nhiem` FOREIGN KEY (`id_chu_nhiem`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_dt_ngay` CHECK (`thoi_gian_ket_thuc` IS NULL OR `thoi_gian_bat_dau` IS NULL OR `thoi_gian_ket_thuc` >= `thoi_gian_bat_dau`)
) ENGINE=InnoDB;

-- id_chu_nhiem la nguon su that cua CNDT; dong CHU_NHIEM o day chi de tinh cong/thanh tien (BM24). Service tao ca hai.
CREATE TABLE `thanh_vien_de_tai` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `id_nguoi_dung` BIGINT UNSIGNED NOT NULL,
  `vai_tro_thanh_vien` ENUM('CHU_NHIEM','THANH_VIEN_CHINH','THANH_VIEN','THU_KY_KHOA_HOC','GVHD') NOT NULL,
  `nhiem_vu` TEXT NULL,
  `so_ngay_lam_viec` DECIMAL(8,2) NOT NULL DEFAULT 0,
  `don_vi_cong_tac_tai_thoi_diem` VARCHAR(255) NULL,
  `he_so` DECIMAL(6,3) NULL,
  `thanh_tien` DECIMAL(15,2) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tvdt_de_nguoi` (`id_de_tai`,`id_nguoi_dung`),
  KEY `idx_tvdt_nguoi` (`id_nguoi_dung`),
  CONSTRAINT `fk_tvdt_de_tai` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_tvdt_nguoi` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------- 3. Danh muc bieu mau, tai lieu ----------
-- tieu_chi (JSON): phieu cham BM04(17 dong Dat/Khong dat), BM06(10, min/max), BM14(12, max), BM15(5), BM18(6).
-- App doc JSON de ve form va kiem tra diem; diem tung nguoi cham luu o danh_gia_hoi_dong.chi_tiet_diem.
CREATE TABLE `bieu_mau_danh_muc` (
  `ma_bieu_mau` VARCHAR(20) NOT NULL,
  `ma_day_du` VARCHAR(40) NOT NULL COMMENT 'vd BM.01-QT.01-KHCN',
  `ten_bieu_mau` VARCHAR(255) NOT NULL,
  `buoc_quy_trinh` VARCHAR(20) NULL,
  `noi_luu` VARCHAR(255) NULL,
  `thoi_gian_luu_nam` INT NULL COMMENT 'NULL = vinh vien / chua quy dinh',
  `tieu_chi` JSON NULL,
  PRIMARY KEY (`ma_bieu_mau`),
  UNIQUE KEY `uq_bm_ma_day_du` (`ma_day_du`)
) ENGINE=InnoDB;

CREATE TABLE `tai_lieu_du_an` (
  `id_tai_lieu` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `ma_bieu_mau` VARCHAR(20) NOT NULL,
  `ten_tap_tin` VARCHAR(255) NULL,
  `duong_dan_tap_tin` VARCHAR(500) NULL COMMENT 'NULL neu chi co du lieu form (noi_dung)',
  `kich_thuoc` BIGINT UNSIGNED NULL,
  `loai_tap_tin` VARCHAR(50) NULL,
  `tai_len_boi` BIGINT UNSIGNED NOT NULL,
  `phien_ban` INT NOT NULL DEFAULT 1,
  `trang_thai` ENUM('DRAFT','SUBMITTED','APPROVED','REJECTED','SUPERSEDED') NOT NULL DEFAULT 'SUBMITTED',
  `id_phien_ban_truoc` BIGINT UNSIGNED NULL,
  `noi_dung` JSON NULL COMMENT 'Du lieu form nhap truc tiep (BM02, BM03, BM11, BM12, BM23, BM25 mau 3/4...)',
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_tai_lieu`),
  UNIQUE KEY `uq_tl_de_mau_pb` (`id_de_tai`,`ma_bieu_mau`,`phien_ban`),
  KEY `idx_tl_bieu_mau` (`ma_bieu_mau`),
  KEY `idx_tl_nguoi` (`tai_len_boi`),
  KEY `idx_tl_pb_truoc` (`id_phien_ban_truoc`),
  CONSTRAINT `fk_tl_de_tai` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_tl_bieu_mau` FOREIGN KEY (`ma_bieu_mau`) REFERENCES `bieu_mau_danh_muc` (`ma_bieu_mau`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_tl_nguoi` FOREIGN KEY (`tai_len_boi`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_tl_pb_truoc` FOREIGN KEY (`id_phien_ban_truoc`) REFERENCES `tai_lieu_du_an` (`id_tai_lieu`) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- 4. Quyet dinh, hop dong ----------
CREATE TABLE `quyet_dinh` (
  `id_quyet_dinh` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `so_quyet_dinh` VARCHAR(100) NOT NULL,
  `loai_quyet_dinh` ENUM('GIAO_NHIEM_VU','THANH_LAP_HOI_DONG','DIEU_CHINH','KHAC') NOT NULL,
  `ngay_ky` DATE NULL,
  `ten_tap_tin` VARCHAR(255) NULL,
  `duong_dan_tap_tin` VARCHAR(500) NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_quyet_dinh`),
  UNIQUE KEY `uq_qd_so_loai` (`so_quyet_dinh`,`loai_quyet_dinh`)
) ENGINE=InnoDB;

CREATE TABLE `quyet_dinh_de_tai` (
  `id_quyet_dinh` BIGINT UNSIGNED NOT NULL,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `kinh_phi_duoc_giao` DECIMAL(15,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_quyet_dinh`,`id_de_tai`),
  KEY `idx_qddt_de_tai` (`id_de_tai`),
  CONSTRAINT `fk_qddt_qd` FOREIGN KEY (`id_quyet_dinh`) REFERENCES `quyet_dinh` (`id_quyet_dinh`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_qddt_dt` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- So tien con lai = kinh_phi_duoc_giao - tien_tam_ung: tinh o service (bo cot so_tien_con_lai).
CREATE TABLE `hop_dong` (
  `id_hop_dong` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `so_hop_dong` VARCHAR(100) NOT NULL,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `ngay_ky` DATE NULL,
  `han_ky` DATE NULL,
  `ngay_bat_dau` DATE NULL,
  `ngay_ket_thuc` DATE NULL,
  `yeu_cau_tam_ung` TINYINT(1) NOT NULL DEFAULT 0,
  `tien_tam_ung` DECIMAL(15,2) NULL,
  `da_thanh_ly` TINYINT(1) NOT NULL DEFAULT 0,
  `ngay_thanh_ly` DATE NULL,
  `ghi_chu_thanh_ly` TEXT NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_hop_dong`),
  UNIQUE KEY `uq_hd_so` (`so_hop_dong`),
  UNIQUE KEY `uq_hd_de_tai` (`id_de_tai`),
  CONSTRAINT `fk_hd_de_tai` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_hd_ngay` CHECK (`ngay_ket_thuc` IS NULL OR `ngay_bat_dau` IS NULL OR `ngay_ket_thuc` >= `ngay_bat_dau`)
) ENGINE=InnoDB;

-- ---------- 5. Hoi dong va danh gia ----------
-- Ngay ky / so quyet dinh lay tu quyet_dinh (bo so_quyet_dinh, ngay_quyet_dinh, ngay_thanh_lap trung lap).
CREATE TABLE `hoi_dong` (
  `id_hoi_dong` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ma_hoi_dong` VARCHAR(50) NOT NULL,
  `ten_hoi_dong` VARCHAR(255) NULL,
  `loai_hoi_dong` ENUM('DANH_MUC','TUYEN_CHON','NGHIEM_THU','THANH_LY','TIEN_DO') NOT NULL,
  `id_quyet_dinh` BIGINT UNSIGNED NULL,
  `ma_khoa` VARCHAR(20) NOT NULL,
  `nhom_nganh` VARCHAR(100) NULL COMMENT 'BM04 (Nhom nganh)',
  `trang_thai` ENUM('DE_XUAT','DA_CO_QUYET_DINH','DA_HOP','DA_GIAI_THE') NOT NULL DEFAULT 'DE_XUAT' COMMENT 'DE_XUAT = BM11 de nghi tu Khoa',
  `ngay_hop` DATE NULL,
  `gio_hop` TIME NULL,
  `dia_diem_hop` VARCHAR(255) NULL,
  `ghi_chu` TEXT NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_hoi_dong`),
  UNIQUE KEY `uq_hd_ma` (`ma_hoi_dong`),
  KEY `idx_hoidong_khoa` (`ma_khoa`),
  KEY `idx_hoidong_qd` (`id_quyet_dinh`),
  KEY `idx_hoidong_loai` (`loai_hoi_dong`,`trang_thai`),
  CONSTRAINT `fk_hoidong_khoa` FOREIGN KEY (`ma_khoa`) REFERENCES `khoa` (`ma_khoa`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_hoidong_qd` FOREIGN KEY (`id_quyet_dinh`) REFERENCES `quyet_dinh` (`id_quyet_dinh`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Moi dong = 1 nguoi cham 1 de tai trong 1 hoi dong (phan bien 1/2 co the khac nhau theo tung de tai).
-- Luat service: du 5-7 nguoi/de tai, dung 1 chu tich + 1 thu ky, it nhat 1 phan bien ngoai truong, khong cham de tai cua minh.
CREATE TABLE `thanh_vien_hoi_dong` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_hoi_dong` BIGINT UNSIGNED NOT NULL,
  `id_nguoi_dung` BIGINT UNSIGNED NOT NULL,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `vi_tri_trong_hoi` ENUM('CHU_TICH','PHAN_BIEN_1','PHAN_BIEN_2','UY_VIEN','THU_KY') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tvhd_hoi_nguoi_de` (`id_hoi_dong`,`id_nguoi_dung`,`id_de_tai`),
  KEY `idx_tvhd_nguoi` (`id_nguoi_dung`),
  KEY `idx_tvhd_de_tai` (`id_de_tai`),
  CONSTRAINT `fk_tvhd_hoi_dong` FOREIGN KEY (`id_hoi_dong`) REFERENCES `hoi_dong` (`id_hoi_dong`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_tvhd_nguoi` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_tvhd_de_tai` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Bien ban tong hop cua hoi dong cho tung de tai: BM05, BM07, BM16, BM19.
-- ket_qua: BM05/06/07 -> DAT|KHONG_DAT; BM14/16 -> EXCELLENT|GOOD|FAIR|AVERAGE(=Dat 50-69)|KHONG_DAT.
CREATE TABLE `hoi_dong_de_tai` (
  `id_hoi_dong` BIGINT UNSIGNED NOT NULL,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `so_thanh_vien_co_mat` INT NULL,
  `so_thanh_vien_vang_mat` INT NULL,
  `khach_moi` TEXT NULL,
  `so_phieu_dat` INT NULL COMMENT 'BM05',
  `so_phieu_khong_dat` INT NULL COMMENT 'BM05',
  `tong_so_diem` DECIMAL(8,2) NULL,
  `tong_so_dau_diem` INT NULL,
  `diem_tb_ban_dau` DECIMAL(5,2) NULL,
  `so_dau_diem_hop_le` INT NULL,
  `so_dau_diem_khong_hop_le` INT NULL,
  `tong_diem_hop_le` DECIMAL(8,2) NULL,
  `diem_tb_cuoi_cung` DECIMAL(5,2) NULL,
  `ket_qua` ENUM('DAT','KHONG_DAT','EXCELLENT','GOOD','FAIR','AVERAGE') NULL,
  `noi_dung_sua_doi` JSON NULL COMMENT 'BM05 muc 8.2 / BM16 muc 15',
  `ket_luan_kien_nghi` TEXT NULL,
  `ly_do_thanh_ly` TEXT NULL COMMENT 'BM19',
  `kinh_phi_thu_hoi` DECIMAL(15,2) NULL COMMENT 'BM19',
  `da_chot` TINYINT(1) NOT NULL DEFAULT 0,
  `ngay_chot` DATETIME NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_hoi_dong`,`id_de_tai`),
  KEY `idx_hddt_de_tai` (`id_de_tai`),
  CONSTRAINT `fk_hddt_hd` FOREIGN KEY (`id_hoi_dong`) REFERENCES `hoi_dong` (`id_hoi_dong`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_hddt_dt` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Phieu cham/nhan xet cua tung nguoi: BM04, BM06, BM14, BM15, BM18 (them BM15 so voi ban goc).
-- FK kep ep: nguoi cham phai thuoc hoi dong va duoc phan cong dung de tai.
-- chi_tiet_diem: {"1.1":{"diem":14,"nhan_xet":"..."}, ...} theo bieu_mau_danh_muc.tieu_chi.
CREATE TABLE `danh_gia_hoi_dong` (
  `id_danh_gia` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_hoi_dong` BIGINT UNSIGNED NOT NULL,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `id_nguoi_danh_gia` BIGINT UNSIGNED NOT NULL,
  `loai_bieu_mau` ENUM('BM04','BM06','BM14','BM15','BM18') NOT NULL,
  `diem_tong` DECIMAL(5,2) NULL,
  `trang_thai_ket_qua` ENUM('DAT','KHONG_DAT','EXCELLENT','GOOD','FAIR','AVERAGE') NULL,
  `chi_tiet_diem` JSON NULL,
  `ghi_chu` TEXT NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_danh_gia`),
  UNIQUE KEY `uq_dg_phieu` (`id_hoi_dong`,`id_de_tai`,`id_nguoi_danh_gia`,`loai_bieu_mau`),
  KEY `idx_dg_de_tai` (`id_de_tai`,`loai_bieu_mau`),
  CONSTRAINT `fk_dg_thanh_vien` FOREIGN KEY (`id_hoi_dong`,`id_nguoi_danh_gia`,`id_de_tai`) REFERENCES `thanh_vien_hoi_dong` (`id_hoi_dong`,`id_nguoi_dung`,`id_de_tai`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `chk_dg_diem` CHECK (`diem_tong` IS NULL OR (`diem_tong` >= 0 AND `diem_tong` <= 100))
) ENGINE=InnoDB;

-- ---------- 6. Theo doi thuc hien ----------
-- BM09 (bao cao cua CNDT) va BM10 (bien ban hop hoi dong/doan kiem tra tien do). Phan bang/ke hoach/kien nghi o chi_tiet.
CREATE TABLE `bao_cao_tien_do` (
  `id_bao_cao` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `ngay_bao_cao` DATE NOT NULL,
  `loai_bieu_mau` ENUM('BM09','BM10') NOT NULL DEFAULT 'BM09',
  `nguoi_lap` BIGINT UNSIGNED NOT NULL,
  `noi_dung_thuc_hien` TEXT NOT NULL,
  `san_pham_da_xuat` TEXT NULL,
  `chi_phi_da_dung` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `tu_danh_gia` TEXT NULL,
  `chi_tiet` JSON NULL COMMENT 'BM09: bang noi dung/san pham/kinh phi theo khoan chi/ke hoach tiep/kien nghi',
  `id_hoi_dong` BIGINT UNSIGNED NULL COMMENT 'BM10: hoi dong/doan kiem tra',
  `ngay_hop` DATE NULL,
  `dia_diem_hop` VARCHAR(255) NULL,
  `ket_luan` TEXT NULL,
  `trang_thai` ENUM('SUBMITTED','APPROVED','REJECTED') NOT NULL DEFAULT 'SUBMITTED',
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_bao_cao`),
  KEY `idx_bc_de_tai_ngay` (`id_de_tai`,`ngay_bao_cao`),
  KEY `idx_bc_nguoi` (`nguoi_lap`),
  KEY `idx_bc_hoi_dong` (`id_hoi_dong`),
  CONSTRAINT `fk_bc_de_tai` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_bc_nguoi` FOREIGN KEY (`nguoi_lap`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_bc_hoi_dong` FOREIGN KEY (`id_hoi_dong`) REFERENCES `hoi_dong` (`id_hoi_dong`) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- BM08 (dieu chinh/bo sung thuyet minh), gia han, dung de tai. Cac hang muc thay doi (ten, noi dung, CNDT, tien do, kinh phi) o chi_tiet_thay_doi.
CREATE TABLE `yeu_cau_dieu_chinh` (
  `id_yeu_cau` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_de_tai` BIGINT UNSIGNED NOT NULL,
  `id_nguoi_gui` BIGINT UNSIGNED NOT NULL,
  `loai_yeu_cau` ENUM('DIEU_CHINH','GIA_HAN','DUNG_DE_TAI') NOT NULL,
  `noi_dung_de_xuat` TEXT NOT NULL,
  `ly_do` TEXT NOT NULL,
  `so_thang_gia_han` INT NULL,
  `chi_tiet_thay_doi` JSON NULL COMMENT 'BM08: {ten_de_tai:{ly_do,noi_dung}, noi_dung_ket_qua:{...}, chu_nhiem:{...}, tien_do:{...}, kinh_phi:{...}}',
  `id_hoi_dong_danh_gia` BIGINT UNSIGNED NULL COMMENT 'Hoi dong danh gia tien do (buoc 9)',
  `trang_thai` ENUM('SUBMITTED','APPROVED','REJECTED') NOT NULL DEFAULT 'SUBMITTED',
  `id_nguoi_duyet` BIGINT UNSIGNED NULL,
  `ngay_duyet` DATETIME NULL,
  `phan_hoi` TEXT NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_yeu_cau`),
  KEY `idx_yc_de_tai` (`id_de_tai`,`trang_thai`),
  KEY `idx_yc_nguoi_gui` (`id_nguoi_gui`),
  KEY `idx_yc_nguoi_duyet` (`id_nguoi_duyet`),
  KEY `idx_yc_hoi_dong` (`id_hoi_dong_danh_gia`),
  CONSTRAINT `fk_yc_de_tai` FOREIGN KEY (`id_de_tai`) REFERENCES `de_tai` (`id_de_tai`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_yc_nguoi_gui` FOREIGN KEY (`id_nguoi_gui`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_yc_nguoi_duyet` FOREIGN KEY (`id_nguoi_duyet`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `fk_yc_hoi_dong` FOREIGN KEY (`id_hoi_dong_danh_gia`) REFERENCES `hoi_dong` (`id_hoi_dong`) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `chk_yc_gia_han` CHECK (`loai_yeu_cau` <> 'GIA_HAN' OR (`so_thang_gia_han` IS NOT NULL AND `so_thang_gia_han` > 0))
) ENGINE=InnoDB;

-- ---------- 7. Cau hinh va nhat ky ----------
CREATE TABLE `cau_hinh_he_thong` (
  `khoa_cau_hinh` VARCHAR(100) NOT NULL,
  `gia_tri` VARCHAR(500) NOT NULL,
  `mo_ta` VARCHAR(255) NULL,
  PRIMARY KEY (`khoa_cau_hinh`)
) ENGINE=InnoDB;

-- Cung dung de ghi lich su doi trang thai de tai (hanh_dong='DOI_TRANG_THAI').
CREATE TABLE `nhat_ky_he_thong` (
  `id_nhat_ky` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_nguoi_dung` BIGINT UNSIGNED NULL COMMENT 'NULL = he thong / dang nhap that bai',
  `hanh_dong` VARCHAR(100) NOT NULL,
  `ten_thuc_the` VARCHAR(100) NOT NULL,
  `id_thuc_the` VARCHAR(50) NULL,
  `dia_chi_ip` VARCHAR(45) NULL,
  `chi_tiet` JSON NULL,
  `ngay_tao` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_nhat_ky`),
  KEY `idx_nk_nguoi` (`id_nguoi_dung`),
  KEY `idx_nk_thuc_the` (`ten_thuc_the`,`id_thuc_the`),
  KEY `idx_nk_ngay` (`ngay_tao`),
  CONSTRAINT `fk_nk_nguoi` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `nguoi_dung` (`id_nguoi_dung`) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- 8. Du lieu mau ----------
INSERT INTO `khoa` (`ma_khoa`,`ten_khoa`,`loai_khoa`) VALUES
('BGH','Ban Giám hiệu','PHONG'),('CK','Khoa Cơ khí','KHOA'),('CNTT','Khoa Công nghệ Thông tin','KHOA'),('DIEN','Khoa Điện','KHOA'),('DTVT','Khoa Điện tử – Viễn thông','KHOA'),('KHTC','Phòng Kế hoạch – Tài chính','PHONG'),('KT','Khoa Kinh tế','KHOA'),('NN','Khoa Ngoại ngữ','KHOA'),('QLKH','Phòng Quản lý Khoa học và Hợp tác Quốc tế','PHONG'),('TTHL','Trung tâm Học liệu và Truyền thông','TRUNG_TAM'),('XD','Khoa Xây dựng','KHOA');

INSERT INTO `bieu_mau_danh_muc` (`ma_bieu_mau`,`ma_day_du`,`ten_bieu_mau`,`buoc_quy_trinh`,`noi_luu`,`thoi_gian_luu_nam`,`tieu_chi`) VALUES
('BM01','BM.01-QT.01-KHCN','Đề xuất đề tài','1,2','P.QLKH&HTQT',NULL,NULL),
('BM02','BM.02-QT.01-KHCN','Giấy xác nhận tiếp nhận và sử dụng sản phẩm đề tài','2','P.QLKH&HTQT',NULL,NULL),
('BM03','BM.03-QT.01-KHCN','Danh mục đề tài','2','P.QLKH&HTQT, BCN Khoa',NULL,NULL),
('BM04','BM.04-QT.01-KHCN','Phiếu đánh giá đề xuất','4','P.QLKH&HTQT',NULL,'[{"ma":"1.1","ten":"Rõ ràng, xúc tích","nhom":"Tên đề tài","dat_khong_dat":true},{"ma":"1.2","ten":"Tính khái quát (Mục tiêu, nội dung của đề tài)","nhom":"Tên đề tài","dat_khong_dat":true},{"ma":"1.3","ten":"Sự phù hợp về thời gian và đối tượng nghiên cứu","nhom":"Tên đề tài","dat_khong_dat":true},{"ma":"2.1","ten":"Cơ sở khoa học của đề tài (Thể hiện rõ tính khoa học)","nhom":"Tính cấp thiết","dat_khong_dat":true},{"ma":"2.2","ten":"Cơ sở thực tiễn của đề tài (Thể hiện rõ nhu cầu thực tiễn giáo dục đào tạo, chuyển giao công nghệ… phục vụ phát triển kinh tế-xã hội)","nhom":"Tính cấp thiết","dat_khong_dat":true},{"ma":"3.1","ten":"Phù hợp với tên đề tài","nhom":"Mục tiêu","dat_khong_dat":true},{"ma":"3.2","ten":"Rõ ràng, cụ thể","nhom":"Mục tiêu","dat_khong_dat":true},{"ma":"4.1","ten":"Phù hợp với mục tiêu của đề tài","nhom":"Nội dung nghiên cứu","dat_khong_dat":true},{"ma":"4.2","ten":"Tính khả thi","nhom":"Nội dung nghiên cứu","dat_khong_dat":true},{"ma":"5.1","ten":"Kết quả dự kiến phù hợp với nội dung nghiên cứu","nhom":"Sản phẩm và kết quả dự kiến","dat_khong_dat":true},{"ma":"5.2","ten":"Sản phẩm khoa học","nhom":"Sản phẩm và kết quả dự kiến","dat_khong_dat":true},{"ma":"5.3","ten":"Sản phẩm đào tạo","nhom":"Sản phẩm và kết quả dự kiến","dat_khong_dat":true},{"ma":"5.4","ten":"Sản phẩm ứng dụng","nhom":"Sản phẩm và kết quả dự kiến","dat_khong_dat":true},{"ma":"6","ten":"Kinh phí dự kiến (phù hợp với nội dung nghiên cứu)","nhom":"Kinh phí dự kiến","dat_khong_dat":true},{"ma":"7.1","ten":"Về giáo dục và đào tạo","nhom":"Hiệu quả dự kiến","dat_khong_dat":true},{"ma":"7.2","ten":"Về kinh tế-xã hội","nhom":"Hiệu quả dự kiến","dat_khong_dat":true},{"ma":"8","ten":"Đánh giá chung","nhom":"Đánh giá chung","dat_khong_dat":true}]'),
('BM05','BM.05-QT.01-KHCN','Biên bản họp hội đồng xác định danh mục','4','P.QLKH&HTQT',NULL,NULL),
('BM06','BM.06-QT.01-KHCN','Phiếu đánh giá thuyết minh','5','P.QLKH&HTQT',NULL,'[{"ma":"1","ten":"Tổng quan tình hình nghiên cứu thuộc lĩnh vực đề tài","min":3,"max":10},{"ma":"2","ten":"Tính cấp thiết của đề tài","min":6,"max":10},{"ma":"3","ten":"Mục tiêu của đề tài","min":7,"max":10},{"ma":"4","ten":"Cách tiếp cận và phương pháp nghiên cứu","min":3,"max":5},{"ma":"5","ten":"Nội dung nghiên cứu và tiến độ thực hiện","min":10,"max":20},{"ma":"6","ten":"Sản phẩm của đề tài","min":12,"max":18},{"ma":"7","ten":"Hiệu quả, phương thức chuyển giao và khả năng ứng dụng","min":5,"max":10},{"ma":"8","ten":"Kinh nghiệm nghiên cứu và năng lực quản lý của chủ nhiệm, người tham gia","min":3,"max":5},{"ma":"9","ten":"Tiềm lực của cơ quan chủ trì","min":3,"max":5},{"ma":"10","ten":"Tính hợp lý của dự toán kinh phí đề nghị","min":3,"max":7}]'),
('BM07','BM.07-QT.01-KHCN','Biên bản họp HĐ tuyển chọn chủ nhiệm đề tài','5','P.QLKH&HTQT',NULL,NULL),
('BM08','BM.08-QT.01-KHCN','Đề nghị thay đổi, bổ sung thuyết minh đề tài','8,9','P.QLKH&HTQT',NULL,NULL),
('BM09','BM.09-QT.01-KHCN','Báo cáo tình hình thực hiện đề tài','9','P.QLKH&HTQT',NULL,NULL),
('BM10','BM.10-QT.01-KHCN','Biên bản kiểm tra tình hình thực hiện đề tài','9','P.QLKH&HTQT',NULL,NULL),
('BM11','BM.11-QT.01-KHCN','Đề nghị nghiệm thu đề tài','11','P.QLKH&HTQT',NULL,NULL),
('BM12','BM.12-QT.01-KHCN','Biên bản bàn giao sản phẩm','12','P.QLKH&HTQT, VP Khoa',NULL,NULL),
('BM13','BM.13-QT.01-KHCN','Quyết định thành lập hội đồng đánh giá nghiệm thu đề tài','11','P.QLKH&HTQT, BGH',NULL,NULL),
('BM14','BM.14-QT.01-KHCN','Phiếu đánh giá nghiệm thu','11','P.QLKH&HTQT',NULL,'[{"ma":"1.1","ten":"Mức độ hoàn thành mục tiêu","nhom":"Mức độ hoàn thành so với thuyết minh","max":15},{"ma":"1.2","ten":"Mức độ hoàn thành nội dung","nhom":"Mức độ hoàn thành so với thuyết minh","max":15},{"ma":"1.3","ten":"Cách tiếp cận và phương pháp nghiên cứu","nhom":"Mức độ hoàn thành so với thuyết minh","max":5},{"ma":"1.4","ten":"Sản phẩm khoa học","nhom":"Mức độ hoàn thành so với thuyết minh","max":5},{"ma":"1.5","ten":"Sản phẩm ứng dụng","nhom":"Mức độ hoàn thành so với thuyết minh","max":10},{"ma":"2.1","ten":"Giá trị khoa học","nhom":"Giá trị khoa học và ứng dụng","max":10},{"ma":"2.2","ten":"Giá trị ứng dụng","nhom":"Giá trị khoa học và ứng dụng","max":10},{"ma":"3.1","ten":"Hiệu quả về giáo dục và đào tạo","nhom":"Hiệu quả nghiên cứu","max":10},{"ma":"3.2","ten":"Hiệu quả về kinh tế – xã hội","nhom":"Hiệu quả nghiên cứu","max":5},{"ma":"3.3","ten":"Phương thức chuyển giao và địa chỉ ứng dụng","nhom":"Hiệu quả nghiên cứu","max":5},{"ma":"4","ten":"Chất lượng báo cáo tổng kết và tóm tắt","max":5},{"ma":"5","ten":"Kết quả vượt trội","max":5}]'),
('BM15','BM.15-QT.01-KHCN','Phiếu nhận xét phản biện','11','P.QLKH&HTQT',NULL,'[{"ma":"1","ten":"Mức độ hoàn thành so với thuyết minh"},{"ma":"2","ten":"Giá trị khoa học và ứng dụng"},{"ma":"3","ten":"Hiệu quả nghiên cứu"},{"ma":"4","ten":"Kết quả vượt trội"},{"ma":"5","ten":"Ý kiến khác"}]'),
('BM16','BM.16-QT.01-KHCN','Biên bản họp hội đồng đánh giá nghiệm thu đề tài','11','P.QLKH&HTQT, CNĐT',NULL,NULL),
('BM17','BM.17-QT.01-KHCN','Quyết định thành lập hội đồng thanh lý đề tài','12','P.QLKH&HTQT, BGH',NULL,NULL),
('BM18','BM.18-QT.01-KHCN','Phiếu nhận xét thanh lý đề tài','12','P.QLKH&HTQT',NULL,'[{"ma":"1","ten":"Nội dung đã thực hiện"},{"ma":"2","ten":"Sản phẩm đã có"},{"ma":"3","ten":"Kinh phí đã chi"},{"ma":"4","ten":"Nội dung chưa thực hiện"},{"ma":"5","ten":"Kinh phí chưa sử dụng"},{"ma":"6","ten":"Kiến nghị"}]'),
('BM19','BM.19-QT.01-KHCN','Biên bản họp hội đồng thanh lý','12','P.QLKH&HTQT',NULL,NULL),
('BM20','BM.20-QT.01-KHCN','Giấy xác nhận hoàn thành đề tài','12','P.QLKH&HTQT, P.KH-TC, CNĐT',NULL,NULL),
('BM21','BM.21-QT.01-KHCN','Quyết định giao nhiệm vụ thực hiện đề tài','6','P.QLKH&HTQT, BGH',NULL,NULL),
('BM22','BM.22-QT.01-KHCN','Hợp đồng thực hiện đề tài','7','P.QLKH&HTQT, P.KH-TC, CNĐT',NULL,NULL),
('BM23','BM.23-QT.01-KHCN','Báo cáo giải trình hoàn thiện hồ sơ nghiệm thu đề tài','12','P.QLKH&HTQT',NULL,NULL),
('BM24','BM.24-QT.01-KHCN','Thuyết minh đề tài','8,10','P.QLKH&HTQT, CNĐT',NULL,NULL),
('BM25','BM.25-QT.01-KHCN','Báo cáo tổng kết đề tài','11','P.QLKH&HTQT, TTHL&TL',NULL,NULL),
('KHAC','KHAC','Tài liệu khác (minh chứng sản phẩm, quyết toán…)',NULL,'P.QLKH&HTQT',NULL,NULL);

INSERT INTO `cau_hinh_he_thong` (`khoa_cau_hinh`,`gia_tri`,`mo_ta`) VALUES
('co_quan_chu_tri','Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng','BM.24 mục 6'),
('dia_chi_co_quan','48 Cao Thắng, Quận Hải Châu, TP. Đà Nẵng',NULL),
('diem_dat_tuyen_chon','55','BM.06/07'),
('dien_thoai_co_quan','0236.3822571',NULL),
('do_lech_diem_khong_hop_le','20','BM.07/16: lệch > 20 so với điểm TB ban đầu'),
('email_co_quan','dhspktdn@ute.udn.vn',NULL),
('hieu_truong','PGS.TS. Phan Cao Thọ','Hiển thị trên QĐ/thuyết minh – chỉnh khi thay đổi'),
('so_ngay_han_ky_hop_dong','30','Quá hạn ký -> hủy đề tài (CẦN XÁC NHẬN)'),
('so_thang_toi_da_de_nghi_gia_han','6','Gửi đề nghị gia hạn trong vòng 6 tháng kể từ khi thực hiện'),
('thoi_gian_thuc_hien_mac_dinh_thang','12','BM.22 Điều 2 / BM.24 mục 5'),
('ty_le_dat_danh_muc','0.6667','BM.05: > 2/3 thành viên có mặt'),
('ty_le_tam_ung_phan_tram','50','BM.22 Điều 3: tạm ứng 50% tổng kinh phí'),
('xep_loai_xuat_sac_tu','95','BM.14/16: Xuất sắc 95-100'),
('xep_loai_tot_tu','85','BM.14/16: Tốt 85-94'),
('xep_loai_kha_tu','70','BM.14/16: Khá 70-84'),
('xep_loai_dat_tu','50','BM.14/16: Đạt 50-69 (ENUM AVERAGE); dưới 50 là KHONG_DAT');

-- ============================================================================
-- RANG BUOC DE LAI CHO SERVICE (transaction):
-- 1) Tao de tai: insert de_tai.id_chu_nhiem + 1 dong thanh_vien_de_tai (CHU_NHIEM).
-- 2) Doi trang_thai de_tai: update + insert nhat_ky_he_thong trong cung transaction.
-- 3) BM05: dat khi so_phieu_dat * 3 > so_thanh_vien_co_mat * 2 (dung so nguyen, khong dung ty_le_dat_danh_muc = 0.6667).
-- 4) BM06/07: dat khi tong >= 55 va khong tieu chi nao duoi min; diem lech > 20 so voi TB ban dau la khong hop le.
-- 5) Hoi dong nghiem thu 5-7 nguoi/de tai, it nhat 1 phan bien ngoai truong; thanh vien hoi dong khong la CNDT/thanh vien de tai dang cham.
-- 6) Chi dong ho so (da_dong_ho_so) khi du bo bieu mau cua nhanh hoan thanh / thanh ly / bi loai.
-- 7) CHECK can MySQL >= 8.0.16.
-- ============================================================================
