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

type NavItem = { key: PageKey; icon: string; label: string }
type NavGroup = { label: string; items: NavItem[] }

const NAV_GROUPS: Array<{ roles: string[]; groups: NavGroup[] }> = [
  { roles: ['ADMIN'], groups: [{ label: 'QUẢN TRỊ HỆ THỐNG', items: [
    { key: 'users', icon: '♙', label: 'Người dùng & Phân quyền' },
    { key: 'configuration', icon: '⚙', label: 'Cấu hình hệ thống' },
    { key: 'departments', icon: '▦', label: 'Khoa / Đơn vị' },
    { key: 'reports', icon: '📊', label: 'Nhật ký hệ thống' },
  ] }] },
  { roles: ['QLKH'], groups: [{ label: 'ĐIỀU PHỐI NGHIỆP VỤ NCKH', items: [
    { key: 'registration-periods', icon: '◷', label: 'Đợt đăng ký' },
    { key: 'projects', icon: '⌕', label: 'Quản lý đề tài' },
    { key: 'documents', icon: '▤', label: 'Hồ sơ & Biểu mẫu' },
    { key: 'councils', icon: '⚖', label: 'Hội đồng' },
    { key: 'decisions', icon: '§', label: 'Quyết định & Kinh phí' },
    { key: 'contracts', icon: '✒', label: 'Hợp đồng' },
    { key: 'progress', icon: '📈', label: 'Theo dõi tiến độ' },
    { key: 'adjustments', icon: '⇄', label: 'Điều chỉnh & Gia hạn' },
    { key: 'reports', icon: '📊', label: 'Thống kê & Nhật ký' },
    { key: 'departments', icon: '▦', label: 'Khoa / Đơn vị' },
  ] }] },
  { roles: ['BGH'], groups: [{ label: 'ĐIỀU HÀNH NHÀ TRƯỜNG', items: [
    { key: 'projects', icon: '⌕', label: 'Danh mục đề tài' },
    { key: 'decisions', icon: '§', label: 'Quyết định' },
    { key: 'reports', icon: '📊', label: 'Thống kê toàn trường' },
  ] }] },
  { roles: ['KH_TC'], groups: [{ label: 'TÀI CHÍNH ĐỀ TÀI', items: [
    { key: 'projects', icon: '⌕', label: 'Đề tài & Kinh phí' },
    { key: 'decisions', icon: '§', label: 'Quyết định kinh phí' },
    { key: 'contracts', icon: '✒', label: 'Hợp đồng & Tạm ứng' },
    { key: 'reports', icon: '📊', label: 'Báo cáo tài chính' },
  ] }] },
  { roles: ['BCN_KHOA'], groups: [{ label: 'CÔNG VIỆC CẤP KHOA', items: [
    { key: 'projects', icon: '⌕', label: 'Đề tài của khoa' },
    { key: 'documents', icon: '▤', label: 'Hồ sơ đề tài' },
    { key: 'councils', icon: '⚖', label: 'Hội đồng' },
    { key: 'progress', icon: '📈', label: 'Theo dõi tiến độ' },
    { key: 'reports', icon: '📊', label: 'Thống kê khoa' },
  ] }] },
  { roles: ['HOI_DONG'], groups: [{ label: 'HỘI ĐỒNG ĐÁNH GIÁ', items: [
    { key: 'councils', icon: '⚖', label: 'Hội đồng được phân công' },
    { key: 'assessments', icon: '✎', label: 'Phiếu chấm của tôi' },
    { key: 'documents', icon: '▤', label: 'Hồ sơ cần xem' },
  ] }] },
  { roles: ['GIANG_VIEN', 'CHU_NHIEM', 'THANH_VIEN', 'SINH_VIEN'], groups: [{ label: 'KHÔNG GIAN NGHIÊN CỨU', items: [
    { key: 'projects', icon: '⌕', label: 'Đề tài của tôi' },
    { key: 'documents', icon: '▤', label: 'Hồ sơ & Biểu mẫu' },
    { key: 'contracts', icon: '✒', label: 'Hợp đồng' },
    { key: 'progress', icon: '📈', label: 'Báo cáo tiến độ' },
    { key: 'adjustments', icon: '⇄', label: 'Điều chỉnh & Gia hạn' },
  ] }] },
]

function getWorkspaceGroups(roles: string[]): NavGroup[] {
  const groups: NavGroup[] = NAV_GROUPS.filter((entry) => entry.roles.some((role) => roles.includes(role)))
    .flatMap((entry) => entry.groups)
  const merged = new Map<string, NavItem>()
  groups.flatMap((group) => group.items).forEach((item) => merged.set(item.key, item))
  const workspaceGroups: NavGroup[] = [
    { label: 'KHÔNG GIAN LÀM VIỆC', items: [{ key: 'home', icon: '⌂', label: 'Tổng quan' }, { key: 'notifications', icon: '🔔', label: 'Thông báo & Nhắc việc' }] },
    ...groups.map((group) => ({ ...group, items: group.items.filter((item) => merged.get(item.key) === item) })),
  ]
  return workspaceGroups.filter((group) => group.items.length > 0)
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
  const [activeWorkspace, setActiveWorkspace] = useState('QLKH')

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
      setActiveWorkspace(loggedIn.roles[0] ?? 'QLKH')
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

  function navigateTo(page: string) {
    const pageKey = page as PageKey
    const isAllowedInWorkspace = (role: string) =>
      getWorkspaceGroups([role]).some((group) => group.items.some((item) => item.key === pageKey))

    if (isAllowedInWorkspace(activeWorkspace)) {
      setActivePage(pageKey)
      return
    }

    const matchingRole = session?.roles.find(isAllowedInWorkspace)
    if (matchingRole) {
      setActiveWorkspace(matchingRole)
      setActivePage(pageKey)
      return
    }

    setActivePage('home')
  }

  if (session) {
    return (
      <main className="app-shell">
        <header className="topbar">
          <a
            className="ute-brand-lockup topbar-brand"
            href="#home"
            aria-label="Về trang tổng quan"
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
            {session.roles.length > 1 && (
              <select
                className="workspace-role-switcher"
                aria-label="Chuyển không gian làm việc"
                value={activeWorkspace}
                onChange={(event) => {
                  setActiveWorkspace(event.target.value)
                  setActivePage('home')
                }}
              >
                {session.roles.map((role) => <option key={role} value={role}>{ROLE_LABELS[role] ?? role}</option>)}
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
          <aside className="sidebar" aria-label="Điều hướng không gian làm việc">
            {getWorkspaceGroups([activeWorkspace]).map((group) => (
              <div className="nav-group" key={group.label}>
                <p className="nav-label">{group.label}</p>
                {group.items.map((item) => (
                  <button key={item.key} className={`nav-item ${activePage === item.key ? 'selected' : ''}`} onClick={() => setActivePage(item.key)}>
                    <span aria-hidden="true">{item.icon}</span> {item.label}
                  </button>
                ))}
              </div>
            ))}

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
                roles={[activeWorkspace]}
                onNavigate={navigateTo}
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
                Liên hệ P.QLKH&HTQT hoặc Quản trị hệ thống để được hỗ trợ cấp lại mật khẩu.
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

        </div>

        <footer className="ute-login-footer">
          © 2026 Trường Đại học Sư phạm Kỹ thuật - Đại học Đà Nẵng
        </footer>
      </section>
    </main>
  )
}
