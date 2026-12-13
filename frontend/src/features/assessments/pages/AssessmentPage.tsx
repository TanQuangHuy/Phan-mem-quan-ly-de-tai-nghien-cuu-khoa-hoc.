import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getFormCatalog } from '../../documents/api'
import type { FormCatalogEntry, FormCriterionItem } from '../../documents/types'
import { getMyEvaluatorAssignments, submitAssessment } from '../api'
import type { AssessmentFormType, EvaluatorAssignment } from '../types'
import type { EvaluationResult } from '../../councils/types'
import { COUNCIL_POSITION_LABELS, COUNCIL_TYPE_LABELS, GRADE_LABELS } from '../../../utils/labels'

type Props = { token: string }

export default function AssessmentPage({ token }: Props) {
  const [assignments, setAssignments] = useState<EvaluatorAssignment[]>([])
  const [catalog, setCatalog] = useState<FormCatalogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activeAssign, setActiveAssign] = useState<EvaluatorAssignment | null>(null)
  const [activeForm, setActiveForm] = useState<AssessmentFormType>('BM04')
  const [details, setDetails] = useState<Record<string, { diem?: number; dat?: boolean; nhan_xet?: string }>>({})
  const [resultStatus, setResultStatus] = useState<EvaluationResult>('DAT')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  async function reload() {
    const [assignData, catData] = await Promise.all([getMyEvaluatorAssignments(token), getFormCatalog(token)])
    setAssignments(assignData)
    setCatalog(catData)
  }

  useEffect(() => {
    let active = true
    Promise.all([getMyEvaluatorAssignments(token), getFormCatalog(token)])
      .then(([assignData, catData]) => {
        if (active) {
          setAssignments(assignData)
          setCatalog(catData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách nhiệm vụ chấm hội đồng.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function openBallot(item: EvaluatorAssignment, formType: AssessmentFormType) {
    setActiveAssign(item)
    setActiveForm(formType)
    setError('')
    setSuccess('')
    const existing = item.submittedAssessments.find((b) => b.formType === formType)
    if (existing) {
      setDetails(existing.scoreDetails ?? {})
      setResultStatus(existing.resultStatus ?? (formType === 'BM14' ? 'GOOD' : 'DAT'))
      setNote(existing.note ?? '')
    } else {
      const formMeta = catalog.find((f) => f.code === formType)
      const init: Record<string, { diem?: number; dat?: boolean; nhan_xet?: string }> = {}
      for (const c of formMeta?.criteria ?? []) {
        if (c.dat_khong_dat) init[c.ma] = { dat: true, nhan_xet: '' }
        else if (c.max != null) init[c.ma] = { diem: c.min ?? Math.round(c.max * 0.8), nhan_xet: '' }
        else init[c.ma] = { nhan_xet: '' }
      }
      setDetails(init)
      setResultStatus(formType === 'BM14' ? 'GOOD' : 'DAT')
      setNote('')
    }
  }

  const criteria: FormCriterionItem[] = catalog.find((f) => f.code === activeForm)?.criteria ?? []
  const isScored = activeForm === 'BM06' || activeForm === 'BM14'
  const computedTotal = isScored
    ? criteria.reduce((sum, c) => sum + Number(details[c.ma]?.diem ?? 0), 0)
    : null

  function autoGrade(total: number): EvaluationResult {
    if (activeForm === 'BM06') return total >= 55 ? 'DAT' : 'KHONG_DAT'
    if (total >= 95) return 'EXCELLENT'
    if (total >= 85) return 'GOOD'
    if (total >= 70) return 'FAIR'
    if (total >= 50) return 'AVERAGE'
    return 'KHONG_DAT'
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!activeAssign) return
    setSaving(true)
    setError('')
    setSuccess('')
    const finalResult = isScored && computedTotal != null ? autoGrade(computedTotal) : resultStatus
    try {
      await submitAssessment(token, {
        councilId: activeAssign.councilId,
        projectId: activeAssign.projectId,
        formType: activeForm,
        totalScore: computedTotal,
        resultStatus: activeForm === 'BM15' || activeForm === 'BM18' ? null : finalResult,
        scoreDetails: details,
        note,
      })
      await reload()
      setSuccess(`Đã lưu thành công phiếu ${activeForm} cho đề tài ${activeAssign.projectCode}.`)
      setActiveAssign(null)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không gửi được phiếu đánh giá.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ĐÁNH GIÁ CHUYÊN MÔN · BM04, BM06, BM14, BM15, BM18</p>
          <h2>Phiếu chấm Hội đồng của tôi</h2>
          <p className="muted">Chấm điểm và nhận xét các đề tài thuộc hội đồng được phân công theo bộ tiêu chí chuẩn.</p>
        </div>
        <span className="count">{assignments.length} đề tài phân công</span>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}
      {success && <p className="notice" style={{ color: '#18794e', background: '#e7f6ee' }}>{success}</p>}

      {activeAssign && (
        <form className="department-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <strong>
              Phiếu {activeForm} · {activeAssign.projectCode} ({activeAssign.projectTitle})
            </strong>
            <button type="button" className="form-close" onClick={() => setActiveAssign(null)}>×</button>
          </div>
          <p className="muted">
            Hội đồng: <b>{activeAssign.councilCode}</b> · Vị trí: <b>{COUNCIL_POSITION_LABELS[activeAssign.position]}</b>
          </p>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Nội dung tiêu chí đánh giá</th>
                  <th style={{ width: 160 }}>{isScored ? 'Điểm chấm' : activeForm === 'BM04' ? 'Đạt / Không đạt' : 'Ý kiến nhận xét'}</th>
                  {(isScored || activeForm === 'BM04') && <th>Nhận xét chi tiết</th>}
                </tr>
              </thead>
              <tbody>
                {criteria.map((c) => {
                  const row = details[c.ma] ?? {}
                  return (
                    <tr key={c.ma}>
                      <td className="code-cell">{c.ma}</td>
                      <td>
                        <strong>{c.ten}</strong>
                        {c.nhom && <small className="table-subline">Nhóm: {c.nhom}</small>}
                        {c.max != null && (
                          <small className="table-subline">
                            Thang điểm: {c.min != null ? `tối thiểu đạt ${c.min} — ` : '0 — '}tối đa {c.max} điểm
                          </small>
                        )}
                      </td>
                      <td>
                        {c.dat_khong_dat ? (
                          <select
                            value={row.dat === false ? 'NO' : 'YES'}
                            disabled={activeAssign.finalized}
                            onChange={(e) =>
                              setDetails({ ...details, [c.ma]: { ...row, dat: e.target.value === 'YES' } })
                            }
                          >
                            <option value="YES">Đạt</option>
                            <option value="NO">Không đạt</option>
                          </select>
                        ) : c.max != null ? (
                          <input
                            type="number"
                            min={0}
                            max={c.max}
                            step="0.5"
                            disabled={activeAssign.finalized}
                            value={row.diem ?? 0}
                            onChange={(e) =>
                              setDetails({ ...details, [c.ma]: { ...row, diem: Number(e.target.value) } })
                            }
                            required
                          />
                        ) : (
                          <textarea
                            disabled={activeAssign.finalized}
                            value={row.nhan_xet ?? ''}
                            onChange={(e) =>
                              setDetails({ ...details, [c.ma]: { ...row, nhan_xet: e.target.value } })
                            }
                            placeholder="Nhập nhận xét chuyên môn..."
                            required
                          />
                        )}
                      </td>
                      {(isScored || activeForm === 'BM04') && (
                        <td>
                          <input
                            disabled={activeAssign.finalized}
                            value={row.nhan_xet ?? ''}
                            onChange={(e) =>
                              setDetails({ ...details, [c.ma]: { ...row, nhan_xet: e.target.value } })
                            }
                            placeholder="Góp ý thêm (nếu có)"
                          />
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="form-grid registration-form-grid" style={{ marginTop: 14 }}>
            {isScored && computedTotal != null && (
              <label>
                Tổng điểm tự động (/100)
                <input
                  readOnly
                  value={`${computedTotal} điểm — ${GRADE_LABELS[autoGrade(computedTotal)]}`}
                />
              </label>
            )}
            {activeForm === 'BM04' && (
              <label>
                Kết luận chung phiếu BM04
                <select
                  value={resultStatus}
                  disabled={activeAssign.finalized}
                  onChange={(e) => setResultStatus(e.target.value as EvaluationResult)}
                >
                  <option value="DAT">Đạt (Đề nghị đưa vào danh mục)</option>
                  <option value="KHONG_DAT">Không đạt</option>
                </select>
              </label>
            )}
            <label className="wide-field">
              Nhận xét tổng hợp & Kiến nghị chỉnh sửa
              <textarea
                disabled={activeAssign.finalized}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi nhận ý kiến đóng góp cho chủ nhiệm đề tài..."
              />
            </label>
          </div>

          {!activeAssign.finalized && (
            <div className="form-actions">
              <button type="button" className="cancel-button" onClick={() => setActiveAssign(null)}>Đóng</button>
              <button type="submit" disabled={saving}>{saving ? 'Đang gửi…' : `Gửi phiếu ${activeForm}`}</button>
            </div>
          )}
        </form>
      )}

      {loading ? (
        <p className="state-message">Đang tải nhiệm vụ chấm hội đồng…</p>
      ) : assignments.length === 0 ? (
        <p className="state-message">Hiện tại bạn chưa được phân công chấm đề tài nào trong các hội đồng.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Hội đồng</th>
                <th>Đề tài được phân công</th>
                <th>Vị trí</th>
                <th>Trạng thái phiếu</th>
                <th>Biểu mẫu chấm</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((item) => (
                <tr key={`${item.councilId}-${item.projectId}`}>
                  <td>
                    <strong className="code-cell">{item.councilCode}</strong>
                    <small className="table-subline">{COUNCIL_TYPE_LABELS[item.councilType]}</small>
                  </td>
                  <td>
                    <strong>{item.projectCode}</strong>
                    <small className="table-subline">{item.projectTitle}</small>
                  </td>
                  <td>{COUNCIL_POSITION_LABELS[item.position]}</td>
                  <td>
                    {item.finalized ? (
                      <span className="type-chip">Biên bản đã chốt</span>
                    ) : item.submittedAssessments.length > 0 ? (
                      <span className="type-chip open-chip">Đã nộp ({item.submittedAssessments.length}/{item.applicableForms.length})</span>
                    ) : (
                      <span className="type-chip warn-chip">Chưa chấm</span>
                    )}
                  </td>
                  <td className="row-actions">
                    {item.applicableForms.map((f) => {
                      const done = item.submittedAssessments.some((s) => s.formType === f)
                      return (
                        <button
                          key={f}
                          type="button"
                          className={done ? 'edit-button' : 'add-button'}
                          style={{ height: 32 }}
                          onClick={() => openBallot(item, f)}
                        >
                          {done ? `Xem / Sửa ${f}` : `Chấm ${f}`}
                        </button>
                      )
                    })}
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
