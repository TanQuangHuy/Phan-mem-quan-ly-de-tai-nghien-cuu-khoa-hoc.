import { useEffect, useState } from 'react'
import { getFormCatalog } from '../api'
import type { FormCatalogEntry } from '../types'

type Props = { token: string }

export default function FormCatalogPage({ token }: Props) {
  const [forms, setForms] = useState<FormCatalogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getFormCatalog(token).then((data) => { if (active) setForms(data) })
      .catch(() => { if (active) setError('Không tải được danh mục biểu mẫu.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  return <section className="content-card">
    <div className="section-heading"><div><p className="eyebrow">HỒ SƠ VÀ BIỂU MẪU</p><h2>Danh mục biểu mẫu</h2><p className="muted">Biểu mẫu và tiêu chí được cấu hình trong cơ sở dữ liệu.</p></div>
      {!loading && !error && <span className="count">{forms.length} biểu mẫu</span>}
    </div>
    {loading && <p className="state-message" role="status">Đang tải danh mục…</p>}
    {error && <p className="error state-message" role="alert">{error}</p>}
    {!loading && !error && forms.length === 0 && <p className="state-message">Danh mục chưa có biểu mẫu.</p>}
    {!loading && forms.length > 0 && <div className="table-wrap"><table><thead><tr><th>Mã</th><th>Biểu mẫu</th><th>Bước</th><th>Nơi lưu</th><th>Lưu trữ</th></tr></thead>
      <tbody>{forms.map((form) => <tr key={form.code}><td className="code-cell">{form.code}</td><td><strong>{form.name}</strong><small className="table-subline">{form.fullCode}</small>{form.criteria != null && <details className="criteria-details"><summary>Xem tiêu chí</summary><pre>{JSON.stringify(form.criteria, null, 2)}</pre></details>}</td><td>{form.processStep ?? '—'}</td><td>{form.storageLocation ?? '—'}</td><td>{form.retentionYears == null ? 'Chưa quy định' : `${form.retentionYears} năm`}</td></tr>)}</tbody>
    </table></div>}
  </section>
}
