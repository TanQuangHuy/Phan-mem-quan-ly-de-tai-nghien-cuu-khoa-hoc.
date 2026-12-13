import axios from 'axios'

const demoDepartments = [
  { code: 'CNTT', name: 'Khoa Công nghệ Thông tin', type: 'KHOA' },
  { code: 'CK', name: 'Khoa Cơ khí', type: 'KHOA' },
  { code: 'DIEN', name: 'Khoa Điện', type: 'KHOA' },
  { code: 'QLKH', name: 'Phòng Quản lý Khoa học và Hợp tác Quốc tế', type: 'PHONG' },
  { code: 'KHTC', name: 'Phòng Kế hoạch – Tài chính', type: 'PHONG' },
  { code: 'BGH', name: 'Ban Giám hiệu', type: 'PHONG' },
]

const demoUsers = [
  { id: 1, username: 'demo', fullName: 'TS. Nguyễn Minh Anh', email: 'minhanh@ute.udn.vn', phone: '0905000001', departmentCode: 'CNTT', degree: 'Tiến sĩ', academicTitle: 'Giảng viên chính', birthYear: 1985, workplace: 'Trường ĐH Sư phạm Kỹ thuật – ĐHĐN', expertise: 'Trí tuệ nhân tạo', contactAddress: 'Đà Nẵng', external: false, status: 'ACTIVE', roles: ['QLKH', 'GIANG_VIEN', 'CHU_NHIEM'], createdAt: '2026-01-01T08:00:00' },
  { id: 2, username: 'gv_hung', fullName: 'PGS.TS. Trần Quốc Hưng', email: 'hungtq@ute.udn.vn', phone: '0905000002', departmentCode: 'CK', degree: 'Tiến sĩ', academicTitle: 'Phó Giáo sư', birthYear: 1978, workplace: 'Trường ĐH Sư phạm Kỹ thuật – ĐHĐN', expertise: 'Cơ điện tử', contactAddress: 'Đà Nẵng', external: false, status: 'ACTIVE', roles: ['HOI_DONG', 'BCN_KHOA', 'GIANG_VIEN'], createdAt: '2026-01-01T08:00:00' },
  { id: 3, username: 'chuyengia_ngoai', fullName: 'PGS.TS. Lê Hoàng Nam', email: 'namlh@dut.udn.vn', phone: '0905000003', departmentCode: null, degree: 'Tiến sĩ', academicTitle: 'Phó Giáo sư', birthYear: 1976, workplace: 'Trường ĐH Bách khoa – ĐHĐN', expertise: 'Khoa học dữ liệu', contactAddress: 'Đà Nẵng', external: true, status: 'ACTIVE', roles: ['HOI_DONG'], createdAt: '2026-01-01T08:00:00' },
]

const demoPeriods = [
  { id: 1, name: 'Đợt đăng ký đề tài KH&CN cấp Trường năm học 2026-2027', academicYear: '2026-2027', projectLevel: 'CAP_TRUONG', startDate: '2026-01-10', endDate: '2027-03-30', open: true, fundingPool: 500000000, contractSigningDays: 30, description: 'Theo quy trình QT.01-KHCN', createdBy: 1, createdAt: '2026-01-01T08:00:00' },
]

const demoProjects: Array<Record<string, unknown>> = [
  { id: 1, code: 'NCKH-2026-0001', title: 'Ứng dụng trí tuệ nhân tạo hỗ trợ cá nhân hóa lộ trình học tập cho sinh viên kỹ thuật', researchField: 'Công nghệ thông tin', researchType: 'UNG_DUNG', durationMonths: 12, proposedBudget: 45000000, assignedBudget: 42000000, registrationPeriodId: 1, departmentCode: 'CNTT', principalInvestigatorId: 1, principalInvestigatorName: 'TS. Nguyễn Minh Anh', status: 'IN_PROGRESS', urgency: 'Nhu cầu chuyển đổi số và cá nhân hóa học tập tại trường đại học.', objectives: 'Xây dựng hệ thống gợi ý học liệu và cảnh báo sớm kết quả học tập.', mainContent: 'Thu thập dữ liệu, huấn luyện mô hình học máy, phát triển Web App thử nghiệm.', expectedResults: '01 phần mềm Web, 01 bài báo tạp chí trong nước, 01 báo cáo tổng kết.', expectedImpact: 'Nâng cao hiệu quả tự học cho sinh viên tại Khoa CNTT.', proposalDetails: { dia_chi_ung_dung: 'Khoa CNTT – Trường ĐHSPKT' }, startDate: '2026-03-15', endDate: '2027-03-15', extensionMonths: 0, selectionAvgScore: 86.5, acceptanceAvgScore: null, acceptanceGrade: null, financiallySettled: false, archived: false, submittedAt: '2026-02-01T09:00:00', createdAt: '2026-01-15T09:00:00', updatedAt: '2026-03-16T09:00:00' },
  { id: 2, code: 'NCKH-2026-0002', title: 'Nghiên cứu thiết kế hệ thống giám sát năng lượng mặt trời thông minh IoT', researchField: 'Kỹ thuật Điện – Điện tử', researchType: 'UNG_DUNG', durationMonths: 12, proposedBudget: 40000000, assignedBudget: null, registrationPeriodId: 1, departmentCode: 'DIEN', principalInvestigatorId: 2, principalInvestigatorName: 'PGS.TS. Trần Quốc Hưng', status: 'SCREENED', urgency: 'Tối ưu hiệu suất vận hành điện mặt trời áp mái tại khuôn viên trường.', objectives: 'Chế tạo bộ thu thập dữ liệu IoT và dashboard giám sát thời gian thực.', mainContent: 'Thiết kế mạch đo, truyền thông MQTT và phần mềm giám sát.', expectedResults: '01 bộ thiết bị mẫu và tài liệu hướng dẫn.', expectedImpact: 'Phục vụ thực hành thí nghiệm và tiết kiệm năng lượng.', proposalDetails: null, extensionMonths: 0, financiallySettled: false, archived: false, submittedAt: '2026-02-10T09:00:00', createdAt: '2026-02-05T09:00:00', updatedAt: '2026-02-12T09:00:00' },
]

const demoMembers: Array<Record<string, unknown>> = [
  { id: 1, projectId: 1, userId: 1, fullName: 'TS. Nguyễn Minh Anh', username: 'demo', departmentCode: 'CNTT', degree: 'Tiến sĩ', memberRole: 'CHU_NHIEM', taskDescription: 'Chủ trì thiết kế kiến trúc và mô hình AI', workingDays: 45, workplaceAtTime: 'Trường ĐHSPKT', coefficient: 1.5, amount: 18000000 },
  { id: 2, projectId: 1, userId: 2, fullName: 'PGS.TS. Trần Quốc Hưng', username: 'gv_hung', departmentCode: 'CK', degree: 'Tiến sĩ', memberRole: 'THANH_VIEN_CHINH', taskDescription: 'Phân tích dữ liệu và đánh giá thử nghiệm', workingDays: 25, workplaceAtTime: 'Trường ĐHSPKT', coefficient: 1.2, amount: 10000000 },
]

const demoForms = [
  { code: 'BM01', fullCode: 'BM.01-QT.01-KHCN', name: 'Đề xuất đề tài', processStep: '1,2', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM02', fullCode: 'BM.02-QT.01-KHCN', name: 'Giấy xác nhận tiếp nhận và sử dụng sản phẩm đề tài', processStep: '2', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM04', fullCode: 'BM.04-QT.01-KHCN', name: 'Phiếu đánh giá đề xuất', processStep: '4', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: [{ ma: '1.1', ten: 'Rõ ràng, súc tích', nhom: 'Tên đề tài', dat_khong_dat: true }, { ma: '2.1', ten: 'Cơ sở khoa học của đề tài', nhom: 'Tính cấp thiết', dat_khong_dat: true }, { ma: '3.1', ten: 'Phù hợp với tên đề tài', nhom: 'Mục tiêu', dat_khong_dat: true }, { ma: '4.2', ten: 'Tính khả thi của nội dung nghiên cứu', nhom: 'Nội dung', dat_khong_dat: true }, { ma: '8', ten: 'Đánh giá chung', nhom: 'Kết luận', dat_khong_dat: true }] },
  { code: 'BM05', fullCode: 'BM.05-QT.01-KHCN', name: 'Biên bản họp hội đồng xác định danh mục', processStep: '4', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM06', fullCode: 'BM.06-QT.01-KHCN', name: 'Phiếu đánh giá thuyết minh', processStep: '5', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: [{ ma: '1', ten: 'Tổng quan tình hình nghiên cứu', min: 3, max: 10 }, { ma: '2', ten: 'Tính cấp thiết của đề tài', min: 6, max: 10 }, { ma: '3', ten: 'Mục tiêu của đề tài', min: 7, max: 10 }, { ma: '4', ten: 'Cách tiếp cận và phương pháp', min: 3, max: 5 }, { ma: '5', ten: 'Nội dung và tiến độ thực hiện', min: 10, max: 20 }, { ma: '6', ten: 'Sản phẩm của đề tài', min: 12, max: 18 }, { ma: '7', ten: 'Hiệu quả và khả năng ứng dụng', min: 5, max: 10 }, { ma: '8', ten: 'Năng lực chủ nhiệm và thành viên', min: 3, max: 5 }, { ma: '9', ten: 'Tiềm lực cơ quan chủ trì', min: 3, max: 5 }, { ma: '10', ten: 'Tính hợp lý dự toán kinh phí', min: 3, max: 7 }] },
  { code: 'BM07', fullCode: 'BM.07-QT.01-KHCN', name: 'Biên bản họp HĐ tuyển chọn chủ nhiệm đề tài', processStep: '5', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM08', fullCode: 'BM.08-QT.01-KHCN', name: 'Đề nghị thay đổi, bổ sung thuyết minh đề tài', processStep: '8,9', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM09', fullCode: 'BM.09-QT.01-KHCN', name: 'Báo cáo tình hình thực hiện đề tài', processStep: '9', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM11', fullCode: 'BM.11-QT.01-KHCN', name: 'Đề nghị nghiệm thu đề tài', processStep: '11', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM12', fullCode: 'BM.12-QT.01-KHCN', name: 'Biên bản bàn giao sản phẩm', processStep: '12', storageLocation: 'P.QLKH&HTQT, VP Khoa', retentionYears: null, criteria: null },
  { code: 'BM14', fullCode: 'BM.14-QT.01-KHCN', name: 'Phiếu đánh giá nghiệm thu', processStep: '11', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: [{ ma: '1.1', ten: 'Mức độ hoàn thành mục tiêu', max: 15 }, { ma: '1.2', ten: 'Mức độ hoàn thành nội dung', max: 15 }, { ma: '1.3', ten: 'Phương pháp nghiên cứu', max: 5 }, { ma: '1.4', ten: 'Sản phẩm khoa học', max: 5 }, { ma: '1.5', ten: 'Sản phẩm ứng dụng', max: 10 }, { ma: '2.1', ten: 'Giá trị khoa học', max: 10 }, { ma: '2.2', ten: 'Giá trị ứng dụng', max: 10 }, { ma: '3.1', ten: 'Hiệu quả giáo dục đào tạo', max: 10 }, { ma: '3.2', ten: 'Hiệu quả kinh tế – xã hội', max: 5 }, { ma: '3.3', ten: 'Chuyển giao & địa chỉ ứng dụng', max: 5 }, { ma: '4', ten: 'Chất lượng báo cáo tổng kết', max: 5 }, { ma: '5', ten: 'Kết quả vượt trội', max: 5 }] },
  { code: 'BM15', fullCode: 'BM.15-QT.01-KHCN', name: 'Phiếu nhận xét phản biện', processStep: '11', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: [{ ma: '1', ten: 'Mức độ hoàn thành so với thuyết minh' }, { ma: '2', ten: 'Giá trị khoa học và ứng dụng' }, { ma: '3', ten: 'Ý kiến kiến nghị khác' }] },
  { code: 'BM21', fullCode: 'BM.21-QT.01-KHCN', name: 'Quyết định giao nhiệm vụ thực hiện đề tài', processStep: '6', storageLocation: 'P.QLKH&HTQT, BGH', retentionYears: null, criteria: null },
  { code: 'BM22', fullCode: 'BM.22-QT.01-KHCN', name: 'Hợp đồng thực hiện đề tài', processStep: '7', storageLocation: 'P.QLKH&HTQT, P.KH-TC', retentionYears: null, criteria: null },
  { code: 'BM23', fullCode: 'BM.23-QT.01-KHCN', name: 'Báo cáo giải trình hoàn thiện hồ sơ nghiệm thu', processStep: '12', storageLocation: 'P.QLKH&HTQT', retentionYears: null, criteria: null },
  { code: 'BM24', fullCode: 'BM.24-QT.01-KHCN', name: 'Thuyết minh đề tài', processStep: '4,8,10', storageLocation: 'P.QLKH&HTQT, CNĐT', retentionYears: null, criteria: null },
  { code: 'BM25', fullCode: 'BM.25-QT.01-KHCN', name: 'Báo cáo tổng kết đề tài cấp Trường', processStep: '11', storageLocation: 'P.QLKH&HTQT, TTHL', retentionYears: null, criteria: null },
]

const demoDocuments: Array<Record<string, unknown>> = [
  { id: 1, projectId: 1, projectCode: 'NCKH-2026-0001', projectTitle: String(demoProjects[0].title), departmentCode: 'CNTT', formCode: 'BM01', formName: 'Đề xuất đề tài', fileName: null, fileSize: null, contentType: null, hasPhysicalFile: false, uploadedBy: 1, uploadedByName: 'TS. Nguyễn Minh Anh', version: 1, status: 'APPROVED', previousVersionId: null, content: { ma_de_tai: 'NCKH-2026-0001', tong_khoan: 45000000 }, createdAt: '2026-02-01T09:00:00' },
  { id: 2, projectId: 1, projectCode: 'NCKH-2026-0001', projectTitle: String(demoProjects[0].title), departmentCode: 'CNTT', formCode: 'BM24', formName: 'Thuyết minh đề tài', fileName: null, fileSize: null, contentType: null, hasPhysicalFile: false, uploadedBy: 1, uploadedByName: 'TS. Nguyễn Minh Anh', version: 2, status: 'APPROVED', previousVersionId: null, content: { giai_doan: 'HOAN_CHINH', loai_nghien_cuu: 'UNG_DUNG' }, createdAt: '2026-03-05T10:00:00' },
]

const demoDecisions: Array<Record<string, unknown>> = [
  { id: 1, decisionNumber: 'QĐ-118/ĐHSPKT-KHCN', decisionType: 'GIAO_NHIEM_VU', signedDate: '2026-03-10', fileName: null, hasFile: false, allocations: [{ projectId: 1, projectCode: 'NCKH-2026-0001', projectTitle: String(demoProjects[0].title), assignedBudget: 42000000 }], createdAt: '2026-03-10T08:30:00' },
]

const demoContracts: Array<Record<string, unknown>> = [
  { id: 1, contractNumber: 'HĐ-2026-001/KHCN', projectId: 1, projectCode: 'NCKH-2026-0001', projectTitle: String(demoProjects[0].title), projectStatus: 'IN_PROGRESS', principalInvestigatorId: 1, assignedBudget: 42000000, advanceRequested: true, advanceAmount: 21000000, remainingBudget: 21000000, signingDeadline: '2026-04-10', signedDate: '2026-03-15', startDate: '2026-03-15', endDate: '2027-03-15', liquidated: false, liquidationDate: null, liquidationNote: null, createdAt: '2026-03-12T08:00:00' },
]

const demoCouncils: Array<Record<string, unknown>> = [
  {
    id: 1, code: 'HD-2026-01', name: 'Hội đồng xác định danh mục đề tài KH&CN đợt 1', councilType: 'DANH_MUC', decisionId: null, departmentCode: 'DIEN', disciplineGroup: 'Kỹ thuật Điện', status: 'DA_CO_QUYET_DINH', meetingDate: '2026-02-25', meetingTime: '08:30:00', meetingLocation: 'Phòng họp A203', note: '',
    assignments: [
      { id: 1, projectId: 2, projectCode: 'NCKH-2026-0002', projectTitle: String(demoProjects[1].title), userId: 1, fullName: 'TS. Nguyễn Minh Anh', external: false, workplace: 'Trường ĐHSPKT', position: 'CHU_TICH' },
      { id: 2, projectId: 2, projectCode: 'NCKH-2026-0002', projectTitle: String(demoProjects[1].title), userId: 3, fullName: 'PGS.TS. Lê Hoàng Nam', external: true, workplace: 'Trường ĐH Bách khoa – ĐHĐN', position: 'PHAN_BIEN_1' },
    ],
    projectSummaries: [
      { projectId: 2, projectCode: 'NCKH-2026-0002', projectTitle: String(demoProjects[1].title), projectStatus: 'SCREENED', presentMemberCount: 2, absentMemberCount: 0, guests: null, passVoteCount: 0, failVoteCount: 0, totalScore: null, totalScoreCount: null, initialAvgScore: null, validScoreCount: null, invalidScoreCount: null, validTotalScore: null, finalAvgScore: null, result: null, requiredRevisions: null, conclusion: null, liquidationReason: null, recoveredBudget: null, finalized: false, finalizedAt: null },
    ],
    createdAt: '2026-02-15T08:00:00',
  },
]

const demoAssessments: Array<Record<string, unknown>> = []

const demoProgressReports: Array<Record<string, unknown>> = [
  { id: 1, projectId: 1, projectCode: 'NCKH-2026-0001', projectTitle: String(demoProjects[0].title), reportDate: '2026-09-15', formType: 'BM09', createdBy: 1, createdByName: 'TS. Nguyễn Minh Anh', implementedContent: 'Hoàn thành thu thập dữ liệu học tập và huấn luyện mô hình dự báo giai đoạn 1.', producedOutputs: '01 bộ dữ liệu chuẩn hóa và mô hình thử nghiệm', spentAmount: 16500000, selfAssessment: 'Đảm bảo tiến độ theo hợp đồng', details: null, councilId: null, meetingDate: null, meetingLocation: null, conclusion: 'Đã xác nhận tiến độ kỳ giữa', status: 'APPROVED', createdAt: '2026-09-15T10:00:00' },
]

const demoAdjustments: Array<Record<string, unknown>> = []

const demoConfiguration = [
  { key: 'co_quan_chu_tri', value: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng', description: 'BM.24 mục 6' },
  { key: 'diem_dat_tuyen_chon', value: '55', description: 'Ngưỡng điểm đạt BM.06/07' },
  { key: 'do_lech_diem_khong_hop_le', value: '20', description: 'BM.07/16: lệch > 20 so với điểm TB ban đầu' },
  { key: 'so_ngay_han_ky_hop_dong', value: '30', description: 'Thời hạn ký hợp đồng (ngày)' },
  { key: 'ty_le_tam_ung_phan_tram', value: '50', description: 'BM.22 Điều 3: tạm ứng 50% tổng kinh phí' },
]

const demoAuditLogs: Array<Record<string, unknown>> = [
  { id: 1, userId: 1, actorName: 'TS. Nguyễn Minh Anh', action: 'DOI_TRANG_THAI', entityName: 'de_tai', entityId: '1', ipAddress: '127.0.0.1', details: { tu: 'CONTRACT_SIGNED', den: 'IN_PROGRESS', ly_do: 'Bắt đầu triển khai thực hiện đề tài theo hợp đồng' }, createdAt: '2026-03-16T09:00:00' },
  { id: 2, userId: 1, actorName: 'TS. Nguyễn Minh Anh', action: 'DOI_TRANG_THAI', entityName: 'de_tai', entityId: '2', ipAddress: '127.0.0.1', details: { tu: 'PROPOSED', den: 'SCREENED', ly_do: 'Hồ sơ hợp lệ, cân đối kinh phí đợt 1' }, createdAt: '2026-02-12T09:00:00' },
]

async function demoAdapter(config: import('axios').InternalAxiosRequestConfig) {
  await new Promise((resolve) => setTimeout(resolve, 120))
  const rawUrl = (config.url ?? '').replace(/^https?:\/\/[^/]+/, '').replace('/api/v1', '')
  const path = rawUrl.split('?')[0]
  const method = (config.method ?? 'get').toLowerCase()
  const body = config.data && typeof config.data === 'string' ? JSON.parse(config.data) : (config.data ?? {})
  let data: unknown = []

  if (path === '/departments' && method === 'get') data = demoDepartments
  else if (path === '/registration-periods' && method === 'get') data = demoPeriods
  else if (path === '/users' && method === 'get') data = demoUsers
  else if (path === '/users/directory' && method === 'get') data = demoUsers
  else if (path === '/projects' && method === 'get') data = demoProjects
  else if (path === '/projects' && method === 'post') {
    const id = demoProjects.length + 1
    const created = { id, code: `NCKH-2026-000${id}`, ...body, principalInvestigatorId: 1, principalInvestigatorName: 'TS. Nguyễn Minh Anh', status: 'DRAFT', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    demoProjects.unshift(created)
    data = created
  } else if (/^\/projects\/\d+\/history$/.test(path)) {
    const pid = path.split('/')[2]
    data = demoAuditLogs.filter((l) => l.entityName === 'de_tai' && l.entityId === pid)
  } else if (/^\/projects\/\d+\/members$/.test(path) && method === 'get') {
    const pid = Number(path.split('/')[2])
    data = demoMembers.filter((m) => m.projectId === pid)
  } else if (/^\/projects\/\d+\/members$/.test(path) && method === 'post') {
    const pid = Number(path.split('/')[2])
    const u = demoUsers.find((x) => x.id === body.userId)
    const created = { id: Date.now(), projectId: pid, fullName: u?.fullName ?? 'Thành viên', username: u?.username ?? '', departmentCode: u?.departmentCode ?? null, degree: u?.degree ?? null, ...body }
    demoMembers.push(created)
    data = created
  } else if (/^\/projects\/\d+\/documents$/.test(path) && method === 'get') {
    const pid = Number(path.split('/')[2])
    data = demoDocuments.filter((d) => d.projectId === pid)
  } else if (/^\/projects\/\d+\/documents\/json$/.test(path) && method === 'post') {
    const pid = Number(path.split('/')[2])
    const p = demoProjects.find((x) => x.id === pid)
    const f = demoForms.find((x) => x.code === body.formCode)
    const created = { id: Date.now(), projectId: pid, projectCode: p?.code ?? '', projectTitle: p?.title ?? '', departmentCode: p?.departmentCode ?? '', formCode: body.formCode, formName: f?.name ?? body.formCode, fileName: null, fileSize: null, contentType: null, hasPhysicalFile: false, uploadedBy: 1, uploadedByName: 'TS. Nguyễn Minh Anh', version: 1, status: 'SUBMITTED', previousVersionId: null, content: body.content, createdAt: new Date().toISOString() }
    demoDocuments.unshift(created)
    data = created
  } else if (path === '/documents/archive') data = demoDocuments
  else if (path === '/forms') data = demoForms
  else if (path === '/configuration') data = demoConfiguration
  else if (path === '/decisions' && method === 'get') data = demoDecisions
  else if (path === '/decisions' && method === 'post') {
    const created = { id: Date.now(), ...body, hasFile: false, fileName: null, createdAt: new Date().toISOString() }
    demoDecisions.unshift(created)
    for (const a of body.allocations ?? []) {
      const p = demoProjects.find((x) => x.id === a.projectId)
      if (p && body.decisionType === 'GIAO_NHIEM_VU') p.assignedBudget = a.assignedBudget
    }
    data = created
  } else if (path === '/contracts' && method === 'get') data = demoContracts
  else if (path === '/contracts' && method === 'post') {
    const p = demoProjects.find((x) => x.id === body.projectId)
    const assigned = Number(p?.assignedBudget ?? 40000000)
    const adv = body.advanceRequested ? Number(body.advanceAmount ?? assigned * 0.5) : 0
    const created = { id: Date.now(), ...body, projectCode: p?.code ?? '', projectTitle: p?.title ?? '', projectStatus: p?.status ?? null, principalInvestigatorId: p?.principalInvestigatorId ?? 1, assignedBudget: assigned, advanceAmount: adv, remainingBudget: assigned - adv, signedDate: null, liquidated: false, createdAt: new Date().toISOString() }
    demoContracts.unshift(created)
    data = created
  } else if (/^\/contracts\/\d+\/sign$/.test(path)) {
    const cid = Number(path.split('/')[2])
    const c = demoContracts.find((x) => x.id === cid)
    if (c) {
      c.signedDate = new Date().toISOString().slice(0, 10)
      const p = demoProjects.find((x) => x.id === c.projectId)
      if (p) { p.status = 'CONTRACT_SIGNED'; c.projectStatus = 'CONTRACT_SIGNED' }
    }
    data = c ?? {}
  } else if (path === '/councils' && method === 'get') data = demoCouncils
  else if (path === '/councils' && method === 'post') {
    const created = { id: Date.now(), ...body, assignments: [], projectSummaries: [], createdAt: new Date().toISOString() }
    demoCouncils.unshift(created)
    data = created
  } else if (path === '/assessments/my-assignments') {
    data = [
      { councilId: 1, councilCode: 'HD-2026-01', councilName: 'Hội đồng xác định danh mục đề tài KH&CN đợt 1', councilType: 'DANH_MUC', councilStatus: 'DA_CO_QUYET_DINH', meetingDate: '2026-02-25', projectId: 2, projectCode: 'NCKH-2026-0002', projectTitle: String(demoProjects[1].title), position: 'CHU_TICH', finalized: false, applicableForms: ['BM04'], submittedAssessments: demoAssessments },
    ]
  } else if (/^\/councils\/\d+\/projects\/\d+\/assessments$/.test(path)) {
    data = demoAssessments
  } else if (path === '/assessments' && method === 'post') {
    const created = { id: Date.now(), ...body, councilCode: 'HD-2026-01', projectCode: 'NCKH-2026-0002', projectTitle: String(demoProjects[1].title), evaluatorId: 1, evaluatorName: 'TS. Nguyễn Minh Anh', position: 'CHU_TICH', createdAt: new Date().toISOString() }
    demoAssessments.splice(0, demoAssessments.length, created)
    data = created
  } else if (/^\/councils\/\d+\/projects\/\d+\/summarize$/.test(path)) {
    const cid = Number(path.split('/')[2])
    const pid = Number(path.split('/')[4])
    const c = demoCouncils.find((x) => x.id === cid)
    const p = demoProjects.find((x) => x.id === pid)
    if (c && p && body.finalizeResult) {
      p.status = body.result === 'KHONG_DAT' ? 'REJECTED' : 'LIST_APPROVED'
      const summaries = c.projectSummaries as Array<Record<string, unknown>>
      const s = summaries.find((item) => item.projectId === pid)
      if (s) { s.finalized = true; s.result = body.result ?? 'DAT'; s.passVoteCount = 2 }
    }
    data = c ?? {}
  } else if (path === '/progress-reports' && method === 'get') data = demoProgressReports
  else if (path === '/progress-reports' && method === 'post') {
    const p = demoProjects.find((x) => x.id === body.projectId)
    const created = { id: Date.now(), ...body, projectCode: p?.code ?? '', projectTitle: p?.title ?? '', createdBy: 1, createdByName: 'TS. Nguyễn Minh Anh', status: body.formType === 'BM10' ? 'APPROVED' : 'SUBMITTED', createdAt: new Date().toISOString() }
    demoProgressReports.unshift(created)
    data = created
  } else if (path === '/adjustments' && method === 'get') data = demoAdjustments
  else if (path === '/adjustments' && method === 'post') {
    const p = demoProjects.find((x) => x.id === body.projectId)
    const created = { id: Date.now(), ...body, projectCode: p?.code ?? '', projectTitle: p?.title ?? '', requesterId: 1, requesterName: 'TS. Nguyễn Minh Anh', status: 'SUBMITTED', createdAt: new Date().toISOString() }
    demoAdjustments.unshift(created)
    data = created
  } else if (path === '/notifications') {
    data = [
      { id: 'ev-1-2', category: 'ACTION_REQUIRED', severity: 'INFO', title: 'Phiếu chấm hội đồng HD-2026-01 · NCKH-2026-0002', message: 'Vị trí: CHU_TICH · Vui lòng hoàn thành phiếu đánh giá BM04.', projectId: 2, projectCode: 'NCKH-2026-0002', targetPage: 'assessments', timestamp: new Date().toISOString() },
      { id: 'log-1', category: 'ACTIVITY', severity: 'SUCCESS', title: 'Cập nhật trạng thái đề tài NCKH-2026-0001: CONTRACT_SIGNED → IN_PROGRESS', message: 'Bắt đầu triển khai thực hiện đề tài theo hợp đồng', projectId: 1, projectCode: 'NCKH-2026-0001', targetPage: 'projects', timestamp: '2026-03-16T09:00:00' },
    ]
  } else if (path === '/reports/overview') {
    data = {
      totalProjects: demoProjects.length,
      inProgressProjects: demoProjects.filter((p) => p.status === 'IN_PROGRESS').length,
      completedProjects: demoProjects.filter((p) => p.status === 'COMPLETED').length,
      settledProjects: demoProjects.filter((p) => p.financiallySettled).length,
      archivedProjects: demoProjects.filter((p) => p.archived).length,
      totalProposedBudget: 85000000,
      totalAssignedBudget: 42000000,
      totalAdvanceBudget: 21000000,
      totalSpentReported: 16500000,
      byStatus: { IN_PROGRESS: 1, SCREENED: 1 },
      byDepartment: { CNTT: 1, DIEN: 1 },
      byAcceptanceGrade: {},
    }
  } else if (path === '/audit-logs') {
    data = demoAuditLogs
  } else if (method === 'post' && /^\/projects\/\d+\/[a-z-]+$/.test(path)) {
    const [, , pidStr, action] = path.split('/')
    const p = demoProjects.find((item) => item.id === Number(pidStr))
    if (p) {
      const prev = String(p.status)
      if (action === 'submit') p.status = 'PROPOSED'
      else if (action === 'return-proposal') { p.status = 'DRAFT'; p.returnReason = body.reason }
      else if (action === 'screen') p.status = 'SCREENED'
      else if (action === 'submit-description') { p.researchType = body.researchType; if (p.status === 'LIST_APPROVED') p.status = 'PRELIMINARY_SUBMITTED' }
      else if (action === 'start-implementation') p.status = 'IN_PROGRESS'
      else if (action === 'request-acceptance') p.status = 'ACCEPTANCE_REQUESTED'
      else if (action === 'require-revision') p.status = 'REVISION_REQUIRED'
      else if (action === 'confirm-handover') { p.status = 'LIQUIDATED'; p.completionCertificateNo = body.completionCertificateNo }
      else if (action === 'settle-finance') p.financiallySettled = true
      else if (action === 'archive') { p.archived = true; if (p.status === 'LIQUIDATED') p.status = 'COMPLETED' }
      demoAuditLogs.unshift({ id: Date.now(), userId: 1, actorName: 'TS. Nguyễn Minh Anh', action: 'DOI_TRANG_THAI', entityName: 'de_tai', entityId: pidStr, ipAddress: '127.0.0.1', details: { tu: prev, den: p.status, ly_do: body.reason ?? action }, createdAt: new Date().toISOString() })
    }
    data = p ?? {}
  } else if (method === 'post' || method === 'put') {
    data = body
  }

  return { data, status: 200, statusText: 'OK', headers: {}, config }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1',
  headers: { 'Content-Type': 'application/json' },
  adapter: (config) =>
    config.headers.Authorization === 'Bearer local-demo-token'
      ? demoAdapter(config)
      : axios.getAdapter(axios.defaults.adapter)(config),
})
