export interface Bm24BudgetItem {
  stt: number
  khoan_muc: string
  dien_giai: string
  kinh_phi_vnd: number
}

export const BM24_TEN_CATEGORIES: Array<{ stt: number; khoan_muc: string; defaultRatio: number; hint: string }> = [
  {
    stt: 1,
    khoan_muc: 'Chi thù lao / công lao động tham gia trực tiếp thực hiện đề tài',
    defaultRatio: 0.5,
    hint: 'Chủ nhiệm, thành viên chính, thành viên, thư ký khoa học',
  },
  {
    stt: 2,
    khoan_muc: 'Chi mua nguyên, vật liệu, hóa chất, linh kiện, năng lượng',
    defaultRatio: 0.14,
    hint: 'Vật tư tiêu hao, linh kiện điện tử/cơ khí, năng lượng thí nghiệm',
  },
  {
    stt: 3,
    khoan_muc: 'Chi mua sắm, thuê thiết bị, máy móc, phần mềm chuyên dụng',
    defaultRatio: 0.1,
    hint: 'Thuê máy chủ cloud, cảm biến, dụng cụ đo kiểm thực nghiệm',
  },
  {
    stt: 4,
    khoan_muc: 'Chi xây dựng, sửa chữa nhỏ, lắp đặt mô hình / hệ thống thí nghiệm',
    defaultRatio: 0.03,
    hint: 'Gia công giá đỡ, vỏ hộp, lắp đặt bàn thử nghiệm tại lab',
  },
  {
    stt: 5,
    khoan_muc: 'Chi khảo sát, thu thập số liệu, điều tra thực địa, công tác phí',
    defaultRatio: 0.04,
    hint: 'Khảo sát dữ liệu thực tế tại đơn vị ứng dụng',
  },
  {
    stt: 6,
    khoan_muc: 'Chi dịch thuật tài liệu, mua tài liệu/dữ liệu khoa học, văn phòng phẩm',
    defaultRatio: 0.03,
    hint: 'Tài liệu tham khảo chuyên ngành, văn phòng phẩm phục vụ nghiên cứu',
  },
  {
    stt: 7,
    khoan_muc: 'Chi tổ chức seminar, hội thảo khoa học chuyên môn cấp Khoa / Trường',
    defaultRatio: 0.04,
    hint: 'Báo cáo chuyên đề học thuật lấy ý kiến chuyên gia',
  },
  {
    stt: 8,
    khoan_muc: 'Chi phí công bố bài báo khoa học và đăng ký sở hữu trí tuệ',
    defaultRatio: 0.07,
    hint: 'Lệ phí thẩm định và đăng bài tạp chí ISSN / hội nghị khoa học',
  },
  {
    stt: 9,
    khoan_muc: 'Chi in ấn tài liệu, đóng quyển thuyết minh (BM.24) và báo cáo tổng kết (BM.25)',
    defaultRatio: 0.03,
    hint: 'In ấn hồ sơ xét duyệt, nghiệm thu và nộp lưu chiểu TTHL',
  },
  {
    stt: 10,
    khoan_muc: 'Chi quản lý chung của đề tài và chi khác phục vụ trực tiếp nghiệm thu',
    defaultRatio: 0.02,
    hint: 'Chi phí phục vụ kiểm tra, đánh giá và hoàn tất thủ tục đề tài',
  },
]

export function allocateDefaultBm24Budget(totalVnd: number): Bm24BudgetItem[] {
  const safeTotal = Math.max(0, Math.round(totalVnd || 0))
  let allocated = 0
  const rows: Bm24BudgetItem[] = BM24_TEN_CATEGORIES.map((cat, idx) => {
    const amount =
      idx === 0
        ? 0
        : Math.round((safeTotal * cat.defaultRatio) / 10000) * 10000
    allocated += amount
    return {
      stt: cat.stt,
      khoan_muc: cat.khoan_muc,
      dien_giai: cat.hint,
      kinh_phi_vnd: amount,
    }
  })
  rows[0].kinh_phi_vnd = Math.max(0, safeTotal - allocated)
  return rows
}

export function sumBm24Budget(items: Bm24BudgetItem[]): number {
  return items.reduce((acc, row) => acc + (Number.isFinite(row.kinh_phi_vnd) ? row.kinh_phi_vnd : 0), 0)
}

export function extractBm24BudgetItems(
  source: Record<string, unknown> | null | undefined,
  fallbackTotal = 30000000,
): Bm24BudgetItem[] {
  const rawList =
    source && Array.isArray(source.du_toan_kinh_phi_10_khoan)
      ? source.du_toan_kinh_phi_10_khoan
      : source &&
          typeof source.chi_tiet_thuyet_minh === 'object' &&
          source.chi_tiet_thuyet_minh !== null &&
          Array.isArray((source.chi_tiet_thuyet_minh as Record<string, unknown>).du_toan_kinh_phi_10_khoan)
        ? ((source.chi_tiet_thuyet_minh as Record<string, unknown>).du_toan_kinh_phi_10_khoan as unknown[])
        : null

  if (!rawList || rawList.length === 0) {
    return allocateDefaultBm24Budget(fallbackTotal)
  }

  return BM24_TEN_CATEGORIES.map((cat, idx) => {
    const match =
      (rawList.find((r) => typeof r === 'object' && r !== null && Number((r as Record<string, unknown>).stt) === cat.stt) as
        | Record<string, unknown>
        | undefined) ?? (rawList[idx] as Record<string, unknown> | undefined)
    return {
      stt: cat.stt,
      khoan_muc: typeof match?.khoan_muc === 'string' && match.khoan_muc.trim() ? match.khoan_muc : cat.khoan_muc,
      dien_giai: typeof match?.dien_giai === 'string' ? match.dien_giai : cat.hint,
      kinh_phi_vnd: Number(match?.kinh_phi_vnd ?? 0) || 0,
    }
  })
}
