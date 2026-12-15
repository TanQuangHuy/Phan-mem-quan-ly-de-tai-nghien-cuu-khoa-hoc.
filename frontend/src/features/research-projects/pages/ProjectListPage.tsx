import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getDepartments } from '../../departments/api'
import type { Department } from '../../departments/types'
import { getRegistrationPeriods } from '../../registration-periods/api'
import type { RegistrationPeriod } from '../../registration-periods/types'
import ProjectMembersPanel from '../../project-members/components/ProjectMembersPanel'
import {
  extractBm24BudgetItems,
  sumBm24Budget,
  type Bm24BudgetItem,
} from '../bm24Budget'
import Bm24BudgetTableEditor from '../components/Bm24BudgetTableEditor'
import ProjectStatusBadge from '../components/ProjectStatusBadge'
import {
  archiveProject,
  confirmProjectHandover,
  getProjectHistory,
  getProjects,
  requestProjectAcceptance,
  requireProjectRevision,
  returnProjectProposal,
  saveProject,
  screenProject,
  settleProjectFinance,
  startProjectImplementation,
  submitProject,
  submitProjectDescription,
} from '../api'
import type { ProjectForm, ProjectHistoryEntry, ProjectStatus, ResearchProject, ResearchType } from '../types'
import { formatCurrency, GRADE_LABELS, PROJECT_STATUS_LABELS } from '../../../utils/labels'
import { openBm03DepartmentListPrint, openOfficialFormPrint } from '../../../utils/officialFormPrinter'
import Pagination, { usePagination } from '../../../components/Pagination'
import { useActionDialog } from '../../../components/ActionDialog'

type Props = {
  token: string
  roles: string[]
  userId: number
  onNavigate?: (page: string) => void
}

const blankForm: ProjectForm = {
  title: '',
  researchField: '',
  researchType: null,
  durationMonths: 12,
  proposedBudget: 0,
  registrationPeriodId: 0,
  departmentCode: '',
  urgency: '',
  objectives: '',
  mainContent: '',
  expectedResults: '',
  expectedImpact: '',
  proposalDetails: null,
}

export default function ProjectListPage({ token, roles, userId, onNavigate }: Props) {
  const actionDialog = useActionDialog()
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [periods, setPeriods] = useState<RegistrationPeriod[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [form, setForm] = useState<ProjectForm | null>(null)
  const [detailsText, setDetailsText] = useState('')
  const [editingId, setEditingId] = useState<number | undefined>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [selectedProject, setSelectedProject] = useState<ResearchProject | null>(null)
  const [detailTab, setDetailTab] = useState<'info' | 'members' | 'bm24' | 'history'>('info')
  const [history, setHistory] = useState<ProjectHistoryEntry[]>([])
  const [bm24Type, setBm24Type] = useState<ResearchType>('UNG_DUNG')
  const [bm24Budget, setBm24Budget] = useState(0)
  const [bm24Duration, setBm24Duration] = useState(12)
  const [bm24Urgency, setBm24Urgency] = useState('')
  const [bm24Objectives, setBm24Objectives] = useState('')
  const [bm24Content, setBm24Content] = useState('')
  const [bm24Results, setBm24Results] = useState('')
  const [bm24Impact, setBm24Impact] = useState('')
  const [bm24BudgetItems, setBm24BudgetItems] = useState<Bm24BudgetItem[]>(() => extractBm24BudgetItems(null, 30000000))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [deptFilter, setDeptFilter] = useState('ALL')
  const [periodFilter, setPeriodFilter] = useState<string>('ALL')

  const canCreate = roles.includes('GIANG_VIEN') || roles.includes('SINH_VIEN')
  const selectablePeriods = editingId ? periods : periods.filter((item) => item.open)

  const visibleProjects = projects.filter((project) => {
    const text = `${project.code} ${project.title} ${project.researchField} ${project.principalInvestigatorName ?? ''}`.toLocaleLowerCase()
    const matchesSearch = text.includes(search.toLocaleLowerCase())
    const matchesStatus = statusFilter === 'ALL' || project.status === statusFilter
    const matchesDept = deptFilter === 'ALL' || project.departmentCode === deptFilter
    const matchesPeriod = periodFilter === 'ALL' || String(project.registrationPeriodId) === periodFilter
    return matchesSearch && matchesStatus && matchesDept && matchesPeriod
  })
  const projectPage = usePagination(visibleProjects)

  async function reload(keepSelectedId?: number) {
    const fresh = await getProjects(token)
    setProjects(fresh)
    const targetId = keepSelectedId ?? selectedProject?.id
    if (targetId) {
      const updated = fresh.find((p) => p.id === targetId) ?? null
      setSelectedProject(updated)
      if (updated) {
        getProjectHistory(token, updated.id).then(setHistory).catch(() => setHistory([]))
      }
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([getProjects(token), getRegistrationPeriods(token), getDepartments(token)])
      .then(([projectData, periodData, departmentData]) => {
        if (active) {
          setProjects(projectData)
          setPeriods(periodData)
          setDepartments(departmentData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được dữ liệu đề tài hoặc danh mục cần thiết.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  function openDetail(project: ResearchProject, initialTab: 'info' | 'members' | 'bm24' | 'history' = 'info') {
    setSelectedProject(project)
    setDetailTab(initialTab)
    setBm24Type(project.researchType ?? 'UNG_DUNG')
    const initItems = extractBm24BudgetItems(project.proposalDetails, project.proposedBudget)
    setBm24BudgetItems(initItems)
    setBm24Budget(sumBm24Budget(initItems))
    setBm24Duration(project.durationMonths)
    setBm24Urgency(project.urgency ?? '')
    setBm24Objectives(project.objectives ?? '')
    setBm24Content(project.mainContent ?? '')
    setBm24Results(project.expectedResults ?? '')
    setBm24Impact(project.expectedImpact ?? '')
    getProjectHistory(token, project.id).then(setHistory).catch(() => setHistory([]))
  }

  function beginCreate() {
    const openPeriod = periods.find((item) => item.open)
    setEditingId(undefined)
    setForm({
      ...blankForm,
      registrationPeriodId: openPeriod?.id ?? 0,
      departmentCode: departments.find((d) => d.type === 'KHOA')?.code ?? departments[0]?.code ?? '',
    })
    setDetailsText('')
    setFormError('')
  }

  function beginEdit(project: ResearchProject) {
    setEditingId(project.id)
    setForm({
      title: project.title,
      researchField: project.researchField,
      researchType: project.researchType,
      durationMonths: project.durationMonths,
      proposedBudget: project.proposedBudget,
      registrationPeriodId: project.registrationPeriodId,
      departmentCode: project.departmentCode,
      urgency: project.urgency ?? '',
      objectives: project.objectives ?? '',
      mainContent: project.mainContent ?? '',
      expectedResults: project.expectedResults ?? '',
      expectedImpact: project.expectedImpact ?? '',
      proposalDetails: project.proposalDetails,
    })
    setDetailsText(project.proposalDetails ? JSON.stringify(project.proposalDetails, null, 2) : '')
    setFormError('')
  }

  function extractError(cause: unknown, fallback: string) {
    if (axios.isAxiosError(cause) && cause.response?.data?.message) {
      return String(cause.response.data.message)
    }
    return fallback
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    let proposalDetails: Record<string, unknown> | null = null
    if (detailsText.trim()) {
      try {
        proposalDetails = JSON.parse(detailsText) as Record<string, unknown>
      } catch {
        setFormError('Phần thông tin bổ sung phải là JSON hợp lệ.')
        return
      }
    }
    setSaving(true)
    setFormError('')
    try {
      const saved = await saveProject(token, { ...form, proposalDetails }, editingId)
      await reload(saved.id)
      setForm(null)
    } catch (cause) {
      setFormError(extractError(cause, 'Không lưu được đề tài. Kiểm tra đơn vị, đợt đăng ký và dữ liệu bắt buộc.'))
    } finally {
      setSaving(false)
    }
  }

  async function runAction(projectId: number, action: () => Promise<unknown>, fallbackMsg: string) {
    setError('')
    try {
      await action()
      await reload(projectId)
    } catch (cause) {
      setError(extractError(cause, fallbackMsg))
    }
  }

  async function handleBm24Submit(e: FormEvent) {
    e.preventDefault()
    if (!selectedProject) return
    const existingDetails =
      selectedProject.proposalDetails && typeof selectedProject.proposalDetails === 'object'
        ? selectedProject.proposalDetails
        : {}
    const totalFrom10Items = sumBm24Budget(bm24BudgetItems)
    const mergedDetails: Record<string, unknown> = {
      ...existingDetails,
      du_toan_kinh_phi_10_khoan: bm24BudgetItems,
    }
    await runAction(
      selectedProject.id,
      async () => {
        await submitProjectDescription(token, selectedProject.id, {
          researchType: bm24Type,
          durationMonths: bm24Duration,
          proposedBudget: totalFrom10Items,
          urgency: bm24Urgency,
          objectives: bm24Objectives,
          mainContent: bm24Content,
          expectedResults: bm24Results,
          expectedImpact: bm24Impact,
          proposalDetails: mergedDetails,
        })
        setDetailTab('info')
      },
      'Không nộp được thuyết minh đề tài BM24.',
    )
  }

  function handleExportBm03() {
    const chosenPeriod = periodFilter === 'ALL' ? null : periods.find((p) => String(p.id) === periodFilter) ?? null
    const chosenDept = deptFilter === 'ALL' ? null : departments.find((d) => d.code === deptFilter) ?? null
    // Theo Bước 2 QT.01-KHCN: Danh mục BM.03 tổng hợp các đề tài đã nộp (không tính bản nháp cá nhân DRAFT, trừ khi người dùng đang cố tình lọc riêng trạng thái DRAFT)
    const candidates =
      statusFilter === 'DRAFT' ? visibleProjects : visibleProjects.filter((p) => p.status !== 'DRAFT')
    openBm03DepartmentListPrint({
      projects: candidates,
      period: chosenPeriod,
      department: chosenDept,
    })
  }

  function handlePrintProjectBm24(proj: ResearchProject, draftItems?: Bm24BudgetItem[]) {
    const items = draftItems ?? extractBm24BudgetItems(proj.proposalDetails, proj.proposedBudget)
    openOfficialFormPrint({
      formCode: 'BM24',
      fullCode: 'BM.24-QT.01-KHCN',
      formTitle: 'THUYẾT MINH ĐỀ TÀI KHOA HỌC VÀ CÔNG NGHỆ CẤP TRƯỜNG',
      project: proj,
      bm24BudgetItems: items,
      content: {
        co_quan_chu_tri: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng',
        loai_nghien_cuu: draftItems ? bm24Type : (proj.researchType ?? 'UNG_DUNG'),
        tinh_cap_thiet: draftItems ? bm24Urgency : proj.urgency,
        muc_tieu: draftItems ? bm24Objectives : proj.objectives,
        noi_dung_chinh: draftItems ? bm24Content : proj.mainContent,
        ket_qua_du_kien: draftItems ? bm24Results : proj.expectedResults,
        hieu_qua_du_kien: draftItems ? bm24Impact : proj.expectedImpact,
      },
    })
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">QUY TRÌNH 14 BƯỚC QT.01-KHCN</p>
          <h2>Đề tài nghiên cứu khoa học</h2>
          <p className="muted">Quản lý đề xuất, thuyết minh, triển khai, nghiệm thu, quyết toán và lưu trữ hồ sơ.</p>
        </div>
        <div className="heading-actions">
          <span className="count">{visibleProjects.length} đề tài</span>
          {canCreate && (
            <button className="add-button" onClick={beginCreate} disabled={!periods.some((item) => item.open)}>
              + Tạo đề xuất BM01
            </button>
          )}
        </div>
      </div>

      {canCreate && !periods.some((item) => item.open) && (
        <p className="notice">Hiện không có đợt đăng ký đang mở để tạo mới đề xuất.</p>
      )}

      {form && (
        <form className="department-form" onSubmit={submitForm}>
          <div className="form-title">
            <strong>{editingId ? 'Chỉnh sửa phiếu đề xuất (BM01)' : 'Tạo phiếu đề xuất đề tài (BM01)'}</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)} aria-label="Đóng biểu mẫu">×</button>
          </div>
          <div className="form-grid registration-form-grid project-form-grid">
            <label className="wide-field">
              Tên đề tài
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={500} />
            </label>
            <label>
              Lĩnh vực khoa học
              <input value={form.researchField} onChange={(e) => setForm({ ...form, researchField: e.target.value })} required maxLength={100} />
            </label>
            <label>
              Loại hình nghiên cứu
              <select
                value={form.researchType ?? ''}
                onChange={(e) => setForm({ ...form, researchType: (e.target.value || null) as ResearchType | null })}
              >
                <option value="">Xác định khi nộp BM24</option>
                <option value="CO_BAN">Nghiên cứu cơ bản</option>
                <option value="UNG_DUNG">Nghiên cứu ứng dụng (kèm BM02)</option>
                <option value="TRIEN_KHAI">Triển khai thực nghiệm</option>
              </select>
            </label>
            <label>
              Thời gian thực hiện (tháng)
              <input
                type="number"
                min="1"
                value={form.durationMonths}
                onChange={(e) => setForm({ ...form, durationMonths: Number(e.target.value) })}
                required
              />
            </label>
            <label>
              Kinh phí đề xuất (VNĐ)
              <input
                type="number"
                min="0"
                step="10000"
                value={form.proposedBudget}
                onChange={(e) => setForm({ ...form, proposedBudget: Number(e.target.value) })}
                required
              />
            </label>
            <label>
              Đợt đăng ký
              <select
                value={form.registrationPeriodId || ''}
                onChange={(e) => setForm({ ...form, registrationPeriodId: Number(e.target.value) })}
                required
              >
                <option value="" disabled>Chọn đợt</option>
                {selectablePeriods.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.academicYear}{item.open ? ' · Đang mở' : ' · Đã đóng'}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Khoa / Đơn vị chủ quản
              <select value={form.departmentCode} onChange={(e) => setForm({ ...form, departmentCode: e.target.value })} required>
                <option value="" disabled>Chọn đơn vị</option>
                {departments.map((item) => (
                  <option key={item.code} value={item.code}>{item.name}</option>
                ))}
              </select>
            </label>
            <label className="wide-field">
              Tính cấp thiết
              <textarea value={form.urgency ?? ''} onChange={(e) => setForm({ ...form, urgency: e.target.value })} />
            </label>
            <label className="wide-field">
              Mục tiêu nghiên cứu
              <textarea value={form.objectives ?? ''} onChange={(e) => setForm({ ...form, objectives: e.target.value })} />
            </label>
            <label className="wide-field">
              Nội dung nghiên cứu chính
              <textarea value={form.mainContent ?? ''} onChange={(e) => setForm({ ...form, mainContent: e.target.value })} />
            </label>
            <label className="wide-field">
              Sản phẩm và kết quả dự kiến
              <textarea value={form.expectedResults ?? ''} onChange={(e) => setForm({ ...form, expectedResults: e.target.value })} />
            </label>
            <label className="wide-field">
              Hiệu quả dự kiến (Giáo dục & Kinh tế – Xã hội)
              <textarea value={form.expectedImpact ?? ''} onChange={(e) => setForm({ ...form, expectedImpact: e.target.value })} />
            </label>
            <label className="wide-field">
              Dữ liệu thuyết minh mở rộng (JSON tùy chọn)
              <textarea className="json-input" value={detailsText} onChange={(e) => setDetailsText(e.target.value)} placeholder='{"dia_chi_ung_dung": "..."}' />
            </label>
          </div>
          {formError && <p className="error" role="alert">{formError}</p>}
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu bản nháp'}</button>
          </div>
        </form>
      )}

      {error && <p className="error state-message" role="alert">{error}</p>}

      <div className="project-filters">
        <label>
          Tra cứu đề tài
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Mã đề tài, tên, lĩnh vực, chủ nhiệm…" />
        </label>
        <label>
          Đợt đăng ký
          <select value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)}>
            <option value="ALL">Tất cả đợt đăng ký</option>
            {periods.map((per) => (
              <option key={per.id} value={String(per.id)}>
                {per.name} ({per.academicYear})
              </option>
            ))}
          </select>
        </label>
        <label>
          Trạng thái
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">Tất cả trạng thái</option>
            {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
              <option key={st} value={st}>{PROJECT_STATUS_LABELS[st]}</option>
            ))}
          </select>
        </label>
        <label>
          Đơn vị / Khoa
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="ALL">Tất cả đơn vị</option>
            {departments.map((d) => (
              <option key={d.code} value={d.code}>{d.name}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="edit-button"
          style={{ marginBottom: 2, whiteSpace: 'nowrap' }}
          onClick={handleExportBm03}
          title="Xuất bảng tổng hợp Danh mục đề tài KH&CN cấp Trường chuẩn BM.03-QT.01-KHCN (Khổ A4 Ngang)"
        >
          Xuất Danh mục BM.03 (A4 Ngang)
        </button>
      </div>

      {selectedProject && (
        <aside className="project-review" aria-label="Hồ sơ chi tiết đề tài">
          <div className="form-title">
            <div>
              <strong>{selectedProject.code}</strong> · <ProjectStatusBadge status={selectedProject.status} />
              {selectedProject.financiallySettled && <span className="type-chip open-chip" style={{ marginLeft: 6 }}>Đã quyết toán (B13)</span>}
              {selectedProject.archived && <span className="type-chip" style={{ marginLeft: 6 }}>Đã đóng hồ sơ (B14)</span>}
            </div>
            <button type="button" className="form-close" onClick={() => setSelectedProject(null)} aria-label="Đóng hồ sơ">×</button>
          </div>
          <h3>{selectedProject.title}</h3>
          <p>
            <b>Chủ nhiệm:</b> {selectedProject.principalInvestigatorName || `#${selectedProject.principalInvestigatorId}`} ·{' '}
            <b>Đơn vị:</b> {departments.find((d) => d.code === selectedProject.departmentCode)?.name ?? selectedProject.departmentCode} ·{' '}
            <b>Lĩnh vực:</b> {selectedProject.researchField} ·{' '}
            <b>Loại hình:</b> {selectedProject.researchType ?? 'Chưa xác định'}
          </p>
          <p>
            <b>Thời gian:</b> {selectedProject.durationMonths} tháng
            {selectedProject.extensionMonths ? ` (+${selectedProject.extensionMonths} tháng gia hạn)` : ''} ·{' '}
            <b>Kinh phí đề xuất:</b> {formatCurrency(selectedProject.proposedBudget)} ·{' '}
            <b>Kinh phí được giao (QĐ BM21):</b> {formatCurrency(selectedProject.assignedBudget)}
          </p>
          {(selectedProject.selectionAvgScore != null || selectedProject.acceptanceAvgScore != null || selectedProject.completionCertificateNo) && (
            <p>
              {selectedProject.selectionAvgScore != null && <><b>Điểm tuyển chọn (BM07):</b> {selectedProject.selectionAvgScore} · </>}
              {selectedProject.acceptanceAvgScore != null && <><b>Điểm nghiệm thu (BM16):</b> {selectedProject.acceptanceAvgScore} ({GRADE_LABELS[selectedProject.acceptanceGrade ?? ''] ?? selectedProject.acceptanceGrade}) · </>}
              {selectedProject.completionCertificateNo && <><b>Số giấy xác nhận (BM20):</b> {selectedProject.completionCertificateNo}</>}
            </p>
          )}
          {selectedProject.returnReason && (
            <p className="notice"><b>Yêu cầu chỉnh sửa:</b> {selectedProject.returnReason}</p>
          )}
          {selectedProject.rejectionReason && (
            <p className="error"><b>Căn cứ loại / hủy:</b> {selectedProject.rejectionReason}</p>
          )}

          {/* Role-based workflow action bar */}
          <div className="workflow-bar">
            {selectedProject.principalInvestigatorId === userId && selectedProject.status === 'DRAFT' && (
              <>
                <button type="button" className="edit-button" onClick={() => beginEdit(selectedProject)}>Sửa nháp BM01</button>
                <button
                  type="button"
                  className="add-button"
                  onClick={() => void runAction(selectedProject.id, () => submitProject(token, selectedProject.id), 'Không nộp được đề xuất.')}
                >
                  Nộp đề xuất (Bước 1→2)
                </button>
              </>
            )}

            {(roles.includes('BCN_KHOA') || roles.includes('QLKH')) && selectedProject.status === 'PROPOSED' && (
              <button
                type="button"
                className="edit-button"
                onClick={async () => {
                  const reason = await actionDialog.prompt({ title: 'Yêu cầu chỉnh sửa đề xuất', message: 'Nhập nội dung cần chủ nhiệm chỉnh sửa trong phiếu đề xuất BM01.', confirmLabel: 'Gửi yêu cầu' })
                  if (reason?.trim()) {
                    void runAction(selectedProject.id, () => returnProjectProposal(token, selectedProject.id, reason.trim()), 'Không trả lại được hồ sơ.')
                  }
                }}
              >
                Yêu cầu chỉnh sửa (Trả về B2)
              </button>
            )}

            {roles.includes('QLKH') && selectedProject.status === 'PROPOSED' && (
              <button
                type="button"
                className="add-button"
                onClick={async () => {
                  const reason = await actionDialog.prompt({ title: 'Xác nhận kiểm tra đề xuất', message: 'Ghi nhận kết quả kiểm tra thông tin và cân đối kinh phí (Bước 3).', initialValue: 'Hồ sơ hợp lệ, đủ điều kiện đưa ra HĐ xác định danh mục', confirmLabel: 'Xác nhận đạt kiểm tra' })
                  if (reason?.trim()) {
                    void runAction(selectedProject.id, () => screenProject(token, selectedProject.id, reason.trim()), 'Không xác nhận được bước kiểm tra.')
                  }
                }}
              >
                Xác nhận đạt kiểm tra (Bước 3)
              </button>
            )}

            {selectedProject.principalInvestigatorId === userId &&
              ['LIST_APPROVED', 'PRELIMINARY_SUBMITTED', 'SELECTION_APPROVED'].includes(selectedProject.status) && (
                <button type="button" className="add-button" onClick={() => setDetailTab('bm24')}>
                  {selectedProject.status === 'SELECTION_APPROVED' ? 'Nộp BM24 hoàn chỉnh sau tuyển chọn (B6)' : 'Nộp Thuyết minh dự tuyển BM24 (B4→B5)'}
                </button>
              )}

            {(selectedProject.principalInvestigatorId === userId || roles.includes('QLKH')) &&
              selectedProject.status === 'CONTRACT_SIGNED' && (
                <button
                  type="button"
                  className="add-button"
                  onClick={() => void runAction(selectedProject.id, () => startProjectImplementation(token, selectedProject.id), 'Không chuyển được sang trạng thái triển khai.')}
                >
                  Bắt đầu thực hiện đề tài (Bước 8)
                </button>
              )}

            {selectedProject.principalInvestigatorId === userId && selectedProject.status === 'IN_PROGRESS' && (
              <button
                type="button"
                className="add-button"
                  onClick={async () => {
                  const reason = await actionDialog.prompt({ title: 'Gửi đề nghị nghiệm thu', message: 'Xác nhận đã nộp BM11 và BM25 trong mục Hồ sơ & Biểu mẫu. Ghi chú gửi hội đồng:', initialValue: 'Đã hoàn thành nội dung nghiên cứu, nộp đủ BM11 và BM25', confirmLabel: 'Gửi đề nghị' })
                  if (reason?.trim()) {
                    void runAction(selectedProject.id, () => requestProjectAcceptance(token, selectedProject.id, reason.trim()), 'Không gửi được đề nghị nghiệm thu.')
                  }
                }}
              >
                Gửi đề nghị nghiệm thu (Bước 11)
              </button>
            )}

            {roles.includes('QLKH') && selectedProject.status === 'EVALUATED' && selectedProject.acceptanceGrade !== 'KHONG_DAT' && (
              <button
                type="button"
                className="edit-button"
                onClick={async () => {
                  const reason = await actionDialog.prompt({ title: 'Yêu cầu hoàn thiện sau nghiệm thu', message: 'Nhập nội dung cần chủ nhiệm chỉnh sửa theo kết luận hội đồng (Bước 12).', confirmLabel: 'Gửi yêu cầu' })
                  if (reason?.trim()) {
                    void runAction(selectedProject.id, () => requireProjectRevision(token, selectedProject.id, reason.trim()), 'Không chuyển được trạng thái chỉnh sửa.')
                  }
                }}
              >
                Yêu cầu hoàn thiện sau nghiệm thu
              </button>
            )}

            {roles.includes('QLKH') &&
              ['EVALUATED', 'REVISION_REQUIRED'].includes(selectedProject.status) &&
              selectedProject.acceptanceGrade !== 'KHONG_DAT' && (
                <button
                  type="button"
                  className="add-button"
                  onClick={async () => {
                    const cert = await actionDialog.prompt({ title: 'Cấp giấy xác nhận hoàn thành BM20', message: 'Nhập số giấy xác nhận hoàn thành đề tài.', initialValue: `KH-${new Date().getFullYear()}-${String(selectedProject.id).padStart(3, '0')}`, confirmLabel: 'Tiếp tục' })
                    if (!cert?.trim()) return
                    const note = await actionDialog.prompt({ title: 'Xác nhận bàn giao sản phẩm', message: 'Xác nhận đã có BM12; nhập ghi chú bàn giao sản phẩm và thanh lý hợp đồng.', initialValue: 'Đã tiếp nhận sản phẩm bàn giao và hoàn tất hồ sơ nghiệm thu', confirmLabel: 'Xác nhận bàn giao' })
                    if (!note?.trim()) return
                    void runAction(selectedProject.id, () => confirmProjectHandover(token, selectedProject.id, cert.trim(), note.trim()), 'Không xác nhận được bàn giao.')
                  }}
                >
                  Xác nhận bàn giao & Cấp BM20 (Bước 12)
                </button>
              )}

            {roles.includes('KH_TC') &&
              !selectedProject.financiallySettled &&
              ['EVALUATED', 'REVISION_REQUIRED', 'LIQUIDATED', 'LIQUIDATED_EARLY'].includes(selectedProject.status) && (
                <button
                  type="button"
                  className="add-button"
                  onClick={async () => {
                    const reason = await actionDialog.prompt({ title: 'Xác nhận quyết toán kinh phí', message: 'Ghi nhận kết quả quyết toán tại P. Kế hoạch – Tài chính (Bước 13).', initialValue: 'Đã đối chiếu chứng từ tạm ứng và hoàn tất quyết toán kinh phí', confirmLabel: 'Xác nhận quyết toán' })
                    if (reason?.trim()) {
                      void runAction(selectedProject.id, () => settleProjectFinance(token, selectedProject.id, reason.trim()), 'Không xác nhận được quyết toán.')
                    }
                  }}
                >
                  Xác nhận quyết toán kinh phí (Bước 13)
                </button>
              )}

            {roles.includes('QLKH') &&
              !selectedProject.archived &&
              ['LIQUIDATED', 'LIQUIDATED_EARLY', 'REJECTED'].includes(selectedProject.status) && (
                <button
                  type="button"
                  className="add-button"
                  onClick={async () => {
                    const reason = await actionDialog.prompt({ title: 'Đóng hồ sơ và lưu trữ', message: 'Ghi nhận nơi lưu trữ và xác nhận đã kiểm đếm hồ sơ đề tài (Bước 14).', initialValue: 'Đã kiểm đếm đủ danh mục biểu mẫu và lưu kho P.QLKH&HTQT', confirmLabel: 'Đóng hồ sơ' })
                    if (reason?.trim()) {
                      void runAction(selectedProject.id, () => archiveProject(token, selectedProject.id, reason.trim()), 'Không đóng được hồ sơ lưu trữ.')
                    }
                  }}
                >
                  Đóng hồ sơ & Lưu trữ (Bước 14)
                </button>
              )}

            {onNavigate && (
              <button type="button" className="edit-button" onClick={() => onNavigate('documents')}>
                Mở Hồ sơ tài liệu / Biểu mẫu →
              </button>
            )}
            <button type="button" className="edit-button" onClick={() => handlePrintProjectBm24(selectedProject)}>
              In Thuyết minh BM.24 (A4)
            </button>
          </div>

          <div className="tab-bar">
            <button type="button" className={`tab-button ${detailTab === 'info' ? 'active' : ''}`} onClick={() => setDetailTab('info')}>
              Nội dung nghiên cứu
            </button>
            <button type="button" className={`tab-button ${detailTab === 'members' ? 'active' : ''}`} onClick={() => setDetailTab('members')}>
              Thành viên đề tài
            </button>
            {['LIST_APPROVED', 'PRELIMINARY_SUBMITTED', 'SELECTION_APPROVED'].includes(selectedProject.status) &&
              selectedProject.principalInvestigatorId === userId && (
                <button type="button" className={`tab-button ${detailTab === 'bm24' ? 'active' : ''}`} onClick={() => setDetailTab('bm24')}>
                  Nộp thuyết minh BM24
                </button>
              )}
            <button type="button" className={`tab-button ${detailTab === 'history' ? 'active' : ''}`} onClick={() => setDetailTab('history')}>
              Lịch sử xử lý ({history.length})
            </button>
          </div>

          {detailTab === 'info' && (
            <div>
              {([
                ['Tính cấp thiết', selectedProject.urgency],
                ['Mục tiêu nghiên cứu', selectedProject.objectives],
                ['Nội dung chính', selectedProject.mainContent],
                ['Sản phẩm và kết quả dự kiến', selectedProject.expectedResults],
                ['Hiệu quả dự kiến', selectedProject.expectedImpact],
              ] as const).map(([label, value]) => (
                <div className="review-field" key={label}>
                  <b>{label}</b>
                  <p>{value || 'Chưa cung cấp'}</p>
                </div>
              ))}
              {selectedProject.proposalDetails && (
                <details className="criteria-details">
                  <summary>Chi tiết thuyết minh (BM01 / BM24 JSON)</summary>
                  <pre>{JSON.stringify(selectedProject.proposalDetails, null, 2)}</pre>
                </details>
              )}
            </div>
          )}

          {detailTab === 'members' && (
            <ProjectMembersPanel token={token} project={selectedProject} userId={userId} roles={roles} />
          )}

          {detailTab === 'bm24' && (
            <form className="department-form compact-form" onSubmit={handleBm24Submit}>
              <div className="form-grid registration-form-grid">
                <label>
                  Loại hình nghiên cứu (bắt buộc)
                  <select value={bm24Type} onChange={(e) => setBm24Type(e.target.value as ResearchType)} required>
                    <option value="CO_BAN">Nghiên cứu cơ bản</option>
                    <option value="UNG_DUNG">Nghiên cứu ứng dụng</option>
                    <option value="TRIEN_KHAI">Triển khai thực nghiệm</option>
                  </select>
                </label>
                <label>
                  Thời gian thực hiện (tháng)
                  <input type="number" min="1" value={bm24Duration} onChange={(e) => setBm24Duration(Number(e.target.value))} required />
                </label>
                <label>
                  Tổng dự toán kinh phí tự cộng từ 10 khoản (VNĐ)
                  <input type="text" readOnly value={formatCurrency(bm24Budget)} />
                </label>
                <label className="wide-field">
                  Tính cấp thiết & Tổng quan tình hình nghiên cứu
                  <textarea value={bm24Urgency} onChange={(e) => setBm24Urgency(e.target.value)} required />
                </label>
                <label className="wide-field">
                  Mục tiêu đề tài
                  <textarea value={bm24Objectives} onChange={(e) => setBm24Objectives(e.target.value)} required />
                </label>
                <label className="wide-field">
                  Nội dung, phương pháp nghiên cứu và tiến độ
                  <textarea value={bm24Content} onChange={(e) => setBm24Content(e.target.value)} required />
                </label>
                <label className="wide-field">
                  Sản phẩm khoa học, đào tạo, ứng dụng
                  <textarea value={bm24Results} onChange={(e) => setBm24Results(e.target.value)} required />
                </label>
                <label className="wide-field">
                  Hiệu quả & phương thức chuyển giao kết quả
                  <textarea value={bm24Impact} onChange={(e) => setBm24Impact(e.target.value)} />
                </label>
                <Bm24BudgetTableEditor
                  items={bm24BudgetItems}
                  suggestedTotal={selectedProject.proposedBudget || 30000000}
                  onChange={(nextItems, totalVnd) => {
                    setBm24BudgetItems(nextItems)
                    setBm24Budget(totalVnd)
                  }}
                />
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => handlePrintProjectBm24(selectedProject, bm24BudgetItems)}
                >
                  Xem trước / In BM.24 (A4)
                </button>
                <button type="submit">Lưu & Nộp thuyết minh BM24</button>
              </div>
            </form>
          )}

          {detailTab === 'history' && (
            <div className="timeline">
              {history.length === 0 ? (
                <p className="muted">Chưa có bản ghi lịch sử trạng thái.</p>
              ) : (
                history.map((h) => (
                  <div className="timeline-item" key={h.id}>
                    <div className="timeline-head">
                      <strong>{h.action}</strong>
                      <span>{h.actorName} · {new Date(h.createdAt).toLocaleString('vi-VN')}</span>
                    </div>
                    {h.details && (
                      <p className="muted" style={{ margin: '4px 0 0' }}>
                        {h.details.tu && h.details.den
                          ? `${String(h.details.tu)} → ${String(h.details.den)} · Lý do: ${String(h.details.ly_do ?? '')}`
                          : JSON.stringify(h.details)}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </aside>
      )}

      {loading && <p className="state-message" role="status">Đang tải đề tài…</p>}
      {!loading && !error && visibleProjects.length === 0 && (
        <p className="state-message">{projects.length ? 'Không có hồ sơ khớp bộ lọc.' : 'Chưa có đề tài nào.'}</p>
      )}
      {!loading && visibleProjects.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã / Tên đề tài</th>
                <th>Chủ nhiệm / Đơn vị</th>
                <th>Kinh phí</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {projectPage.paginatedItems.map((project) => (
                <tr key={project.id}>
                  <td>
                    <strong className="code-cell">{project.code}</strong>
                    <small className="table-subline">{project.title}</small>
                  </td>
                  <td>
                    <strong>{project.principalInvestigatorName || `#${project.principalInvestigatorId}`}</strong>
                    <small className="table-subline">{project.departmentCode} · {project.researchField}</small>
                  </td>
                  <td>
                    <span>{formatCurrency(project.assignedBudget ?? project.proposedBudget)}</span>
                    <small className="table-subline">{project.assignedBudget != null ? 'Được giao (BM21)' : 'Đề xuất (BM01)'}</small>
                  </td>
                  <td>
                    <ProjectStatusBadge status={project.status} />
                  </td>
                  <td className="row-actions">
                    <button className="edit-button" onClick={() => openDetail(project)}>
                      Chi tiết & Xử lý
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={projectPage.page} pageSize={projectPage.pageSize} totalItems={visibleProjects.length} onPageChange={projectPage.setPage} onPageSizeChange={projectPage.setPageSize} />
        </div>
      )}
      {actionDialog.dialog}
    </section>
  )
}
