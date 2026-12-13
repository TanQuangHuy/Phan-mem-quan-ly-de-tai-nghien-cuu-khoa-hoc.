import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { getRegistrationPeriods, saveRegistrationPeriod, setRegistrationPeriodOpen } from '../api'
import type { RegistrationPeriod, RegistrationPeriodForm } from '../types'

type Props = { token: string; roles: string[] }
const empty: RegistrationPeriodForm = { name: '', academicYear: '', projectLevel: 'CAP_TRUONG', startDate: '', endDate: '', fundingPool: null, contractSigningDays: null, description: '' }

export default function RegistrationPeriodListPage({ token, roles }: Props) {
  const [items, setItems] = useState<RegistrationPeriod[]>([])
  const [form, setForm] = useState<RegistrationPeriodForm | null>(null)
  const [editingId, setEditingId] = useState<number | undefined>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const canManage = roles.includes('QLKH')

  async function reload() {
    setItems(await getRegistrationPeriods(token))
  }

  useEffect(() => {
    let active = true
    getRegistrationPeriods(token).then((data) => { if (active) setItems(data) })
      .catch(() => { if (active) setError('Không tải được các đợt đăng ký. Kiểm tra kết nối và thử lại.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  function startCreate() { setEditingId(undefined); setForm({ ...empty }); setFormError('') }
  function startEdit(item: RegistrationPeriod) {
    setEditingId(item.id)
    setForm({ name: item.name, academicYear: item.academicYear, projectLevel: item.projectLevel, startDate: item.startDate, endDate: item.endDate, fundingPool: item.fundingPool, contractSigningDays: item.contractSigningDays, description: item.description ?? '' })
    setFormError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return
    setSaving(true); setFormError('')
    try {
      await saveRegistrationPeriod(token, form, editingId)
      await reload(); setForm(null)
    } catch (cause) {
      setFormError(axios.isAxiosError(cause) && cause.response?.status === 400
        ? 'Ngày kết thúc phải bằng hoặc sau ngày bắt đầu. Kiểm tra lại các trường bắt buộc.'
        : 'Không lưu được đợt đăng ký. Vui lòng thử lại.')
    } finally { setSaving(false) }
  }

  async function toggle(item: RegistrationPeriod) {
    setError('')
    try { await setRegistrationPeriodOpen(token, item.id, !item.open); await reload() }
    catch { setError('Không cập nhật được trạng thái đợt đăng ký.') }
  }

  return (
    <section className="content-card">
      <div className="section-heading"><div><p className="eyebrow">TỔ CHỨC TIẾP NHẬN ĐỀ XUẤT</p><h2>Đợt đăng ký</h2><p className="muted">Các đợt tiếp nhận đề tài nghiên cứu khoa học.</p></div>
        {canManage && <button className="add-button" onClick={startCreate}>Tạo đợt đăng ký</button>}
      </div>
      {form && <form className="department-form" onSubmit={submit}>
        <div className="form-title"><strong>{editingId ? 'Cập nhật đợt đăng ký' : 'Tạo đợt đăng ký'}</strong><button type="button" className="form-close" onClick={() => setForm(null)} aria-label="Đóng biểu mẫu">×</button></div>
        <div className="form-grid registration-form-grid">
          <label>Tên đợt<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={255} /></label>
          <label>Năm học<input value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} required maxLength={20} placeholder="2026-2027" /></label>
          <label>Cấp đề tài<select value={form.projectLevel} onChange={(e) => setForm({ ...form, projectLevel: e.target.value as RegistrationPeriodForm['projectLevel'] })}><option value="CAP_TRUONG">Cấp trường</option><option value="CAP_SINH_VIEN">Cấp sinh viên</option></select></label>
          <label>Ngày bắt đầu<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></label>
          <label>Ngày kết thúc<input type="date" value={form.endDate} min={form.startDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></label>
          <label>Quỹ kinh phí<input type="number" min="0" step="0.01" value={form.fundingPool ?? ''} onChange={(e) => setForm({ ...form, fundingPool: e.target.value ? Number(e.target.value) : null })} /></label>
          <label>Hạn ký hợp đồng (ngày)<input type="number" min="1" step="1" value={form.contractSigningDays ?? ''} onChange={(e) => setForm({ ...form, contractSigningDays: e.target.value ? Number(e.target.value) : null })} /></label>
          <label className="wide-field">Mô tả<textarea value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        </div>
        {formError && <p className="error" role="alert">{formError}</p>}
        <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setForm(null)}>Hủy</button><button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đợt đăng ký'}</button></div>
      </form>}
      {error && <p className="error state-message" role="alert">{error}</p>}
      {loading && <p className="state-message" role="status">Đang tải các đợt…</p>}
      {!loading && !error && items.length === 0 && <p className="state-message">Chưa có đợt đăng ký.</p>}
      {!loading && items.length > 0 && <div className="table-wrap"><table>
        <thead><tr><th>Tên đợt</th><th>Năm học</th><th>Cấp</th><th>Thời gian</th><th>Trạng thái</th>{canManage && <th></th>}</tr></thead>
        <tbody>{items.map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.academicYear}</td><td>{item.projectLevel === 'CAP_TRUONG' ? 'Cấp trường' : 'Cấp sinh viên'}</td><td>{item.startDate} – {item.endDate}</td><td><span className={`type-chip ${item.open ? 'open-chip' : ''}`}>{item.open ? 'Đang mở' : 'Đã đóng'}</span></td>{canManage && <td className="row-actions"><button className="edit-button" onClick={() => startEdit(item)}>Sửa</button><button className="edit-button" onClick={() => void toggle(item)}>{item.open ? 'Đóng' : 'Mở'}</button></td>}</tr>)}</tbody>
      </table></div>}
    </section>
  )
}
