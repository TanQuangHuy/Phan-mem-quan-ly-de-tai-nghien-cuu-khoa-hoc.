import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getFormCatalog } from '../../documents/api'
import type { FormCatalogEntry, FormCriterionItem } from '../../documents/types'
import { getMyEvaluatorAssignments, submitAssessment } from '../api'
import type { AssessmentFormType, EvaluatorAssignment } from '../types'
import type { EvaluationResult } from '../../councils/types'
import { COUNCIL_POSITION_LABELS, COUNCIL_TYPE_LABELS, GRADE_LABELS } from '../../../utils/labels'
import { openOfficialFormPrint } from '../../../utils/officialFormPrinter'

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
        else if (c.max != null) init[c.ma] = { diem: Math.max(c.min ?? 0, Math.round(c.max * 0.8)), nhan_xet: '' }
        else init[c.ma] = { nhan_xet: '' }
      }
      setDetails(init)
      setResultStatus(formType === 'BM14' ? 'GOOD' : 'DAT')
      setNote('')
    }
  }

  const activeFormMeta = catalog.find((f) => f.code === activeForm)
  const criteria: FormCriterionItem[] = activeFormMeta?.criteria ?? []
  const isScored = activeForm === 'BM06' || activeForm === 'BM14'
  const computedTotal = isScored
    ? criteria.reduce((sum, c) => sum + Number(details[c.ma]?.diem ?? 0), 0)
    : null

  const belowMinCriteria =
    activeForm === 'BM06'
      ? criteria.filter((c) => c.min != null && Number(details[c.ma]?.diem ?? 0) < c.min)
      : []

  function autoGrade(total: number): EvaluationResult {
    if (activeForm === 'BM06') {
      return total >= 55 && belowMinCriteria.length === 0 ? 'DAT' : 'KHONG_DAT'
    }
    if (total >= 95) return 'EXCELLENT'
    if (total >= 85) return 'GOOD'
    if (total >= 70) return 'FAIR'
    if (total >= 50) return 'AVERAGE'
    return 'KHONG_DAT'
  }

  function handlePrintBallot() {
    if (!activeAssign) return
    const finalResult = isScored && computedTotal != null ? autoGrade(computedTotal) : resultStatus
    openOfficialFormPrint({
      formCode: activeForm,
      fullCode: activeFormMeta?.fullCode,
      formTitle: activeFormMeta?.name ?? `PHIẾU ĐÁNH GIÁ HỘI ĐỒNG (${activeForm})`,
      content: {
        ma_hoi_dong: activeAssign.councilCode,
        vi_tri_hoi_dong: COUNCIL_POSITION_LABELS[activeAssign.position],
        ma_so_de_tai: activeAssign.projectCode,
        ten_de_tai: activeAssign.projectTitle,
        ...(computedTotal != null ? { diem_tong_cong: `${computedTotal} / 100 điểm` } : {}),
        ...(activeForm !== 'BM15' && activeForm !== 'BM18'
          ? { ket_luan_xep_loai: GRADE_LABELS[finalResult] ?? finalResult }
          : {}),
        ...(note ? { nhan_xet_tong_hop: note } : {}),
      },
      extraRows: criteria.map((c) => {
        const row = details[c.ma] ?? {}
        let valText = '—'
        if (c.dat_khong_dat) {
          valText = row.dat === false ? 'Không đạt' : 'Đạt'
        } else if (c.max != null) {
          valText = `${row.diem ?? 0} / ${c.max}${c.min != null ? ` (sàn ${c.min})` : ''}`
        } else {
          valText = row.nhan_xet || '—'
        }
        return {
          code: c.ma,
          title: `${c.nhom ? `${c.nhom} — ` : ''}${c.ten}`,
          value: valText,
          note: c.max != null || c.dat_khong_dat ? row.nhan_xet : '',
        }
      }),
      signatures: ['THÀNH VIÊN HỘI ĐỒNG / NGƯỜI ĐÁNH GIÁ'],
    })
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
          <p className="muted">Chấm điểm và nhận xét các đề tài thuộc hội đồng được phân công theo bộ tiêu chí chuẩn QT.01-KHCN.</p>
        </div>
        <span className="count">{assignments.length} đề tài phân công</span>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}
      {success && <p className="notice success-notice">{success}</p>}

      {activeAssign && (
        <form className="department-form" onSubmit={handleSubmit}>
          <div className="form-title">
            <strong>
              Phiếu {activeForm} ({activeFormMeta?.fullCode ?? activeForm}) · {activeAssign.projectCode} ({activeAssign.projectTitle})
            </strong>
            <button type="button" className="form-close" onClick={() => setActiveAssign(null)}>×</button>
          </div>
          <p className="muted">
            Hội đồng: <b>{activeAssign.councilCode}</b> · Vị trí: <b>{COUNCIL_POSITION_LABELS[activeAssign.position]}</b>
          </p>

          {activeForm === 'BM06' && (
            <p className={`notice ${belowMinCriteria.length > 0 ? 'error' : ''}`} style={{ marginBottom: 12 }}>
              <b>Quy định BM.06-QT.01-KHCN (Trang 21):</b> Phê duyệt khi tổng điểm <b>&ge; 55 điểm</b> và{' '}
              <b>không có tiêu chí nào dưới mức điểm tối thiểu</b>.
              {belowMinCriteria.length > 0 && (
                <span>
                  {' '}Hiện có <b>{belowMinCriteria.length} tiêu chí</b> dưới mức sàn tối thiểu (
                  {belowMinCriteria.map((c) => `Mục ${c.ma} < ${c.min}`).join(', ')}) &rarr; Kết luận phiếu tự động xếp loại{' '}
                  <b>Không đạt (Không phê duyệt)</b>.
                </span>
              )}
            </p>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Nội dung tiêu chí đánh giá</th>
                  <th style={{ width: 175 }}>{isScored ? 'Điểm chấm' : activeForm === 'BM04' ? 'Đạt / Không đạt' : 'Ý kiến nhận xét'}</th>
                  {(isScored || activeForm === 'BM04') && <th>Nhận xét chi tiết</th>}
                </tr>
              </thead>
              <tbody>
                {criteria.map((c) => {
                  const row = details[c.ma] ?? {}
                  const belowFloor = activeForm === 'BM06' && c.min != null && Number(row.diem ?? 0) < c.min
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
                        {belowFloor && (
                          <span className="type-chip danger-chip" style={{ marginTop: 4, display: 'inline-block' }}>
                            Dưới điểm tối thiểu ({c.min} điểm)
                          </span>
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
              <label style={{ gridColumn: 'span 2' }}>
                Tổng điểm tự động (/100) & Kết luận theo quy định QT.01-KHCN
                <input
                  readOnly
                  value={`${computedTotal} điểm — ${GRADE_LABELS[autoGrade(computedTotal)]}${
                    belowMinCriteria.length > 0 ? ' (Do có tiêu chí dưới điểm tối thiểu)' : ''
                  }`}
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

          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setActiveAssign(null)}>Đóng</button>
            <button type="button" className="edit-button" onClick={handlePrintBallot}>
              Xem / In phiếu chuẩn A4
            </button>
            {!activeAssign.finalized && (
              <button type="submit" disabled={saving}>{saving ? 'Đang gửi…' : `Gửi phiếu ${activeForm}`}</button>
            )}
          </div>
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
