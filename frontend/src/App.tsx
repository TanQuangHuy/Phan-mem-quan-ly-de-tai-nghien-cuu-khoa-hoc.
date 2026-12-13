import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import { login } from './features/auth/api'
import type { LoginResponse } from './features/auth/types'
import DepartmentListPage from './features/departments/pages/DepartmentListPage'
import RegistrationPeriodListPage from './features/registration-periods/pages/RegistrationPeriodListPage'
import UserListPage from './features/users/pages/UserListPage'
import ProjectListPage from './features/research-projects/pages/ProjectListPage'
import ProjectDocumentsPage from './features/documents/pages/ProjectDocumentsPage'
import DecisionListPage from './features/decisions/pages/DecisionListPage'
import ContractListPage from './features/contracts/pages/ContractListPage'
import CouncilListPage from './features/councils/pages/CouncilListPage'
import AssessmentPage from './features/assessments/pages/AssessmentPage'
import ProgressReportPage from './features/progress-reports/pages/ProgressReportPage'
import AdjustmentRequestPage from './features/adjustment-requests/pages/AdjustmentRequestPage'
import NotificationPage from './features/notifications/pages/NotificationPage'
import ReportsAndAuditPage from './features/reports/pages/ReportsAndAuditPage'
import ConfigurationPage from './features/configuration/pages/ConfigurationPage'
import { ROLE_LABELS } from './utils/labels'

type PageKey =
  | 'notifications'
  | 'registration-periods'
  | 'projects'
  | 'documents'
  | 'councils'
  | 'assessments'
  | 'decisions'
  | 'contracts'
  | 'progress'
  | 'adjustments'
  | 'reports'
  | 'departments'
  | 'users'
  | 'configuration'
  | 'account'

const DEMO_PRESETS: Record<string, string[]> = {
  'Toàn quyền thử nghiệm': ['ADMIN', 'QLKH', 'BGH', 'KH_TC', 'BCN_KHOA', 'HOI_DONG', 'GIANG_VIEN', 'CHU_NHIEM'],
  'P. QLKH & HTQT': ['QLKH'],
  'Ban Giám hiệu (BGH)': ['BGH'],
  'BCN Khoa': ['BCN_KHOA', 'GIANG_VIEN'],
  'Chủ nhiệm / Giảng viên': ['GIANG_VIEN', 'CHU_NHIEM'],
  'Thành viên Hội đồng': ['HOI_DONG', 'GIANG_VIEN'],
  'P. Kế hoạch – Tài chính': ['KH_TC'],
  'Quản trị hệ thống (ADMIN)': ['ADMIN'],
}

export default function App() {
  const [session, setSession] = useState<LoginResponse | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [activePage, setActivePage] = useState<PageKey>('projects')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (username.trim() === 'demo' && password === 'demo') {
        setSession({
          accessToken: 'local-demo-token',
          tokenType: 'Bearer',
          expiresIn: 86400,
          userId: 1,
          username: 'demo',
          fullName: 'TS. Nguyễn Minh Anh',
          roles: DEMO_PRESETS['Toàn quyền thử nghiệm'],
        })
        setActivePage('projects')
      } else {
        const loggedIn = await login(username.trim(), password)
        setSession(loggedIn)
        setActivePage(loggedIn.roles.includes('ADMIN') && loggedIn.roles.length === 1 ? 'users' : 'projects')
      }
      setPassword('')
    } catch (cause) {
      if (axios.isAxiosError(cause) && cause.response?.status === 401) {
        setError('Tên đăng nhập hoặc mật khẩu không đúng.')
      } else {
        setError('Không thể kết nối máy chủ. Hãy kiểm tra backend và thử lại.')
      }
    } finally {
      setBusy(false)
    }
  }

  function navigateTo(page: string) {
    setActivePage(page as PageKey)
  }

  if (session) {
    const isDemo = session.accessToken === 'local-demo-token'
    return (
      <main className="app-shell">
        <header className="topbar">
          <a
            className="brand"
            href="#home"
            onClick={(event) => {
              event.preventDefault()
              setActivePage('account')
            }}
          >
            <span className="brand-mark" aria-hidden="true">NCKH</span>
            <span>
              <strong>Hệ thống Quản lý Đề tài NCKH</strong>
              <small>Trường ĐH Sư phạm Kỹ thuật – Đại học Đà Nẵng</small>
            </span>
          </a>
          <div className="account-menu">
            {isDemo && (
              <select
                className="demo-role-switcher"
                aria-label="Chuyển góc nhìn vai trò Demo"
                onChange={(e) => {
                  const nextRoles = DEMO_PRESETS[e.target.value]
                  if (nextRoles) setSession({ ...session, roles: nextRoles })
                }}
              >
                {Object.keys(DEMO_PRESETS).map((label) => (
                  <option key={label} value={label}>Demo: {label}</option>
                ))}
              </select>
            )}
            <span className="account-name">{session.fullName}</span>
            <button className="signout-button" onClick={() => setSession(null)}>Đăng xuất</button>
          </div>
        </header>
        <div className="workspace">
          <aside className="sidebar" aria-label="Điều hướng chính">
            <p className="nav-label">NGHIỆP VỤ NCKH</p>
            <button className={`nav-item ${activePage === 'notifications' ? 'selected' : ''}`} onClick={() => setActivePage('notifications')}>
              <span aria-hidden="true">🔔</span> Thông báo & Nhắc việc
            </button>
            <button className={`nav-item ${activePage === 'registration-periods' ? 'selected' : ''}`} onClick={() => setActivePage('registration-periods')}>
              <span aria-hidden="true">◷</span> Đợt đăng ký (B1)
            </button>
            <button className={`nav-item ${activePage === 'projects' ? 'selected' : ''}`} onClick={() => setActivePage('projects')}>
              <span aria-hidden="true">⌕</span> Đề tài NCKH
            </button>
            <button className={`nav-item ${activePage === 'documents' ? 'selected' : ''}`} onClick={() => setActivePage('documents')}>
              <span aria-hidden="true">▤</span> Hồ sơ & Biểu mẫu
            </button>
            <button className={`nav-item ${activePage === 'councils' ? 'selected' : ''}`} onClick={() => setActivePage('councils')}>
              <span aria-hidden="true">⚖</span> Hội đồng xét duyệt
            </button>
            <button className={`nav-item ${activePage === 'assessments' ? 'selected' : ''}`} onClick={() => setActivePage('assessments')}>
              <span aria-hidden="true">✎</span> Phiếu chấm của tôi
            </button>
            <button className={`nav-item ${activePage === 'decisions' ? 'selected' : ''}`} onClick={() => setActivePage('decisions')}>
              <span aria-hidden="true">§</span> Quyết định & Kinh phí
            </button>
            <button className={`nav-item ${activePage === 'contracts' ? 'selected' : ''}`} onClick={() => setActivePage('contracts')}>
              <span aria-hidden="true">✒</span> Hợp đồng (BM22)
            </button>
            <button className={`nav-item ${activePage === 'progress' ? 'selected' : ''}`} onClick={() => setActivePage('progress')}>
              <span aria-hidden="true">📈</span> Báo cáo tiến độ
            </button>
            <button className={`nav-item ${activePage === 'adjustments' ? 'selected' : ''}`} onClick={() => setActivePage('adjustments')}>
              <span aria-hidden="true">⇄</span> Điều chỉnh & Gia hạn
            </button>
            <button className={`nav-item ${activePage === 'reports' ? 'selected' : ''}`} onClick={() => setActivePage('reports')}>
              <span aria-hidden="true">📊</span> Thống kê & Nhật ký
            </button>

            <p className="nav-label account-label">DANH MỤC & HỆ THỐNG</p>
            <button className={`nav-item ${activePage === 'departments' ? 'selected' : ''}`} onClick={() => setActivePage('departments')}>
              <span aria-hidden="true">▦</span> Khoa / Đơn vị
            </button>
            {session.roles.includes('ADMIN') && (
              <>
                <button className={`nav-item ${activePage === 'users' ? 'selected' : ''}`} onClick={() => setActivePage('users')}>
                  <span aria-hidden="true">♙</span> Người dùng
                </button>
                <button className={`nav-item ${activePage === 'configuration' ? 'selected' : ''}`} onClick={() => setActivePage('configuration')}>
                  <span aria-hidden="true">⚙</span> Cấu hình hệ thống
                </button>
              </>
            )}

            <div className="role-list" aria-label="Vai trò tài khoản">
              {session.roles.map((role) => (
                <span className="role" key={role} title={ROLE_LABELS[role] ?? role}>{role}</span>
              ))}
            </div>
          </aside>

          <div className="page-content">
            {activePage === 'notifications' ? (
              <NotificationPage token={session.accessToken} onNavigate={navigateTo} />
            ) : activePage === 'registration-periods' ? (
              <RegistrationPeriodListPage token={session.accessToken} roles={session.roles} />
            ) : activePage === 'projects' ? (
              <ProjectListPage token={session.accessToken} roles={session.roles} userId={session.userId} onNavigate={navigateTo} />
            ) : activePage === 'documents' ? (
              <ProjectDocumentsPage token={session.accessToken} roles={session.roles} />
            ) : activePage === 'councils' ? (
              <CouncilListPage token={session.accessToken} roles={session.roles} userId={session.userId} />
            ) : activePage === 'assessments' ? (
              <AssessmentPage token={session.accessToken} />
            ) : activePage === 'decisions' ? (
              <DecisionListPage token={session.accessToken} roles={session.roles} />
            ) : activePage === 'contracts' ? (
              <ContractListPage token={session.accessToken} roles={session.roles} userId={session.userId} />
            ) : activePage === 'progress' ? (
              <ProgressReportPage token={session.accessToken} roles={session.roles} userId={session.userId} />
            ) : activePage === 'adjustments' ? (
              <AdjustmentRequestPage token={session.accessToken} roles={session.roles} userId={session.userId} />
            ) : activePage === 'reports' ? (
              <ReportsAndAuditPage token={session.accessToken} roles={session.roles} />
            ) : activePage === 'departments' ? (
              <DepartmentListPage token={session.accessToken} roles={session.roles} />
            ) : activePage === 'users' && session.roles.includes('ADMIN') ? (
              <UserListPage token={session.accessToken} />
            ) : activePage === 'configuration' && session.roles.includes('ADMIN') ? (
              <ConfigurationPage token={session.accessToken} />
            ) : (
              <section className="content-card account-card">
                <p className="eyebrow">TÀI KHOẢN ĐANG ĐĂNG NHẬP</p>
                <h2>{session.fullName}</h2>
                <p className="muted">Tên đăng nhập: {session.username} · ID: #{session.userId}</p>
                <div className="role-list">
                  {session.roles.map((role) => (
                    <span className="role" key={role}>{role} — {ROLE_LABELS[role] ?? role}</span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="shell">
      <section className="login-card">
        <div className="brand-mark" aria-hidden="true">NCKH</div>
        <p className="eyebrow">ĐẠI HỌC ĐÀ NẴNG · TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT</p>
        <h1>Quản lý đề tài<br />nghiên cứu khoa học</h1>
        <p className="muted">Số hóa quy trình QT.01-KHCN từ đăng ký, xét duyệt, ký hợp đồng đến nghiệm thu và lưu trữ.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Tên đăng nhập</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            maxLength={50}
          />
          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Đang xác thực…' : 'Đăng nhập'}</button>
        </form>
        <p className="footnote">Tài khoản được cấp bởi quản trị hệ thống.</p>
        <p className="footnote demo-hint">Xem thử toàn bộ nghiệp vụ không cần CSDL: <b>demo</b> / <b>demo</b>.</p>
      </section>
    </main>
  )
}
