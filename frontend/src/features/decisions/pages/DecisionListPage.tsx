import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getProjects } from '../../research-projects/api'
import type { ResearchProject } from '../../research-projects/types'
import { downloadDecisionFile, getDecisions, saveDecision, uploadDecisionFile } from '../api'
import type { Decision, DecisionForm, DecisionType } from '../types'
import { DECISION_TYPE_LABELS, formatCurrency, PROJECT_STATUS_LABELS } from '../../../utils/labels'

type Props = { token: string; roles: string[] }

export default function DecisionListPage({ token, roles }: Props) {
  const [decisions, setDecisions] = useState<Decision[]>([])
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<DecisionForm | null>(null)
  const [editingId, setEditingId] = useState<number | undefined>()
  const [saving, setSaving] = useState(false)

  const canManage = roles.includes('BGH') || roles.includes('QLKH')
  const eligibleProjects = projects.filter((p) =>
    ['SELECTION_APPROVED', 'CONTRACT_SIGNED', 'IN_PROGRESS', 'EVALUATED', 'LIQUIDATED', 'COMPLETED'].includes(p.status),
  )

  async function reload() {
    const [decData, projData] = await Promise.all([getDecisions(token), getProjects(token)])
    setDecisions(decData)
    setProjects(projData)
  }

  useEffect(() => {
    let active = true
    Promise.all([getDecisions(token), getProjects(token)])
      .then(([decData, projData]) => {
        if (active) {
          setDecisions(decData)
          setProjects(projData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách quyết định.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function beginCreate() {
    const firstProj = eligibleProjects[0]
    setEditingId(undefined)
    setForm({
      decisionNumber: `QĐ-${new Date().getFullYear()}/ĐHSPKT-KHCN`,
      decisionType: 'GIAO_NHIEM_VU',
      signedDate: new Date().toISOString().slice(0, 10),
      allocations: firstProj ? [{ projectId: firstProj.id, assignedBudget: firstProj.proposedBudget }] : [],
    })
    setError('')
  }

  function beginEdit(d: Decision) {
    setEditingId(d.id)
    setForm({
      decisionNumber: d.decisionNumber,
      decisionType: d.decisionType,
      signedDate: d.signedDate,
      allocations: d.allocations.map((a) => ({ projectId: a.projectId, assignedBudget: a.assignedBudget })),
    })
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    setSaving(true)
    setError('')
    try {
      await saveDecision(token, form, editingId)
      await reload()
      setForm(null)
    } catch (cause) {
      setError(
        axios.isAxiosError(cause) && cause.response?.data?.message
          ? String(cause.response.data.message)
          : 'Không lưu được quyết định.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleFileUpload(id: number, file: File | null) {
    if (!file) return
    setError('')
    try {
      await uploadDecisionFile(token, id, file)
      await reload()
    } catch {
      setError('Không tải lên được tệp quyết định.')
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BƯỚC 6 · PHÊ DUYỆT VÀ BAN HÀNH QUYẾT ĐỊNH</p>
          <h2>Quyết định hành chính & Giao kinh phí</h2>
          <p className="muted">Quản lý quyết định giao nhiệm vụ (BM21), quyết định thành lập hội đồng (BM13, BM17) và kinh phí được giao.</p>
        </div>
        <div className="heading-actions">
          <span className="count">{decisions.length} quyết định</span>
          {canManage && (
            <button className="add-button" onClick={beginCreate}>
              + Ban hành quyết định
            </button>
          )}
        </div>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}

      {form && (
        <form className="department-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <strong>{editingId ? 'Cập nhật quyết định' : 'Ban hành quyết định mới'}</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)}>×</button>
          </div>
          <div className="form-grid registration-form-grid">
            <label>
              Số quyết định
              <input
                value={form.decisionNumber}
                onChange={(e) => setForm({ ...form, decisionNumber: e.target.value })}
                required
                maxLength={100}
              />
            </label>
            <label>
              Loại quyết định
              <select
                value={form.decisionType}
                onChange={(e) => setForm({ ...form, decisionType: e.target.value as DecisionType })}
              >
                {(Object.keys(DECISION_TYPE_LABELS) as DecisionType[]).map((k) => (
                  <option key={k} value={k}>{DECISION_TYPE_LABELS[k]}</option>
                ))}
              </select>
            </label>
            <label>
              Ngày ký ban hành
              <input
                type="date"
                value={form.signedDate ?? ''}
                onChange={(e) => setForm({ ...form, signedDate: e.target.value || null })}
              />
            </label>
          </div>

          <div className="subpanel" style={{ marginTop: 14 }}>
            <div className="subpanel-header">
              <strong>Danh sách đề tài & Định mức kinh phí được giao (`quyet_dinh_de_tai`)</strong>
              <button
                type="button"
                className="edit-button"
                onClick={() => {
                  const candidate = projects.find((p) => !form.allocations.some((a) => a.projectId === p.id))
                  if (candidate) {
                    setForm({
                      ...form,
                      allocations: [...form.allocations, { projectId: candidate.id, assignedBudget: candidate.proposedBudget }],
                    })
                  }
                }}
              >
                + Thêm đề tài
              </button>
            </div>
            {form.allocations.map((alloc, idx) => (
              <div className="form-grid registration-form-grid" key={idx} style={{ alignItems: 'end', marginTop: 8 }}>
                <label style={{ gridColumn: 'span 2' }}>
                  Đề tài
                  <select
                    value={alloc.projectId}
                    onChange={(e) => {
                      const pid = Number(e.target.value)
                      const proj = projects.find((p) => p.id === pid)
                      const next = [...form.allocations]
                      next[idx] = { projectId: pid, assignedBudget: proj?.proposedBudget ?? alloc.assignedBudget }
                      setForm({ ...form, allocations: next })
                    }}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} · {p.title} ({PROJECT_STATUS_LABELS[p.status] ?? p.status})
                      </option>
                    ))}
                  </select>
                </label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'end' }}>
                  <label style={{ flex: 1 }}>
                    Kinh phí được giao (VNĐ)
                    <input
                      type="number"
                      min="0"
                      step="10000"
                      value={alloc.assignedBudget}
                      onChange={(e) => {
                        const next = [...form.allocations]
                        next[idx] = { ...alloc, assignedBudget: Number(e.target.value) }
                        setForm({ ...form, allocations: next })
                      }}
                      required
                    />
                  </label>
                  <button
                    type="button"
                    className="edit-button"
                    style={{ height: 41 }}
                    onClick={() => setForm({ ...form, allocations: form.allocations.filter((_, i) => i !== idx) })}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu quyết định'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="state-message">Đang tải quyết định…</p>
      ) : decisions.length === 0 ? (
        <p className="state-message">Chưa có quyết định nào được ban hành.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Số quyết định</th>
                <th>Loại quyết định</th>
                <th>Ngày ký</th>
                <th>Đề tài & Kinh phí được giao</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {decisions.map((d) => (
                <tr key={d.id}>
                  <td className="code-cell">{d.decisionNumber}</td>
                  <td><span className="type-chip">{DECISION_TYPE_LABELS[d.decisionType] ?? d.decisionType}</span></td>
                  <td>{d.signedDate ?? '—'}</td>
                  <td>
                    {d.allocations.length === 0 ? (
                      <span className="muted">—</span>
                    ) : (
                      d.allocations.map((a) => (
                        <div key={a.projectId} style={{ marginBottom: 4 }}>
                          <strong>{a.projectCode}</strong>: {formatCurrency(a.assignedBudget)}
                        </div>
                      ))
                    )}
                  </td>
                  <td className="row-actions">
                    {d.hasFile && (
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => void downloadDecisionFile(token, d.id, d.fileName ?? `${d.decisionNumber}.pdf`)}
                      >
                        Tải tệp QĐ
                      </button>
                    )}
                    {canManage && (
                      <>
                        <label className="edit-button" style={{ display: 'inline-grid', placeItems: 'center', cursor: 'pointer' }}>
                          Đính tệp
                          <input
                            type="file"
                            style={{ display: 'none' }}
                            onChange={(e) => void handleFileUpload(d.id, e.target.files?.[0] ?? null)}
                          />
                        </label>
                        <button type="button" className="edit-button" onClick={() => beginEdit(d)}>Sửa</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
