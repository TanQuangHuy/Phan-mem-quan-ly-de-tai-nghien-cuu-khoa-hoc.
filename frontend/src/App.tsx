import { useEffect, useState } from 'react'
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
import PublicHomePage from './features/home/pages/PublicHomePage'
import WorkspaceHomePage from './features/home/pages/WorkspaceHomePage'
import UteFooter from './components/UteFooter'
import { ROLE_LABELS } from './utils/labels'

type PageKey =
  | 'home'
  | 'public-preview'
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
  'Sinh viên NCKH': ['SINH_VIEN', 'CHU_NHIEM'],
  'Thành viên Hội đồng': ['HOI_DONG', 'GIANG_VIEN'],
  'P. Kế hoạch – Tài chính': ['KH_TC'],
  'Quản trị hệ thống (ADMIN)': ['ADMIN'],
}

const HERO_SLIDES = [
  {
    eyebrow: 'UTE · HỆ THỐNG QUẢN LÝ ĐỀ TÀI NCKH',
    titleTop: 'Chào mừng',
    titleAccent: 'trở lại.',
    description:
      'Hệ thống Quản lý Đề tài Nghiên cứu Khoa học giúp sinh viên, giảng viên và các đơn vị truy cập tập trung dịch vụ đăng ký, xét duyệt, triển khai và nghiệm thu đề tài.',
  },
  {
    eyebrow: 'QUY TRÌNH SỐ HÓA · QT.01-KHCN',
    titleTop: 'Quản lý',
    titleAccent: 'minh bạch.',
    description:
      'Số hóa trọn vẹn 14 bước nghiệp vụ từ đề xuất BM01, thuyết minh BM24, hội đồng chấm điểm trực tuyến đến hợp đồng, quyết toán và lưu trữ hồ sơ.',
  },
  {
    eyebrow: 'NGHIÊN CỨU & ĐỔI MỚI SÁNG TẠO',
    titleTop: 'Kết nối',
    titleAccent: 'tri thức.',
    description:
      'Đồng hành cùng cán bộ, giảng viên và sinh viên Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng trong nghiên cứu khoa học và chuyển giao công nghệ.',
  },
]

const REMEMBER_USER_KEY = 'ute_datn_remembered_user'

export default function App() {
  const [session, setSession] = useState<LoginResponse | null>(null)
  const [username, setUsername] = useState(() => localStorage.getItem(REMEMBER_USER_KEY) ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem(REMEMBER_USER_KEY)))
  const [forgotNotice, setForgotNotice] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [guestScreen, setGuestScreen] = useState<'public-home' | 'login'>('public-home')
  const [activePage, setActivePage] = useState<PageKey>('home')

  useEffect(() => {
    if (session) return
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [session])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const cleanUser = username.trim()
      if (rememberMe && cleanUser) {
        localStorage.setItem(REMEMBER_USER_KEY, cleanUser)
      } else {
        localStorage.removeItem(REMEMBER_USER_KEY)
      }

      const loggedIn = await login(cleanUser, password)
      setSession(loggedIn)
      setActivePage('home')
      setPassword('')
    } catch (cause) {
      if (axios.isAxiosError(cause) && cause.response?.status === 401) {
        setError('Tên đăng nhập hoặc mật khẩu không đúng.')
      } else {
        setError('Không thể kết nối máy chủ Backend (http://localhost:8081). Hãy kiểm tra Backend đã chạy chưa.')
      }
    } finally {
      setBusy(false)
    }
  }

  function enterOfflineDemo() {
    setSession({
      accessToken: 'local-demo-token',
      tokenType: 'Bearer',
      expiresIn: 86400,
      userId: 1,
      username: 'demo',
      fullName: 'TS. Nguyễn Minh Anh (Demo)',
      roles: DEMO_PRESETS['Toàn quyền thử nghiệm'],
    })
    setActivePage('home')
  }

  function navigateTo(page: string) {
    setActivePage(page as PageKey)
  }

  if (session) {
    if (activePage === 'public-preview') {
      return (
        <PublicHomePage
          onGoToLogin={() => setActivePage('home')}
          isAuthenticatedView
          onBackToWorkspace={() => setActivePage('home')}
        />
      )
    }
    const isDemo = session.accessToken === 'local-demo-token'
    return (
      <main className="app-shell">
        <header className="topbar">
          <a
            className="ute-brand-lockup topbar-brand"
            href="#home"
            onClick={(event) => {
              event.preventDefault()
              setActivePage('home')
            }}
          >
            <img className="brand-logo" src="/logo-ute.png" alt="Logo Trường ĐH Sư phạm Kỹ thuật – ĐHĐN" />
            <span className="ute-brand-lines">
              <span className="ute-brand-sub">ĐẠI HỌC ĐÀ NẴNG</span>
              <span className="ute-brand-school">TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT</span>
              <span className="ute-brand-sys">HỆ THỐNG QUẢN LÝ ĐỀ TÀI NCKH</span>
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
            <button
              className="signout-button"
              onClick={() => {
                setSession(null)
                setGuestScreen('public-home')
              }}
            >
              Đăng xuất
            </button>
          </div>
        </header>
        <div className="workspace">
          <aside className="sidebar" aria-label="Điều hướng chính">
            <p className="nav-label">TRANG CHỦ & ĐIỀU HÀNH</p>
            <button className={`nav-item ${activePage === 'home' ? 'selected' : ''}`} onClick={() => setActivePage('home')}>
              <span aria-hidden="true">⌂</span> Trang chủ quản lý
            </button>
            <button className={`nav-item ${activePage === 'notifications' ? 'selected' : ''}`} onClick={() => setActivePage('notifications')}>
              <span aria-hidden="true">🔔</span> Thông báo & Nhắc việc
            </button>
            <p className="nav-label account-label">NGHIỆP VỤ NCKH</p>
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
            {activePage === 'home' ? (
              <WorkspaceHomePage
                token={session.accessToken}
                fullName={session.fullName}
                roles={session.roles}
                onNavigate={navigateTo}
                onOpenPublicPortal={() => setActivePage('public-preview')}
              />
            ) : activePage === 'notifications' ? (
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
        <UteFooter />
      </main>
    )
  }

  if (guestScreen === 'public-home') {
    return <PublicHomePage onGoToLogin={() => setGuestScreen('login')} />
  }

  const currentSlide = HERO_SLIDES[slideIndex]

  return (
    <main className="ute-login-shell">
      {/* Right Campus Hero Backdrop */}
      <section className="ute-login-right" aria-label="Giới thiệu hệ thống">
        <div className="ute-orb-top" aria-hidden="true" />
        <div className="ute-motto-top" aria-hidden="true">
          <span>KIẾN THỨC</span>
          <span>SÁNG TẠO</span>
          <span>HỘI NHẬP</span>
          <span>PHÁT TRIỂN</span>
        </div>

        <div className="ute-hero-content">
          <p className="ute-hero-eyebrow">{currentSlide.eyebrow}</p>
          <h2 className="ute-hero-title">
            <span>{currentSlide.titleTop}</span>
            <em>{currentSlide.titleAccent}</em>
          </h2>
          <p className="ute-hero-desc">{currentSlide.description}</p>
        </div>

        <div className="ute-orb-bottom" aria-hidden="true">
          <div className="ute-dot-matrix" />
        </div>

        <div className="ute-hero-Signature">
          <div className="ute-script-wrap" aria-hidden="true">
            <span className="ute-script-text">Kiến tạo<br />tương lai</span>
            <svg className="ute-script-underline" width="128" height="14" viewBox="0 0 128 14" fill="none">
              <path d="M4 11C38 5 88 2 124 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
          <div className="ute-carousel-dots" role="tablist" aria-label="Chuyển thông điệp">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.eyebrow}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                className={`ute-dot ${idx === slideIndex ? 'active' : ''}`}
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Diagonal Blue Accent Slash + Left Dark Login Panel */}
      <div className="ute-diagonal-border" aria-hidden="true" />
      <section className="ute-login-left">
        <div className="ute-login-top-row">
          <header className="ute-brand-lockup">
            <img className="ute-login-logo" src="/logo-ute.png" alt="Logo Trường Đại học Sư phạm Kỹ thuật – ĐHĐN" />
            <div className="ute-brand-lines">
              <span className="ute-brand-sub">ĐẠI HỌC ĐÀ NẴNG</span>
              <span className="ute-brand-school">TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT</span>
              <span className="ute-brand-sys">HỆ THỐNG QUẢN LÝ ĐỀ TÀI NCKH</span>
            </div>
          </header>
          <button
            type="button"
            className="ute-back-public-btn"
            onClick={() => setGuestScreen('public-home')}
          >
            ← Trang chủ xem đề tài
          </button>
        </div>

        <div className="ute-login-box">
          <h1>Đăng nhập</h1>
          <p className="ute-actor-caption">Sử dụng tài khoản do Nhà trường cấp.</p>

          <form className="ute-login-form" onSubmit={handleSubmit}>
            <div className="ute-input-group">
              <span className="ute-input-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z" />
                </svg>
              </span>
              <input
                id="username"
                name="username"
                autoComplete="username"
                aria-label="Tên đăng nhập"
                placeholder="Tên đăng nhập"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
                maxLength={50}
              />
            </div>

            <div className="ute-input-group">
              <span className="ute-input-icon" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z" />
                </svg>
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-label="Mật khẩu"
                placeholder="••••••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="ute-eye-btn"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <div className="ute-login-options">
              <label className="ute-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Ghi nhớ tài khoản</span>
              </label>
              <button
                type="button"
                className="ute-forgot-link"
                onClick={() => setForgotNotice((prev) => !prev)}
              >
                Quên mật khẩu?
              </button>
            </div>

            {forgotNotice && (
              <p className="ute-info-box">
                Liên hệ P.QLKH&HTQT hoặc Quản trị hệ thống để cấp lại mật khẩu. Để trải nghiệm ngay giao diện, dùng tài khoản <b>demo</b> / <b>demo</b>.
              </p>
            )}
            {error && <p className="ute-login-error" role="alert">{error}</p>}

            <button type="submit" className="ute-submit-btn" disabled={busy}>
              <span>{busy ? 'ĐANG XÁC THỰC…' : 'ĐĂNG NHẬP'}</span>
              <svg className="ute-submit-arrow" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="13 6 19 12 13 18" />
              </svg>
            </button>
          </form>

          <p className="ute-demo-tip">
            Chưa tạo tài khoản trong MySQL?{' '}
            <button
              type="button"
              className="ute-demo-fill"
              onClick={enterOfflineDemo}
            >
              Mở chế độ Demo Offline
            </button>
          </p>
        </div>

        <footer className="ute-login-footer">
          © 2026 Trường Đại học Sư phạm Kỹ thuật - Đại học Đà Nẵng
        </footer>
      </section>
    </main>
  )
}
