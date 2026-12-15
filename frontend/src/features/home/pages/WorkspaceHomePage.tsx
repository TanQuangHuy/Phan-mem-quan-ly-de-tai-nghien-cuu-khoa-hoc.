import { useEffect, useState } from 'react'
import { getNotifications } from '../../notifications/api'
import type { NotificationItem } from '../../notifications/types'
import { getReportOverview } from '../../reports/api'
import type { ReportOverview } from '../../reports/types'
import { getProjects } from '../../research-projects/api'
import ProjectStatusBadge from '../../research-projects/components/ProjectStatusBadge'
import type { ResearchProject } from '../../research-projects/types'
import { CURATED_FEATURED_PROJECTS } from '../api'
import { formatCurrency, GRADE_LABELS, ROLE_LABELS } from '../../../utils/labels'

type Props = {
  token: string
  fullName: string
  roles: string[]
  onNavigate: (page: string) => void
}

type FeatureCard = {
  key: string
  icon: string
  stepTag: string
  title: string
  desc: string
  visible: (roles: string[]) => boolean
}

const FEATURE_CARDS: FeatureCard[] = [
  {
    key: 'registration-periods',
    icon: '◷',
    stepTag: 'Bước 1',
    title: 'Đợt đăng ký đề tài',
    desc: 'Xem thông báo kế hoạch KH&CN, đóng/mở đợt và định mức quỹ kinh phí phân bổ.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH'].includes(role)),
  },
  {
    key: 'projects',
    icon: '⌕',
    stepTag: 'Bước 1–14',
    title: 'Quản lý Đề tài NCKH',
    desc: 'Tạo đề xuất BM01, nộp thuyết minh BM24, sơ loại, triển khai, nghiệm thu, quyết toán & lưu trữ.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'BGH', 'KH_TC', 'BCN_KHOA', 'GIANG_VIEN', 'CHU_NHIEM', 'THANH_VIEN', 'SINH_VIEN'].includes(role)),
  },
  {
    key: 'documents',
    icon: '▤',
    stepTag: '25 Biểu mẫu',
    title: 'Hồ sơ & Kho biểu mẫu',
    desc: 'Quản lý phiên bản biểu mẫu BM01–BM25, tải tệp đính kèm, duyệt hồ sơ và tra cứu kho lưu trữ.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'BCN_KHOA', 'HOI_DONG', 'GIANG_VIEN', 'CHU_NHIEM', 'THANH_VIEN', 'SINH_VIEN'].includes(role)),
  },
  {
    key: 'councils',
    icon: '⚖',
    stepTag: 'Bước 4, 5, 11, 12',
    title: 'Hội đồng & Biên bản',
    desc: 'Thành lập hội đồng danh mục, tuyển chọn, nghiệm thu, thanh lý và chốt biên bản BM05/07/16/19.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'BCN_KHOA', 'HOI_DONG'].includes(role)),
  },
  {
    key: 'assessments',
    icon: '✎',
    stepTag: 'Hội đồng chấm',
    title: 'Phiếu chấm của tôi',
    desc: 'Chấm điểm trực tuyến theo bộ tiêu chí động BM04, BM06, BM14, BM15, BM18 được phân công.',
    visible: (r) => r.includes('HOI_DONG'),
  },
  {
    key: 'decisions',
    icon: '§',
    stepTag: 'Bước 6',
    title: 'Quyết định & Kinh phí',
    desc: 'Ban hành quyết định giao nhiệm vụ (BM21), quyết định thành lập hội đồng và cấp kinh phí.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'BGH', 'KH_TC'].includes(role)),
  },
  {
    key: 'contracts',
    icon: '✒',
    stepTag: 'Bước 7',
    title: 'Hợp đồng & Tạm ứng',
    desc: 'Lập và ký hợp đồng thực hiện đề tài (BM22), theo dõi tạm ứng, số dư còn lại và thanh lý.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'KH_TC', 'GIANG_VIEN', 'CHU_NHIEM', 'THANH_VIEN'].includes(role)),
  },
  {
    key: 'progress',
    icon: '📈',
    stepTag: 'Bước 9',
    title: 'Báo cáo tiến độ',
    desc: 'Nộp báo cáo tình hình thực hiện (BM09) và lập biên bản đoàn kiểm tra định kỳ (BM10).',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'BCN_KHOA', 'GIANG_VIEN', 'CHU_NHIEM', 'THANH_VIEN'].includes(role)),
  },
  {
    key: 'adjustments',
    icon: '⇄',
    stepTag: 'Bước 8–9',
    title: 'Điều chỉnh & Gia hạn',
    desc: 'Gửi và phê duyệt đề nghị điều chỉnh thuyết minh (BM08), xin gia hạn tiến độ hoặc dừng đề tài.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'GIANG_VIEN', 'CHU_NHIEM'].includes(role)),
  },
  {
    key: 'reports',
    icon: '📊',
    stepTag: 'Báo cáo & Audit',
    title: 'Thống kê & Nhật ký',
    desc: 'Tổng hợp chỉ tiêu NCKH, kinh phí toàn trường/khoa và truy vết lịch sử thao tác hệ thống.',
    visible: (r) => r.some((role) => ['ADMIN', 'QLKH', 'BGH', 'KH_TC', 'BCN_KHOA'].includes(role)),
  },
  {
    key: 'departments',
    icon: '▦',
    stepTag: 'Danh mục',
    title: 'Khoa / Phòng / Trung tâm',
    desc: 'Quản lý danh mục đơn vị chuyên môn và phòng ban chức năng trong Nhà trường.',
    visible: (r) => r.includes('ADMIN') || r.includes('QLKH'),
  },
  {
    key: 'users',
    icon: '♙',
    stepTag: 'Quản trị',
    title: 'Tài khoản & Phân quyền',
    desc: 'Cấp phát tài khoản, gán 10 vai trò nghiệp vụ và quản lý chuyên gia phản biện ngoài trường.',
    visible: (r) => r.includes('ADMIN'),
  },
  {
    key: 'configuration',
    icon: '⚙',
    stepTag: 'Quản trị',
    title: 'Cấu hình hệ thống',
    desc: 'Thiết lập ngưỡng điểm xét duyệt, độ lệch phiếu chấm, tỷ lệ tạm ứng và hạn ký hợp đồng.',
    visible: (r) => r.includes('ADMIN'),
  },
]

export default function WorkspaceHomePage({ token, fullName, roles, onNavigate }: Props) {
  const [overview, setOverview] = useState<ReportOverview | null>(null)
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      getReportOverview(token).catch(() => null),
      getProjects(token).catch(() => []),
      getNotifications(token).catch(() => []),
    ])
      .then(([ov, prj, noti]) => {
        if (!active) return
        setOverview(ov)
        setProjects(prj)
        setNotifications(noti)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const pendingActions = notifications.filter((n) => n.category !== 'ACTIVITY').slice(0, 5)
  const visibleFeatures = FEATURE_CARDS.filter((c) => c.visible(roles))
  const primaryRole = roles.find((role) => role !== 'ADMIN') ?? roles[0]
  const workspaceName = ROLE_LABELS[primaryRole] ?? 'Không gian làm việc'

  return (
    <div className="ws-home">
      {/* Welcome Banner */}
      <section className="ws-hero-card">
        <div className="ws-hero-main">
          <div>
            <p className="ws-hero-eyebrow">KHÔNG GIAN LÀM VIỆC · {workspaceName.toLocaleUpperCase('vi-VN')}</p>
            <h2>Xin chào, {fullName}</h2>
            <p className="ws-hero-sub">
              Các chức năng bên dưới được sắp xếp theo nhiệm vụ của {workspaceName}.
            </p>
            <div className="ws-role-pills">
              {roles.map((r) => (
                <span className="ws-role-pill" key={r}>
                  {r} · {ROLE_LABELS[r] ?? r}
                </span>
              ))}
            </div>
          </div>

          <div className="ws-hero-actions">
            <button type="button" className="ws-btn-white" onClick={() => onNavigate('projects')}>
              Quản lý Đề tài NCKH →
            </button>
          </div>
        </div>
      </section>

      {/* Live KPI Summary */}
      {overview && (
        <div className="kpi-grid ws-kpi-grid">
          <div className="kpi-card">
            <span>Đề tài trong phạm vi quản lý</span>
            <strong>{overview.totalProjects}</strong>
            <small>Đang triển khai: {overview.inProgressProjects} đề tài</small>
          </div>
          <div className="kpi-card">
            <span>Hoàn tất / Đã quyết toán</span>
            <strong>
              {overview.completedProjects} / {overview.settledProjects}
            </strong>
            <small>Đã đóng hồ sơ lưu trữ: {overview.archivedProjects}</small>
          </div>
          <div className="kpi-card">
            <span>Tổng kinh phí được giao</span>
            <strong>{formatCurrency(overview.totalAssignedBudget)}</strong>
            <small>Tạm ứng HĐ: {formatCurrency(overview.totalAdvanceBudget)}</small>
          </div>
        </div>
      )}

      {/* Pending Action Alerts */}
      {pendingActions.length > 0 && (
        <section className="content-card ws-block">
          <div className="section-heading" style={{ marginBottom: 14 }}>
            <div>
              <p className="eyebrow">CÔNG VIỆC CẦN XỬ LÝ</p>
              <h2>Nhắc việc theo vai trò của bạn ({pendingActions.length})</h2>
            </div>
            <button type="button" className="edit-button" onClick={() => onNavigate('notifications')}>
              Xem tất cả thông báo →
            </button>
          </div>
          <div className="timeline">
            {pendingActions.map((item) => (
              <div className="timeline-item notification-row" key={item.id}>
                <div>
                  <span className={`type-chip ${item.severity === 'WARNING' ? 'warn-chip' : 'open-chip'}`}>
                    {item.category === 'ACTION_REQUIRED' ? 'Cần bạn xử lý' : 'Hàng đợi đơn vị'}
                  </span>
                  <strong style={{ display: 'block', marginTop: 6 }}>{item.title}</strong>
                  <p className="muted" style={{ margin: '3px 0 0', fontSize: 13 }}>{item.message}</p>
                </div>
                {item.targetPage && (
                  <button type="button" className="add-button" onClick={() => onNavigate(item.targetPage!)}>
                    Xử lý ngay →
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Role-specific module shortcuts */}
      <section className="content-card ws-block">
        <div className="section-heading" style={{ marginBottom: 16 }}>
          <div>
            <p className="eyebrow">LỐI TẮT NGHIỆP VỤ</p>
            <h2>Việc của {workspaceName}</h2>
            <p className="muted">Chọn một nghiệp vụ để bắt đầu.</p>
          </div>
          <span className="count">{visibleFeatures.length} phân hệ</span>
        </div>

        <div className="ws-launchpad-grid">
          {visibleFeatures.map((card) => (
            <button
              key={card.key}
              type="button"
              className="ws-feature-card"
              onClick={() => onNavigate(card.key)}
            >
              <div className="ws-feature-top">
                <span className="ws-feature-icon" aria-hidden="true">{card.icon}</span>
                <span className="type-chip">{card.stepTag}</span>
              </div>
              <strong>{card.title}</strong>
              <p>{card.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Active Dossiers + Featured Reference Projects */}
      <section className="content-card ws-block">
        <div className="section-heading" style={{ marginBottom: 14 }}>
          <div>
            <p className="eyebrow">HỒ SƠ ĐỀ TÀI</p>
            <h2>{projects.length > 0 ? 'Đề tài gần đây trong hệ thống' : 'Đề tài nổi bật tiêu biểu'}</h2>
          </div>
          <button type="button" className="add-button" onClick={() => onNavigate('projects')}>
            Mở danh sách Đề tài →
          </button>
        </div>

        {loading ? (
          <p className="muted">Đang tải dữ liệu đề tài…</p>
        ) : projects.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã / Tên đề tài</th>
                  <th>Chủ nhiệm / Đơn vị</th>
                  <th>Kinh phí</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {projects.slice(0, 5).map((p) => (
                  <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => onNavigate('projects')}>
                    <td>
                      <strong className="code-cell">{p.code}</strong>
                      <small className="table-subline">{p.title}</small>
                    </td>
                    <td>
                      <strong>{p.principalInvestigatorName || `#${p.principalInvestigatorId}`}</strong>
                      <small className="table-subline">{p.departmentCode} · {p.researchField}</small>
                    </td>
                    <td>{formatCurrency(p.assignedBudget ?? p.proposedBudget)}</td>
                    <td><ProjectStatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="pub-featured-grid">
            {CURATED_FEATURED_PROJECTS.slice(0, 3).map((item) => (
              <article className="pub-project-card" key={item.id}>
                <div className="pub-card-top">
                  <span className="code-cell">{item.code}</span>
                  {item.acceptanceGrade && (
                    <span className="type-chip open-chip">
                      ★ {GRADE_LABELS[item.acceptanceGrade] ?? item.acceptanceGrade}
                    </span>
                  )}
                </div>
                <h3>{item.title}</h3>
                <p className="pub-card-summary">{item.objectives}</p>
                <div className="pub-card-footer">
                  <span className="muted" style={{ fontSize: 12 }}>{item.principalInvestigatorName} · {item.departmentName}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
