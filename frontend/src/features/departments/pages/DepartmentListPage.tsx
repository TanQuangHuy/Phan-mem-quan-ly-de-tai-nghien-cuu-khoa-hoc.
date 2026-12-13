import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getDepartments, saveDepartment, type DepartmentForm } from '../api'
import type { Department } from '../types'

type Props = { token: string; roles: string[] }

const emptyForm: DepartmentForm = { code: '', name: '', type: 'KHOA' }

export default function DepartmentListPage({ token, roles }: Props) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [canManage] = useState(roles.includes('ADMIN') || roles.includes('QLKH'))
  const [form, setForm] = useState<DepartmentForm | null>(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getDepartments(token)
      .then((items) => { if (active) setDepartments(items) })
      .catch((cause: unknown) => {
        if (!active) return
        if (axios.isAxiosError(cause) && cause.response?.status === 401) {
          setError('Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.')
        } else {
          setError('Không tải được danh sách đơn vị. Hãy kiểm tra máy chủ và thử lại.')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    setSaving(true)
    setFormError('')
    try {
      await saveDepartment(token, { ...form, code: form.code.trim(), name: form.name.trim() }, departments.some((item) => item.code === form.code))
      setDepartments(await getDepartments(token))
      setForm(null)
    } catch (cause) {
      if (axios.isAxiosError(cause) && cause.response?.status === 409) setFormError('Mã đơn vị đã được sử dụng.')
      else if (axios.isAxiosError(cause) && cause.response?.status === 403) setFormError('Tài khoản không có quyền quản lý đơn vị.')
      else setFormError('Không lưu được đơn vị. Hãy kiểm tra dữ liệu và thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">DANH MỤC TỔ CHỨC</p>
          <h2>Đơn vị</h2>
          <p className="muted">Các khoa, phòng và trung tâm trong hệ thống.</p>
        </div>
        {!loading && !error && <div className="heading-actions"><span className="count">{departments.length} đơn vị</span>
          {canManage && <button className="add-button" onClick={() => { setForm({ ...emptyForm }); setFormError('') }}>Thêm đơn vị</button>}
        </div>}
      </div>
      {form && (
        <form className="department-form" onSubmit={submitForm}>
          <div className="form-title"><strong>{departments.some((item) => item.code === form.code) ? 'Cập nhật đơn vị' : 'Thêm đơn vị'}</strong>
            <button type="button" className="form-close" onClick={() => setForm(null)} aria-label="Đóng biểu mẫu">×</button>
          </div>
          <div className="form-grid">
            <label>Mã đơn vị<input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required maxLength={20} readOnly={departments.some((item) => item.code === form.code)} /></label>
            <label>Tên đơn vị<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={255} /></label>
            <label>Loại đơn vị<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as DepartmentForm['type'] })}>
              <option value="KHOA">Khoa</option><option value="PHONG">Phòng</option><option value="TRUNG_TAM">Trung tâm</option>
            </select></label>
          </div>
          {formError && <p className="error" role="alert">{formError}</p>}
          <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button><button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đơn vị'}</button></div>
        </form>
      )}
      {loading && <p className="state-message" role="status">Đang tải danh sách…</p>}
      {!loading && error && <p className="error state-message" role="alert">{error}</p>}
      {!loading && !error && departments.length === 0 && <p className="state-message">Chưa có đơn vị nào.</p>}
      {!loading && !error && departments.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Mã đơn vị</th><th>Tên đơn vị</th><th>Loại</th>{canManage && <th></th>}</tr></thead>
            <tbody>{departments.map((department) => (
              <tr key={department.code}>
                <td className="code-cell">{department.code}</td>
                <td>{department.name}</td>
                <td><span className="type-chip">{typeLabel(department.type)}</span></td>
                {canManage && <td className="action-cell"><button className="edit-button" onClick={() => { setForm({ ...department }); setFormError('') }}>Sửa</button></td>}
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function typeLabel(type: Department['type']) {
  switch (type) {
    case 'KHOA': return 'Khoa'
    case 'PHONG': return 'Phòng'
    case 'TRUNG_TAM': return 'Trung tâm'
  }
}
