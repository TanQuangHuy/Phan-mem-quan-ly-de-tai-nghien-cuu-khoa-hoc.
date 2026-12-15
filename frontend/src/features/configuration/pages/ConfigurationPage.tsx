import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { deleteConfiguration, getConfigurations, saveConfiguration } from '../api'
import type { SystemConfiguration } from '../types'
import { useActionDialog } from '../../../components/ActionDialog'

export default function ConfigurationPage({ token }: { token: string }) {
  const actionDialog = useActionDialog()
  const [items, setItems] = useState<SystemConfiguration[]>([])
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')
  const [description, setDescription] = useState('')
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function reload() { setItems(await getConfigurations(token)) }
  useEffect(() => { let live = true; getConfigurations(token).then((result) => { if (live) setItems(result) }).catch(() => { if (live) setError('Không tải được cấu hình hệ thống.') }); return () => { live = false } }, [token])
  function edit(item?: SystemConfiguration) { setEditingKey(item?.key ?? null); setKey(item?.key ?? ''); setValue(item?.value ?? ''); setDescription(item?.description ?? ''); setError('') }
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { await saveConfiguration(token, { key: key.trim(), value, description: description.trim() || null }); await reload(); edit() }
    catch (cause) { setError(axios.isAxiosError(cause) && cause.response?.status === 403 ? 'Bạn không có quyền quản trị cấu hình.' : 'Không lưu được cấu hình; hãy kiểm tra dữ liệu và thử lại.') }
    finally { setBusy(false) }
  }
  async function remove(item: SystemConfiguration) {
    if (!(await actionDialog.confirm({ title: 'Xóa cấu hình', message: `Bạn có chắc muốn xóa cấu hình “${item.key}”?`, confirmLabel: 'Xóa cấu hình', danger: true }))) return
    try { await deleteConfiguration(token, item.key); await reload() } catch { setError('Không xóa được cấu hình.') }
  }
  return <section className="content-card"><div className="section-heading"><div><p className="eyebrow">QUẢN TRỊ HỆ THỐNG</p><h2>Cấu hình hệ thống</h2><p className="muted">Các giá trị cấu hình lưu trong cơ sở dữ liệu.</p></div><button className="add-button" onClick={() => edit()}>Thêm cấu hình</button></div>
    {error && <p className="error" role="alert">{error}</p>}
    <form className="department-form" onSubmit={submit}><div className="form-grid registration-form-grid"><label>Khóa cấu hình<input value={key} onChange={(e) => setKey(e.target.value)} required maxLength={100} readOnly={editingKey !== null} /></label><label>Giá trị<input value={value} onChange={(e) => setValue(e.target.value)} required maxLength={500} /></label><label>Mô tả<input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={255} /></label></div><div className="form-actions">{editingKey !== null && <button type="button" className="cancel-button" onClick={() => edit()}>Hủy sửa</button>}<button type="submit" disabled={busy}>{busy ? 'Đang lưu…' : editingKey ? 'Cập nhật' : 'Lưu cấu hình'}</button></div></form>
    {!items.length ? <p className="state-message">Chưa có cấu hình.</p> : <div className="table-wrap"><table><thead><tr><th>Khóa</th><th>Giá trị</th><th>Mô tả</th><th></th></tr></thead><tbody>{items.map((item) => <tr key={item.key}><td><strong>{item.key}</strong></td><td>{item.value}</td><td>{item.description ?? '—'}</td><td className="row-actions"><button className="edit-button" onClick={() => edit(item)}>Sửa</button><button className="edit-button" onClick={() => void remove(item)}>Xóa</button></td></tr>)}</tbody></table></div>}
    {actionDialog.dialog}
  </section>
}
