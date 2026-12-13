import { useEffect, useState } from 'react'
import { getNotifications } from '../api'
import type { NotificationItem } from '../types'

type Props = {
  token: string
  onNavigate: (page: string) => void
}

export default function NotificationPage({ token, onNavigate }: Props) {
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getNotifications(token)
      .then((data) => {
        if (active) setItems(data)
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách thông báo công việc.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  return (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">NHẮC VIỆC & HOẠT ĐỘNG HỒ SƠ (FR-24)</p>
          <h2>Thông báo xử lý hồ sơ</h2>
          <p className="muted">Các đầu việc cần xử lý theo vai trò của bạn và nhật ký chuyển trạng thái mới nhất.</p>
        </div>
        <span className="count">{items.length} thông báo</span>
      </div>

      {error && <p className="error state-message" role="alert">{error}</p>}
      {loading ? (
        <p className="state-message">Đang tải thông báo…</p>
      ) : items.length === 0 ? (
        <p className="state-message">Hiện tại không có thông báo hay công việc tồn đọng nào.</p>
      ) : (
        <div className="timeline">
          {items.map((item) => (
            <div className="timeline-item notification-row" key={item.id}>
              <div>
                <div className="timeline-head">
                  <span
                    className={`type-chip ${
                      item.severity === 'WARNING' ? 'warn-chip' : item.severity === 'SUCCESS' ? 'open-chip' : ''
                    }`}
                  >
                    {item.category === 'ACTION_REQUIRED'
                      ? 'Cần bạn xử lý'
                      : item.category === 'WORKFLOW_QUEUE'
                        ? 'Hàng đợi nghiệp vụ'
                        : 'Cập nhật trạng thái'}
                  </span>
                  {item.timestamp && (
                    <small className="muted">{new Date(item.timestamp).toLocaleString('vi-VN')}</small>
                  )}
                </div>
                <strong style={{ display: 'block', marginTop: 6 }}>{item.title}</strong>
                <p className="muted" style={{ margin: '4px 0 0' }}>{item.message}</p>
              </div>
              {item.targetPage && (
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => onNavigate(item.targetPage!)}
                >
                  Đi tới xử lý →
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
