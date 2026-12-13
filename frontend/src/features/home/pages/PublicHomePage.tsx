import { useEffect, useState } from 'react'
import { getPublicShowcase } from '../api'
import type { PublicProjectItem, PublicShowcaseData } from '../types'
import UteFooter from '../../../components/UteFooter'
import { GRADE_LABELS, PROJECT_STATUS_LABELS } from '../../../utils/labels'

type Props = {
  onGoToLogin: () => void
  isAuthenticatedView?: boolean
  onBackToWorkspace?: () => void
}

const RESEARCH_TYPE_LABELS: Record<string, string> = {
  CO_BAN: 'Nghiên cứu cơ bản',
  UNG_DUNG: 'Nghiên cứu ứng dụng',
  TRIEN_KHAI: 'Triển khai thực nghiệm',
}

export default function PublicHomePage({ onGoToLogin, isAuthenticatedView, onBackToWorkspace }: Props) {
  const [data, setData] = useState<PublicShowcaseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('ALL')
  const [levelFilter, setLevelFilter] = useState('ALL')
  const [selectedProject, setSelectedProject] = useState<PublicProjectItem | null>(null)

  useEffect(() => {
    let active = true
    getPublicShowcase()
      .then((res) => {
        if (active) setData(res)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const catalog = (data?.publishedProjects ?? []).filter((p) => {
    const q = `${p.code} ${p.title} ${p.researchField} ${p.principalInvestigatorName} ${p.departmentName}`.toLocaleLowerCase()
    const matchSearch = q.includes(search.toLocaleLowerCase())
    const matchDept = deptFilter === 'ALL' || p.departmentCode === deptFilter
    const matchLevel = levelFilter === 'ALL' || p.projectLevel === levelFilter
    return matchSearch && matchDept && matchLevel
  })

  return (
    <div className="pub-shell">
      {/* Public Portal Topbar */}
      <header className="pub-topbar">
        <div className="pub-topbar-inner">
          <a className="ute-brand-lockup topbar-brand" href="#top">
            <img className="brand-logo" src="/logo-ute.png" alt="Logo Trường ĐH Sư phạm Kỹ thuật – ĐHĐN" />
            <span className="ute-brand-lines">
              <span className="ute-brand-sub">ĐẠI HỌC ĐÀ NẴNG</span>
              <span className="ute-brand-school">TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT</span>
              <span className="ute-brand-sys">CỔNG THÔNG TIN ĐỀ TÀI NCKH</span>
            </span>
          </a>

          <nav className="pub-nav" aria-label="Điều hướng cổng thông tin">
            <a href="#featured">Đề tài nổi bật</a>
            <a href="#catalog">Tra cứu đề tài</a>
            <a href="#announcements">Thông báo đợt đăng ký</a>
          </nav>

          <div className="pub-actions">
            <span className="pub-readonly-pill" title="Chế độ khách chỉ được xem thông tin công bố">
              Chế độ xem công khai
            </span>
            {isAuthenticatedView && onBackToWorkspace ? (
              <button type="button" className="pub-login-cta" onClick={onBackToWorkspace}>
                ← Về Trang chủ quản lý
              </button>
            ) : (
              <button type="button" className="pub-login-cta" onClick={onGoToLogin}>
                Đăng nhập hệ thống →
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pub-hero" id="top">
        <div className="pub-hero-inner">
          <div className="pub-hero-copy">
            <p className="pub-hero-eyebrow">TRƯỜNG ĐẠI HỌC SƯ PHẠM KỸ THUẬT · ĐẠI HỌC ĐÀ NẴNG</p>
            <h1>
              Công bố & Tra cứu <span>Đề tài Nghiên cứu Khoa học</span>
            </h1>
            <p className="pub-hero-desc">
              Cổng thông tin giới thiệu các công trình nghiên cứu khoa học tiêu biểu, sản phẩm ứng dụng – chuyển giao công nghệ của giảng viên và sinh viên Nhà trường. Khách truy cập có thể xem và tra cứu thông tin công bố; cán bộ, giảng viên và sinh viên đăng nhập để thực hiện quy trình quản lý đề tài.
            </p>
            <div className="pub-hero-buttons">
              <a className="pub-btn-primary" href="#featured">
                Khám phá đề tài nổi bật
              </a>
              {!isAuthenticatedView && (
                <button type="button" className="pub-btn-outline" onClick={onGoToLogin}>
                  Đăng nhập dành cho CBGV & SV
                </button>
              )}
            </div>
          </div>

          {data && (
            <div className="pub-stats-grid" aria-label="Chỉ số nghiên cứu khoa học">
              <div className="pub-stat-box">
                <strong>{data.stats.totalPublishedProjects}+</strong>
                <span>Đề tài NCKH công bố</span>
              </div>
              <div className="pub-stat-box">
                <strong>{data.stats.completedProjects}</strong>
                <span>Đề tài đã nghiệm thu đạt</span>
              </div>
              <div className="pub-stat-box">
                <strong>{data.stats.activeDepartments}</strong>
                <span>Khoa & Trung tâm chuyên môn</span>
              </div>
              <div className="pub-stat-box">
                <strong>{data.stats.openRegistrationPeriods}</strong>
                <span>Đợt đăng ký đang mở</span>
              </div>
            </div>
          )}
        </div>
      </section>

      <main className="pub-main">
        {/* Featured Projects Showcase */}
        <section id="featured" className="pub-section">
          <div className="pub-section-head">
            <div>
              <p className="eyebrow" style={{ marginTop: 0 }}>CÔNG TRÌNH TIÊU BIỂU</p>
              <h2>Đề tài nghiên cứu khoa học nổi bật</h2>
              <p className="muted">Các đề tài có kết quả nghiệm thu xuất sắc và sản phẩm ứng dụng thực tiễn cao của Nhà trường.</p>
            </div>
          </div>

          {loading ? (
            <p className="state-message">Đang tải danh sách đề tài nổi bật…</p>
          ) : (
            <div className="pub-featured-grid">
              {(data?.featuredProjects ?? []).map((item) => (
                <article className="pub-project-card" key={item.id}>
                  <div className="pub-card-top">
                    <span className="code-cell">{item.code}</span>
                    <div className="pub-card-badges">
                      {item.acceptanceGrade ? (
                        <span className="type-chip open-chip">
                          ★ {GRADE_LABELS[item.acceptanceGrade] ?? item.acceptanceGrade}
                        </span>
                      ) : (
                        <span className="type-chip">
                          {PROJECT_STATUS_LABELS[item.status] ?? item.status}
                        </span>
                      )}
                      <span className="type-chip">
                        {item.projectLevel === 'CAP_SINH_VIEN' ? 'SV NCKH' : 'Cấp Trường'}
                      </span>
                    </div>
                  </div>

                  <h3>{item.title}</h3>

                  <p className="pub-card-summary">
                    {item.objectives || item.urgency || 'Công trình nghiên cứu khoa học và phát triển công nghệ tại Trường ĐH Sư phạm Kỹ thuật.'}
                  </p>

                  <div className="pub-card-meta">
                    <div>
                      <small>Chủ nhiệm đề tài</small>
                      <strong>{item.principalInvestigatorName}</strong>
                    </div>
                    <div>
                      <small>Đơn vị chủ trì</small>
                      <strong>{item.departmentName}</strong>
                    </div>
                    <div>
                      <small>Lĩnh vực / Năm học</small>
                      <strong>{item.researchField} · {item.academicYear}</strong>
                    </div>
                  </div>

                  <div className="pub-card-footer">
                    <span className="muted" style={{ fontSize: 12 }}>
                      {item.researchType ? RESEARCH_TYPE_LABELS[item.researchType] : 'Nghiên cứu KH&CN'}
                    </span>
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => setSelectedProject(item)}
                    >
                      Xem tóm tắt đề tài →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Read-only Project Detail Modal / Drawer */}
        {selectedProject && (
          <div className="pub-modal-backdrop" role="dialog" aria-modal="true" aria-label="Chi tiết đề tài công bố" onClick={() => setSelectedProject(null)}>
            <div className="pub-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="form-title">
                <div>
                  <strong className="code-cell">{selectedProject.code}</strong> ·{' '}
                  <span className="type-chip">
                    {selectedProject.projectLevel === 'CAP_SINH_VIEN' ? 'Đề tài Sinh viên NCKH' : 'Đề tài KH&CN Cấp Trường'}
                  </span>
                  {selectedProject.acceptanceGrade && (
                    <span className="type-chip open-chip" style={{ marginLeft: 6 }}>
                      Nghiệm thu: {GRADE_LABELS[selectedProject.acceptanceGrade] ?? selectedProject.acceptanceGrade}
                    </span>
                  )}
                </div>
                <button type="button" className="form-close" onClick={() => setSelectedProject(null)} aria-label="Đóng">×</button>
              </div>

              <h3 style={{ margin: '12px 0 8px', fontSize: 20 }}>{selectedProject.title}</h3>
              <p className="muted" style={{ margin: '0 0 14px', fontSize: 13 }}>
                <b>Chủ nhiệm:</b> {selectedProject.principalInvestigatorName} ·{' '}
                <b>Đơn vị:</b> {selectedProject.departmentName} ·{' '}
                <b>Lĩnh vực:</b> {selectedProject.researchField} ·{' '}
                <b>Năm học:</b> {selectedProject.academicYear} ·{' '}
                <b>Thời gian:</b> {selectedProject.durationMonths} tháng
              </p>

              {([
                ['Tính cấp thiết của đề tài', selectedProject.urgency],
                ['Mục tiêu nghiên cứu', selectedProject.objectives],
                ['Nội dung nghiên cứu chính', selectedProject.mainContent],
                ['Sản phẩm & Kết quả đạt được', selectedProject.expectedResults],
                ['Hiệu quả giáo dục, kinh tế – xã hội & Chuyển giao', selectedProject.expectedImpact],
              ] as const).map(([label, val]) =>
                val ? (
                  <div className="review-field" key={label}>
                    <b>{label}</b>
                    <p>{val}</p>
                  </div>
                ) : null,
              )}

              <div className="pub-modal-note">
                <span>Thông tin hiển thị ở chế độ xem công khai (chỉ đọc). Để quản lý hồ sơ, biểu mẫu hoặc nộp đề xuất, vui lòng đăng nhập tài khoản Nhà trường.</span>
                {!isAuthenticatedView && (
                  <button type="button" className="add-button" onClick={onGoToLogin}>
                    Đăng nhập →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Searchable Published Catalog */}
        <section id="catalog" className="pub-section content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DANH MỤC CÔNG BỐ</p>
              <h2>Tra cứu cơ sở dữ liệu đề tài NCKH</h2>
              <p className="muted">Tìm kiếm đề tài theo tên, mã số, chủ nhiệm, lĩnh vực hoặc đơn vị chuyên môn.</p>
            </div>
            <span className="count">{catalog.length} đề tài</span>
          </div>

          <div className="project-filters">
            <label style={{ flex: 2 }}>
              Từ khóa tìm kiếm
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nhập tên đề tài, mã NCKH, tên giảng viên / sinh viên, lĩnh vực…"
              />
            </label>
            <label>
              Khoa / Đơn vị
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                <option value="ALL">Tất cả Khoa / Đơn vị</option>
                {(data?.departments ?? []).map((d) => (
                  <option key={d.code} value={d.code}>{d.name}</option>
                ))}
              </select>
            </label>
            <label>
              Cấp đề tài
              <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
                <option value="ALL">Tất cả cấp đề tài</option>
                <option value="CAP_TRUONG">Đề tài cấp Trường</option>
                <option value="CAP_SINH_VIEN">Sinh viên NCKH</option>
              </select>
            </label>
          </div>

          {catalog.length === 0 ? (
            <p className="state-message">Không tìm thấy đề tài công bố nào khớp bộ lọc.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã / Tên đề tài</th>
                    <th>Chủ nhiệm</th>
                    <th>Đơn vị / Năm học</th>
                    <th>Kết quả / Trạng thái</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong className="code-cell">{p.code}</strong>
                        <small className="table-subline">{p.title}</small>
                      </td>
                      <td>
                        <strong>{p.principalInvestigatorName}</strong>
                        <small className="table-subline">{p.researchField}</small>
                      </td>
                      <td>
                        <span>{p.departmentName}</span>
                        <small className="table-subline">Năm học {p.academicYear}</small>
                      </td>
                      <td>
                        {p.acceptanceGrade ? (
                          <span className="type-chip open-chip">{GRADE_LABELS[p.acceptanceGrade] ?? p.acceptanceGrade}</span>
                        ) : (
                          <span className="type-chip">{PROJECT_STATUS_LABELS[p.status] ?? p.status}</span>
                        )}
                      </td>
                      <td className="row-actions">
                        <button type="button" className="edit-button" onClick={() => setSelectedProject(p)}>
                          Xem chi tiết
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Open Registration Rounds Announcement */}
        <section id="announcements" className="pub-section content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">KẾ HOẠCH KH&CN HẰNG NĂM (BƯỚC 1 QT.01-KHCN)</p>
              <h2>Thông báo đợt đăng ký đề tài đang mở</h2>
              <p className="muted">Giảng viên và sinh viên đăng nhập hệ thống để lập và gửi Phiếu đề xuất đề tài (BM01).</p>
            </div>
          </div>

          {!data || data.openPeriods.length === 0 ? (
            <p className="state-message">Hiện chưa có đợt đăng ký đề tài mới nào đang mở.</p>
          ) : (
            <div className="timeline">
              {data.openPeriods.map((rp) => (
                <div className="timeline-item notification-row" key={rp.id}>
                  <div>
                    <div className="timeline-head" style={{ justifyContent: 'flex-start', gap: 8 }}>
                      <span className="type-chip open-chip">Đang mở nhận hồ sơ</span>
                      <span className="type-chip">{rp.projectLevel === 'CAP_SINH_VIEN' ? 'Cấp Sinh viên' : 'Cấp Trường'}</span>
                      <span className="muted">Năm học {rp.academicYear}</span>
                    </div>
                    <strong style={{ display: 'block', marginTop: 8, fontSize: 16 }}>{rp.name}</strong>
                    <p className="muted" style={{ margin: '4px 0 0' }}>
                      Thời gian nhận đề xuất: <b>{rp.startDate}</b> đến <b>{rp.endDate}</b>
                      {rp.description ? ` — ${rp.description}` : ''}
                    </p>
                  </div>
                  {!isAuthenticatedView && (
                    <button type="button" className="add-button" onClick={onGoToLogin}>
                      Đăng nhập nộp đề xuất →
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <UteFooter />
    </div>
  )
}
