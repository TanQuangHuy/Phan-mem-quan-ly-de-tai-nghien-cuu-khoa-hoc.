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
  PROJECT_STATUS_LABELS,
} from '../../../utils/labels'
import { openOfficialFormPrint } from '../../../utils/officialFormPrinter'
import { useActionDialog } from '../../../components/ActionDialog'

type Props = { token: string; roles: string[]; userId: number }

export default function CouncilListPage({ token, roles, userId }: Props) {
  const actionDialog = useActionDialog()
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

  function evaluateAcceptanceComposition(council: Council, projectId: number) {
    const list = council.assignments.filter((a) => a.projectId === projectId)
    const sizeOk = list.length >= 5 && list.length <= 7
    const chairOk = list.filter((a) => a.position === 'CHU_TICH').length === 1
    const reviewers = list.filter((a) => a.position === 'PHAN_BIEN_1' || a.position === 'PHAN_BIEN_2')
    const twoReviewersOk = reviewers.length === 2
    const externalReviewerOk = reviewers.some((a) => a.external)
    const secretary = list.find((a) => a.position === 'THU_KY')
    const secDir = secretary ? directory.find((u) => u.id === secretary.userId) : undefined
    const secretaryQlkhOk = Boolean(secretary && !secretary.external && secDir?.departmentCode === 'QLKH')
    return {
      total: list.length,
      sizeOk,
      chairOk,
      twoReviewersOk,
      externalReviewerOk,
      secretaryQlkhOk,
      allValid: sizeOk && chairOk && twoReviewersOk && externalReviewerOk && secretaryQlkhOk,
    }
  }

  function handlePrintMinutes(council: Council, s: Council['projectSummaries'][number]) {
    const minutesCodeMap: Record<CouncilType, { code: string; fullCode: string; title: string }> = {
      DANH_MUC: { code: 'BM05', fullCode: 'BM.05-QT.01-KHCN', title: 'BIÊN BẢN HỌP HỘI ĐỒNG TƯ VẤN XÁC ĐỊNH DANH MỤC ĐỀ TÀI' },
      TUYEN_CHON: { code: 'BM07', fullCode: 'BM.07-QT.01-KHCN', title: 'BIÊN BẢN HỌP HỘI ĐỒNG TƯ VẤN TUYỂN CHỌN CHỦ NHIỆM ĐỀ TÀI' },
      TIEN_DO: { code: 'BM10', fullCode: 'BM.10-QT.01-KHCN', title: 'BIÊN BẢN HỌP ĐÁNH GIÁ TÌNH HÌNH THỰC HIỆN ĐỀ TÀI' },
      NGHIEM_THU: { code: 'BM16', fullCode: 'BM.16-QT.01-KHCN', title: 'BIÊN BẢN HỌP HỘI ĐỒNG ĐÁNH GIÁ NGHIỆM THU ĐỀ TÀI KH&CN CẤP TRƯỜNG' },
      THANH_LY: { code: 'BM19', fullCode: 'BM.19-QT.01-KHCN', title: 'BIÊN BẢN HỌP HỘI ĐỒNG THANH LÝ ĐỀ TÀI KH&CN CẤP TRƯỜNG' },
    }
    const meta = minutesCodeMap[council.councilType]
    const proj = projects.find((p) => p.id === s.projectId) ?? null
    const projectMembers = council.assignments.filter((a) => a.projectId === s.projectId)
    openOfficialFormPrint({
      formCode: meta.code,
      fullCode: meta.fullCode,
      formTitle: meta.title,
      project: proj,
      content: {
        ma_hoi_dong: `${council.code} — ${council.name ?? ''}`,
        ngay_hop: `${council.meetingDate ?? '—'} ${council.meetingLocation ? `tại ${council.meetingLocation}` : ''}`,
        so_thanh_vien_co_mat: `${s.presentMemberCount ?? projectMembers.length} có mặt / ${s.absentMemberCount ?? 0} vắng mặt`,
        ...(council.councilType === 'DANH_MUC'
          ? {
              so_phieu_dat: s.passVoteCount ?? 0,
              so_phieu_khong_dat: s.failVoteCount ?? 0,
            }
          : {
              diem_tb_ban_dau: s.initialAvgScore ?? '—',
              so_dau_diem_hop_le: `${s.validScoreCount ?? '—'} hợp lệ / ${s.invalidScoreCount ?? 0} không hợp lệ (lệch > 20 điểm)`,
              diem_tb_cuoi_cung: s.finalAvgScore ?? '—',
            }),
        ket_qua: s.result ? (GRADE_LABELS[s.result] ?? s.result) : 'Chưa tổng hợp',
        ket_luan_kien_nghi: s.conclusion ?? '—',
        ...(council.councilType === 'THANH_LY' && s.liquidationReason ? { ly_do_thanh_ly: s.liquidationReason } : {}),
      },
      extraRows: projectMembers.map((m, idx) => ({
        code: String(idx + 1),
        title: `${m.fullName} ${m.external ? `(${m.workplace || 'Ngoài trường'})` : '(Trường ĐHSPKT)'}`,
        value: COUNCIL_POSITION_LABELS[m.position],
        note: m.external ? 'Chuyên gia ngoài trường' : 'Cán bộ trong trường',
      })),
      signatures: ['CHỦ TỊCH HỘI ĐỒNG', 'ỦY VIÊN THƯ KÝ'],
    })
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
                        {p.code} · {p.title} ({PROJECT_STATUS_LABELS[p.status] ?? p.status})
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
                        {u.fullName}{' '}
                        {u.external
                          ? '(Chuyên gia ngoài trường)'
                          : u.departmentCode === 'QLKH'
                            ? '(P.QLKH&HTQT - Hợp lệ Thư ký)'
                            : `(${u.departmentCode ?? 'Trong trường'})`}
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
          {selectedCouncil.councilType === 'NGHIEM_THU' && selectedCouncil.projectSummaries.length > 0 && (
            <div className="subpanel" style={{ marginTop: 14 }}>
              <strong>Kiểm tra cơ cấu Hội đồng nghiệm thu chuẩn BM.11 / BM.13 (QT.01-KHCN)</strong>
              {selectedCouncil.projectSummaries.map((s) => {
                const check = evaluateAcceptanceComposition(selectedCouncil, s.projectId)
                return (
                  <div key={s.projectId} style={{ marginTop: 8, fontSize: 13, lineHeight: 1.6 }}>
                    <div>
                      <b>{s.projectCode}:</b>{' '}
                      <span className={`type-chip ${check.allValid ? 'open-chip' : 'warn-chip'}`}>
                        {check.allValid ? 'Đạt chuẩn cơ cấu HĐ nghiệm thu' : 'Chưa đủ điều kiện chốt BM.16'}
                      </span>
                    </div>
                    <div className="muted" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 4 }}>
                      <span>{check.sizeOk ? '✓' : '✗'} Quy mô 05–07 TV (hiện {check.total}/7)</span>
                      <span>{check.chairOk ? '✓' : '✗'} 01 Chủ tịch HĐ</span>
                      <span>{check.twoReviewersOk ? '✓' : '✗'} Đủ 02 Phản biện</span>
                      <span>{check.externalReviewerOk ? '✓' : '✗'} &ge; 01 Phản biện ngoài Trường ĐHSPKT</span>
                      <span>{check.secretaryQlkhOk ? '✓' : '✗'} 01 Thư ký thuộc P.QLKH&HTQT</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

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
                            onClick={() => handlePrintMinutes(selectedCouncil, s)}
                          >
                            In biên bản A4
                          </button>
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
                  onClick={async () => {
                    if (await actionDialog.confirm({
                      title: 'Chốt biên bản hội đồng',
                      message: 'Sau khi chốt, phiếu chấm sẽ bị khóa và trạng thái đề tài được cập nhật chính thức.',
                      confirmLabel: 'Chốt biên bản',
                    })) {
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
      {actionDialog.dialog}
    </section>
  )
}
