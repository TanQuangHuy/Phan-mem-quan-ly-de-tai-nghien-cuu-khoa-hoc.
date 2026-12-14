import type { ResearchProject } from '../research-projects/types'

export type FormFieldType = 'text' | 'textarea' | 'number' | 'date' | 'select'

export interface OfficialFormField {
  key: string
  label: string
  type: FormFieldType
  placeholder?: string
  options?: string[]
  wide?: boolean
  required?: boolean
}

export interface OfficialFormSchema {
  code: string
  fullCode: string
  title: string
  subtitle?: string
  signatures: string[]
  fields: OfficialFormField[]
}

const RESEARCH_FIELDS_BM01 = [
  'Khoa học Tự nhiên',
  'Khoa học Kỹ thuật và Công nghệ',
  'Môi trường',
  'Kinh tế; Khoa học Xã hội và Nhân văn',
  'Khoa học Nông - Lâm - Ngư nghiệp',
  'An toàn lao động',
  'Khoa học Giáo dục',
  'Khoa học Y - Dược',
  'Sở hữu trí tuệ',
]

export const OFFICIAL_FORM_SCHEMAS: Record<string, OfficialFormSchema> = {
  BM01: {
    code: 'BM01',
    fullCode: 'BM.01-QT.01-KHCN',
    title: 'PHIẾU ĐỀ XUẤT ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ CẤP TRƯỜNG',
    signatures: ['TRƯỞNG ĐƠN VỊ', 'NGƯỜI ĐỀ XUẤT'],
    fields: [
      { key: 'linh_vuc_nghien_cuu', label: '1. Lĩnh vực nghiên cứu', type: 'select', options: RESEARCH_FIELDS_BM01, required: true },
      { key: 'thoi_gian_du_kien_thang', label: '2. Thời gian dự kiến thực hiện (tháng)', type: 'number', placeholder: '12', required: true },
      { key: 'kinh_phi_du_kien_vnd', label: '3. Kinh phí dự kiến (VNĐ)', type: 'number', placeholder: '30000000', required: true },
      { key: 'tinh_cap_thiet', label: '4. Tính cấp thiết của đề tài', type: 'textarea', wide: true, required: true, placeholder: 'Nêu rõ cơ sở khoa học và nhu cầu thực tiễn tại Trường ĐHSPKT / địa phương...' },
      { key: 'muc_tieu_nghien_cuu', label: '5. Mục tiêu nghiên cứu', type: 'textarea', wide: true, required: true, placeholder: 'Mục tiêu tổng quát và mục tiêu cụ thể...' },
      { key: 'noi_dung_chu_yeu', label: '6. Nội dung nghiên cứu chủ yếu', type: 'textarea', wide: true, required: true, placeholder: 'Liệt kê các nội dung nghiên cứu chính...' },
      { key: 'san_pham_khoa_hoc', label: '7.1. Sản phẩm khoa học dự kiến', type: 'text', placeholder: 'Bài báo tạp chí trong nước / quốc tế, báo cáo khoa học...' },
      { key: 'san_pham_dao_tao', label: '7.2. Sản phẩm đào tạo dự kiến', type: 'text', placeholder: 'Hướng dẫn SV NCKH, đồ án tốt nghiệp, học liệu...' },
      { key: 'san_pham_ung_dung', label: '7.3. Sản phẩm ứng dụng dự kiến', type: 'text', wide: true, placeholder: 'Phần mềm, mô hình thiết bị, quy trình công nghệ...' },
      { key: 'hieu_qua_va_dia_chi_ung_dung', label: '8. Hiệu quả dự kiến & Địa chỉ ứng dụng', type: 'textarea', wide: true, placeholder: 'Hiệu quả đối với giáo dục - đào tạo, KT-XH và đơn vị dự kiến tiếp nhận...' },
    ],
  },
  BM02: {
    code: 'BM02',
    fullCode: 'BM.02-QT.01-KHCN',
    title: 'GIẤY XÁC NHẬN PHỐI HỢP THỰC HIỆN VÀ SỬ DỤNG SẢN PHẨM SAU KHI HOÀN THÀNH',
    signatures: ['ĐẠI DIỆN ĐƠN VỊ TIẾP NHẬN', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'don_vi_tiep_nhan', label: 'Tên đơn vị phối hợp / tiếp nhận sản phẩm', type: 'text', wide: true, required: true, placeholder: 'Khoa Công nghệ Thông tin / Doanh nghiệp đối tác...' },
      { key: 'nguoi_dai_dien', label: 'Người đại diện đơn vị tiếp nhận', type: 'text', required: true, placeholder: 'Họ và tên người đại diện' },
      { key: 'chuc_vu_dai_dien', label: 'Chức vụ', type: 'text', required: true, placeholder: 'Trưởng khoa / Giám đốc' },
      { key: 'dia_chi_don_vi', label: 'Địa chỉ & Điện thoại liên hệ', type: 'text', wide: true, placeholder: '48 Cao Thắng, Hải Châu, Đà Nẵng' },
      { key: 'noi_dung_phoi_hop', label: 'Nội dung phối hợp trong quá trình nghiên cứu', type: 'textarea', wide: true, required: true, placeholder: 'Hỗ trợ khảo sát số liệu, môi trường thử nghiệm thực tế...' },
      { key: 'cam_ket_su_dung', label: 'Cam kết tiếp nhận và ứng dụng sản phẩm sau nghiệm thu', type: 'textarea', wide: true, required: true, placeholder: 'Cam kết tiếp nhận kết quả nghiên cứu và đưa vào phục vụ đào tạo / vận hành thực tế...' },
    ],
  },
  BM03: {
    code: 'BM03',
    fullCode: 'BM.03-QT.01-KHCN',
    title: 'DANH MỤC ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ CẤP TRƯỜNG',
    signatures: ['TRƯỞNG PHÒNG QLKH & HTQT', 'TRƯỞNG ĐƠN VỊ ĐỀ XUẤT', 'NGƯỜI LẬP BẢNG'],
    fields: [
      { key: 'nam_hoc', label: 'Năm học đăng ký', type: 'text', required: true, placeholder: '2026-2027' },
      { key: 'kinh_phi_ngan_sach_trieu', label: 'Kinh phí nguồn Ngân sách (triệu đồng)', type: 'number', placeholder: '30' },
      { key: 'kinh_phi_nguon_khac_trieu', label: 'Kinh phí nguồn khác (triệu đồng)', type: 'number', placeholder: '0' },
      { key: 'y_kien_bcn_khoa', label: 'Ý kiến xét chọn sơ bộ của Hội đồng Khoa / Đơn vị', type: 'textarea', wide: true, required: true, placeholder: 'Đề tài phù hợp định hướng phát triển KH&CN của Khoa, đề nghị Trường đưa vào danh mục xét duyệt...' },
    ],
  },
  BM08: {
    code: 'BM08',
    fullCode: 'BM.08-QT.01-KHCN',
    title: 'PHIẾU ĐỀ NGHỊ THAY ĐỔI, BỔ SUNG THUYẾT MINH ĐỀ TÀI KH&CN CẤP TRƯỜNG',
    signatures: ['BAN GIÁM HIỆU', 'PHÒNG QLKH & HTQT', 'TRƯỞNG ĐƠN VỊ', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'thay_doi_ten_de_tai', label: '1. Thay đổi tên đề tài (Lý do & Nội dung điều chỉnh)', type: 'textarea', wide: true, placeholder: 'Không thay đổi (hoặc ghi rõ tên mới và lý do)...' },
      { key: 'thay_doi_noi_dung_ket_qua', label: '2. Thay đổi nội dung và kết quả nghiên cứu', type: 'textarea', wide: true, placeholder: 'Chi tiết nội dung, sản phẩm đề nghị bổ sung/điều chỉnh...' },
      { key: 'thay_doi_chu_nhiem', label: '3. Thay đổi chủ nhiệm / thành viên đề tài', type: 'textarea', wide: true, placeholder: 'Không thay đổi...' },
      { key: 'thay_doi_tien_do_thoi_gian', label: '4. Thay đổi tiến độ, thời gian thực hiện (gia hạn)', type: 'textarea', wide: true, placeholder: 'Ghi rõ số tháng đề nghị gia hạn và mốc hoàn thành mới (nếu có)...' },
      { key: 'thay_doi_kinh_phi', label: '5. Thay đổi dự toán kinh phí', type: 'textarea', wide: true, placeholder: 'Điều chuyển giữa các khoản mục trong phạm vi tổng kinh phí được duyệt...' },
    ],
  },
  BM09: {
    code: 'BM09',
    fullCode: 'BM.09-QT.01-KHCN',
    title: 'BÁO CÁO TÌNH HÌNH THỰC HIỆN ĐỀ TÀI KH&CN CẤP TRƯỜNG',
    signatures: ['PHÒNG QLKH & HTQT', 'TRƯỞNG ĐƠN VỊ', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'ngay_bao_cao', label: 'Ngày lập báo cáo', type: 'date', required: true },
      { key: 'kinh_phi_da_tam_ung', label: 'Kinh phí đã cấp / tạm ứng (VNĐ)', type: 'number', placeholder: '15000000' },
      { key: 'kinh_phi_da_chi', label: 'Kinh phí thực tế đã chi (VNĐ)', type: 'number', placeholder: '12000000' },
      { key: 'noi_dung_da_thuc_hien', label: 'II.1. Đánh giá nội dung nghiên cứu đã thực hiện so với thuyết minh', type: 'textarea', wide: true, required: true },
      { key: 'san_pham_da_dat', label: 'II.2. Kết quả và các sản phẩm đã tạo ra đến thời điểm báo cáo', type: 'textarea', wide: true, required: true },
      { key: 'ke_hoach_tiep_theo', label: 'III. Kế hoạch triển khai trong giai đoạn tiếp theo', type: 'textarea', wide: true, required: true },
      { key: 'kien_nghi', label: 'IV. Đề xuất, kiến nghị với Nhà trường (nếu có)', type: 'textarea', wide: true },
    ],
  },
  BM11: {
    code: 'BM11',
    fullCode: 'BM.11-QT.01-KHCN',
    title: 'ĐỀ NGHỊ NGHIỆM THU CHÍNH THỨC ĐỀ TÀI KH&CN CẤP TRƯỜNG',
    signatures: ['PHÒNG QLKH & HTQT', 'TRƯỞNG ĐƠN VỊ CHỦ QUẢN', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'ngay_de_nghi', label: 'Ngày đề nghị nghiệm thu', type: 'date', required: true },
      { key: 'thoi_gian_du_kien_hop', label: 'Thời gian dự kiến họp nghiệm thu', type: 'date' },
      { key: 'tom_tat_ket_qua', label: 'Tóm tắt mức độ hoàn thành mục tiêu & nội dung nghiên cứu', type: 'textarea', wide: true, required: true },
      { key: 'danh_muc_san_pham_nop', label: 'Danh mục sản phẩm khoa học, đào tạo, ứng dụng giao nộp kèm theo', type: 'textarea', wide: true, required: true, placeholder: '01 Báo cáo tổng kết (BM.25), 01 bài báo khoa học, 01 bộ phần mềm/thiết bị...' },
      { key: 'du_kien_hoi_dong_nghiem_thu', label: 'Mục 7. Danh sách dự kiến HĐ nghiệm thu (5–7 TV, >= 01 Phản biện ngoài Trường, Thư ký P.QLKH&HTQT)', type: 'textarea', wide: true, required: true, placeholder: '1. Chủ tịch HĐ: ...\n2. Phản biện 1 (Ngoài trường): ...\n3. Phản biện 2: ...\n4. Ủy viên: ...\n5. Ủy viên, Thư ký (P.QLKH&HTQT): ...' },
    ],
  },
  BM12: {
    code: 'BM12',
    fullCode: 'BM.12-QT.01-KHCN',
    title: 'BIÊN BẢN BÀN GIAO SẢN PHẨM ĐỀ TÀI KH&CN CẤP TRƯỜNG',
    signatures: ['ĐẠI DIỆN P.QLKH & HTQT', 'ĐẠI DIỆN ĐƠN VỊ NHẬN BÀN GIAO', 'CHỦ NHIỆM ĐỀ TÀI (BÊN GIAO)'],
    fields: [
      { key: 'ngay_ban_giao', label: 'Ngày lập biên bản bàn giao', type: 'date', required: true },
      { key: 'don_vi_nhan_ban_giao', label: 'Đơn vị tiếp nhận bàn giao', type: 'text', wide: true, required: true },
      { key: 'dai_dien_don_vi_nhan', label: 'Người đại diện bên nhận & Chức vụ', type: 'text', required: true },
      { key: 'dai_dien_qlkh', label: 'Đại diện Phòng QLKH&HTQT chứng kiến', type: 'text', required: true, placeholder: 'Chuyên viên / Lãnh đạo P.QLKH&HTQT' },
      { key: 'danh_muc_san_pham', label: 'Danh mục sản phẩm, số lượng, quy cách & tình trạng kỹ thuật khi bàn giao', type: 'textarea', wide: true, required: true },
      { key: 'y_kien_ben_nhan', label: 'Ý kiến đánh giá của đơn vị nhận bàn giao', type: 'textarea', wide: true, placeholder: 'Sản phẩm đầy đủ số lượng, vận hành ổn định, đáp ứng yêu cầu sử dụng thực tế.' },
    ],
  },
  BM20: {
    code: 'BM20',
    fullCode: 'BM.20-QT.01-KHCN',
    title: 'GIẤY XÁC NHẬN HOÀN THÀNH ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ CẤP TRƯỜNG',
    signatures: ['HIỆU TRƯỞNG', 'TRƯỞNG PHÒNG QLKH & HTQT'],
    fields: [
      { key: 'so_vao_so_xac_nhan', label: 'Số vào sổ xác nhận (KH-20xx-xxx)', type: 'text', required: true, placeholder: 'KH-2026-001' },
      { key: 'ngay_nghiem_thu', label: 'Ngày họp Hội đồng nghiệm thu', type: 'date', required: true },
      { key: 'xep_loai_nghiem_thu', label: 'Kết quả xếp loại nghiệm thu', type: 'select', options: ['Xuất sắc', 'Tốt', 'Khá', 'Đạt'], required: true },
      { key: 'san_pham_luu_chieu', label: 'Các sản phẩm chính đã hoàn thành và nộp lưu chiểu', type: 'textarea', wide: true, required: true },
    ],
  },
  BM23: {
    code: 'BM23',
    fullCode: 'BM.23-QT.01-KHCN',
    title: 'BÁO CÁO GIẢI TRÌNH VỀ VIỆC HOÀN THIỆN HỒ SƠ NGHIỆM THU ĐỀ TÀI',
    signatures: ['XÁC NHẬN CỦA CHỦ TỊCH HỘI ĐỒNG', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'ngay_giai_trinh', label: 'Ngày lập báo cáo giải trình', type: 'date', required: true },
      { key: 'y_kien_hoi_dong_bm16', label: '1. Tổng hợp các ý kiến yêu cầu chỉnh sửa, bổ sung tại Biên bản HĐ nghiệm thu (BM.16)', type: 'textarea', wide: true, required: true },
      { key: 'noi_dung_da_chinh_sua', label: '2. Chi tiết nội dung Chủ nhiệm đề tài đã tiếp thu và chỉnh sửa trong Báo cáo tổng kết', type: 'textarea', wide: true, required: true },
      { key: 'trang_muc_tham_chieu', label: '3. Vị trí trang / chương mục đã cập nhật trong cuốn Báo cáo tổng kết (BM.25)', type: 'text', wide: true, placeholder: 'Chương 2 (tr. 18–24), Chương 4 (tr. 52–57), Phụ lục minh chứng...' },
    ],
  },
  BM24: {
    code: 'BM24',
    fullCode: 'BM.24-QT.01-KHCN',
    title: 'THUYẾT MINH ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ CẤP TRƯỜNG',
    signatures: ['HIỆU TRƯỞNG PHÊ DUYỆT', 'TRƯỞNG PHÒNG QLKH & HTQT', 'TRƯỞNG ĐƠN VỊ', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'co_quan_chu_tri', label: 'Mục 6. Cơ quan chủ trì đề tài', type: 'text', wide: true, required: true },
      { key: 'tong_quan_ngoai_nuoc', label: 'Mục 11.1. Tổng quan tình hình nghiên cứu ngoài nước', type: 'textarea', wide: true, required: true },
      { key: 'tong_quan_trong_nuoc', label: 'Mục 11.2. Tổng quan tình hình nghiên cứu trong nước & Danh mục tài liệu tham khảo', type: 'textarea', wide: true, required: true },
      { key: 'phuong_phap_nghien_cuu', label: 'Mục 14. Cách tiếp cận và phương pháp nghiên cứu', type: 'textarea', wide: true, required: true },
      { key: 'noi_dung_va_tien_do', label: 'Mục 15. Nội dung nghiên cứu và tiến độ thực hiện theo từng giai đoạn', type: 'textarea', wide: true, required: true },
      { key: 'san_pham_va_chi_tieu', label: 'Mục 16. Sản phẩm khoa học, đào tạo, ứng dụng và chỉ tiêu chất lượng cần đạt', type: 'textarea', wide: true, required: true },
      { key: 'phuong_thuc_chuyen_giao', label: 'Mục 17–18. Hiệu quả, phương thức chuyển giao kết quả và địa chỉ ứng dụng', type: 'textarea', wide: true, required: true },
      { key: 'du_toan_10_khoan_chi', label: 'Mục 19. Thuyết minh dự toán kinh phí chi tiết (10 khoản mục: công lao động, nguyên vật liệu, thiết bị, hội thảo, công bố...)', type: 'textarea', wide: true, required: true },
    ],
  },
  BM25: {
    code: 'BM25',
    fullCode: 'BM.25-QT.01-KHCN',
    title: 'BÁO CÁO TỔNG KẾT ĐỀ TÀI KH&CN CẤP TRƯỜNG (THÔNG TIN KẾT QUẢ MẪU 3 & MẪU 4)',
    signatures: ['XÁC NHẬN CỦA CƠ QUAN CHỦ TRÌ', 'TRƯỞNG ĐƠN VỊ', 'CHỦ NHIỆM ĐỀ TÀI'],
    fields: [
      { key: 'so_cuon_nop', label: 'Số bộ báo cáo tổng kết nộp lưu chiểu (P.QLKH&HTQT + TTHL)', type: 'number', required: true },
      { key: 'tu_khoa_tieng_viet', label: 'Từ khóa (Mẫu 3 - Tiếng Việt)', type: 'text', required: true, placeholder: 'Chuyển đổi số, quản lý KH&CN, Trường ĐHSPKT...' },
      { key: 'tom_tat_bao_cao_tong_ket', label: 'Mẫu 3 — Thông tin tóm tắt kết quả nghiên cứu bằng Tiếng Việt (Tính mới, kết quả đạt được, hiệu quả & khả năng ứng dụng)', type: 'textarea', wide: true, required: true },
      { key: 'project_title_en', label: 'Mẫu 4 — Project Title (Tên đề tài bằng Tiếng Anh)', type: 'text', wide: true, required: true, placeholder: 'Research and development of...' },
      { key: 'keywords_en', label: 'Keywords (Mẫu 4 - Tiếng Anh)', type: 'text', wide: true, placeholder: 'Digital transformation, R&D management, UTE-UD...' },
      { key: 'summary_results_en', label: 'Mẫu 4 — Information on Research Results (Tóm tắt kết quả nghiên cứu bằng Tiếng Anh)', type: 'textarea', wide: true, required: true },
    ],
  },
}

export function buildInitialFormValues(code: string, project?: ResearchProject): Record<string, unknown> {
  const today = new Date().toISOString().slice(0, 10)
  const schema = OFFICIAL_FORM_SCHEMAS[code]
  if (!schema) {
    return {
      ngay_lap: today,
      noi_dung_chinh: `Hồ sơ biểu mẫu ${code} của đề tài ${project ? `${project.code} - ${project.title}` : ''}`.trim(),
      ghi_chu: 'Tuân thủ Quy trình QT.01-KHCN (ban hành ngày 15/3/2021).',
    }
  }

  switch (code) {
    case 'BM01':
      return {
        linh_vuc_nghien_cuu: project?.researchField || RESEARCH_FIELDS_BM01[1],
        thoi_gian_du_kien_thang: project?.durationMonths ?? 12,
        kinh_phi_du_kien_vnd: project?.proposedBudget ?? 30000000,
        tinh_cap_thiet: project?.urgency || 'Đáp ứng yêu cầu đổi mới giảng dạy, nghiên cứu ứng dụng và chuyển đổi số tại Trường ĐHSPKT – ĐHĐN.',
        muc_tieu_nghien_cuu: project?.objectives || 'Xây dựng giải pháp hoàn chỉnh, kiểm nghiệm thực tế và công bố kết quả nghiên cứu.',
        noi_dung_chu_yeu: project?.mainContent || 'Khảo sát hiện trạng, thiết kế mô hình/giải pháp, triển khai thực nghiệm và đánh giá hiệu quả.',
        san_pham_khoa_hoc: '01 bài báo đăng trên tạp chí khoa học chuyên ngành có chỉ số ISSN',
        san_pham_dao_tao: 'Hỗ trợ hướng dẫn 02 sinh viên NCKH / Đồ án tốt nghiệp',
        san_pham_ung_dung: project?.expectedResults || '01 sản phẩm phần mềm / mô hình thực nghiệm hoàn chỉnh kèm tài liệu hướng dẫn',
        hieu_qua_va_dia_chi_ung_dung: project?.expectedImpact || 'Ứng dụng trực tiếp tại các Khoa chuyên môn thuộc Trường Đại học Sư phạm Kỹ thuật – ĐHĐN.',
      }
    case 'BM02':
      return {
        don_vi_tiep_nhan: project ? `Khoa ${project.departmentCode} – Trường ĐH Sư phạm Kỹ thuật` : 'Khoa chuyên môn / Đơn vị ứng dụng',
        nguoi_dai_dien: 'Đại diện Ban Chủ nhiệm Khoa',
        chuc_vu_dai_dien: 'Trưởng khoa',
        dia_chi_don_vi: '48 Cao Thắng, Quận Hải Châu, TP. Đà Nẵng',
        noi_dung_phoi_hop: 'Phối hợp cung cấp dữ liệu thực tế, bố trí phòng thí nghiệm và nhân sự đối chứng kết quả.',
        cam_ket_su_dung: 'Cam kết tiếp nhận bàn giao và đưa sản phẩm đề tài vào phục vụ công tác đào tạo, thực hành sau khi nghiệm thu đạt yêu cầu.',
      }
    case 'BM03':
      return {
        nam_hoc: '2026-2027',
        kinh_phi_ngan_sach_trieu: project ? Math.round((project.proposedBudget || 30000000) / 1_000_000) : 30,
        kinh_phi_nguon_khac_trieu: 0,
        y_kien_bcn_khoa: 'Đề xuất có tính cấp thiết, mục tiêu và sản phẩm rõ ràng, phù hợp định hướng KH&CN của đơn vị.',
      }
    case 'BM08':
      return {
        thay_doi_ten_de_tai: 'Không thay đổi',
        thay_doi_noi_dung_ket_qua: 'Bổ sung kịch bản thực nghiệm nhằm nâng cao độ chính xác và giá trị ứng dụng của sản phẩm.',
        thay_doi_chu_nhiem: 'Không thay đổi',
        thay_doi_tien_do_thoi_gian: 'Giữ nguyên tổng thời gian thực hiện theo hợp đồng đã ký.',
        thay_doi_kinh_phi: 'Không vượt tổng dự toán kinh phí được phê duyệt tại Quyết định giao nhiệm vụ (BM.21).',
      }
    case 'BM09':
      return {
        ngay_bao_cao: today,
        kinh_phi_da_tam_ung: project?.assignedBudget ? Math.round(project.assignedBudget * 0.5) : 15000000,
        kinh_phi_da_chi: project?.assignedBudget ? Math.round(project.assignedBudget * 0.4) : 12000000,
        noi_dung_da_thuc_hien: 'Đã hoàn thành 70% khối lượng nghiên cứu lý thuyết, thiết kế kiến trúc và xây dựng nguyên mẫu thử nghiệm.',
        san_pham_da_dat: 'Bản thảo bài báo khoa học và phiên bản thử nghiệm (prototype) đợt 1.',
        ke_hoach_tiep_theo: 'Hoàn thiện thử nghiệm thực tế, hoàn tất bài báo khoa học và biên soạn Báo cáo tổng kết BM.25.',
        kien_nghi: 'Đề nghị Phòng QLKH&HTQT tạo điều kiện tổ chức kiểm tra tiến độ đúng kế hoạch.',
      }
    case 'BM11':
      return {
        ngay_de_nghi: today,
        thoi_gian_du_kien_hop: today,
        tom_tat_ket_qua: 'Đề tài đã hoàn thành 100% mục tiêu, nội dung nghiên cứu và chỉ tiêu chất lượng sản phẩm theo Thuyết minh BM.24 và Hợp đồng BM.22.',
        danh_muc_san_pham_nop: '01 Báo cáo tổng kết (BM.25), 01 bài báo khoa học đã công bố, 01 bộ sản phẩm ứng dụng kèm tài liệu hướng dẫn.',
        du_kien_hoi_dong_nghiem_thu:
          '1. Chủ tịch HĐ: PGS.TS. Trần Quốc Hưng (Trường ĐHSPKT)\n2. Phản biện 1: PGS.TS. Lê Hoàng Nam (Trường ĐH Bách khoa – ĐHĐN, Ngoài trường)\n3. Phản biện 2: TS. Phạm Thanh Sơn (Trường ĐHSPKT)\n4. Ủy viên: TS. Đặng Thùy Linh (Trường ĐHSPKT)\n5. Ủy viên, Thư ký: TS. Lê Văn Quản Lý (Phòng QLKH&HTQT)',
      }
    case 'BM12':
      return {
        ngay_ban_giao: today,
        don_vi_nhan_ban_giao: project ? `Khoa ${project.departmentCode} – Trường ĐHSPKT` : 'Đơn vị thụ hưởng trong Trường',
        dai_dien_don_vi_nhan: 'Trưởng đơn vị tiếp nhận',
        dai_dien_qlkh: 'Đại diện Phòng QLKH & HTQT',
        danh_muc_san_pham: '01 bộ sản phẩm phần mềm/mô hình hoàn chỉnh, mã nguồn/bản vẽ thiết kế và 02 bộ tài liệu hướng dẫn vận hành.',
        y_kien_ben_nhan: 'Đã kiểm tra đầy đủ số lượng và chất lượng sản phẩm theo thuyết minh được duyệt; đồng ý tiếp nhận đưa vào khai thác.',
      }
    case 'BM20':
      return {
        so_vao_so_xac_nhan: `KH-${new Date().getFullYear()}-001`,
        ngay_nghiem_thu: project?.acceptanceDate ?? today,
        xep_loai_nghiem_thu: 'Tốt',
        san_pham_luu_chieu: 'Báo cáo tổng kết đề tài (BM.25), biên bản bàn giao sản phẩm (BM.12) và minh chứng công bố khoa học.',
      }
    case 'BM23':
      return {
        ngay_giai_trinh: today,
        y_kien_hoi_dong_bm16: 'Bổ sung phân tích so sánh thực nghiệm ở Chương 3 và chuẩn hóa danh mục tài liệu tham khảo theo chuẩn IEEE.',
        noi_dung_da_chinh_sua: 'Đã bổ sung bảng đối sánh kết quả thực nghiệm (Bảng 3.4), làm rõ phạm vi ứng dụng và rà soát toàn bộ trích dẫn tài liệu.',
        trang_muc_tham_chieu: 'Chương 3 (trang 28–34), Kết luận (trang 56), Tài liệu tham khảo (trang 58–60).',
      }
    case 'BM24':
      return {
        co_quan_chu_tri: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng',
        tong_quan_ngoai_nuoc: 'Các công trình quốc tế gần đây tập trung vào tự động hóa quy trình, chuẩn hóa dữ liệu và tối ưu hiệu năng vận hành.',
        tong_quan_trong_nuoc: 'Tại các cơ sở giáo dục đại học Việt Nam, nhu cầu số hóa quy trình quản lý KH&CN theo chuẩn ISO đang rất cấp thiết.',
        phuong_phap_nghien_cuu: 'Kết hợp phương pháp nghiên cứu lý thuyết, khảo sát quy trình nghiệp vụ thực tế, mô hình hóa phần mềm và kiểm thử thực nghiệm.',
        noi_dung_va_tien_do: project?.mainContent || 'Giai đoạn 1 (Tháng 1–4): Khảo sát & thiết kế; Giai đoạn 2 (Tháng 5–9): Xây dựng & tích hợp; Giai đoạn 3 (Tháng 10–12): Thử nghiệm & nghiệm thu.',
        san_pham_va_chi_tieu: project?.expectedResults || '01 hệ thống phần mềm hoàn chỉnh, 01 bài báo khoa học ISSN, 01 báo cáo tổng kết đề tài.',
        phuong_thuc_chuyen_giao: 'Chuyển giao trọn gói sản phẩm, hồ sơ thiết kế và tập huấn sử dụng trực tiếp tại đơn vị thụ hưởng thuộc Trường ĐHSPKT.',
        du_toan_10_khoan_chi: '1. Công lao động trực tiếp; 2. Nguyên vật liệu, năng lượng; 3. Thiết bị, máy móc; 4. Hội thảo khoa học; 5. Phí công bố bài báo; 6. Văn phòng phẩm, in ấn hồ sơ nghiệm thu.',
      }
    case 'BM25':
      return {
        so_cuon_nop: 2,
        tu_khoa_tieng_viet: `${project?.researchField ?? 'Khoa học công nghệ'}, nghiên cứu ứng dụng, Trường ĐHSPKT`,
        tom_tat_bao_cao_tong_ket: 'Đề tài đã giải quyết trọn vẹn mục tiêu đặt ra, xây dựng thành công sản phẩm ứng dụng có tính thực tiễn cao phục vụ đào tạo và quản lý tại Trường ĐHSPKT – ĐHĐN.',
        project_title_en: project ? `Research and Application of: ${project.title}` : 'University-level Scientific Research Project at UTE - The University of Danang',
        keywords_en: 'Applied research, technology transfer, UTE - The University of Danang',
        summary_results_en: 'The project fulfilled all registered objectives and deliverables in accordance with UTE quality procedure QT.01-KHCN, demonstrating practical effectiveness in academic and operational environments.',
      }
    default: {
      const defaults: Record<string, unknown> = {}
      for (const f of schema.fields) {
        defaults[f.key] = f.type === 'date' ? today : f.type === 'number' ? 0 : ''
      }
      return defaults
    }
  }
}

const COMMON_KEY_LABELS: Record<string, string> = {
  ma_hoi_dong: 'Mã hội đồng',
  ten_hoi_dong: 'Tên hội đồng',
  ngay_hop: 'Ngày họp hội đồng',
  ket_qua: 'Kết quả đánh giá',
  diem_tb_cuoi_cung: 'Điểm trung bình hợp lệ cuối cùng',
  so_phieu_dat: 'Số phiếu Đạt',
  so_phieu_khong_dat: 'Số phiếu Không đạt',
  ket_luan_kien_nghi: 'Kết luận và kiến nghị của Hội đồng',
  noi_dung_sua_doi: 'Nội dung yêu cầu chỉnh sửa, bổ sung',
  loai_yeu_cau: 'Loại yêu cầu',
  noi_dung_de_xuat: 'Nội dung đề xuất',
  ly_do: 'Lý do đề xuất',
  so_thang_gia_han: 'Số tháng gia hạn',
  chi_tiet_thay_doi: 'Chi tiết hạng mục thay đổi',
  giai_doan: 'Giai đoạn hồ sơ',
  tieu_de: 'Tên đề tài',
  noi_dung_chinh: 'Nội dung chính',
  ket_qua_du_kien: 'Kết quả dự kiến',
  ngay_lap: 'Ngày lập',
  ghi_chu: 'Ghi chú',
}

export function getFieldLabel(formCode: string, key: string): string {
  const schema = OFFICIAL_FORM_SCHEMAS[formCode]
  const found = schema?.fields.find((f) => f.key === key)
  if (found) return found.label
  if (COMMON_KEY_LABELS[key]) return COMMON_KEY_LABELS[key]
  return key
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
}
