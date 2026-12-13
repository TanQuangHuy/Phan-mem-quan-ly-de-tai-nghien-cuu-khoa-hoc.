import { useEffect, useState, type FormEvent } from 'react'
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
import type { FormCatalogEntry, ProjectDocument } from '../types'

type Props = { token: string; roles: string[] }

const FORM_TEMPLATES: Record<string, Record<string, unknown>> = {
  BM02: { don_vi_tiep_nhan: 'Khoa / Trung tâm ứng dụng', cam_ket_su_dung: 'Cam kết phối hợp thử nghiệm và ứng dụng sản phẩm sau nghiệm thu' },
  BM03: { nam_hoc: '2026-2027', y_kien_bcn_khoa: 'Đề xuất phù hợp định hướng nghiên cứu của Khoa' },
  BM11: { ngay_de_nghi: new Date().toISOString().slice(0, 10), tom_tat_ket_qua: 'Đã hoàn thành đầy đủ mục tiêu và sản phẩm theo thuyết minh' },
  BM12: { don_vi_nhan_ban_giao: 'Khoa chủ quản / P.QLKH&HTQT', danh_muc_san_pham: '01 phần mềm, 01 báo cáo tổng kết, 01 bài báo khoa học' },
  BM23: { noi_dung_da_chinh_sua: 'Đã tiếp thu và chỉnh sửa toàn bộ góp ý theo biên bản họp hội đồng nghiệm thu BM16' },
  BM25: { tom_tat_bao_cao_tong_ket: 'Báo cáo tổng kết kết quả nghiên cứu đề tài KH&CN cấp Trường', so_cuon_nop: 5 },
}

export default function ProjectDocumentsPage({ token, roles }: Props) {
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
  const [jsonText, setJsonText] = useState(JSON.stringify(FORM_TEMPLATES.BM11, null, 2))
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const [archCode, setArchCode] = useState('')
  const [archForm, setArchForm] = useState('')
  const [archDept, setArchDept] = useState('')
  const [archYear, setArchYear] = useState('')

  const canReview = roles.includes('QLKH') || roles.includes('BCN_KHOA')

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

  function handleFormCodeChange(code: string) {
    setFormCode(code)
    const tpl = FORM_TEMPLATES[code] ?? { ghi_chu: `Nội dung biểu mẫu ${code}` }
    setJsonText(JSON.stringify(tpl, null, 2))
  }

  async function submitJson(e: FormEvent) {
    e.preventDefault()
    if (!selectedProjectId) return
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(jsonText) as Record<string, unknown>
    } catch {
      setError('Nội dung biểu mẫu phải là JSON hợp lệ.')
      return
    }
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
    setSaving(true)
    setError('')
    try {
      await uploadProjectDocument(token, selectedProjectId, formCode, file, jsonText)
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
    const note = window.prompt(
      status === 'APPROVED' ? `Xác nhận hợp lệ cho ${doc.formCode} (v${doc.version}):` : `Lý do từ chối ${doc.formCode} (v${doc.version}):`,
      status === 'APPROVED' ? 'Biểu mẫu đầy đủ, đúng quy định' : '',
    )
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

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">HỒ SƠ, BIỂU MẪU VÀ LƯU TRỮ</p>
          <h2>Quản lý biểu mẫu & Tài liệu đề tài</h2>
          <p className="muted">Quản lý phiên bản biểu mẫu BM01–BM25, tệp đính kèm và tra cứu hồ sơ lưu trữ.</p>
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
          Danh mục biểu mẫu & Tiêu chí
        </button>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}

      {tab === 'dossier' && (
        <div>
          <div className="project-filters">
            <label style={{ flex: 1 }}>
              Chọn đề tài làm việc
              <select value={selectedProjectId || ''} onChange={(e) => setSelectedProjectId(Number(e.target.value))}>
                {projects.length === 0 && <option value="">Chưa có đề tài</option>}
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.title} ({p.status})
                  </option>
                ))}
              </select>
            </label>
            {selectedProjectId > 0 && (
              <div className="heading-actions" style={{ marginBottom: 4 }}>
                <button type="button" className="edit-button" onClick={() => setMode(mode === 'json' ? 'none' : 'json')}>
                  + Khai báo biểu mẫu số (JSON)
                </button>
                <button type="button" className="add-button" onClick={() => setMode(mode === 'upload' ? 'none' : 'upload')}>
                  + Tải tệp đính kèm
                </button>
              </div>
            )}
          </div>

          {mode !== 'none' && (
            <form className="department-form" onSubmit={mode === 'json' ? submitJson : submitUpload}>
              <div className="form-title">
                <strong>{mode === 'json' ? 'Nộp biểu mẫu trực tuyến (tự động tạo phiên bản mới)' : 'Tải lên tệp hồ sơ / minh chứng'}</strong>
                <button type="button" className="form-close" onClick={() => setMode('none')}>×</button>
              </div>
              <div className="form-grid registration-form-grid">
                <label className="wide-field">
                  Loại biểu mẫu
                  <select value={formCode} onChange={(e) => handleFormCodeChange(e.target.value)}>
                    {forms.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.code} — {f.name} {f.processStep ? `(Bước ${f.processStep})` : ''}
                      </option>
                    ))}
                  </select>
                </label>
                {mode === 'upload' && (
                  <label className="wide-field">
                    Chọn tệp tài liệu (PDF, Word, Excel, ZIP — lưu ngoài thư mục public)
                    <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
                  </label>
                )}
                <label className="wide-field">
                  {mode === 'json' ? 'Nội dung biểu mẫu (JSON)' : 'Thông tin ghi chú đính kèm (JSON tùy chọn)'}
                  <textarea className="json-input" value={jsonText} onChange={(e) => setJsonText(e.target.value)} required={mode === 'json'} />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={() => setMode('none')}>Hủy</button>
                <button type="submit" disabled={saving}>{saving ? 'Đang xử lý…' : 'Lưu vào hồ sơ'}</button>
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
                    <th>Tên biểu mẫu / Tệp</th>
                    <th>Phiên bản</th>
                    <th>Người nộp / Thời điểm</th>
                    <th>Trạng thái</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td className="code-cell">{doc.formCode}</td>
                      <td>
                        <strong>{doc.formName}</strong>
                        {doc.fileName && <small className="table-subline">Tệp: {doc.fileName} ({Math.round((doc.fileSize ?? 0) / 1024)} KB)</small>}
                        {doc.content && (
                          <details className="criteria-details">
                            <summary>Xem dữ liệu biểu mẫu</summary>
                            <pre>{JSON.stringify(doc.content, null, 2)}</pre>
                          </details>
                        )}
                      </td>
                      <td>v{doc.version}</td>
                      <td>
                        <span>{doc.uploadedByName}</span>
                        <small className="table-subline">{new Date(doc.createdAt).toLocaleString('vi-VN')}</small>
                      </td>
                      <td>
                        <span className={`type-chip ${doc.status === 'APPROVED' ? 'open-chip' : doc.status === 'REJECTED' ? 'danger-chip' : ''}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td className="row-actions">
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
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {archiveDocs.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <strong className="code-cell">{doc.projectCode}</strong>
                        <small className="table-subline">{doc.departmentCode} · {doc.projectTitle}</small>
                      </td>
                      <td>
                        <strong>{doc.formCode}</strong> — {doc.formName}
                      </td>
                      <td>v{doc.version}</td>
                      <td><span className="type-chip">{doc.status}</span></td>
                      <td>{doc.uploadedByName}</td>
                      <td className="row-actions">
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
                <th>Biểu mẫu</th>
                <th>Bước QT</th>
                <th>Nơi lưu</th>
              </tr>
            </thead>
            <tbody>
              {forms.map((form) => (
                <tr key={form.code}>
                  <td className="code-cell">{form.code}</td>
                  <td>
                    <strong>{form.name}</strong>
                    <small className="table-subline">{form.fullCode}</small>
                    {form.criteria != null && (
                      <details className="criteria-details">
                        <summary>Xem cấu hình tiêu chí chấm</summary>
                        <pre>{JSON.stringify(form.criteria, null, 2)}</pre>
                      </details>
                    )}
                  </td>
                  <td>{form.processStep ?? '—'}</td>
                  <td>{form.storageLocation ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
