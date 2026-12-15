import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getProjects } from '../../research-projects/api'
import type { ResearchProject } from '../../research-projects/types'
import { createAdjustment, getAdjustments, reviewAdjustment } from '../api'
import type { AdjustmentCreatePayload, AdjustmentRequestItem, AdjustmentType } from '../types'
import { ADJUSTMENT_TYPE_LABELS, WORKFLOW_STATUS_LABELS } from '../../../utils/labels'
import { useActionDialog } from '../../../components/ActionDialog'

type Props = { token: string; roles: string[]; userId: number }

export default function AdjustmentRequestPage({ token, roles, userId }: Props) {
  const actionDialog = useActionDialog()
  const [items, setItems] = useState<AdjustmentRequestItem[]>([])
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<AdjustmentCreatePayload | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [saving, setSaving] = useState(false)

  const canApprove = roles.includes('BGH') || roles.includes('QLKH')
  const myActiveProjects = projects.filter(
    (p) => p.principalInvestigatorId === userId && p.status === 'IN_PROGRESS',
  )

  async function reload() {
    const [adjData, projData] = await Promise.all([getAdjustments(token), getProjects(token)])
    setItems(adjData)
    setProjects(projData)
  }

  useEffect(() => {
    let active = true
    Promise.all([getAdjustments(token), getProjects(token)])
      .then(([adjData, projData]) => {
        if (active) {
          setItems(adjData)
          setProjects(projData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách yêu cầu điều chỉnh / gia hạn.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function beginCreate() {
    setForm({
      projectId: myActiveProjects[0]?.id ?? 0,
      requestType: 'DIEU_CHINH',
      proposedContent: '',
      reason: '',
      extensionMonths: 3,
      changeDetails: null,
    })
    setNewTitle('')
    setNewContent('')
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    setSaving(true)
    setError('')
    const details: Record<string, unknown> = {}
    if (newTitle.trim()) details.tieu_de_moi = newTitle.trim()
    if (newContent.trim()) details.noi_dung_moi = newContent.trim()
    try {
      await createAdjustment(token, {
        ...form,
        extensionMonths: form.requestType === 'GIA_HAN' ? form.extensionMonths : null,
        changeDetails: Object.keys(details).length > 0 ? details : null,
      })
      await reload()
      setForm(null)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không gửi được đề nghị.')
    } finally {
      setSaving(false)
    }
  }

  async function handleReview(item: AdjustmentRequestItem, status: 'APPROVED' | 'REJECTED') {
    const feedback = await actionDialog.prompt({
      title: status === 'APPROVED' ? 'Phê duyệt đề nghị điều chỉnh' : 'Từ chối đề nghị điều chỉnh',
      message: status === 'APPROVED' ? 'Nhập ý kiến phê duyệt của Nhà trường.' : 'Nêu lý do không chấp thuận đề nghị của chủ nhiệm.',
      initialValue: status === 'APPROVED' ? 'Đồng ý theo đề nghị của chủ nhiệm đề tài và ý kiến tham mưu P.QLKH&HTQT' : '',
      confirmLabel: status === 'APPROVED' ? 'Phê duyệt' : 'Từ chối',
    })
    if (!feedback?.trim()) return
    setError('')
    try {
      await reviewAdjustment(token, item.id, status, feedback.trim())
      await reload()
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không xử lý được đề nghị.')
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BƯỚC 8 & 9 · ĐIỀU CHỈNH THUYẾT MINH, GIA HẠN, DỪNG ĐỀ TÀI</p>
          <h2>Đề nghị Điều chỉnh & Gia hạn (BM08)</h2>
          <p className="muted">Quản lý đơn đề nghị điều chỉnh thuyết minh, xin gia hạn tiến độ và xin dừng/thanh lý đề tài.</p>
        </div>
        <div className="heading-actions">
          <span className="count">{items.length} yêu cầu</span>
          {myActiveProjects.length > 0 && (
            <button className="add-button" onClick={beginCreate}>
              + Lập đề nghị mới
            </button>
          )}
        </div>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}

      {form && (
        <form className="department-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <strong>Lập đơn đề nghị gửi P.QLKH&HTQT trình Hiệu trưởng xem xét</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)}>×</button>
          </div>
          <div className="form-grid registration-form-grid">
            <label style={{ gridColumn: 'span 2' }}>
              Đề tài đang thực hiện
              <select value={form.projectId || ''} onChange={(e) => setForm({ ...form, projectId: Number(e.target.value) })} required>
                {myActiveProjects.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} · {p.title}</option>
                ))}
              </select>
            </label>
            <label>
              Loại đề nghị
              <select
                value={form.requestType}
                onChange={(e) => setForm({ ...form, requestType: e.target.value as AdjustmentType })}
              >
                {(Object.keys(ADJUSTMENT_TYPE_LABELS) as AdjustmentType[]).map((t) => (
                  <option key={t} value={t}>{ADJUSTMENT_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </label>
            {form.requestType === 'GIA_HAN' && (() => {
              const targetProj = myActiveProjects.find((p) => p.id === form.projectId)
              let deadlineStr = ''
              let isOverdue = false
              if (targetProj?.startDate) {
                const d = new Date(`${targetProj.startDate}T00:00:00`)
                d.setMonth(d.getMonth() + 6)
                deadlineStr = d.toISOString().slice(0, 10)
                isOverdue = new Date().toISOString().slice(0, 10) > deadlineStr
              }
              return (
                <>
                  <label>
                    Số tháng xin gia hạn
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={form.extensionMonths ?? 3}
                      onChange={(e) => setForm({ ...form, extensionMonths: Number(e.target.value) })}
                      required
                    />
                  </label>
                  <div className="wide-field">
                    <p className={`notice ${isOverdue ? 'error' : ''}`} style={{ margin: 0 }}>
                      <b>Quy định Bước 9 QT.01-KHCN (Trang 10):</b> Đề nghị gia hạn thực hiện đề tài phải được gửi về P.QLKH&amp;HTQT{' '}
                      <b>trong vòng 06 tháng</b> kể từ thời điểm bắt đầu triển khai.
                      {targetProj?.startDate && (
                        <span>
                          {' '}Ngày triển khai: <b>{targetProj.startDate}</b> &rarr; Hạn cuối nhận đơn gia hạn:{' '}
                          <b>{deadlineStr}</b> {isOverdue ? '(Đã quá thời hạn 6 tháng!)' : '(Còn trong thời hạn hợp lệ)'}.
                        </span>
                      )}
                    </p>
                  </div>
                </>
              )
            })()}
            {form.requestType === 'DIEU_CHINH' && (
              <>
                <label className="wide-field">
                  Tên đề tài mới (chỉ điền nếu đề nghị đổi tên đề tài)
                  <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                </label>
                <label className="wide-field">
                  Nội dung chính sau điều chỉnh (chỉ điền nếu thay đổi nội dung thuyết minh — hệ thống tự lưu lịch sử BM24 cũ)
                  <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} />
                </label>
              </>
            )}
            <label className="wide-field">
              Nội dung đề xuất chi tiết
              <textarea value={form.proposedContent} onChange={(e) => setForm({ ...form, proposedContent: e.target.value })} required />
            </label>
            <label className="wide-field">
              Lý do đề nghị
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? 'Đang gửi…' : 'Gửi đề nghị'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách đề nghị…</p>
      ) : items.length === 0 ? (
        <p className="state-message">Chưa có đề nghị điều chỉnh hoặc gia hạn nào.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Đề tài / Người gửi</th>
                <th>Loại đề nghị</th>
                <th>Nội dung & Lý do</th>
                <th>Trạng thái / Phản hồi</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="code-cell">{item.projectCode}</strong>
                    <small className="table-subline">{item.requesterName} · {new Date(item.createdAt).toLocaleDateString('vi-VN')}</small>
                  </td>
                  <td>
                    <span>{ADJUSTMENT_TYPE_LABELS[item.requestType] ?? item.requestType}</span>
                    {item.extensionMonths != null && <small className="table-subline">Gia hạn: +{item.extensionMonths} tháng</small>}
                  </td>
                  <td>
                    <span>{item.proposedContent}</span>
                    <small className="table-subline">Lý do: {item.reason}</small>
                  </td>
                  <td>
                    <span className={`type-chip ${item.status === 'APPROVED' ? 'open-chip' : item.status === 'REJECTED' ? 'danger-chip' : 'warn-chip'}`}>
                      {WORKFLOW_STATUS_LABELS[item.status] ?? item.status}
                    </span>
                    {item.feedback && <small className="table-subline">{item.reviewerName}: {item.feedback}</small>}
                  </td>
                  <td className="row-actions">
                    {canApprove && item.status === 'SUBMITTED' && (
                      <>
                        <button type="button" className="add-button" style={{ height: 32 }} onClick={() => void handleReview(item, 'APPROVED')}>
                          Phê duyệt
                        </button>
                        <button type="button" className="edit-button" onClick={() => void handleReview(item, 'REJECTED')}>
                          Từ chối
                        </button>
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
