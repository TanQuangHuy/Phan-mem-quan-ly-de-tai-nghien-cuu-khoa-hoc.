import { useEffect } from 'react'

export type InformationRow = { label: string; value: string }

type Props = {
  title: string
  subtitle?: string
  rows: InformationRow[]
  onClose: () => void
}

export default function InformationDialog({ title, subtitle, rows, onClose }: Props) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="action-dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="information-dialog" role="dialog" aria-modal="true" aria-labelledby="information-dialog-title">
        <header className="information-dialog-header">
          <div>
            <p className="eyebrow">CHI TIẾT HỒ SƠ</p>
            <h2 id="information-dialog-title">{title}</h2>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          <button type="button" className="form-close" onClick={onClose} aria-label="Đóng">×</button>
        </header>
        <div className="information-dialog-body">
          {rows.map((row, index) => (
            <article className="information-dialog-row" key={`${row.label}-${index}`}>
              <strong>{row.label}</strong>
              <p>{row.value || '—'}</p>
            </article>
          ))}
        </div>
        <footer className="information-dialog-footer">
          <span>{rows.length} mục thông tin</span>
          <button type="button" className="add-button" onClick={onClose}>Đóng</button>
        </footer>
      </section>
    </div>
  )
}
