import { useEffect, useState, type FormEvent } from 'react'
import { getAuditLogs, getReportOverview } from '../api'
import type { AuditLogEntry, ReportOverview } from '../types'
import { formatCurrency, GRADE_LABELS, PROJECT_STATUS_LABELS } from '../../../utils/labels'
import type { ProjectStatus } from '../../research-projects/types'

type Props = { token: string; roles: string[] }

export default function ReportsAndAuditPage({ token, roles }: Props) {
  const [tab, setTab] = useState<'stats' | 'audit'>('stats')
  const [overview, setOverview] = useState<ReportOverview | null>(null)
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [actionFilter, setActionFilter] = useState('')
  const [entityFilter, setEntityFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const canViewAudit = roles.includes('ADMIN') || roles.includes('QLKH') || roles.includes('BGH')

  useEffect(() => {
    let active = true
    setLoading(true)
    const tasks: Promise<unknown>[] = [
      getReportOverview(token).then((d) => {
        if (active) setOverview(d)
      }),
    ]
    if (canViewAudit) {
      tasks.push(
        getAuditLogs(token).then((l) => {
          if (active) setLogs(l)
        }),
      )
    }
    Promise.all(tasks)
      .catch(() => {
        if (active) setError('Không tải được số liệu thống kê hoặc nhật ký hệ thống.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, canViewAudit])

  async function searchLogs(e: FormEvent) {
    e.preventDefault()
    try {
      setLogs(
        await getAuditLogs(token, {
          action: actionFilter || undefined,
          entityName: entityFilter || undefined,
        }),
      )
    } catch {
      setError('Không truy vấn được nhật ký hệ thống.')
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BÁO CÁO THỐNG KÊ & TRUY VẾT HỆ THỐNG (FR-25, FR-26)</p>
          <h2>Thống kê đề tài & Nhật ký hệ thống</h2>
          <p className="muted">Tổng hợp chỉ tiêu nghiên cứu khoa học, tình hình kinh phí và lịch sử thao tác nghiệp vụ.</p>
        </div>
      </div>

      {canViewAudit && (
        <div className="tab-bar">
          <button type="button" className={`tab-button ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
            Báo cáo thống kê NCKH
          </button>
          <button type="button" className={`tab-button ${tab === 'audit' ? 'active' : ''}`} onClick={() => setTab('audit')}>
            Nhật ký hệ thống (`nhat_ky_he_thong`)
          </button>
        </div>
      )}

      {error && <p className="error state-message" role="alert">{error}</p>}
      {loading && <p className="state-message">Đang tổng hợp dữ liệu…</p>}

      {!loading && tab === 'stats' && overview && (
        <div>
          <div className="kpi-grid">
            <div className="kpi-card">
              <span>Tổng số đề tài</span>
              <strong>{overview.totalProjects}</strong>
              <small>Trong phạm vi quyền xem</small>
            </div>
            <div className="kpi-card">
              <span>Đang triển khai</span>
              <strong>{overview.inProgressProjects}</strong>
              <small>Đã ký HĐ & đang thực hiện</small>
            </div>
            <div className="kpi-card">
              <span>Hoàn tất / Đã đóng HS</span>
              <strong>{overview.completedProjects} / {overview.archivedProjects}</strong>
              <small>Đã quyết toán: {overview.settledProjects}</small>
            </div>
            <div className="kpi-card">
              <span>Tổng kinh phí được giao</span>
              <strong>{formatCurrency(overview.totalAssignedBudget)}</strong>
              <small>Đề xuất: {formatCurrency(overview.totalProposedBudget)}</small>
            </div>
            <div className="kpi-card">
              <span>Tổng tạm ứng HĐ</span>
              <strong>{formatCurrency(overview.totalAdvanceBudget)}</strong>
              <small>Còn lại: {formatCurrency(overview.totalAssignedBudget - overview.totalAdvanceBudget)}</small>
            </div>
            <div className="kpi-card">
              <span>Kinh phí báo cáo đã chi</span>
              <strong>{formatCurrency(overview.totalSpentReported)}</strong>
              <small>Theo báo cáo tiến độ BM09</small>
            </div>
          </div>

          <div className="stats-columns">
            <div className="subpanel">
              <strong>Phân bố theo trạng thái quy trình</strong>
              <table>
                <thead>
                  <tr>
                    <th>Trạng thái</th>
                    <th>Số lượng</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(overview.byStatus).map(([st, cnt]) => (
                    <tr key={st}>
                      <td>{PROJECT_STATUS_LABELS[st as ProjectStatus] ?? st}</td>
                      <td><strong>{cnt}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="subpanel">
              <strong>Phân bố theo Khoa / Đơn vị</strong>
              <table>
                <thead>
                  <tr>
                    <th>Mã đơn vị</th>
                    <th>Số đề tài</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(overview.byDepartment).map(([dept, cnt]) => (
                    <tr key={dept}>
                      <td className="code-cell">{dept}</td>
                      <td><strong>{cnt}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {Object.keys(overview.byAcceptanceGrade).length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <strong>Kết quả xếp loại nghiệm thu</strong>
                  <table>
                    <thead>
                      <tr>
                        <th>Xếp loại</th>
                        <th>Số đề tài</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(overview.byAcceptanceGrade).map(([g, cnt]) => (
                        <tr key={g}>
                          <td>{GRADE_LABELS[g] ?? g}</td>
                          <td><strong>{cnt}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!loading && tab === 'audit' && canViewAudit && (
        <div>
          <form className="project-filters" onSubmit={searchLogs}>
            <label>
              Mã hành động
              <input value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} placeholder="VD: DOI_TRANG_THAI, TAO_DE_TAI…" />
            </label>
            <label>
              Bảng thực thể
              <input value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} placeholder="VD: de_tai, hop_dong, hoi_dong…" />
            </label>
            <button type="submit" className="add-button" style={{ marginBottom: 2 }}>Lọc nhật ký</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Người thực hiện</th>
                  <th>Hành động</th>
                  <th>Thực thể</th>
                  <th>Chi tiết thay đổi</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td>{new Date(l.createdAt).toLocaleString('vi-VN')}</td>
                    <td>
                      <strong>{l.actorName}</strong>
                      {l.ipAddress && <small className="table-subline">IP: {l.ipAddress}</small>}
                    </td>
                    <td><span className="type-chip">{l.action}</span></td>
                    <td>{l.entityName} #{l.entityId ?? '—'}</td>
                    <td>
                      <code style={{ fontSize: 11 }}>{l.details ? JSON.stringify(l.details) : '—'}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
