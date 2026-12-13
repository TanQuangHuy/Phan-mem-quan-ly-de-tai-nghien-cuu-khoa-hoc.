export default function UteFooter() {
  return (
    <footer className="ute-std-footer" aria-label="Thông tin chân trang Trường Đại học Sư phạm Kỹ thuật">
      <div className="ute-std-footer-inner">
        {/* Column 1: THÔNG TIN */}
        <div className="ute-std-col">
          <h3 className="ute-std-heading">THÔNG TIN</h3>
          <ul className="ute-std-contact-list">
            <li>
              <span className="ute-std-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                </svg>
              </span>
              <span>Cơ sở 1: 48 Cao Thắng, Hải Châu, Đà Nẵng</span>
            </li>
            <li>
              <span className="ute-std-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                </svg>
              </span>
              <span>Cơ sở 2: Khu Đô thị đại học, Ngũ Hành Sơn, Đà Nẵng</span>
            </li>
            <li>
              <span className="ute-std-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
                </svg>
              </span>
              <span>Điện thoại: 0236 3822 571</span>
            </li>
            <li>
              <span className="ute-std-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
              </span>
              <span>Email: pdt@ute.udn.vn</span>
            </li>
          </ul>

          <div className="ute-std-socials" aria-label="Liên kết mạng xã hội">
            <a href="https://ute.udn.vn" target="_blank" rel="noreferrer" aria-label="Facebook UTE">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7v-7h-2v-3h2V8.5A3.5 3.5 0 0 1 15.5 5H18v3h-2a1 1 0 0 0-1 1v2h3l-.5 3H15v7h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" />
              </svg>
            </a>
            <a href="https://ute.udn.vn" target="_blank" rel="noreferrer" aria-label="YouTube UTE">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.28 5 12 5 12 5s-6.28 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26.3 26.3 0 0 0 2 12a26.3 26.3 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.72 19 12 19 12 19s6.28 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77c.27-1.58.4-3.19.4-4.8s-.13-3.22-.4-4.8zM10 15V9l5.2 3L10 15z" />
              </svg>
            </a>
            <a href="https://ute.udn.vn" target="_blank" rel="noreferrer" aria-label="X UTE">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-3.2 14h-2.1l-2.3-3.2L8.7 17H7l3.6-4.2L7.2 7h2.1l2.1 2.9L13.8 7h1.7l-3.4 3.9L15.8 17z" />
              </svg>
            </a>
            <a href="https://ute.udn.vn" target="_blank" rel="noreferrer" aria-label="Instagram UTE">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: ĐƠN VỊ CHUYÊN MÔN */}
        <div className="ute-std-col">
          <h3 className="ute-std-heading">ĐƠN VỊ CHUYÊN MÔN</h3>
          <ul className="ute-std-link-list">
            <li><a href="https://ck.ute.udn.vn" target="_blank" rel="noreferrer">Khoa Cơ khí</a></li>
            <li><a href="https://dien.ute.udn.vn" target="_blank" rel="noreferrer">Khoa Điện - Điện tử</a></li>
            <li><a href="https://xd.ute.udn.vn" target="_blank" rel="noreferrer">Khoa Kỹ thuật Xây dựng</a></li>
            <li><a href="https://hhmt.ute.udn.vn" target="_blank" rel="noreferrer">Khoa Công nghệ Hóa học - Môi trường</a></li>
            <li><a href="https://spcn.ute.udn.vn" target="_blank" rel="noreferrer">Khoa Sư phạm Công nghiệp</a></li>
            <li><a href="https://cns.ute.udn.vn" target="_blank" rel="noreferrer">Khoa Công nghệ Số</a></li>
          </ul>
        </div>

        {/* Column 3: ĐƠN VỊ CHỨC NĂNG */}
        <div className="ute-std-col">
          <h3 className="ute-std-heading">ĐƠN VỊ CHỨC NĂNG</h3>
          <ul className="ute-std-link-list">
            <li><a href="https://ute.udn.vn" target="_blank" rel="noreferrer">Phòng Tổ chức - Hành chính</a></li>
            <li><a href="https://pdt.ute.udn.vn" target="_blank" rel="noreferrer">Phòng Đào tạo và Bảo đảm chất lượng</a></li>
            <li><a href="https://ctsv.ute.udn.vn" target="_blank" rel="noreferrer">Phòng Công tác Sinh viên</a></li>
            <li><a href="https://khcn.ute.udn.vn" target="_blank" rel="noreferrer">Phòng QLKH và HTQT</a></li>
            <li><a href="https://ute.udn.vn" target="_blank" rel="noreferrer">Phòng Kế hoạch - Tài chính</a></li>
            <li><a href="https://ute.udn.vn" target="_blank" rel="noreferrer">Phòng Khảo thí và Đảm bảo chất lượng giáo dục</a></li>
            <li><a href="https://ute.udn.vn" target="_blank" rel="noreferrer">Phòng Cơ sở Vật chất</a></li>
          </ul>
        </div>

        {/* Column 4: ĐÀO TẠO */}
        <div className="ute-std-col">
          <h3 className="ute-std-heading">ĐÀO TẠO</h3>
          <ul className="ute-std-link-list">
            <li><a href="https://pdt.ute.udn.vn" target="_blank" rel="noreferrer">Chương trình đào tạo</a></li>
            <li><a href="https://pdt.ute.udn.vn" target="_blank" rel="noreferrer">Quy định, quy chế</a></li>
            <li><a href="https://tuyensinh.ute.udn.vn" target="_blank" rel="noreferrer">Phương thức tuyển sinh</a></li>
            <li><a href="https://ute.udn.vn" target="_blank" rel="noreferrer">Trường Đại học Sư phạm Kỹ thuật</a></li>
          </ul>
        </div>
      </div>

      <div className="ute-std-copyright">
        © Copyright All by UTE 2026
      </div>
    </footer>
  )
}
