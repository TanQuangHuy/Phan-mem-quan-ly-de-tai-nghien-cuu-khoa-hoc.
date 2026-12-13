import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getCouncilProjectAssessments } from '../../assessments/api'
import type { CouncilAssessment } from '../../assessments/types'
import { getDecisions } from '../../decisions/api'
import type { Decision } from '../../decisions/types'
import { getDepartments } from '../../departments/api'
import type { Department } from '../../departments/types'
import { getProjects } from '../../research-projects/api'
import type { ResearchProject } from '../../research-projects/types'
import { getUserDirectory } from '../../users/api'
import type { UserDirectoryItem } from '../../users/types'
import { addCouncilAssignment, getCouncils, removeCouncilAssignment, saveCouncil, summarizeCouncilProject } from '../api'
import type { Council, CouncilForm, CouncilPosition, CouncilStatus, CouncilType, EvaluationResult } from '../types'
import {
  COUNCIL_POSITION_LABELS,
  COUNCIL_STATUS_LABELS,
  COUNCIL_TYPE_LABELS,
  GRADE_LABELS,
} from '../../../utils/labels'

type Props = { token: string; roles: string[]; userId: number }

export default function CouncilListPage({ token, roles, userId }: Props) {
  const [councils, setCouncils] = useState<Council[]>([])
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [decisions, setDecisions] = useState<Decision[]>([])
  const [directory, setDirectory] = useState<UserDirectoryItem[]>([])
  const [selectedCouncil, setSelectedCouncil] = useState<Council | null>(null)
  const [ballots, setBallots] = useState<CouncilAssessment[]>([])
  const [ballotProjectId, setBallotProjectId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<CouncilForm | null>(null)
  const [editingId, setEditingId] = useState<number | undefined>()
  const [saving, setSaving] = useState(false)

  // Assignment form state
  const [assignProjectId, setAssignProjectId] = useState(0)
  const [assignUserId, setAssignUserId] = useState(0)
  const [assignPosition, setAssignPosition] = useState<CouncilPosition>('CHU_TICH')

  // Summary form state
  const [sumProjectId, setSumProjectId] = useState<number | null>(null)
  const [sumResult, setSumResult] = useState<EvaluationResult | ''>('')
  const [sumConclusion, setSumConclusion] = useState('')
  const [sumPresent, setSumPresent] = useState<string>('')
  const [sumAbsent, setSumAbsent] = useState<string>('')
  const [sumLiqReason, setSumLiqReason] = useState('')
  const [sumRecovered, setSumRecovered] = useState<string>('')

  const canCreate = roles.includes('QLKH') || roles.includes('BGH') || roles.includes('BCN_KHOA')
  const isStaff = roles.includes('QLKH') || roles.includes('BGH')

  async function reload(keepId?: number) {
    const [cData, pData] = await Promise.all([getCouncils(token), getProjects(token)])
    setCouncils(cData)
    setProjects(pData)
    const targetId = keepId ?? selectedCouncil?.id
    if (targetId) {
      setSelectedCouncil(cData.find((c) => c.id === targetId) ?? null)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([
      getCouncils(token),
      getProjects(token),
      getDepartments(token),
      getDecisions(token),
      getUserDirectory(token),
    ])
      .then(([cData, pData, dData, decData, dirData]) => {
        if (active) {
          setCouncils(cData)
          setProjects(pData)
          setDepartments(dData)
          setDecisions(decData)
          setDirectory(dirData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được dữ liệu hội đồng.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function beginCreate() {
    setEditingId(undefined)
    const onlyFacultyPropose = !isStaff && roles.includes('BCN_KHOA')
    setForm({
      code: `HD-${new Date().getFullYear()}-${String(councils.length + 1).padStart(2, '0')}`,
      name: onlyFacultyPropose ? 'Đề xuất Hội đồng nghiệm thu đề tài cấp Trường' : 'Hội đồng đánh giá đề tài KH&CN',
      councilType: onlyFacultyPropose ? 'NGHIEM_THU' : 'DANH_MUC',
      decisionId: null,
      departmentCode: departments.find((d) => d.type === 'KHOA')?.code ?? departments[0]?.code ?? '',
      disciplineGroup: '',
      status: onlyFacultyPropose ? 'DE_XUAT' : 'DA_CO_QUYET_DINH',
      meetingDate: new Date().toISOString().slice(0, 10),
      meetingTime: '08:30:00',
      meetingLocation: 'Phòng họp KHCN',
      note: '',
    })
    setError('')
  }

  function beginEdit(c: Council) {
    setEditingId(c.id)
    setForm({
      code: c.code,
      name: c.name,
      councilType: c.councilType,
      decisionId: c.decisionId,
      departmentCode: c.departmentCode,
      disciplineGroup: c.disciplineGroup,
      status: c.status,
      meetingDate: c.meetingDate,
      meetingTime: c.meetingTime,
      meetingLocation: c.meetingLocation,
      note: c.note,
    })
    setError('')
  }

  async function handleSaveCouncil(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    setSaving(true)
    setError('')
    try {
      const saved = await saveCouncil(token, form, editingId)
      await reload(saved.id)
      setForm(null)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không lưu được hội đồng.')
    } finally {
      setSaving(false)
    }
  }

  async function handleAddAssignment(e: FormEvent) {
    e.preventDefault()
    if (!selectedCouncil || !assignProjectId || !assignUserId) return
    setError('')
    try {
      const updated = await addCouncilAssignment(token, selectedCouncil.id, {
        projectId: assignProjectId,
        userId: assignUserId,
        position: assignPosition,
      })
      await reload(updated.id)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không phân công được thành viên hội đồng.')
    }
  }

  async function handleRemoveAssignment(assignmentId: number) {
    if (!selectedCouncil) return
    setError('')
    try {
      const updated = await removeCouncilAssignment(token, selectedCouncil.id, assignmentId)
      await reload(updated.id)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không xóa được phân công.')
    }
  }

  async function loadProjectBallots(councilId: number, projectId: number) {
    setBallotProjectId(projectId)
    try {
      setBallots(await getCouncilProjectAssessments(token, councilId, projectId))
    } catch {
      setBallots([])
    }
  }

  async function handleSummarize(finalizeResult: boolean) {
    if (!selectedCouncil || !sumProjectId) return
    setError('')
    try {
      const updated = await summarizeCouncilProject(token, selectedCouncil.id, sumProjectId, {
        presentMemberCount: sumPresent ? Number(sumPresent) : null,
        absentMemberCount: sumAbsent ? Number(sumAbsent) : null,
        result: (sumResult || null) as EvaluationResult | null,
        conclusion: sumConclusion || null,
        liquidationReason: sumLiqReason || null,
        recoveredBudget: sumRecovered ? Number(sumRecovered) : null,
        finalizeResult,
      })
      await reload(updated.id)
      setSumProjectId(null)
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không tổng hợp được biên bản hội đồng.')
    }
  }

  function canSummarizeProject(council: Council, projectId: number) {
    if (roles.includes('QLKH')) return true
    return council.assignments.some(
      (a) => a.projectId === projectId && a.userId === userId && (a.position === 'CHU_TICH' || a.position === 'THU_KY'),
    )
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">BƯỚC 4, 5, 9, 11, 12 · HỘI ĐỒNG CHUYÊN MÔN</p>
          <h2>Quản lý Hội đồng & Biên bản xét duyệt</h2>
          <p className="muted">Thành lập hội đồng, phân công thành viên/phản biện và tổng hợp biên bản BM05, BM07, BM10, BM16, BM19.</p>
        </div>
        <div className="heading-actions">
          <span className="count">{councils.length} hội đồng</span>
          {canCreate && (
            <button className="add-button" onClick={beginCreate}>
              + Tạo / Đề xuất Hội đồng
            </button>
          )}
        </div>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}

      {form && (
        <form className="department-form" onSubmit={handleSaveCouncil}>
          <div className="form-title">
            <strong>{editingId ? 'Cập nhật thông tin hội đồng' : 'Khởi tạo hội đồng đánh giá'}</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)}>×</button>
          </div>
          <div className="form-grid registration-form-grid">
            <label>
              Mã hội đồng
              <input value={form.code} readOnly={Boolean(editingId)} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
            </label>
            <label style={{ gridColumn: 'span 2' }}>
              Tên hội đồng
              <input value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label>
              Loại hội đồng
              <select
                value={form.councilType}
                disabled={!isStaff}
                onChange={(e) => setForm({ ...form, councilType: e.target.value as CouncilType })}
              >
                {(Object.keys(COUNCIL_TYPE_LABELS) as CouncilType[]).map((t) => (
                  <option key={t} value={t}>{COUNCIL_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </label>
            <label>
              Đơn vị / Khoa chuyên môn
              <select value={form.departmentCode} onChange={(e) => setForm({ ...form, departmentCode: e.target.value })} required>
                {departments.map((d) => (
                  <option key={d.code} value={d.code}>{d.name}</option>
                ))}
              </select>
            </label>
            <label>
              Trạng thái hội đồng
              <select
                value={form.status}
                disabled={!isStaff}
                onChange={(e) => setForm({ ...form, status: e.target.value as CouncilStatus })}
              >
                {(Object.keys(COUNCIL_STATUS_LABELS) as CouncilStatus[]).map((s) => (
                  <option key={s} value={s}>{COUNCIL_STATUS_LABELS[s]}</option>
                ))}
              </select>
            </label>
            <label>
              Quyết định thành lập
              <select
                value={form.decisionId ?? ''}
                disabled={!isStaff}
                onChange={(e) => setForm({ ...form, decisionId: e.target.value ? Number(e.target.value) : null })}
              >
                <option value="">Chưa gắn quyết định</option>
                {decisions
                  .filter((d) => d.decisionType === 'THANH_LAP_HOI_DONG')
                  .map((d) => (
                    <option key={d.id} value={d.id}>{d.decisionNumber}</option>
                  ))}
              </select>
            </label>
            <label>
              Ngày họp
              <input type="date" value={form.meetingDate ?? ''} onChange={(e) => setForm({ ...form, meetingDate: e.target.value || null })} />
            </label>
            <label>
              Địa điểm họp
              <input value={form.meetingLocation ?? ''} onChange={(e) => setForm({ ...form, meetingLocation: e.target.value })} />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu hội đồng'}</button>
          </div>
        </form>
      )}

      {selectedCouncil && (
        <aside className="project-review">
          <div className="form-title">
            <div>
              <strong>{selectedCouncil.code} · {selectedCouncil.name}</strong>{' '}
              <span className="type-chip">{COUNCIL_TYPE_LABELS[selectedCouncil.councilType]}</span>
            </div>
            <button type="button" className="form-close" onClick={() => setSelectedCouncil(null)}>×</button>
          </div>
          <p>
            <b>Đơn vị:</b> {selectedCouncil.departmentCode} · <b>Trạng thái:</b> {COUNCIL_STATUS_LABELS[selectedCouncil.status]} ·{' '}
            <b>Lịch họp:</b> {selectedCouncil.meetingDate ?? '—'} {selectedCouncil.meetingLocation ? `tại ${selectedCouncil.meetingLocation}` : ''}
          </p>

          {(isStaff || (roles.includes('BCN_KHOA') && selectedCouncil.councilType === 'NGHIEM_THU' && selectedCouncil.status === 'DE_XUAT')) && (
            <form className="department-form compact-form" onSubmit={handleAddAssignment}>
              <strong>Phân công thành viên hội đồng theo đề tài</strong>
              <div className="form-grid registration-form-grid">
                <label>
                  Đề tài đưa vào hội đồng
                  <select value={assignProjectId || ''} onChange={(e) => setAssignProjectId(Number(e.target.value))} required>
                    <option value="" disabled>Chọn đề tài phù hợp giai đoạn</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} · {p.title} ({p.status})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Thành viên hội đồng
                  <select value={assignUserId || ''} onChange={(e) => setAssignUserId(Number(e.target.value))} required>
                    <option value="" disabled>Chọn chuyên gia / giảng viên</option>
                    {directory.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} {u.external ? '(Ngoài trường)' : `(${u.departmentCode ?? 'Trong trường'})`}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Vị trí trong hội đồng
                  <select value={assignPosition} onChange={(e) => setAssignPosition(e.target.value as CouncilPosition)}>
                    {(Object.keys(COUNCIL_POSITION_LABELS) as CouncilPosition[]).map((pos) => (
                      <option key={pos} value={pos}>{COUNCIL_POSITION_LABELS[pos]}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="form-actions">
                <button type="submit">+ Thêm phân công</button>
              </div>
            </form>
          )}

          {/* Assigned members table */}
          <div className="subpanel">
            <strong>Danh sách phân công chấm ({selectedCouncil.assignments.length} lượt)</strong>
            {selectedCouncil.assignments.length > 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Đề tài</th>
                      <th>Thành viên HĐ</th>
                      <th>Vị trí</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCouncil.assignments.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.projectCode}</strong></td>
                        <td>
                          {a.fullName}
                          {a.external && <span className="type-chip open-chip" style={{ marginLeft: 6 }}>Ngoài trường</span>}
                        </td>
                        <td>{COUNCIL_POSITION_LABELS[a.position]}</td>
                        <td className="row-actions">
                          {isStaff && (
                            <button type="button" className="edit-button" onClick={() => void handleRemoveAssignment(a.id)}>
                              Gỡ
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Summaries & Minutes */}
          <div className="subpanel" style={{ marginTop: 14 }}>
            <strong>Tổng hợp biên bản đánh giá từng đề tài (`hoi_dong_de_tai`)</strong>
            {selectedCouncil.projectSummaries.length === 0 ? (
              <p className="muted">Chưa có đề tài nào được phân công vào hội đồng này.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Đề tài</th>
                      <th>Số liệu phiếu chấm</th>
                      <th>Kết quả / Điểm TB</th>
                      <th>Biên bản</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCouncil.projectSummaries.map((s) => (
                      <tr key={s.projectId}>
                        <td>
                          <strong className="code-cell">{s.projectCode}</strong>
                          <small className="table-subline">{s.projectTitle}</small>
                        </td>
                        <td>
                          {selectedCouncil.councilType === 'DANH_MUC' ? (
                            <span>Đạt: {s.passVoteCount ?? 0} · K.Đạt: {s.failVoteCount ?? 0}</span>
                          ) : (
                            <span>
                              Hợp lệ: {s.validScoreCount ?? '—'} · Lệch &gt;20: {s.invalidScoreCount ?? 0}
                            </span>
                          )}
                          <small className="table-subline">Có mặt: {s.presentMemberCount ?? '—'}</small>
                        </td>
                        <td>
                          {s.result ? <span className="type-chip open-chip">{GRADE_LABELS[s.result] ?? s.result}</span> : 'Chưa tổng hợp'}
                          {s.finalAvgScore != null && <small className="table-subline">Điểm TB cuối: {s.finalAvgScore}</small>}
                        </td>
                        <td>
                          {s.finalized ? (
                            <span className="type-chip open-chip">Đã chốt</span>
                          ) : (
                            <span className="type-chip warn-chip">Chưa chốt</span>
                          )}
                        </td>
                        <td className="row-actions">
                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => void loadProjectBallots(selectedCouncil.id, s.projectId)}
                          >
                            Xem phiếu chấm
                          </button>
                          {!s.finalized && canSummarizeProject(selectedCouncil, s.projectId) && (
                            <button
                              type="button"
                              className="add-button"
                              style={{ height: 32 }}
                              onClick={() => {
                                setSumProjectId(s.projectId)
                                setSumResult(s.result ?? '')
                                setSumConclusion(s.conclusion ?? '')
                                setSumPresent(s.presentMemberCount != null ? String(s.presentMemberCount) : '')
                                setSumAbsent(s.absentMemberCount != null ? String(s.absentMemberCount) : '')
                                setSumLiqReason(s.liquidationReason ?? '')
                                setSumRecovered(s.recoveredBudget != null ? String(s.recoveredBudget) : '')
                              }}
                            >
                              Tổng hợp & Chốt
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {ballotProjectId && (
            <div className="subpanel" style={{ marginTop: 12 }}>
              <div className="subpanel-header">
                <strong>Các phiếu chấm đã nộp cho đề tài #{ballotProjectId} ({ballots.length} phiếu)</strong>
                <button type="button" className="edit-button" onClick={() => setBallotProjectId(null)}>Đóng</button>
              </div>
              {ballots.map((b) => (
                <div key={b.id} className="timeline-item">
                  <strong>{b.evaluatorName}</strong> ({b.position ? COUNCIL_POSITION_LABELS[b.position] : ''}) · <b>{b.formType}</b> ·{' '}
                  {b.totalScore != null && <>Điểm: <b>{b.totalScore}</b> · </>}
                  {b.resultStatus && <>Kết luận: <b>{GRADE_LABELS[b.resultStatus] ?? b.resultStatus}</b></>}
                  {b.note && <p className="muted" style={{ margin: '4px 0 0' }}>Nhận xét: {b.note}</p>}
                </div>
              ))}
            </div>
          )}

          {sumProjectId && (
            <div className="department-form compact-form" style={{ marginTop: 14 }}>
              <div className="form-title">
                <strong>Lập & Chốt biên bản họp hội đồng cho đề tài #{sumProjectId}</strong>
                <button type="button" className="form-close" onClick={() => setSumProjectId(null)}>×</button>
              </div>
              <div className="form-grid registration-form-grid">
                <label>
                  Số thành viên có mặt (trống = tự đếm phiếu)
                  <input type="number" min="0" value={sumPresent} onChange={(e) => setSumPresent(e.target.value)} />
                </label>
                <label>
                  Số thành viên vắng mặt
                  <input type="number" min="0" value={sumAbsent} onChange={(e) => setSumAbsent(e.target.value)} />
                </label>
                <label>
                  Kết quả biên bản (trống = tự động tính từ phiếu chấm)
                  <select value={sumResult} onChange={(e) => setSumResult(e.target.value as EvaluationResult | '')}>
                    <option value="">Tự động tính theo quy định</option>
                    {selectedCouncil.councilType === 'NGHIEM_THU' ? (
                      <>
                        <option value="EXCELLENT">{GRADE_LABELS.EXCELLENT}</option>
                        <option value="GOOD">{GRADE_LABELS.GOOD}</option>
                        <option value="FAIR">{GRADE_LABELS.FAIR}</option>
                        <option value="AVERAGE">{GRADE_LABELS.AVERAGE}</option>
                        <option value="KHONG_DAT">{GRADE_LABELS.KHONG_DAT}</option>
                      </>
                    ) : (
                      <>
                        <option value="DAT">Đạt</option>
                        <option value="KHONG_DAT">Không đạt</option>
                      </>
                    )}
                  </select>
                </label>
                {selectedCouncil.councilType === 'THANH_LY' && (
                  <>
                    <label style={{ gridColumn: 'span 2' }}>
                      Lý do thanh lý (BM19)
                      <input value={sumLiqReason} onChange={(e) => setSumLiqReason(e.target.value)} />
                    </label>
                    <label>
                      Kinh phí thu hồi (VNĐ)
                      <input type="number" min="0" value={sumRecovered} onChange={(e) => setSumRecovered(e.target.value)} />
                    </label>
                  </>
                )}
                <label className="wide-field">
                  Kết luận và kiến nghị của Hội đồng
                  <textarea value={sumConclusion} onChange={(e) => setSumConclusion(e.target.value)} placeholder="Ghi nhận kết luận chung và các nội dung yêu cầu chỉnh sửa..." />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={() => void handleSummarize(false)}>
                  Lưu nháp số liệu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Chốt biên bản sẽ khóa phiếu chấm và cập nhật chính thức trạng thái đề tài. Tiếp tục?')) {
                      void handleSummarize(true)
                    }
                  }}
                >
                  Chốt biên bản & Chuyển trạng thái đề tài
                </button>
              </div>
            </div>
          )}
        </aside>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách hội đồng…</p>
      ) : councils.length === 0 ? (
        <p className="state-message">Chưa có hội đồng đánh giá nào.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã / Tên hội đồng</th>
                <th>Loại hội đồng</th>
                <th>Đơn vị / Lịch họp</th>
                <th>Trạng thái</th>
                <th>Số đề tài</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {councils.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong className="code-cell">{c.code}</strong>
                    <small className="table-subline">{c.name}</small>
                  </td>
                  <td>{COUNCIL_TYPE_LABELS[c.councilType] ?? c.councilType}</td>
                  <td>
                    <span>{c.departmentCode}</span>
                    <small className="table-subline">{c.meetingDate ?? 'Chưa xếp lịch'}</small>
                  </td>
                  <td><span className="type-chip">{COUNCIL_STATUS_LABELS[c.status] ?? c.status}</span></td>
                  <td>{c.projectSummaries.length} đề tài</td>
                  <td className="row-actions">
                    <button type="button" className="edit-button" onClick={() => setSelectedCouncil(c)}>
                      Phân công & Biên bản
                    </button>
                    {isStaff && (
                      <button type="button" className="edit-button" onClick={() => beginEdit(c)}>
                        Sửa
                      </button>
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
