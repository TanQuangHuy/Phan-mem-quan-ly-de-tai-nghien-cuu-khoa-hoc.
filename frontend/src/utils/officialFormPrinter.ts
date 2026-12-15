import type { Department } from '../features/departments/types'
import type { RegistrationPeriod } from '../features/registration-periods/types'
import { OFFICIAL_FORM_SCHEMAS, getFieldLabel } from '../features/documents/formSchemas'
import { extractBm24BudgetItems, sumBm24Budget, type Bm24BudgetItem } from '../features/research-projects/bm24Budget'
import type { ResearchProject } from '../features/research-projects/types'
import { PROJECT_STATUS_LABELS, formatCurrency } from './labels'

export interface OfficialPrintOptions {
  formCode: string
  fullCode?: string
  formTitle?: string
  version?: number
  createdAt?: string
  uploadedByName?: string
  project?: Pick<
    ResearchProject,
    | 'code'
    | 'title'
    | 'researchField'
    | 'departmentCode'
    | 'principalInvestigatorName'
    | 'durationMonths'
    | 'proposedBudget'
    | 'assignedBudget'
  > | null
  content?: Record<string, unknown> | null
  extraRows?: Array<{ code: string; title: string; value: string; note?: string }>
  bm24BudgetItems?: Bm24BudgetItem[]
  signatures?: string[]
}

export interface Bm03LandscapeOptions {
  projects: ResearchProject[]
  period?: RegistrationPeriod | null
  department?: Department | null
  preparedBy?: string
}

function escapeHtml(raw: unknown): string {
  const str = raw == null ? '—' : typeof raw === 'object' ? JSON.stringify(raw, null, 2) : String(raw)
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br/>')
}

function formatFieldValue(key: string, val: unknown): string {
  if (val == null || val === '') return '—'
  if (typeof val === 'number' && (key.includes('kinh_phi') || key.includes('vnd') || key === 'tong_khoan') && !key.includes('trieu')) {
    return formatCurrency(val)
  }
  if (typeof val === 'boolean') {
    return val ? 'Đạt / Có' : 'Không đạt / Không'
  }
  if (typeof val === 'object') {
    return `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:12pt;">${escapeHtml(JSON.stringify(val, null, 2))}</pre>`
  }
  return escapeHtml(val)
}

function extractNestedBudget(content: Record<string, unknown>): Bm24BudgetItem[] | null {
  if (Array.isArray(content.du_toan_kinh_phi_10_khoan) && content.du_toan_kinh_phi_10_khoan.length > 0) {
    return extractBm24BudgetItems(content)
  }
  const nested = content.chi_tiet_thuyet_minh
  if (nested && typeof nested === 'object' && Array.isArray((nested as Record<string, unknown>).du_toan_kinh_phi_10_khoan)) {
    return extractBm24BudgetItems(nested as Record<string, unknown>)
  }
  return null
}

export function openOfficialFormPrint(opts: OfficialPrintOptions): void {
  const schema = OFFICIAL_FORM_SCHEMAS[opts.formCode]
  const fullCode = opts.fullCode || schema?.fullCode || `${opts.formCode.replace(/^BM/, 'BM.')}-QT.01-KHCN`
  const title = (opts.formTitle || schema?.title || `BIỂU MẪU ${opts.formCode}`).toUpperCase()
  const signatures = opts.signatures || schema?.signatures || ['PHÒNG QLKH & HTQT', 'TRƯỞNG ĐƠN VỊ', 'NGƯỜI LẬP BIỂU']

  const dateObj = opts.createdAt ? new Date(opts.createdAt) : new Date()
  const day = String(dateObj.getDate()).padStart(2, '0')
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const year = dateObj.getFullYear()

  const content = opts.content ?? {}
  const budgetRows = opts.bm24BudgetItems ?? (opts.formCode === 'BM24' ? extractNestedBudget(content) : null)

  const hiddenKeys = new Set<string>(['du_toan_kinh_phi_10_khoan'])
  if (budgetRows && content.chi_tiet_thuyet_minh && typeof content.chi_tiet_thuyet_minh === 'object') {
    const restKeys = Object.keys(content.chi_tiet_thuyet_minh as Record<string, unknown>).filter(
      (k) => k !== 'du_toan_kinh_phi_10_khoan',
    )
    if (restKeys.length === 0) hiddenKeys.add('chi_tiet_thuyet_minh')
  }

  const orderedEntries: Array<[string, unknown]> = []
  const seen = new Set<string>()
  if (schema) {
    for (const f of schema.fields) {
      if (f.key in content && !hiddenKeys.has(f.key)) {
        orderedEntries.push([f.key, content[f.key]])
        seen.add(f.key)
      }
    }
  }
  for (const [k, v] of Object.entries(content)) {
    if (!seen.has(k) && !hiddenKeys.has(k)) {
      orderedEntries.push([k, v])
    }
  }

  const projectBlock = opts.project
    ? `
    <table class="meta-table">
      <tbody>
        <tr>
          <td style="width:28%"><b>Mã số đề tài:</b></td>
          <td>${escapeHtml(opts.project.code)}</td>
          <td style="width:22%"><b>Đơn vị / Khoa:</b></td>
          <td>${escapeHtml(opts.project.departmentCode)}</td>
        </tr>
        <tr>
          <td><b>Tên đề tài:</b></td>
          <td colspan="3"><b>${escapeHtml(opts.project.title)}</b></td>
        </tr>
        <tr>
          <td><b>Cơ quan chủ trì:</b></td>
          <td colspan="3">Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng</td>
        </tr>
        <tr>
          <td><b>Chủ nhiệm đề tài:</b></td>
          <td>${escapeHtml(opts.project.principalInvestigatorName || opts.uploadedByName || '—')}</td>
          <td><b>Lĩnh vực / Thời gian:</b></td>
          <td>${escapeHtml(opts.project.researchField || 'KH&CN')} (${opts.project.durationMonths ?? 12} tháng)</td>
        </tr>
        <tr>
          <td><b>Kinh phí đề xuất:</b></td>
          <td>${formatCurrency(opts.project.proposedBudget)}</td>
          <td><b>Kinh phí được duyệt:</b></td>
          <td>${opts.project.assignedBudget != null ? formatCurrency(opts.project.assignedBudget) : 'Theo QĐ giao nhiệm vụ'}</td>
        </tr>
      </tbody>
    </table>`
    : ''

  const contentRowsHtml =
    orderedEntries.length > 0
      ? `
      <div class="section-block">
        ${orderedEntries
          .map(
            ([k, v]) => `
          <div class="field-item">
            <div class="field-label">${escapeHtml(getFieldLabel(opts.formCode, k))}:</div>
            <div class="field-value">${formatFieldValue(k, v)}</div>
          </div>`,
          )
          .join('')}
      </div>`
      : ''

  const rubricTableHtml =
    opts.extraRows && opts.extraRows.length > 0
      ? `
      <table class="rubric-table">
        <thead>
          <tr>
            <th style="width:56px">TT</th>
            <th>Nội dung tiêu chí / Hạng mục đánh giá</th>
            <th style="width:145px">Kết quả / Điểm</th>
            <th style="width:190px">Nhận xét / Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${opts.extraRows
            .map(
              (r) => `
            <tr>
              <td style="text-align:center">${escapeHtml(r.code)}</td>
              <td>${escapeHtml(r.title)}</td>
              <td style="text-align:center;font-weight:bold">${escapeHtml(r.value)}</td>
              <td>${escapeHtml(r.note || '')}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>`
      : ''

  const bm24BudgetTotal = budgetRows ? sumBm24Budget(budgetRows) : 0
  const bm24BudgetHtml =
    budgetRows && budgetRows.length > 0
      ? `
      <div style="margin:14px 0 6px;font-weight:bold;">
        Mục 19. Dự toán kinh phí chi tiết theo các mục chi (Đơn vị tính song song: 1.000 đồng và VNĐ):
      </div>
      <table class="rubric-table">
        <thead>
          <tr>
            <th style="width:42px">TT</th>
            <th>Nội dung các khoản chi</th>
            <th style="width:175px">Thuyết minh căn cứ</th>
            <th style="width:95px">ĐVT: 1.000đ</th>
            <th style="width:125px">Thành tiền (VNĐ)</th>
            <th style="width:58px">Tỷ lệ</th>
          </tr>
        </thead>
        <tbody>
          ${budgetRows
            .map((b) => {
              const pct = bm24BudgetTotal > 0 ? ((b.kinh_phi_vnd / bm24BudgetTotal) * 100).toFixed(1) : '0.0'
              return `
            <tr>
              <td style="text-align:center">${b.stt}</td>
              <td>${escapeHtml(b.khoan_muc)}</td>
              <td>${escapeHtml(b.dien_giai)}</td>
              <td style="text-align:right">${Math.round(b.kinh_phi_vnd / 1000).toLocaleString('vi-VN')}</td>
              <td style="text-align:right">${formatCurrency(b.kinh_phi_vnd)}</td>
              <td style="text-align:right">${pct}%</td>
            </tr>`
            })
            .join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align:right;font-weight:bold">TỔNG CỘNG KINH PHÍ ĐỀ NGHỊ:</td>
            <td style="text-align:right;font-weight:bold">${Math.round(bm24BudgetTotal / 1000).toLocaleString('vi-VN')}</td>
            <td style="text-align:right;font-weight:bold">${formatCurrency(bm24BudgetTotal)}</td>
            <td style="text-align:right;font-weight:bold">100%</td>
          </tr>
        </tfoot>
      </table>`
      : ''

  const sigCols = signatures
    .map(
      (sig) => `
      <div class="sig-col">
        <div class="sig-title">${escapeHtml(sig)}</div>
        <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
      </div>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(fullCode)} - ${escapeHtml(opts.project?.code || 'UTE')}</title>
  <style>
    @page { size: A4 portrait; margin: 18mm 18mm 18mm 24mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #000;
      font-family: "Times New Roman", Times, serif;
      font-size: 13pt;
      line-height: 1.45;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 24px;
      background: #0b3d91;
      color: #fff;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .toolbar button {
      border: 0;
      border-radius: 6px;
      padding: 8px 16px;
      font-weight: 600;
      cursor: pointer;
      background: #fff;
      color: #0b3d91;
      margin-left: 8px;
    }
    .sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 18px auto 32px;
      padding: 18mm 18mm 20mm 24mm;
      background: #fff;
      box-shadow: 0 6px 24px rgba(15, 23, 42, 0.16);
    }
    .iso-bar {
      display: flex;
      justify-content: space-between;
      border: 1px solid #333;
      padding: 4px 10px;
      font-size: 10.5pt;
      margin-bottom: 14px;
    }
    .gov-header {
      display: grid;
      grid-template-columns: 46% 54%;
      text-align: center;
      margin-bottom: 12px;
    }
    .gov-upper { font-size: 11.5pt; text-transform: uppercase; }
    .gov-bold { font-size: 12pt; font-weight: bold; text-transform: uppercase; }
    .gov-motto { font-size: 12.5pt; font-weight: bold; }
    .gov-line {
      width: 130px;
      height: 1px;
      background: #000;
      margin: 4px auto 0;
    }
    .date-line {
      text-align: right;
      font-style: italic;
      font-size: 12pt;
      margin: 8px 0 14px;
    }
    h1.doc-title {
      text-align: center;
      font-size: 14.5pt;
      font-weight: bold;
      margin: 6px 0 4px;
      line-height: 1.35;
    }
    .doc-sub {
      text-align: center;
      font-size: 11.5pt;
      font-style: italic;
      margin-bottom: 14px;
    }
    table.meta-table, table.rubric-table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 14px;
      font-size: 11.5pt;
    }
    table.meta-table td, table.rubric-table th, table.rubric-table td {
      border: 1px solid #222;
      padding: 6px 8px;
      vertical-align: top;
    }
    table.rubric-table th {
      background: #f1f5f9;
      text-align: center;
    }
    .field-item {
      margin-bottom: 10px;
      page-break-inside: avoid;
    }
    .field-label {
      font-weight: bold;
      margin-bottom: 2px;
    }
    .field-value {
      text-align: justify;
      padding-left: 6px;
    }
    .signatures {
      display: grid;
      grid-template-columns: repeat(${signatures.length}, 1fr);
      gap: 12px;
      text-align: center;
      margin-top: 26px;
      page-break-inside: avoid;
    }
    .sig-title {
      font-weight: bold;
      font-size: 11.5pt;
      text-transform: uppercase;
    }
    .sig-sub {
      font-style: italic;
      font-size: 11pt;
      margin-bottom: 68px;
    }
    @media print {
      body { background: #fff; }
      .toolbar { display: none !important; }
      .sheet {
        width: auto;
        min-height: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>Bản xem trước biểu mẫu chuẩn ISO 9001:2015 (${escapeHtml(fullCode)})</strong>
      — Trường ĐH Sư phạm Kỹ thuật, ĐHĐN
    </div>
    <div>
      <button type="button" onclick="window.print()">In / Lưu PDF khổ A4</button>
      <button type="button" onclick="window.close()">Đóng cửa sổ</button>
    </div>
  </div>
  <div class="sheet">
    <div class="iso-bar">
      <span><b>Mã hiệu:</b> ${escapeHtml(fullCode)}</span>
      <span><b>Lần ban hành:</b> 01${opts.version ? ` (Hồ sơ v${opts.version})` : ''}</span>
      <span><b>Ngày ban hành:</b> 15/3/2021</span>
    </div>
    <div class="gov-header">
      <div>
        <div class="gov-upper">ĐẠI HỌC ĐÀ NẴNG</div>
        <div class="gov-bold">TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT</div>
        <div class="gov-line"></div>
      </div>
      <div>
        <div class="gov-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div class="gov-motto">Độc lập - Tự do - Hạnh phúc</div>
        <div class="gov-line" style="width:165px"></div>
      </div>
    </div>
    <div class="date-line">Đà Nẵng, ngày ${day} tháng ${month} năm ${year}</div>
    <h1 class="doc-title">${escapeHtml(title)}</h1>
    <div class="doc-sub">(Ban hành kèm theo Quy trình Quản lý và thực hiện đề tài cấp Trường — Mã hiệu QT.01-KHCN)</div>
    ${projectBlock}
    ${rubricTableHtml}
    ${contentRowsHtml}
    ${bm24BudgetHtml}
    <div class="signatures">${sigCols}</div>
  </div>
</body>
</html>`

  openPrintWindow(html)
}

/**
 * BM.03-QT.01-KHCN (Trang 18 PDF): Bảng ngang tổng hợp Danh mục đề tài KH&CN cấp Trường
 * do Khoa / Đơn vị lập cho cả đợt đăng ký gửi Phòng QLKH&HTQT.
 */
export function openBm03DepartmentListPrint(opts: Bm03LandscapeOptions): void {
  const now = new Date()
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = now.getFullYear()

  const deptLabel = opts.department ? `${opts.department.name} (${opts.department.code})` : 'Toàn Trường (Tất cả các Khoa / Đơn vị)'
  const periodLabel = opts.period
    ? `${opts.period.name} — Năm học ${opts.period.academicYear}`
    : `Năm học ${year}-${year + 1}`

  const totalProposedVnd = opts.projects.reduce((acc, p) => acc + (p.proposedBudget || 0), 0)
  const totalProposedMillion = (totalProposedVnd / 1_000_000).toFixed(2)
  const periodPoolNote =
    opts.period?.fundingPool != null
      ? `Quỹ kinh phí KH&CN phân bổ của đợt: ${formatCurrency(opts.period.fundingPool)} (${(
          opts.period.fundingPool / 1_000_000
        ).toFixed(2)} triệu đồng)`
      : ''

  const rowsHtml =
    opts.projects.length === 0
      ? `<tr><td colspan="11" style="text-align:center;padding:18px">Không có đề tài nào thuộc phạm vi lọc hiện tại.</td></tr>`
      : opts.projects
          .map((p, index) => {
            const mil = ((p.proposedBudget || 0) / 1_000_000).toFixed(2)
            return `
          <tr>
            <td style="text-align:center">${index + 1}</td>
            <td>
              <b>${escapeHtml(p.title)}</b><br/>
              <span style="font-size:10.5pt;font-style:italic">Mã số: ${escapeHtml(p.code)} (${escapeHtml(p.researchField)})</span>
            </td>
            <td>${escapeHtml(p.objectives || '—')}</td>
            <td>${escapeHtml(p.mainContent || '—')}</td>
            <td>${escapeHtml(p.expectedResults || '—')}</td>
            <td>
              <b>${escapeHtml(p.principalInvestigatorName || `#${p.principalInvestigatorId}`)}</b><br/>
              <span>Đơn vị: ${escapeHtml(p.departmentCode)}</span>
            </td>
            <td style="text-align:center">${p.durationMonths}</td>
            <td style="text-align:right;font-weight:bold">${mil}</td>
            <td style="text-align:right">${mil}</td>
            <td style="text-align:right">0.00</td>
            <td>${escapeHtml(PROJECT_STATUS_LABELS[p.status] ?? p.status)}</td>
          </tr>`
          })
          .join('')

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>BM.03-QT.01-KHCN - Danh mục đề tài KH&CN cấp Trường</title>
  <style>
    @page { size: A4 landscape; margin: 14mm 14mm 14mm 16mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #000;
      font-family: "Times New Roman", Times, serif;
      font-size: 11.5pt;
      line-height: 1.38;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 24px;
      background: #0b3d91;
      color: #fff;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
    }
    .toolbar button {
      border: 0;
      border-radius: 6px;
      padding: 8px 16px;
      font-weight: 600;
      cursor: pointer;
      background: #fff;
      color: #0b3d91;
      margin-left: 8px;
    }
    .sheet {
      width: 297mm;
      min-height: 210mm;
      margin: 16px auto 28px;
      padding: 14mm 14mm 16mm 16mm;
      background: #fff;
      box-shadow: 0 6px 24px rgba(15, 23, 42, 0.16);
    }
    .iso-bar {
      display: flex;
      justify-content: space-between;
      border: 1px solid #333;
      padding: 3px 10px;
      font-size: 10pt;
      margin-bottom: 10px;
    }
    .gov-header {
      display: grid;
      grid-template-columns: 45% 55%;
      text-align: center;
      margin-bottom: 8px;
    }
    .gov-upper { font-size: 11pt; text-transform: uppercase; }
    .gov-bold { font-size: 11.5pt; font-weight: bold; text-transform: uppercase; }
    .gov-line { width: 135px; height: 1px; background: #000; margin: 3px auto 0; }
    h1 {
      text-align: center;
      font-size: 14pt;
      margin: 8px 0 3px;
      text-transform: uppercase;
    }
    .sub-center {
      text-align: center;
      font-size: 11.5pt;
      margin-bottom: 10px;
    }
    table.bm03-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5pt;
    }
    table.bm03-table th, table.bm03-table td {
      border: 1px solid #222;
      padding: 5px 6px;
      vertical-align: top;
    }
    table.bm03-table th {
      background: #f1f5f9;
      text-align: center;
      vertical-align: middle;
    }
    .signatures {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      text-align: center;
      margin-top: 18px;
      page-break-inside: avoid;
    }
    .sig-title { font-weight: bold; text-transform: uppercase; font-size: 11pt; }
    .sig-sub { font-style: italic; font-size: 10.5pt; margin-bottom: 58px; }
    @media print {
      body { background: #fff; }
      .toolbar { display: none !important; }
      .sheet { width: auto; min-height: auto; margin: 0; padding: 0; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>BM.03-QT.01-KHCN — Danh mục đề tài KH&amp;CN cấp Trường (Khổ A4 Ngang · ${opts.projects.length} đề tài)</strong>
    </div>
    <div>
      <button type="button" onclick="window.print()">In / Lưu PDF khổ A4 Ngang</button>
      <button type="button" onclick="window.close()">Đóng cửa sổ</button>
    </div>
  </div>
  <div class="sheet">
    <div class="iso-bar">
      <span><b>Mã hiệu:</b> BM.03-QT.01-KHCN</span>
      <span><b>Lần ban hành:</b> 01</span>
      <span><b>Ngày ban hành:</b> 15/3/2021</span>
    </div>
    <div class="gov-header">
      <div>
        <div class="gov-upper">TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT</div>
        <div class="gov-bold">ĐƠN VỊ: ${escapeHtml(deptLabel)}</div>
        <div class="gov-line"></div>
      </div>
      <div>
        <div class="gov-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="font-weight:bold;font-size:11.5pt">Độc lập - Tự do - Hạnh phúc</div>
        <div class="gov-line" style="width:160px"></div>
      </div>
    </div>
    <h1>DANH MỤC ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ CẤP TRƯỜNG</h1>
    <div class="sub-center">
      <b>${escapeHtml(periodLabel)}</b>
      ${periodPoolNote ? `<br/><i>(${escapeHtml(periodPoolNote)})</i>` : ''}
    </div>
    <table class="bm03-table">
      <thead>
        <tr>
          <th rowspan="2" style="width:34px">TT</th>
          <th rowspan="2" style="width:17%">Tên đề tài</th>
          <th rowspan="2" style="width:15%">Mục tiêu nghiên cứu</th>
          <th rowspan="2" style="width:17%">Nội dung chủ yếu</th>
          <th rowspan="2" style="width:14%">Sản phẩm dự kiến</th>
          <th rowspan="2" style="width:11%">Chủ nhiệm đề tài &amp; Đơn vị</th>
          <th rowspan="2" style="width:52px">Thời gian (tháng)</th>
          <th colspan="3">Kinh phí (triệu đồng)</th>
          <th rowspan="2" style="width:8%">Ghi chú</th>
        </tr>
        <tr>
          <th style="width:58px">Tổng cộng</th>
          <th style="width:54px">NS</th>
          <th style="width:48px">Khác</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="7" style="text-align:right;font-weight:bold">
            TỔNG CỘNG (${opts.projects.length} đề tài — tương đương ${formatCurrency(totalProposedVnd)}):
          </td>
          <td style="text-align:right;font-weight:bold">${totalProposedMillion}</td>
          <td style="text-align:right;font-weight:bold">${totalProposedMillion}</td>
          <td style="text-align:right;font-weight:bold">0.00</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
    <div style="text-align:right;font-style:italic;margin-top:10px">
      Đà Nẵng, ngày ${day} tháng ${month} năm ${year}
    </div>
    <div class="signatures">
      <div>
        <div class="sig-title">PHÒNG QLKH &amp; HTQT</div>
        <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
      </div>
      <div>
        <div class="sig-title">TRƯỞNG ĐƠN VỊ ĐỀ XUẤT</div>
        <div class="sig-sub">(Ký và ghi rõ họ tên)</div>
      </div>
      <div>
        <div class="sig-title">NGƯỜI LẬP BẢNG</div>
        <div class="sig-sub">${opts.preparedBy ? escapeHtml(opts.preparedBy) : '(Ký và ghi rõ họ tên)'}</div>
      </div>
    </div>
  </div>
</body>
</html>`

  openPrintWindow(html)
}

function openPrintWindow(html: string): void {
  const win = window.open('', '_blank', 'noopener=no,width=1080,height=860')
  if (!win) {
    window.alert('Trình duyệt đang chặn cửa sổ bật lên (Pop-up). Vui lòng cho phép Pop-up để mở bản in A4.')
    return
  }
  win.document.open()
  win.document.write(html)
  win.document.close()
}
