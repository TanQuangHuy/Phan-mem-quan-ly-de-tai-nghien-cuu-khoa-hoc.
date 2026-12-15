import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getProjects } from '../../research-projects/api'
import type { ResearchProject } from '../../research-projects/types'
import { cancelOverdueContract, getContracts, liquidateContract, saveContract, signContract } from '../api'
import type { ContractForm, ProjectContract } from '../types'
import { formatCurrency } from '../../../utils/labels'
import { useActionDialog } from '../../../components/ActionDialog'

type Props = { token: string; roles: string[]; userId: number }

export default function ContractListPage({ token, roles, userId }: Props) {
  const actionDialog = useActionDialog()
  const [contracts, setContracts] = useState<ProjectContract[]>([])
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<ContractForm | null>(null)
  const [editingId, setEditingId] = useState<number | undefined>()
  const [saving, setSaving] = useState(false)

  const canCreate = roles.includes('QLKH')
  const canEdit = roles.includes('QLKH') || roles.includes('KH_TC')
  const eligibleProjects = projects.filter(
    (p) => p.status === 'SELECTION_APPROVED' && !contracts.some((c) => c.projectId === p.id),
  )

  async function reload() {
    const [cData, pData] = await Promise.all([getContracts(token), getProjects(token)])
    setContracts(cData)
    setProjects(pData)
  }

  useEffect(() => {
    let active = true
    Promise.all([getContracts(token), getProjects(token)])
      .then(([cData, pData]) => {
        if (active) {
          setContracts(cData)
          setProjects(pData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách hợp đồng.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function beginCreate() {
    const candidate = eligibleProjects[0]
    const today = new Date().toISOString().slice(0, 10)
    setEditingId(undefined)
    setForm({
      contractNumber: `HĐ-${new Date().getFullYear()}-${String(contracts.length + 1).padStart(3, '0')}/KHCN`,
      projectId: candidate?.id ?? 0,
      signingDeadline: null,
      startDate: today,
      endDate: null,
      advanceRequested: true,
      advanceAmount: candidate?.assignedBudget ? Math.round(candidate.assignedBudget * 0.5) : null,
    })
    setError('')
  }

  function beginEdit(c: ProjectContract) {
    setEditingId(c.id)
    setForm({
      contractNumber: c.contractNumber,
      projectId: c.projectId,
      signingDeadline: c.signingDeadline,
      startDate: c.startDate,
      endDate: c.endDate,
      advanceRequested: c.advanceRequested,
      advanceAmount: c.advanceAmount,
    })
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    setSaving(true)
    setError('')
    try {
      await saveContract(token, form, editingId)
      await reload()
      setForm(null)
    } catch (cause) {
      setError(
        axios.isAxiosError(cause) && cause.response?.data?.message
          ? String(cause.response.data.message)
          : 'Không lưu được hợp đồng.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleSign(c: ProjectContract) {
    const note = await actionDialog.prompt({
      title: 'Xác nhận ký hợp đồng',
      message: `Nhập ghi chú ký Hợp đồng ${c.contractNumber} (BM22).`,
      initialValue: 'Đã thống nhất nội dung và ký hợp đồng thực hiện đề tài',
      confirmLabel: 'Xác nhận ký',
    })
    if (note === null) return
    setError('')
    try {
      await signContract(token, c.id, new Date().toISOString().slice(0, 10), note)
      await reload()
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không ký được hợp đồng.')
    }
  }

  async function handleCancelOverdue(c: ProjectContract) {
    const reason = await actionDialog.prompt({
      title: 'Hủy đề tài do quá hạn ký hợp đồng',
      message: `Nhập căn cứ hủy theo BR-07 cho hợp đồng ${c.contractNumber}.`,
      confirmLabel: 'Xác nhận hủy',
    })
    if (!reason?.trim()) return
    setError('')
    try {
      await cancelOverdueContract(token, c.id, reason.trim())
      await reload()
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không hủy được hợp đồng quá hạn.')
    }
  }

  async function handleLiquidate(c: ProjectContract) {
    const reason = await actionDialog.prompt({
      title: 'Thanh lý hợp đồng',
      message: `Nhập ghi chú thanh lý hợp đồng ${c.contractNumber}.`,
      confirmLabel: 'Thanh lý',
    })
    if (!reason?.trim()) return
    setError('')
    try {
      await liquidateContract(token, c.id, reason.trim())
      await reload()
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không thanh lý được hợp đồng.')
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BƯỚC 7 · HỢP ĐỒNG VÀ TẠM ỨNG KINH PHÍ (BM22)</p>
          <h2>Hợp đồng thực hiện đề tài</h2>
          <p className="muted">Lập hợp đồng, theo dõi hạn ký, ký kết hợp đồng, quản lý tạm ứng và thanh lý.</p>
        </div>
        <div className="heading-actions">
          <span className="count">{contracts.length} hợp đồng</span>
          {canCreate && (
            <button className="add-button" onClick={beginCreate} disabled={eligibleProjects.length === 0}>
              + Lập hợp đồng BM22
            </button>
          )}
        </div>
      </div>

      {canCreate && eligibleProjects.length === 0 && (
        <p className="notice">Chỉ đề tài đã được tuyển chọn và có Quyết định giao nhiệm vụ (BM21) mới được lập hợp đồng.</p>
      )}
      {error && <p className="error state-message" role="alert">{error}</p>}

      {form && (
        <form className="department-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <strong>{editingId ? 'Cập nhật hợp đồng & Tạm ứng' : 'Lập hợp đồng thực hiện đề tài (BM22)'}</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)}>×</button>
          </div>
          <div className="form-grid registration-form-grid">
            <label>
              Số hợp đồng
              <input value={form.contractNumber} onChange={(e) => setForm({ ...form, contractNumber: e.target.value })} required />
            </label>
            <label style={{ gridColumn: 'span 2' }}>
              Đề tài được phê duyệt
              <select
                value={form.projectId || ''}
                disabled={Boolean(editingId)}
                onChange={(e) => setForm({ ...form, projectId: Number(e.target.value) })}
                required
              >
                <option value="" disabled>Chọn đề tài</option>
                {(editingId ? projects : eligibleProjects).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.title} (Kinh phí giao: {formatCurrency(p.assignedBudget)})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Hạn ký hợp đồng
              <input type="date" value={form.signingDeadline ?? ''} onChange={(e) => setForm({ ...form, signingDeadline: e.target.value || null })} />
            </label>
            <label>
              Ngày bắt đầu
              <input type="date" value={form.startDate ?? ''} onChange={(e) => setForm({ ...form, startDate: e.target.value || null })} />
            </label>
            <label>
              Ngày kết thúc
              <input type="date" value={form.endDate ?? ''} onChange={(e) => setForm({ ...form, endDate: e.target.value || null })} />
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.advanceRequested}
                onChange={(e) => setForm({ ...form, advanceRequested: e.target.checked })}
              />
              Yêu cầu tạm ứng kinh phí
            </label>
            <label>
              Số tiền tạm ứng (để trống = tự tính theo % cấu hình)
              <input
                type="number"
                min="0"
                step="10000"
                disabled={!form.advanceRequested}
                value={form.advanceAmount ?? ''}
                onChange={(e) => setForm({ ...form, advanceAmount: e.target.value ? Number(e.target.value) : null })}
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu hợp đồng'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách hợp đồng…</p>
      ) : contracts.length === 0 ? (
        <p className="state-message">Chưa có hợp đồng thực hiện đề tài nào.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Số HĐ / Đề tài</th>
                <th>Thời hạn / Ký kết</th>
                <th>Kinh phí giao</th>
                <th>Tạm ứng / Còn lại</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong className="code-cell">{c.contractNumber}</strong>
                    <small className="table-subline">{c.projectCode} · {c.projectTitle}</small>
                  </td>
                  <td>
                    <span>{c.startDate ?? '—'} → {c.endDate ?? '—'}</span>
                    <small className="table-subline">
                      {c.signedDate ? `Đã ký: ${c.signedDate}` : `Hạn ký: ${c.signingDeadline ?? '—'}`}
                    </small>
                  </td>
                  <td>{formatCurrency(c.assignedBudget)}</td>
                  <td>
                    <span>Tạm ứng: {formatCurrency(c.advanceAmount)}</span>
                    <small className="table-subline">Còn lại: {formatCurrency(c.remainingBudget)}</small>
                  </td>
                  <td>
                    {c.liquidated ? (
                      <span className="type-chip">Đã thanh lý ({c.liquidationDate})</span>
                    ) : c.signedDate ? (
                      <span className="type-chip open-chip">Đã ký kết</span>
                    ) : (
                      <span className="type-chip warn-chip">Chờ CNĐT ký</span>
                    )}
                  </td>
                  <td className="row-actions">
                    {!c.signedDate && c.projectStatus === 'SELECTION_APPROVED' &&
                      (c.principalInvestigatorId === userId || roles.includes('QLKH')) && (
                        <button type="button" className="add-button" style={{ height: 32 }} onClick={() => void handleSign(c)}>
                          Ký HĐ
                        </button>
                      )}
                    {!c.signedDate && c.projectStatus === 'SELECTION_APPROVED' && (roles.includes('QLKH') || roles.includes('BGH')) && (
                      <button type="button" className="edit-button" onClick={() => void handleCancelOverdue(c)}>
                        Hủy quá hạn
                      </button>
                    )}
                    {canEdit && !c.liquidated && (
                      <button type="button" className="edit-button" onClick={() => beginEdit(c)}>
                        Sửa
                      </button>
                    )}
                    {roles.includes('QLKH') && c.signedDate && !c.liquidated && (
                      <button type="button" className="edit-button" onClick={() => void handleLiquidate(c)}>
                        Thanh lý
                      </button>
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
