import type { ProjectStatus } from '../features/research-projects/types'

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  DRAFT: 'Bản nháp',
  PROPOSED: 'Đã gửi đề xuất (B2)',
  SCREENED: 'Đã kiểm tra thông tin (B3)',
  LIST_APPROVED: 'Duyệt danh mục (B4)',
  PRELIMINARY_SUBMITTED: 'Đã nộp BM24 dự tuyển',
  SELECTION_APPROVED: 'Đã tuyển chọn CNĐT (B5)',
  CONTRACT_SIGNED: 'Đã ký hợp đồng (B7)',
  IN_PROGRESS: 'Đang thực hiện (B8–10)',
  MODIFICATION_REQUESTED: 'Chờ duyệt điều chỉnh BM08',
  ACCEPTANCE_REQUESTED: 'Chờ nghiệm thu (B11)',
  EVALUATED: 'Đã đánh giá nghiệm thu',
  REVISION_REQUIRED: 'Chờ hoàn thiện sau nghiệm thu (B12)',
  LIQUIDATED: 'Đã bàn giao / thanh lý (B12)',
  COMPLETED: 'Hoàn tất & Lưu trữ (B14)',
  REJECTED: 'Bị loại / Hủy',
  CANCELLATION_REQUESTED: 'Đề nghị dừng / thanh lý sớm',
  LIQUIDATED_EARLY: 'Đã thanh lý sớm',
}

export const WORKFLOW_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Bản nháp',
  SUBMITTED: 'Đã nộp, chờ xử lý',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Bị từ chối',
  SUPERSEDED: 'Đã được thay thế',
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Ngừng hoạt động',
  PENDING: 'Đang chờ xử lý',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy',
}

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Quản trị hệ thống',
  QLKH: 'P. QLKH & HTQT',
  BCN_KHOA: 'BCN Khoa',
  BGH: 'Ban Giám hiệu',
  KH_TC: 'P. Kế hoạch – Tài chính',
  HOI_DONG: 'Thành viên Hội đồng',
  GIANG_VIEN: 'Giảng viên',
  CHU_NHIEM: 'Chủ nhiệm đề tài',
  THANH_VIEN: 'Thành viên đề tài',
  SINH_VIEN: 'Sinh viên',
}

export const COUNCIL_TYPE_LABELS: Record<string, string> = {
  DANH_MUC: 'HĐ Xác định danh mục (B4)',
  TUYEN_CHON: 'HĐ Tuyển chọn CNĐT (B5)',
  TIEN_DO: 'HĐ / Đoàn kiểm tra tiến độ (B9)',
  NGHIEM_THU: 'HĐ Đánh giá nghiệm thu (B11)',
  THANH_LY: 'HĐ Thanh lý đề tài (B12)',
}

export const COUNCIL_STATUS_LABELS: Record<string, string> = {
  DE_XUAT: 'Đề xuất từ đơn vị',
  DA_CO_QUYET_DINH: 'Đã có quyết định',
  DA_HOP: 'Đã họp & đánh giá',
  DA_GIAI_THE: 'Đã giải thể',
}

export const COUNCIL_POSITION_LABELS: Record<string, string> = {
  CHU_TICH: 'Chủ tịch HĐ',
  THU_KY: 'Thư ký HĐ',
  PHAN_BIEN_1: 'Phản biện 1',
  PHAN_BIEN_2: 'Phản biện 2',
  UY_VIEN: 'Ủy viên',
}

export const GRADE_LABELS: Record<string, string> = {
  DAT: 'Đạt',
  KHONG_DAT: 'Không đạt',
  EXCELLENT: 'Xuất sắc (95–100)',
  GOOD: 'Tốt (85–94)',
  FAIR: 'Khá (70–84)',
  AVERAGE: 'Đạt (50–69)',
}

export const DECISION_TYPE_LABELS: Record<string, string> = {
  GIAO_NHIEM_VU: 'Giao nhiệm vụ & Kinh phí (BM21)',
  THANH_LAP_HOI_DONG: 'Thành lập Hội đồng (BM13/BM17)',
  DIEU_CHINH: 'Quyết định điều chỉnh',
  KHAC: 'Quyết định khác',
}

export const MEMBER_ROLE_LABELS: Record<string, string> = {
  CHU_NHIEM: 'Chủ nhiệm đề tài',
  THANH_VIEN_CHINH: 'Thành viên chính',
  THANH_VIEN: 'Thành viên tham gia',
  THU_KY_KHOA_HOC: 'Thư ký khoa học',
  GVHD: 'Giảng viên hướng dẫn',
}

export const ADJUSTMENT_TYPE_LABELS: Record<string, string> = {
  DIEU_CHINH: 'Điều chỉnh / bổ sung thuyết minh (BM08)',
  GIA_HAN: 'Đề nghị gia hạn tiến độ',
  DUNG_DE_TAI: 'Đơn xin dừng / thanh lý đề tài',
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '—'
  return `${Number(amount).toLocaleString('vi-VN')} đ`
}
