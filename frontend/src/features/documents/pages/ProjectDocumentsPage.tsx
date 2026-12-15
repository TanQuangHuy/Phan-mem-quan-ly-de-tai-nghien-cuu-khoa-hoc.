import { useEffect, useMemo, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getDepartments } from '../../departments/api'
import type { Department } from '../../departments/types'
import { getProjects } from '../../research-projects/api'
import type { ResearchProject } from '../../research-projects/types'
import {
  downloadProjectDocument,
  getFormCatalog,
  getProjectDocuments,
  reviewProjectDocument,
  searchDocumentArchive,
  submitJsonDocument,
  uploadProjectDocument,
} from '../api'
import { OFFICIAL_FORM_SCHEMAS, buildInitialFormValues, getFieldLabel } from '../formSchemas'
import type { FormCatalogEntry, ProjectDocument } from '../types'
import Bm24BudgetTableEditor from '../../research-projects/components/Bm24BudgetTableEditor'
import { extractBm24BudgetItems } from '../../research-projects/bm24Budget'
import { openOfficialFormPrint } from '../../../utils/officialFormPrinter'
import Pagination, { usePagination } from '../../../components/Pagination'
import { PROJECT_STATUS_LABELS, WORKFLOW_STATUS_LABELS } from '../../../utils/labels'
import { useActionDialog } from '../../../components/ActionDialog'
import InformationDialog, { type InformationRow } from '../../../components/InformationDialog'

type Props = { token: string; roles: string[] }

export default function ProjectDocumentsPage({ token, roles }: Props) {
  const actionDialog = useActionDialog()
  const [information, setInformation] = useState<{ title: string; subtitle?: string; rows: InformationRow[] } | null>(null)
  const [tab, setTab] = useState<'dossier' | 'archive' | 'catalog'>('dossier')
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [forms, setForms] = useState<FormCatalogEntry[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<number>(0)
  const [documents, setDocuments] = useState<ProjectDocument[]>([])
  const [archiveDocs, setArchiveDocs] = useState<ProjectDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'none' | 'json' | 'upload'>('none')
  const [formCode, setFormCode] = useState('BM11')
  const [structuredValues, setStructuredValues] = useState<Record<string, unknown>>(() => buildInitialFormValues('BM11'))
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const [archCode, setArchCode] = useState('')
  const [archForm, setArchForm] = useState('')
  const [archDept, setArchDept] = useState('')
  const [archYear, setArchYear] = useState('')

  const canReview = roles.includes('QLKH') || roles.includes('BCN_KHOA')
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId),
    [projects, selectedProjectId],
  )
  const documentPage = usePagination(documents)
  const archivePage = usePagination(archiveDocs)
  const catalogPage = usePagination(forms)

  useEffect(() => {
    let active = true
    Promise.all([getProjects(token), getFormCatalog(token), getDepartments(token)])
      .then(([projData, formData, deptData]) => {
        if (!active) return
        setProjects(projData)
        setForms(formData)
        setDepartments(deptData)
        if (projData.length > 0) {
          setSelectedProjectId(projData[0].id)
          const init = buildInitialFormValues('BM11', projData[0])
          setStructuredValues(init)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được dữ liệu hồ sơ biểu mẫu.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    if (!selectedProjectId) {
      setDocuments([])
      return
    }
    getProjectDocuments(token, selectedProjectId)
      .then(setDocuments)
      .catch(() => setDocuments([]))
  }, [token, selectedProjectId])

  function syncStructuredToAll(next: Record<string, unknown>) {
    setStructuredValues(next)
  }

  function handleFormCodeChange(code: string) {
    setFormCode(code)
    const init = buildInitialFormValues(code, selectedProject)
    syncStructuredToAll(init)
  }

  function handleProjectChange(projectId: number) {
    setSelectedProjectId(projectId)
    const nextProj = projects.find((p) => p.id === projectId)
    const init = buildInitialFormValues(formCode, nextProj)
    syncStructuredToAll(init)
  }

  function resolvePayloadForSave(): Record<string, unknown> | null {
    return structuredValues
  }

  async function submitJson(e: FormEvent) {
    e.preventDefault()
    if (!selectedProjectId) return
    const parsed = resolvePayloadForSave()
    if (!parsed) return
    setSaving(true)
    setError('')
    try {
      await submitJsonDocument(token, selectedProjectId, formCode, parsed, false)
      setDocuments(await getProjectDocuments(token, selectedProjectId))
      setMode('none')
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không nộp được biểu mẫu.')
    } finally {
      setSaving(false)
    }
  }

  async function submitUpload(e: FormEvent) {
    e.preventDefault()
    if (!selectedProjectId || !file) return
    const parsed = resolvePayloadForSave()
    if (!parsed) return
    setSaving(true)
    setError('')
    try {
      await uploadProjectDocument(token, selectedProjectId, formCode, file, JSON.stringify(parsed))
      setDocuments(await getProjectDocuments(token, selectedProjectId))
      setFile(null)
      setMode('none')
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không tải lên được tệp tài liệu.')
    } finally {
      setSaving(false)
    }
  }

  async function handleReview(doc: ProjectDocument, status: 'APPROVED' | 'REJECTED') {
    const note = await actionDialog.prompt({
      title: status === 'APPROVED' ? 'Xác nhận biểu mẫu' : 'Từ chối biểu mẫu',
      message: status === 'APPROVED' ? `Ghi nhận xét xác nhận ${doc.formCode} (phiên bản ${doc.version}).` : `Nhập lý do từ chối ${doc.formCode} (phiên bản ${doc.version}).`,
      initialValue: status === 'APPROVED' ? 'Biểu mẫu đầy đủ, đúng quy định QT.01-KHCN' : '',
      confirmLabel: status === 'APPROVED' ? 'Xác nhận duyệt' : 'Từ chối biểu mẫu',
    })
    if (!note?.trim()) return
    setError('')
    try {
      await reviewProjectDocument(token, doc.id, status, note.trim())
      if (selectedProjectId) setDocuments(await getProjectDocuments(token, selectedProjectId))
    } catch (cause) {
      setError(axios.isAxiosError(cause) && cause.response?.data?.message ? String(cause.response.data.message) : 'Không cập nhật được trạng thái tài liệu.')
    }
  }

  async function runArchiveSearch(e?: FormEvent) {
    e?.preventDefault()
    setError('')
    try {
      const res = await searchDocumentArchive(token, {
        projectCode: archCode || undefined,
        formCode: archForm || undefined,
        departmentCode: archDept || undefined,
        academicYear: archYear || undefined,
      })
      setArchiveDocs(res)
    } catch {
      setError('Không tra cứu được kho lưu trữ hồ sơ.')
    }
  }

  useEffect(() => {
    if (tab === 'archive') {
      void runArchiveSearch()
    }
  }, [tab])

  function handlePrintDocument(doc: ProjectDocument) {
    const proj = projects.find((p) => p.id === doc.projectId) ?? selectedProject ?? null
    const catalogMeta = forms.find((f) => f.code === doc.formCode)
    openOfficialFormPrint({
      formCode: doc.formCode,
      fullCode: catalogMeta?.fullCode,
      formTitle: doc.formName || catalogMeta?.name,
      version: doc.version,
      createdAt: doc.createdAt,
      uploadedByName: doc.uploadedByName,
      project: proj,
      content: doc.content ?? (doc.fileName ? { tep_dinh_kem: doc.fileName } : {}),
    })
  }

  function handlePreviewDraftPrint() {
    const payload = resolvePayloadForSave()
    if (!payload) return
    const catalogMeta = forms.find((f) => f.code === formCode)
    openOfficialFormPrint({
      formCode,
      fullCode: catalogMeta?.fullCode,
      formTitle: catalogMeta?.name,
      project: selectedProject ?? null,
      content: payload,
    })
  }

  const activeSchema = OFFICIAL_FORM_SCHEMAS[formCode]

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">HỒ SƠ, BIỂU MẪU VÀ LƯU TRỮ · ISO QT.01-KHCN</p>
          <h2>Quản lý biểu mẫu & Tài liệu đề tài</h2>
          <p className="muted">Số hóa nhập liệu trực quan, quản lý phiên bản biểu mẫu BM01–BM25, xuất bản in chuẩn A4 và lưu trữ hồ sơ.</p>
        </div>
        <span className="count">{forms.length} danh mục BM</span>
      </div>

      <div className="tab-bar">
        <button type="button" className={`tab-button ${tab === 'dossier' ? 'active' : ''}`} onClick={() => setTab('dossier')}>
          Hồ sơ theo đề tài
        </button>
        <button type="button" className={`tab-button ${tab === 'archive' ? 'active' : ''}`} onClick={() => setTab('archive')}>
          Tra cứu lưu trữ (BR-13)
        </button>
        <button type="button" className={`tab-button ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
          Danh mục biểu mẫu & Phôi in A4
        </button>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}

      {tab === 'dossier' && (
        <div>
          <div className="documents-project-toolbar">
            <label className="documents-project-picker">
              Chọn đề tài làm việc
              <select value={selectedProjectId || ''} onChange={(e) => handleProjectChange(Number(e.target.value))}>
                {projects.length === 0 && <option value="">Chưa có đề tài</option>}
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.title} ({PROJECT_STATUS_LABELS[p.status] ?? p.status})
                  </option>
                ))}
              </select>
            </label>
            {selectedProjectId > 0 && (
              <div className="documents-project-actions">
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => {
                    const nextMode = mode === 'json' ? 'none' : 'json'
                    if (nextMode === 'json') syncStructuredToAll(buildInitialFormValues(formCode, selectedProject))
                    setMode(nextMode)
                  }}
                >
                  + Khai báo biểu mẫu số QT.01
                </button>
                <button
                  type="button"
                  className="add-button"
                  onClick={() => {
                    const nextMode = mode === 'upload' ? 'none' : 'upload'
                    if (nextMode === 'upload') syncStructuredToAll(buildInitialFormValues(formCode, selectedProject))
                    setMode(nextMode)
                  }}
                >
                  + Tải tệp đính kèm
                </button>
              </div>
            )}
          </div>

          {mode !== 'none' && (
            <form className="department-form" onSubmit={mode === 'json' ? submitJson : submitUpload}>
              <div className="form-title">
                <div>
                  <strong>{mode === 'json'
                    ? `Khai báo ${formCode} — ${forms.find((form) => form.code === formCode)?.name ?? 'Biểu mẫu'} (tự động tạo phiên bản mới)`
                    : 'Tải lên tệp hồ sơ / bản scan có chữ ký'}</strong>
                </div>
                <button type="button" className="form-close" onClick={() => setMode('none')}>×</button>
              </div>

              <div className="form-grid registration-form-grid">
                <label style={{ gridColumn: 'span 2' }}>
                  Chọn loại biểu mẫu quy trình QT.01-KHCN
                  <select value={formCode} onChange={(e) => handleFormCodeChange(e.target.value)}>
                    {forms.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.code} ({f.fullCode}) — {f.name} {f.processStep ? `[Bước ${f.processStep}]` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                {mode === 'upload' && (
                  <label className="wide-field">
                    Chọn tệp tài liệu đính kèm (PDF, Word, Excel, ZIP — lưu trữ bảo mật ngoài thư mục webroot)
                    <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
                  </label>
                )}

                {mode === 'json' ? (
                  activeSchema ? (
                    <>
                      {activeSchema.fields.map((field) => {
                        const val = structuredValues[field.key]
                        return (
                          <label key={field.key} className={field.wide ? 'wide-field' : undefined}>
                            {field.label}
                            {field.type === 'textarea' ? (
                              <textarea
                                rows={3}
                                value={String(val ?? '')}
                                placeholder={field.placeholder}
                                required={mode === 'json' && field.required}
                                onChange={(e) =>
                                  syncStructuredToAll({ ...structuredValues, [field.key]: e.target.value })
                                }
                              />
                            ) : field.type === 'select' ? (
                              <select
                                value={String(val ?? field.options?.[0] ?? '')}
                                onChange={(e) =>
                                  syncStructuredToAll({ ...structuredValues, [field.key]: e.target.value })
                                }
                              >
                                {(field.options ?? []).map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={field.type}
                                value={val == null ? '' : String(val)}
                                placeholder={field.placeholder}
                                required={mode === 'json' && field.required}
                                onChange={(e) =>
                                  syncStructuredToAll({
                                    ...structuredValues,
                                    [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                                  })
                                }
                              />
                            )}
                          </label>
                        )
                      })}
                      {formCode === 'BM24' && (
                        <Bm24BudgetTableEditor
                          items={extractBm24BudgetItems(structuredValues, selectedProject?.proposedBudget ?? 30000000)}
                          suggestedTotal={selectedProject?.proposedBudget ?? 30000000}
                          onChange={(nextItems, totalVnd) =>
                            syncStructuredToAll({
                              ...structuredValues,
                              tong_khoan: totalVnd,
                              du_toan_kinh_phi_10_khoan: nextItems,
                            })
                          }
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <label>
                        Ngày lập hồ sơ
                        <input
                          type="date"
                          value={String(structuredValues.ngay_lap ?? new Date().toISOString().slice(0, 10))}
                          onChange={(e) => syncStructuredToAll({ ...structuredValues, ngay_lap: e.target.value })}
                        />
                      </label>
                      <label className="wide-field">
                        Nội dung chính của biểu mẫu {formCode}
                        <textarea
                          rows={3}
                          value={String(structuredValues.noi_dung_chinh ?? '')}
                          required={mode === 'json'}
                          onChange={(e) => syncStructuredToAll({ ...structuredValues, noi_dung_chinh: e.target.value })}
                        />
                      </label>
                      <label className="wide-field">
                        Ghi chú bổ sung
                        <input
                          value={String(structuredValues.ghi_chu ?? '')}
                          onChange={(e) => syncStructuredToAll({ ...structuredValues, ghi_chu: e.target.value })}
                        />
                      </label>
                    </>
                  )
                ) : null}
              </div>

              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={() => setMode('none')}>Hủy</button>
                <button type="button" className="edit-button" onClick={handlePreviewDraftPrint}>
                  Xem trước / In chuẩn A4
                </button>
                <button type="submit" disabled={saving}>{saving ? 'Đang xử lý…' : 'Lưu vào hồ sơ đề tài'}</button>
              </div>
            </form>
          )}

          {loading ? (
            <p className="state-message">Đang tải hồ sơ…</p>
          ) : documents.length === 0 ? (
            <p className="state-message">Đề tài này chưa có biểu mẫu hoặc tài liệu nào được nộp.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã BM</th>
                    <th>Tên biểu mẫu / Nội dung số hóa</th>
                    <th>Phiên bản</th>
                    <th>Người nộp / Thời điểm</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {documentPage.paginatedItems.map((doc) => (
                    <tr key={doc.id}>
                      <td className="code-cell">{doc.formCode}</td>
                      <td>
                        <button
                          type="button"
                          className="form-name-link"
                          onClick={() => setInformation({
                            title: `${doc.formCode} — ${doc.formName}`,
                            subtitle: `Phiên bản ${doc.version} · ${doc.uploadedByName} · ${new Date(doc.createdAt).toLocaleString('vi-VN')}`,
                            rows: [
                              ...(doc.fileName ? [{ label: 'Tệp đính kèm', value: `${doc.fileName} (${Math.round((doc.fileSize ?? 0) / 1024)} KB)` }] : []),
                              ...Object.entries(doc.content ?? {}).map(([key, value]) => ({
                                label: getFieldLabel(doc.formCode, key),
                                value: value != null && typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value ?? '—'),
                              })),
                            ],
                          })}
                        >
                          {doc.formName}
                        </button>
                        {doc.fileName && (
                          <small className="table-subline">
                            Tệp đính kèm: {doc.fileName} ({Math.round((doc.fileSize ?? 0) / 1024)} KB)
                          </small>
                        )}
                      </td>
                      <td>v{doc.version}</td>
                      <td>
                        <span>{doc.uploadedByName}</span>
                        <small className="table-subline">{new Date(doc.createdAt).toLocaleString('vi-VN')}</small>
                      </td>
                      <td>
                        <span className={`type-chip ${doc.status === 'APPROVED' ? 'open-chip' : doc.status === 'REJECTED' ? 'danger-chip' : ''}`}>
                          {WORKFLOW_STATUS_LABELS[doc.status] ?? doc.status}
                        </span>
                      </td>
                      <td className="row-actions">
                        <button type="button" className="edit-button" onClick={() => handlePrintDocument(doc)}>
                          In chuẩn A4
                        </button>
                        {doc.hasPhysicalFile && (
                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => void downloadProjectDocument(token, doc.id, doc.fileName ?? `${doc.formCode}-v${doc.version}`)}
                          >
                            Tải tệp
                          </button>
                        )}
                        {canReview && doc.status === 'SUBMITTED' && (
                          <>
                            <button type="button" className="edit-button" onClick={() => void handleReview(doc, 'APPROVED')}>Duyệt</button>
                            <button type="button" className="edit-button" onClick={() => void handleReview(doc, 'REJECTED')}>Từ chối</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={documentPage.page} pageSize={documentPage.pageSize} totalItems={documents.length} onPageChange={documentPage.setPage} onPageSizeChange={documentPage.setPageSize} />
            </div>
          )}
        </div>
      )}

      {tab === 'archive' && (
        <div>
          <form className="project-filters" onSubmit={runArchiveSearch}>
            <label>
              Mã đề tài
              <input value={archCode} onChange={(e) => setArchCode(e.target.value)} placeholder="NCKH-2026…" />
            </label>
            <label>
              Loại biểu mẫu
              <select value={archForm} onChange={(e) => setArchForm(e.target.value)}>
                <option value="">Tất cả biểu mẫu</option>
                {forms.map((f) => (
                  <option key={f.code} value={f.code}>{f.code} · {f.name}</option>
                ))}
              </select>
            </label>
            <label>
              Đơn vị
              <select value={archDept} onChange={(e) => setArchDept(e.target.value)}>
                <option value="">Tất cả đơn vị</option>
                {departments.map((d) => (
                  <option key={d.code} value={d.code}>{d.name}</option>
                ))}
              </select>
            </label>
            <label>
              Năm học đăng ký
              <input value={archYear} onChange={(e) => setArchYear(e.target.value)} placeholder="VD: 2026-2027" />
            </label>
            <button type="submit" className="add-button" style={{ marginBottom: 2 }}>Tìm hồ sơ</button>
          </form>

          {archiveDocs.length === 0 ? (
            <p className="state-message">Không có tài liệu lưu trữ khớp điều kiện lọc.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Đề tài</th>
                    <th>Biểu mẫu</th>
                    <th>Phiên bản</th>
                    <th>Trạng thái</th>
                    <th>Người nộp</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {archivePage.paginatedItems.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <strong className="code-cell">{doc.projectCode}</strong>
                        <small className="table-subline">{doc.departmentCode} · {doc.projectTitle}</small>
                      </td>
                      <td>
                        <strong>{doc.formCode}</strong> — {doc.formName}
                      </td>
                      <td>v{doc.version}</td>
                      <td><span className="type-chip">{WORKFLOW_STATUS_LABELS[doc.status] ?? doc.status}</span></td>
                      <td>{doc.uploadedByName}</td>
                      <td className="row-actions">
                        <button type="button" className="edit-button" onClick={() => handlePrintDocument(doc)}>
                          In chuẩn A4
                        </button>
                        {doc.hasPhysicalFile && (
                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => void downloadProjectDocument(token, doc.id, doc.fileName ?? `${doc.formCode}-v${doc.version}`)}
                          >
                            Tải tệp
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={archivePage.page} pageSize={archivePage.pageSize} totalItems={archiveDocs.length} onPageChange={archivePage.setPage} onPageSizeChange={archivePage.setPageSize} />
            </div>
          )}
        </div>
      )}

      {tab === 'catalog' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên biểu mẫu & Cấu trúc tiêu chí (QT.01-KHCN)</th>
                <th>Bước QT</th>
                <th>Nơi lưu trữ</th>
                <th>Phôi biểu mẫu</th>
              </tr>
            </thead>
            <tbody>
              {catalogPage.paginatedItems.map((form) => (
                <tr key={form.code}>
                  <td className="code-cell">{form.code}</td>
                  <td>
                    <button
                      type="button"
                      className="form-name-link"
                      onClick={() => setInformation({
                        title: form.name,
                        subtitle: `${form.code} · ${form.fullCode}`,
                        rows: [
                          { label: 'Bước quy trình', value: form.processStep ?? 'Chưa xác định' },
                          { label: 'Nơi lưu trữ', value: form.storageLocation ?? 'Chưa xác định' },
                          { label: 'Thời hạn lưu trữ', value: form.retentionYears == null ? 'Chưa quy định' : `${form.retentionYears} năm` },
                          ...(form.criteria ?? []).map((criterion) => ({
                            label: `${criterion.ma}${criterion.nhom ? ` · ${criterion.nhom}` : ''}`,
                            value: `${criterion.ten}${criterion.max != null ? `\nThang điểm: ${criterion.min != null ? `tối thiểu ${criterion.min} / ` : ''}tối đa ${criterion.max}` : ''}${criterion.dat_khong_dat ? '\nHình thức: Đạt / Không đạt' : ''}`,
                          })),
                        ],
                      })}
                    >
                      {form.name}
                    </button>
                    <small className="table-subline">Mã hiệu ISO: {form.fullCode}</small>
                  </td>
                  <td>{form.processStep ?? '—'}</td>
                  <td>{form.storageLocation ?? '—'}</td>
                  <td className="row-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() =>
                        openOfficialFormPrint({
                          formCode: form.code,
                          fullCode: form.fullCode,
                          formTitle: form.name,
                          project: selectedProject ?? null,
                          content: buildInitialFormValues(form.code, selectedProject),
                          extraRows: form.criteria?.map((c) => ({
                            code: c.ma,
                            title: `${c.nhom ? `${c.nhom}: ` : ''}${c.ten}`,
                            value:
                              c.max != null
                                ? `${c.min != null ? `[${c.min} – ${c.max}]` : `[0 – ${c.max}]`} điểm`
                                : c.dat_khong_dat
                                  ? 'Đạt / K.Đạt'
                                  : 'Nhận xét',
                          })),
                        })
                      }
                    >
                      Xem phôi A4
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={catalogPage.page} pageSize={catalogPage.pageSize} totalItems={forms.length} onPageChange={catalogPage.setPage} onPageSizeChange={catalogPage.setPageSize} />
        </div>
      )}
      {information && <InformationDialog {...information} onClose={() => setInformation(null)} />}
      {actionDialog.dialog}
    </section>
  )
}
