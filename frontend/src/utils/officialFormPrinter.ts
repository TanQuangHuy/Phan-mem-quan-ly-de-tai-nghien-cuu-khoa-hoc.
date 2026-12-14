import type { ResearchProject } from '../features/research-projects/types'
import { OFFICIAL_FORM_SCHEMAS, getFieldLabel } from '../features/documents/formSchemas'
import { formatCurrency } from './labels'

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
  signatures?: string[]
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
  if (typeof val === 'number' && (key.includes('kinh_phi') || key.includes('vnd')) && !key.includes('trieu')) {
    return formatCurrency(val)
  }
  if (typeof val === 'boolean') {
    return val ? 'Đạt / Có' : 'Không đạt / Không'
  }
  if (typeof val === 'object') {
    return `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;font-size:12.5pt;">${escapeHtml(JSON.stringify(val, null, 2))}</pre>`
  }
  return escapeHtml(val)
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

  const orderedEntries: Array<[string, unknown]> = []
  const content = opts.content ?? {}
  const seen = new Set<string>()
  if (schema) {
    for (const f of schema.fields) {
      if (f.key in content) {
        orderedEntries.push([f.key, content[f.key]])
        seen.add(f.key)
      }
    }
  }
  for (const [k, v] of Object.entries(content)) {
    if (!seen.has(k)) {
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
      font-size: 12pt;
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
    <div class="signatures">${sigCols}</div>
  </div>
</body>
</html>`

  const win = window.open('', '_blank', 'noopener=no,width=980,height=860')
  if (!win) {
    window.alert('Trình duyệt đang chặn cửa sổ bật lên (Pop-up). Vui lòng cho phép Pop-up để mở bản in A4.')
    return
  }
  win.document.open()
  win.document.write(html)
  win.document.close()
}
