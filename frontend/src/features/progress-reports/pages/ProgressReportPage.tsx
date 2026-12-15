import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getProjects } from '../../research-projects/api'
import type { ResearchProject } from '../../research-projects/types'
import { createProgressReport, getProgressReports, reviewProgressReport } from '../api'
import type { ProgressFormType, ProgressReport, ProgressReportForm } from '../types'
import { formatCurrency, WORKFLOW_STATUS_LABELS } from '../../../utils/labels'
import { useActionDialog } from '../../../components/ActionDialog'

type Props = { token: string; roles: string[]; userId: number }

export default function ProgressReportPage({ token, roles, userId }: Props) {
  const actionDialog = useActionDialog()
  const [reports, setReports] = useState<ProgressReport[]>([])
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<ProgressReportForm | null>(null)
  const [saving, setSaving] = useState(false)

  const isQlkh = roles.includes('QLKH')
  const myActiveProjects = projects.filter(
    (p) => p.principalInvestigatorId === userId && ['IN_PROGRESS', 'MODIFICATION_REQUESTED'].includes(p.status),
  )

  async function reload() {
    setReports(await getProgressReports(token))
  }

  useEffect(() => {
    let active = true
    Promise.all([getProgressReports(token), getProjects(token)])
      .then(([rData, pData]) => {
        if (active) {
          setReports(rData)
          setProjects(pData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách báo cáo tiến độ.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function beginCreate(type: ProgressFormType) {
    const list = type === 'BM09' ? myActiveProjects : projects
    setForm({
      projectId: list[0]?.id ?? 0,
      reportDate: new Date().toISOString().slice(0, 10),
      formType: type,
      implementedContent: '',
      producedOutputs: '',
      spentAmount: 0,
      selfAssessment: 'Đúng tiến độ theo thuyết minh',
      details: null,
      councilId: null,
      meetingDate: type === 'BM10' ? new Date().toISOString().slice(0, 10) : null,
      meetingLocation: type === 'BM10' ? 'Phòng họp KHCN' : null,
      conclusion: '',
    })
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    setSaving(true)
    setError('')
    try {
      await createProgressReport(token, form)
      await reload()
      setForm(null)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không lưu được báo cáo tiến độ.')
    } finally {
      setSaving(false)
    }
  }

  async function handleReview(item: ProgressReport, status: 'APPROVED' | 'REJECTED') {
    const conclusion = await actionDialog.prompt({
      title: status === 'APPROVED' ? 'Xác nhận báo cáo tiến độ' : 'Yêu cầu bổ sung báo cáo',
      message: status === 'APPROVED' ? 'Nhập kết luận xem xét báo cáo BM09.' : 'Nêu rõ nội dung cần bổ sung hoặc lý do từ chối báo cáo BM09.',
      initialValue: status === 'APPROVED' ? 'Đề tài triển khai đảm bảo tiến độ và nội dung' : '',
      confirmLabel: status === 'APPROVED' ? 'Xác nhận' : 'Gửi yêu cầu',
    })
    if (!conclusion?.trim()) return
    setError('')
    try {
      await reviewProgressReport(token, item.id, status, conclusion.trim())
      await reload()
    } catch {
      setError('Không cập nhật được kết quả xem xét báo cáo.')
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BƯỚC 9 · THEO DÕI VÀ KIỂM TRA TIẾN ĐỘ</p>
          <h2>Báo cáo tiến độ & Kiểm tra định kỳ</h2>
          <p className="muted">Quản lý Báo cáo tình hình thực hiện đề tài (BM09) và Biên bản kiểm tra tiến độ (BM10).</p>
        </div>
        <div className="heading-actions">
          <span className="count">{reports.length} báo cáo</span>
          {myActiveProjects.length > 0 && (
            <button className="add-button" onClick={() => beginCreate('BM09')}>
              + Nộp báo cáo BM09
            </button>
          )}
          {isQlkh && projects.length > 0 && (
            <button className="edit-button" style={{ height: 36 }} onClick={() => beginCreate('BM10')}>
              + Lập biên bản kiểm tra BM10
            </button>
          )}
        </div>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}

      {form && (
        <form className="department-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <strong>{form.formType === 'BM09' ? 'Nộp Báo cáo tình hình thực hiện đề tài (BM09)' : 'Lập Biên bản kiểm tra tình hình thực hiện (BM10)'}</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)}>×</button>
          </div>
          <div className="form-grid registration-form-grid">
            <label style={{ gridColumn: 'span 2' }}>
              Đề tài
              <select
                value={form.projectId || ''}
                onChange={(e) => setForm({ ...form, projectId: Number(e.target.value) })}
                required
              >
                <option value="" disabled>Chọn đề tài</option>
                {(form.formType === 'BM09' ? myActiveProjects : projects).map((p) => (
                  <option key={p.id} value={p.id}>{p.code} · {p.title}</option>
                ))}
              </select>
            </label>
            <label>
              Ngày lập báo cáo
              <input type="date" value={form.reportDate} onChange={(e) => setForm({ ...form, reportDate: e.target.value })} required />
            </label>
            <label>
              Kinh phí lũy kế đã sử dụng (VNĐ)
              <input
                type="number"
                min="0"
                step="10000"
                value={form.spentAmount}
                onChange={(e) => setForm({ ...form, spentAmount: Number(e.target.value) })}
                required
              />
            </label>
            <label style={{ gridColumn: 'span 2' }}>
              Tự đánh giá tiến độ / Địa điểm kiểm tra
              <input
                value={(form.formType === 'BM09' ? form.selfAssessment : form.meetingLocation) ?? ''}
                onChange={(e) =>
                  form.formType === 'BM09'
                    ? setForm({ ...form, selfAssessment: e.target.value })
                    : setForm({ ...form, meetingLocation: e.target.value })
                }
              />
            </label>
            <label className="wide-field">
              Nội dung nghiên cứu đã thực hiện
              <textarea value={form.implementedContent} onChange={(e) => setForm({ ...form, implementedContent: e.target.value })} required />
            </label>
            <label className="wide-field">
              Sản phẩm khoa học / ứng dụng đã tạo ra
              <textarea value={form.producedOutputs ?? ''} onChange={(e) => setForm({ ...form, producedOutputs: e.target.value })} />
            </label>
            {form.formType === 'BM10' && (
              <label className="wide-field">
                Kết luận của đoàn kiểm tra (BM10)
                <textarea value={form.conclusion ?? ''} onChange={(e) => setForm({ ...form, conclusion: e.target.value })} required />
              </label>
            )}
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? 'Đang gửi…' : 'Lưu báo cáo'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="state-message">Đang tải báo cáo tiến độ…</p>
      ) : reports.length === 0 ? (
        <p className="state-message">Chưa có báo cáo tiến độ nào.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Biểu mẫu / Ngày</th>
                <th>Đề tài</th>
                <th>Nội dung & Sản phẩm</th>
                <th>Chi phí đã dùng</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong className="code-cell">{r.formType}</strong>
                    <small className="table-subline">{r.reportDate} · {r.createdByName}</small>
                  </td>
                  <td>
                    <strong>{r.projectCode}</strong>
                    <small className="table-subline">{r.projectTitle}</small>
                  </td>
                  <td>
                    <span>{r.implementedContent}</span>
                    {r.producedOutputs && <small className="table-subline">SP: {r.producedOutputs}</small>}
                    {r.conclusion && <small className="table-subline">Kết luận: {r.conclusion}</small>}
                  </td>
                  <td>{formatCurrency(r.spentAmount)}</td>
                  <td>
                    <span className={`type-chip ${r.status === 'APPROVED' ? 'open-chip' : r.status === 'REJECTED' ? 'danger-chip' : 'warn-chip'}`}>
                      {WORKFLOW_STATUS_LABELS[r.status] ?? r.status}
                    </span>
                  </td>
                  <td className="row-actions">
                    {isQlkh && r.status === 'SUBMITTED' && (
                      <>
                        <button type="button" className="edit-button" onClick={() => void handleReview(r, 'APPROVED')}>Xác nhận</button>
                        <button type="button" className="edit-button" onClick={() => void handleReview(r, 'REJECTED')}>Trả lại</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {actionDialog.dialog}
    </section>
  )
}
