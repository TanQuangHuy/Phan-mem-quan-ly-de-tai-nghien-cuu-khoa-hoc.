import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getUsers, saveUser } from '../api'
import { systemRoles, type UserAccount, type UserForm, type SystemRole } from '../types'
import Pagination, { usePagination } from '../../../components/Pagination'

type Props = { token: string }
const empty: UserForm = { username: '', fullName: '', email: '', phone: '', departmentCode: '', degree: '', academicTitle: '', birthYear: null, workplace: '', expertise: '', contactAddress: '', external: false, status: 'ACTIVE', roles: [], password: '' }

export default function UserListPage({ token }: Props) {
  const [items, setItems] = useState<UserAccount[]>([])
  const [form, setForm] = useState<UserForm | null>(null)
  const [editingId, setEditingId] = useState<number | undefined>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const userPage = usePagination(items)

  async function reload() { setItems(await getUsers(token)) }
  useEffect(() => {
    let active = true
    getUsers(token).then((data) => { if (active) setItems(data) })
      .catch((cause: unknown) => { if (active) setError(axios.isAxiosError(cause) && cause.response?.status === 403 ? 'Tài khoản không có quyền quản lý người dùng.' : 'Không tải được danh sách người dùng.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  function edit(user?: UserAccount) {
    setEditingId(user?.id)
    setForm(user ? { ...user, roles: [...user.roles], password: '' } : { ...empty })
    setFormError('')
  }

  function toggleRole(role: SystemRole) {
    if (!form) return
    const roles = form.roles.includes(role) ? form.roles.filter((item) => item !== role) : [...form.roles, role]
    setForm({ ...form, roles })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    if (form.roles.length === 0) { setFormError('Chọn ít nhất một vai trò hệ thống.'); return }
    setSaving(true); setFormError('')
    try {
      await saveUser(token, { ...form, username: form.username.trim(), fullName: form.fullName.trim(), email: form.email.trim() }, editingId)
      await reload(); setForm(null)
    } catch (cause) {
      if (axios.isAxiosError(cause) && cause.response?.status === 409) setFormError('Tên đăng nhập, email hoặc đơn vị đang bị trùng/không hợp lệ.')
      else if (axios.isAxiosError(cause) && cause.response?.status === 400) setFormError('Kiểm tra lại email, mật khẩu và các trường bắt buộc.')
      else setFormError('Không lưu được tài khoản. Vui lòng thử lại.')
    } finally { setSaving(false) }
  }

  return <section className="content-card">
    <div className="section-heading"><div><p className="eyebrow">QUẢN TRỊ HỆ THỐNG</p><h2>Người dùng</h2><p className="muted">Tài khoản, thông tin hồ sơ và vai trò hệ thống.</p></div>
      <button className="add-button" onClick={() => edit()}>Tạo tài khoản</button>
    </div>
    {form && <form className="department-form" onSubmit={submit}>
      <div className="form-title"><strong>{editingId ? 'Cập nhật tài khoản' : 'Tạo tài khoản'}</strong><button type="button" className="form-close" onClick={() => setForm(null)} aria-label="Đóng biểu mẫu">×</button></div>
      <div className="form-grid registration-form-grid user-form-grid">
        <label>Tên đăng nhập<input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required maxLength={50} readOnly={Boolean(editingId)} /></label>
        <label>Họ và tên<input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required maxLength={100} /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={100} /></label>
        {!editingId && <label>Mật khẩu khởi tạo<input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required maxLength={128} /></label>}
        {editingId && <label>Mật khẩu mới (để trống nếu giữ nguyên)<input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} maxLength={128} /></label>}
        <label>Số điện thoại<input value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={20} /></label>
        <label>Mã đơn vị<input value={form.departmentCode ?? ''} onChange={(e) => setForm({ ...form, departmentCode: e.target.value })} maxLength={20} /></label>
        <label>Học vị<input value={form.degree ?? ''} onChange={(e) => setForm({ ...form, degree: e.target.value })} maxLength={50} /></label>
        <label>Chức danh khoa học<input value={form.academicTitle ?? ''} onChange={(e) => setForm({ ...form, academicTitle: e.target.value })} maxLength={50} /></label>
        <label>Năm sinh<input type="number" value={form.birthYear ?? ''} onChange={(e) => setForm({ ...form, birthYear: e.target.value ? Number(e.target.value) : null })} /></label>
        <label>Đơn vị công tác<input value={form.workplace ?? ''} onChange={(e) => setForm({ ...form, workplace: e.target.value })} maxLength={255} /></label>
        <label>Chuyên môn<input value={form.expertise ?? ''} onChange={(e) => setForm({ ...form, expertise: e.target.value })} maxLength={255} /></label>
        <label>Địa chỉ liên hệ<input value={form.contactAddress ?? ''} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} maxLength={255} /></label>
        <label>Trạng thái<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as UserForm['status'] })}><option value="ACTIVE">Đang hoạt động</option><option value="INACTIVE">Ngừng hoạt động</option></select></label>
        <label className="checkbox-label"><input type="checkbox" checked={form.external} onChange={(e) => setForm({ ...form, external: e.target.checked })} /> Người ngoài trường</label>
      </div>
      <fieldset className="role-fieldset"><legend>Vai trò hệ thống</legend><div className="role-options">{systemRoles.map((role) => <label key={role}><input type="checkbox" checked={form.roles.includes(role)} onChange={() => toggleRole(role)} />{role}</label>)}</div></fieldset>
      {formError && <p className="error" role="alert">{formError}</p>}
      <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button><button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu tài khoản'}</button></div>
    </form>}
    {error && <p className="error state-message" role="alert">{error}</p>}
    {loading && <p className="state-message" role="status">Đang tải người dùng…</p>}
    {!loading && !error && items.length === 0 && <p className="state-message">Chưa có tài khoản.</p>}
    {!loading && items.length > 0 && <div className="table-wrap"><table><thead><tr><th>Người dùng</th><th>Đơn vị</th><th>Vai trò</th><th>Trạng thái</th><th></th></tr></thead>
      <tbody>{userPage.paginatedItems.map((user) => <tr key={user.id}><td><strong>{user.fullName}</strong><small className="table-subline">{user.username} · {user.email}</small></td><td>{user.departmentCode ?? '—'}</td><td>{user.roles.join(', ') || '—'}</td><td><span className={`type-chip ${user.status === 'ACTIVE' ? 'open-chip' : ''}`}>{user.status === 'ACTIVE' ? 'Hoạt động' : 'Ngừng'}</span></td><td className="action-cell"><button className="edit-button" onClick={() => edit(user)}>Sửa</button></td></tr>)}</tbody>
    </table><Pagination page={userPage.page} pageSize={userPage.pageSize} totalItems={items.length} onPageChange={userPage.setPage} onPageSizeChange={userPage.setPageSize} /></div>}
  </section>
}
