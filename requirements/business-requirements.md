# BUSINESS REQUIREMENTS
# HỆ THỐNG QUẢN LÝ ĐỀ TÀI NGHIÊN CỨU KHOA HỌC

**Project:** Scientific Research Project Management System (DATN)

**Institution:** Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng

**Business Process Reference:** QT.01-KHCN – Quản lý đề tài KH&CN cấp Trường

**Database Reference:** `DATN_lite.sql`

**Document Version:** 2.0

---

## 1. TỔNG QUAN

### 1.1. Mục đích

Xây dựng hệ thống Web hỗ trợ quản lý tập trung các đề tài nghiên cứu khoa học, số hóa quy trình đăng ký, tiếp nhận, xét duyệt, giao nhiệm vụ, triển khai, nghiệm thu và lưu trữ hồ sơ.

Hệ thống giúp:
- Quản lý thông tin đề tài và các đợt đăng ký.
- Số hóa các biểu mẫu và hồ sơ liên quan.
- Theo dõi quá trình xử lý đề tài theo từng bước nghiệp vụ.
- Quản lý hội đồng đánh giá và kết quả xét duyệt.
- Quản lý tiến độ, kinh phí và sản phẩm nghiên cứu.
- Quản lý nghiệm thu, bàn giao, thanh lý và quyết toán.
- Hỗ trợ tra cứu, thống kê và truy vết lịch sử xử lý.

### 1.2. Phạm vi

Hệ thống tập trung vào các nghiệp vụ:

1. Quản lý đợt đăng ký đề tài.
2. Đăng ký và tiếp nhận đề xuất.
3. Kiểm tra và đánh giá thông tin đề xuất.
4. Xác định danh mục đề tài.
5. Xét duyệt chủ nhiệm đề tài.
6. Phê duyệt và giao nhiệm vụ.
7. Ký hợp đồng.
8. Thực hiện đề tài.
9. Báo cáo tiến độ.
10. Tiếp tục thực hiện đề tài.
11. Nghiệm thu.
12. Hoàn thiện, bàn giao và thanh lý.
13. Quyết toán.
14. Lưu hồ sơ.

**Lưu ý về phạm vi:** QT.01-KHCN là quy trình quản lý đề tài KH&CN cấp Trường. Database còn hỗ trợ `CAP_SINH_VIEN`. Các nghiệp vụ riêng của đề tài cấp sinh viên cần được xác nhận bằng quy trình tương ứng, không mặc định toàn bộ quy định cấp Trường áp dụng cho cấp sinh viên.

### 1.3. Tài liệu căn cứ

| Tài liệu | Mục đích sử dụng |
|---|---|
| QT.01-KHCN | Xác định trình tự nghiệp vụ, trách nhiệm và biểu mẫu |
| DATN_lite.sql | Xác định cấu trúc dữ liệu, vai trò, trạng thái và quan hệ |
| Đề cương đồ án | Xác định mục tiêu, phạm vi và chức năng phần mềm |
| Nhiệm vụ đồ án | Xác định nội dung triển khai và kết quả dự kiến |

### 1.4. Nguyên tắc xây dựng nghiệp vụ

- Quy trình QT.01-KHCN là căn cứ chính để xác định thứ tự xử lý nghiệp vụ.
- Database là căn cứ để thiết kế cách lưu trữ và quản lý dữ liệu.
- Không đồng nhất trạng thái ENUM với tên bước chính thức trong quy trình.
- Không tự tạo thêm quyền phê duyệt hoặc điều kiện xét duyệt khi tài liệu không quy định.
- Các chức năng bổ sung nhằm phục vụ số hóa phải được phân biệt với quy định chính thức của nhà trường.

---

## 2. ACTORS AND ROLES – TÁC NHÂN VÀ VAI TRÒ

### 2.1. Các vai trò trong hệ thống

Database định nghĩa các vai trò trong bảng `nguoi_dung_vai_tro`.

| Role | Tên vai trò | Trách nhiệm |
|---|---|---|
| `ADMIN` | System Administrator | Quản trị tài khoản và cấu hình hệ thống |
| `QLKH` | Research Management Office | Quản lý và điều phối quy trình nghiên cứu khoa học |
| `BCN_KHOA` | Faculty Management | Tiếp nhận, tổng hợp và phối hợp xử lý hồ sơ tại khoa |
| `BGH` | University Board | Xem xét, phê duyệt và ban hành quyết định theo thẩm quyền |
| `KH_TC` | Finance Department | Thực hiện nghiệp vụ quyết toán kinh phí |
| `HOI_DONG` | Council Member | Tham gia đánh giá, xét duyệt và nghiệm thu theo hội đồng được phân công |
| `GIANG_VIEN` | Lecturer | Giảng viên tham gia hoạt động nghiên cứu |
| `CHU_NHIEM` | Principal Investigator | Người chịu trách nhiệm chính về đề tài |
| `THANH_VIEN` | Project Member | Thành viên tham gia thực hiện đề tài |
| `SINH_VIEN` | Student | Sinh viên tham gia hoạt động nghiên cứu |

### 2.2. Trách nhiệm theo quy trình QT.01-KHCN

| Đơn vị / cá nhân | Trách nhiệm |
|---|---|
| P.QLKH&HTQT | Thông báo đăng ký, kiểm tra đề xuất, rà soát kinh phí, tham mưu thành lập hội đồng, theo dõi tiến độ, tổ chức nghiệm thu và lưu hồ sơ |
| BCN Khoa | Phổ biến thông báo, tiếp nhận đề xuất, tổng hợp danh mục, phối hợp xét duyệt và nghiệm thu |
| CNĐT | Đề xuất đề tài, lập thuyết minh, trình bày nghiên cứu, ký hợp đồng, triển khai, báo cáo tiến độ và hoàn thiện hồ sơ |
| BGH / Hiệu trưởng | Ban hành quyết định theo thẩm quyền, phê duyệt đề tài và xem xét các đề nghị thuộc thẩm quyền |
| Hội đồng | Đánh giá đề xuất, xác định danh mục, tuyển chọn chủ nhiệm và đánh giá nghiệm thu |
| P.KH-TC | Thực hiện quyết toán theo quy trình thanh toán, tạm ứng của đơn vị |

### 2.3. Nguyên tắc phân quyền

1. Người dùng chỉ được thực hiện chức năng phù hợp với vai trò được cấp.
2. `QLKH` thực hiện các công việc tiếp nhận, kiểm tra, tổng hợp và tham mưu theo quy trình.
3. `BCN_KHOA` thực hiện các công việc thuộc phạm vi khoa và phối hợp với QLKH.
4. `BGH` thực hiện các quyết định thuộc thẩm quyền của Ban Giám hiệu/Hiệu trưởng.
5. `HOI_DONG` chỉ được đánh giá đề tài thuộc hội đồng được phân công.
6. `CHU_NHIEM` được quản lý hồ sơ và thực hiện các nghiệp vụ liên quan đến đề tài mình phụ trách.
7. `KH_TC` xử lý nghiệp vụ quyết toán theo phạm vi được giao.
8. `ADMIN` quản trị hệ thống, không mặc nhiên có quyền phê duyệt nghiệp vụ.

Các quyền chi tiết của `GIANG_VIEN`, `THANH_VIEN` và `SINH_VIEN` cần được xác định theo phạm vi đề tài và quy trình áp dụng.

---

## 3. BUSINESS WORKFLOW – QUY TRÌNH NGHIỆP VỤ

Quy trình QT.01-KHCN bao gồm **14 bước chính thức**.

### 3.1. Danh sách 14 bước

| Bước | Tên nghiệp vụ | Người chịu trách nhiệm | Biểu mẫu |
|---|---|---|---|
| 1 | Thông báo đăng ký | P.QLKH&HTQT, BCN Khoa, CNĐT | BM01 |
| 2 | Tiếp nhận đề xuất đề tài | BCN Khoa, CNĐT | BM01, BM02, BM03 |
| 3 | Kiểm tra, đánh giá thông tin | P.QLKH&HTQT | - |
| 4 | Xác định danh mục đề tài | P.QLKH&HTQT, BCN Khoa, CNĐT | BM04, BM05 |
| 5 | Xét duyệt chủ nhiệm đề tài | P.QLKH&HTQT, BCN Khoa, CNĐT | BM06, BM07 |
| 6 | Phê duyệt đề tài | BGH, P.QLKH&HTQT | BM21 |
| 7 | Ký hợp đồng | BGH, P.QLKH&HTQT, CNĐT | BM22 |
| 8 | Thực hiện đề tài | CNĐT | BM24, BM08 |
| 9 | Báo cáo tiến độ | P.QLKH&HTQT, CNĐT | BM08, BM09, BM10 |
| 10 | Tiếp tục thực hiện đề tài | CNĐT | BM24 |
| 11 | Nghiệm thu | P.QLKH&HTQT, BCN Khoa, CNĐT | BM11, BM13–BM16, BM25 |
| 12 | Hoàn thiện, bàn giao, thanh lý | P.QLKH&HTQT, BCN Khoa, CNĐT | BM12, BM17–BM19, BM23 |
| 13 | Quyết toán | P.KH-TC, CNĐT | Theo quy trình thanh toán, tạm ứng |
| 14 | Lưu hồ sơ | P.QLKH&HTQT | - |

### 3.2. Chi tiết từng bước

#### Bước 1. Thông báo đăng ký

**Mục đích:** Thông báo kế hoạch và hướng dẫn đăng ký đề tài KH&CN.

**Quy trình:**
1. P.QLKH&HTQT căn cứ kế hoạch KH&CN hằng năm của nhà trường.
2. P.QLKH&HTQT gửi thông báo và kế hoạch đăng ký đến các đơn vị.
3. Các đơn vị phổ biến thông báo đến cán bộ, giảng viên.
4. Cá nhân hoặc nhóm nghiên cứu lập phiếu đề xuất đề tài.
5. Người đề xuất nộp phiếu cho lãnh đạo đơn vị.

**Trách nhiệm:** P.QLKH&HTQT, BCN Khoa, CNĐT.

**Biểu mẫu:** BM01 – Phiếu đề xuất đề tài.

#### Bước 2. Tiếp nhận đề xuất đề tài

**Mục đích:** Tiếp nhận và tổng hợp các đề xuất từ các đơn vị.

**Quy trình:**
1. BCN Khoa tiếp nhận Phiếu đề xuất đề tài.
2. Đơn vị lập danh mục tổng hợp các đề xuất.
3. Đơn vị gửi phiếu đề xuất và danh mục tổng hợp về P.QLKH&HTQT.
4. Đối với đề tài có sản phẩm ứng dụng, CNĐT phải nộp thêm giấy xác nhận phối hợp và sử dụng sản phẩm sau khi hoàn thành.

**Trách nhiệm:** BCN Khoa, CNĐT.

**Biểu mẫu:**
- BM01 – Đề xuất đề tài.
- BM02 – Giấy xác nhận phối hợp và sử dụng sản phẩm.
- BM03 – Danh mục đề tài KH&CN cấp Trường.

#### Bước 3. Kiểm tra, đánh giá thông tin

**Mục đích:** Kiểm tra tính đầy đủ của đề xuất và cân đối kinh phí đăng ký.

**Quy trình:**
1. P.QLKH&HTQT kiểm tra phiếu đề xuất của CNĐT.
2. Kiểm tra danh mục đề tài do đơn vị gửi.
3. Rà soát và cân đối tổng mức kinh phí đăng ký phù hợp với kinh phí được phân bổ.
4. Tham mưu BGH phương án xét duyệt và mức kinh phí cho từng loại đề tài.
5. Thông báo phương án xét duyệt và mức kinh phí cho CNĐT.
6. Yêu cầu CNĐT điều chỉnh nội dung phiếu đề xuất nếu cần.

**Trách nhiệm:** P.QLKH&HTQT.

**Hỗ trợ:** BCN Khoa.

**Kết quả:**
- Thông tin đạt yêu cầu: chuyển sang bước 4.
- Thông tin chưa đạt yêu cầu: quay lại bước 2 để xử lý.

#### Bước 4. Xác định danh mục đề tài

**Mục đích:** Đánh giá đề xuất và xác định danh mục đề tài được tiếp tục tuyển chọn.

**Quy trình:**
1. P.QLKH&HTQT tham mưu BGH thành lập hội đồng đánh giá đề xuất.
2. Hội đồng tổ chức họp và đánh giá đề xuất.
3. Hội đồng đánh giá dựa trên các tiêu chí:
   - Tên đề tài.
   - Tính cấp thiết.
   - Mục tiêu.
   - Nội dung nghiên cứu.
   - Sản phẩm và kết quả dự kiến.
4. Hội đồng ghi nhận kết quả đánh giá và lập biên bản cuộc họp.
5. P.QLKH&HTQT thông báo danh mục đề tài được duyệt bằng văn bản.
6. Đề tài được đánh giá đạt tiếp tục tham gia tuyển chọn chủ nhiệm đề tài.
7. Đề tài còn lại bị loại.
8. CNĐT hoàn chỉnh thuyết minh theo mẫu, nộp 05 bộ bản giấy cho mỗi đề tài và file mềm cho BCN Khoa.
9. Khoa tổng hợp thuyết minh và gửi P.QLKH&HTQT.

**Trách nhiệm:** P.QLKH&HTQT, BCN Khoa, CNĐT.

**Biểu mẫu:**
- BM04 – Phiếu đánh giá đề xuất.
- BM05 – Biên bản họp hội đồng xác định danh mục.
- BM24 – Thuyết minh đề tài.

#### Bước 5. Xét duyệt chủ nhiệm đề tài

**Mục đích:** Tuyển chọn cá nhân hoặc nhóm nghiên cứu đáp ứng tiêu chuẩn làm chủ nhiệm đề tài.

**Quy trình:**
1. Cá nhân hoặc nhóm nghiên cứu đáp ứng đủ tiêu chuẩn CNĐT mới được tham gia tuyển chọn.
2. P.QLKH&HTQT tham mưu BGH thành lập hội đồng tuyển chọn chủ nhiệm đề tài.
3. Hội đồng tổ chức họp và đánh giá theo tiêu chí tuyển chọn CNĐT.
4. Hội đồng ghi nhận xét vào phiếu chấm và tổng hợp kết quả bằng biên bản.
5. CNĐT trình bày nội dung nghiên cứu tại buổi họp.
6. P.QLKH&HTQT gửi biên bản họp hội đồng đến các CNĐT.
7. Đề tài được duyệt tiếp tục hoàn thiện hồ sơ và ký hợp đồng.
8. Đề tài còn lại bị loại.

**Trách nhiệm:** P.QLKH&HTQT, BCN Khoa, CNĐT.

**Biểu mẫu:**
- BM06 – Phiếu đánh giá thuyết minh.
- BM07 – Biên bản họp hội đồng tuyển chọn chủ nhiệm đề tài.

#### Bước 6. Phê duyệt đề tài

**Mục đích:** Ban hành quyết định phê duyệt danh sách chủ nhiệm và kinh phí được giao.

**Quy trình:**
1. Căn cứ kết quả tuyển chọn và nguồn kinh phí được phân bổ.
2. Hiệu trưởng ban hành quyết định phê duyệt danh sách chủ nhiệm đề tài và định mức kinh phí cấp cho các đề tài.
3. CNĐT hoàn chỉnh thuyết minh theo kết luận của biên bản họp hội đồng tuyển chọn.
4. CNĐT in 03 cuốn cho mỗi đề tài và nộp lãnh đạo đơn vị.
5. Đơn vị tập hợp thuyết minh của các CNĐT và nộp P.QLKH&HTQT.
6. P.QLKH&HTQT kiểm tra, rà soát nội dung chỉnh sửa.
7. P.QLKH&HTQT tổng hợp kết quả tuyển chọn và báo cáo Hiệu trưởng.

**Trách nhiệm:** BGH, P.QLKH&HTQT.

**Biểu mẫu:** BM21 – Quyết định giao nhiệm vụ thực hiện đề tài.

#### Bước 7. Ký hợp đồng

**Mục đích:** Xác lập trách nhiệm thực hiện đề tài giữa nhà trường và CNĐT.

**Quy trình:**
1. P.QLKH&HTQT căn cứ danh mục đề tài đã được phê duyệt để lập hợp đồng.
2. Hợp đồng được gửi cho CNĐT kiểm tra.
3. CNĐT phản hồi ý kiến nếu có.
4. Sau khi thống nhất nội dung, CNĐT ký hợp đồng tại đơn vị.
5. Đơn vị tập hợp hợp đồng đã ký và gửi P.QLKH&HTQT.
6. Nếu quá thời gian ký hợp đồng theo thông báo của P.QLKH&HTQT mà CNĐT không ký thì đề tài bị hủy.

**Trách nhiệm:** BGH, P.QLKH&HTQT, CNĐT.

**Biểu mẫu:** BM22 – Hợp đồng thực hiện đề tài.

#### Bước 8. Thực hiện đề tài

**Mục đích:** Triển khai nghiên cứu theo nội dung đã được phê duyệt.

**Quy trình:**
1. CNĐT triển khai đề tài theo thuyết minh đã được duyệt.
2. Việc tạm ứng và quyết toán kinh phí thực hiện theo tiến độ ghi trong hợp đồng.
3. Khi cần điều chỉnh hoặc bổ sung nội dung thuyết minh, CNĐT lập đơn đề nghị.
4. Đơn đề nghị được trình Hiệu trưởng xem xét theo Quy định quản lý đề tài cấp Trường.

**Trách nhiệm:** CNĐT.

**Biểu mẫu:**
- BM24 – Thuyết minh đề tài.
- BM08 – Đề nghị thay đổi, bổ sung thuyết minh đề tài.

#### Bước 9. Báo cáo tiến độ

**Mục đích:** Theo dõi tình hình thực hiện đề tài và xem xét gia hạn khi cần thiết.

**Quy trình:**
1. Trường hợp CNĐT cần gia hạn tiến độ thực hiện đề tài trong vòng 06 tháng kể từ khi thực hiện đề tài, CNĐT gửi đề nghị đến P.QLKH&HTQT.
2. P.QLKH&HTQT tiến hành thủ tục thành lập hội đồng đánh giá tiến độ.
3. Nhà trường xem xét gia hạn dựa trên ý kiến của hội đồng.
4. Nhà trường có thể thành lập đoàn kiểm tra đột xuất tình hình thực hiện đề tài.
5. CNĐT có trách nhiệm báo cáo theo yêu cầu của Hiệu trưởng.
6. Nội dung kiểm tra gồm:
   - Tiến độ thực hiện.
   - Nội dung nghiên cứu.
   - Sản phẩm.
   - Việc sử dụng kinh phí so với thuyết minh đề tài.
7. Nếu CNĐT nhận thấy không thể hoàn thành đề tài thì làm đơn xin thanh lý theo quy định quản lý đề tài cấp Trường.

**Trách nhiệm:** P.QLKH&HTQT, CNĐT.

**Hỗ trợ:** BCN Khoa.

**Biểu mẫu:**
- BM08 – Đề nghị thay đổi, bổ sung thuyết minh.
- BM09 – Báo cáo tình hình thực hiện đề tài.
- BM10 – Biên bản kiểm tra tình hình thực hiện đề tài.

#### Bước 10. Tiếp tục thực hiện đề tài

**Mục đích:** Tiếp tục triển khai đề tài theo thuyết minh và hợp đồng đã được duyệt.

**Quy trình:**
1. CNĐT tiếp tục thực hiện đề tài.
2. Việc tạm ứng và quyết toán kinh phí thực hiện theo tiến độ ghi trong hợp đồng.

**Trách nhiệm:** CNĐT.

**Biểu mẫu:** BM24 – Thuyết minh đề tài.

#### Bước 11. Nghiệm thu

**Mục đích:** Đánh giá kết quả nghiên cứu sau khi hoàn thành.

**Quy trình:**
1. Sau khi hoàn thành nội dung nghiên cứu, CNĐT nộp báo cáo cho đơn vị.
2. Đơn vị đề xuất danh sách hội đồng nghiệm thu và gửi P.QLKH&HTQT.
3. CNĐT chuẩn bị hồ sơ nghiệm thu.
4. P.QLKH&HTQT tiếp nhận và kiểm tra hồ sơ.
5. Khi nhận được hồ sơ hoàn chỉnh, P.QLKH&HTQT đề xuất nhà trường thành lập hội đồng.
6. Hội đồng tổ chức họp và đánh giá đề tài theo tiêu chí nghiệm thu.
7. CNĐT trình bày báo cáo nội dung nghiên cứu tại buổi họp.
8. Hội đồng ghi nhận xét vào phiếu chấm và tổng hợp kết quả đánh giá vào biên bản.
9. P.QLKH&HTQT gửi biên bản họp hội đồng đến CNĐT.

**Thành phần hồ sơ nghiệm thu:**
- Đơn đề nghị nghiệm thu.
- Báo cáo tổng kết đề tài (05 cuốn).
- Các sản phẩm của đề tài theo đăng ký trong thuyết minh.
- Tài liệu liên quan đến sản phẩm và văn bản chứng nhận áp dụng kết quả nghiên cứu (nếu có).
- Thông tin kết quả nghiên cứu.
- Văn bản bổ sung, thay đổi nội dung và các tài liệu liên quan đến đề tài.

**Trách nhiệm:** P.QLKH&HTQT, BCN Khoa, CNĐT.

**Biểu mẫu:**
- BM11 – Đề nghị nghiệm thu đề tài.
- BM13 – Quyết định thành lập hội đồng đánh giá nghiệm thu.
- BM14 – Phiếu đánh giá nghiệm thu.
- BM15 – Phiếu nhận xét phản biện.
- BM16 – Biên bản họp hội đồng đánh giá nghiệm thu.
- BM25 – Báo cáo tổng kết đề tài cấp Trường.

#### Bước 12. Hoàn thiện, bàn giao, thanh lý

**Mục đích:** Hoàn thiện kết quả nghiên cứu, bàn giao sản phẩm hoặc thực hiện thủ tục thanh lý.

**Trường hợp đề tài được đánh giá đạt:**
1. CNĐT hoàn thiện nội dung chỉnh sửa theo ý kiến hội đồng.
2. Nộp báo cáo đã chỉnh sửa và báo cáo giải trình.
3. Hoàn thiện hồ sơ nghiệm thu.
4. Nộp sản phẩm đề tài cho đơn vị.
5. Lập biên bản bàn giao sản phẩm.

**Trường hợp đề tài không đạt hoặc đề nghị thanh lý:**
1. Đề tài được đánh giá không đạt hoặc có văn bản đề nghị thanh lý của cơ quan chủ trì/CNĐT.
2. Thực hiện thủ tục thanh lý theo quy định.

**Trách nhiệm:** P.QLKH&HTQT, BCN Khoa, CNĐT.

**Hỗ trợ:** Các đơn vị liên quan.

**Biểu mẫu:**
- BM12 – Biên bản bàn giao sản phẩm.
- BM17 – Quyết định thành lập hội đồng thanh lý đề tài.
- BM18 – Phiếu nhận xét thanh lý đề tài.
- BM19 – Biên bản họp hội đồng thanh lý.
- BM23 – Báo cáo giải trình hoàn thiện hồ sơ nghiệm thu đề tài.

#### Bước 13. Quyết toán

**Mục đích:** Hoàn tất hồ sơ tài chính của đề tài.

**Quy trình:**
1. CNĐT lập hồ sơ quyết toán kinh phí thực hiện đề tài.
2. CNĐT chuyển hồ sơ cho P.KH-TC.
3. P.KH-TC thực hiện quyết toán theo quy trình thanh toán, tạm ứng của đơn vị.

**Trách nhiệm:** P.KH-TC, CNĐT.

#### Bước 14. Lưu hồ sơ

**Mục đích:** Lưu trữ hồ sơ đề tài theo quy định.

**Quy trình:**
1. P.QLKH&HTQT thực hiện lưu trữ hồ sơ.
2. Hồ sơ được quản lý theo danh mục và nơi lưu trữ quy định.

**Trách nhiệm:** P.QLKH&HTQT.

---

## 4. BUSINESS RULES – QUY TẮC NGHIỆP VỤ

Các quy tắc dưới đây được chia thành hai nhóm:

- **[QT]**: Nội dung được quy trình QT.01-KHCN quy định.
- **[SYSTEM]**: Quy tắc đề xuất nhằm bảo đảm phần mềm vận hành nhất quán.

### BR-01. Quy tắc đăng ký đề tài

- [QT] Đề xuất được lập theo BM01.
- [QT] Đề xuất được nộp cho lãnh đạo đơn vị.
- [QT] BCN Khoa tiếp nhận và tổng hợp danh mục.
- [QT] Đề tài có sản phẩm ứng dụng phải kèm BM02.
- [SYSTEM] Đề tài phải gắn với một đợt đăng ký trong hệ thống.
- [SYSTEM] Chỉ cho phép gửi đề xuất khi đợt đăng ký còn mở.
- [SYSTEM] Lưu thời điểm gửi và người gửi đề xuất.

### BR-02. Quy tắc kiểm tra đề xuất

- [QT] P.QLKH&HTQT kiểm tra thông tin đề xuất.
- [QT] P.QLKH&HTQT kiểm tra danh mục của đơn vị.
- [QT] P.QLKH&HTQT cân đối tổng kinh phí đăng ký.
- [QT] P.QLKH&HTQT thông báo phương án xét duyệt và mức kinh phí.
- [QT] CNĐT điều chỉnh nội dung phiếu đề xuất khi được yêu cầu.
- [SYSTEM] Lưu kết quả kiểm tra, ý kiến và lý do yêu cầu chỉnh sửa.
- [SYSTEM] Lưu phiên bản đề xuất trước và sau khi chỉnh sửa.

### BR-03. Quy tắc xác định danh mục

- [QT] Hội đồng đánh giá đề xuất theo tiêu chí của quy trình.
- [QT] Kết quả được ghi nhận bằng phiếu đánh giá và biên bản.
- [QT] Đề tài đạt tiếp tục tham gia tuyển chọn chủ nhiệm.
- [QT] Đề tài còn lại bị loại.
- [SYSTEM] Chỉ cho phép lưu kết quả đánh giá khi gắn với hội đồng và đề tài tương ứng.
- [SYSTEM] Lưu biên bản và lý do loại đề tài.

### BR-04. Quy tắc nộp thuyết minh

- [QT] CNĐT hoàn chỉnh thuyết minh sau khi đề tài được duyệt vào danh mục.
- [QT] Nộp 05 bộ bản giấy cho mỗi đề tài và file mềm cho BCN Khoa.
- [QT] Khoa tổng hợp và nộp P.QLKH&HTQT.
- [QT] Sau kết quả tuyển chọn, CNĐT tiếp tục hoàn chỉnh thuyết minh theo kết luận hội đồng, in 03 cuốn và nộp đơn vị.
- [SYSTEM] Quản lý các phiên bản thuyết minh.
- [SYSTEM] Phân biệt bản thuyết minh dự tuyển và bản thuyết minh hoàn chỉnh sau tuyển chọn.

### BR-05. Quy tắc tuyển chọn chủ nhiệm

- [QT] Chỉ cá nhân/nhóm nghiên cứu đáp ứng đủ tiêu chuẩn CNĐT mới được tham gia tuyển chọn.
- [QT] Hội đồng tuyển chọn đánh giá theo tiêu chí quy định.
- [QT] CNĐT trình bày nội dung nghiên cứu tại buổi họp.
- [QT] Kết quả được tổng hợp bằng biên bản.
- [QT] Đề tài được duyệt tiếp tục hoàn thiện hồ sơ và ký hợp đồng.
- [QT] Đề tài còn lại bị loại.
- [SYSTEM] Lưu phiếu đánh giá, điểm, nhận xét và kết quả tuyển chọn.
- [SYSTEM] Không cho phép người không thuộc hội đồng được phân công gửi đánh giá.

### BR-06. Quy tắc phê duyệt đề tài

- [QT] Hiệu trưởng ban hành quyết định phê duyệt danh sách chủ nhiệm và định mức kinh phí.
- [QT] CNĐT hoàn thiện thuyết minh theo kết luận hội đồng.
- [QT] P.QLKH&HTQT kiểm tra nội dung chỉnh sửa và báo cáo Hiệu trưởng.
- [SYSTEM] Lưu quyết định phê duyệt và kinh phí được giao.
- [SYSTEM] Phân biệt kết quả tuyển chọn với quyết định phê duyệt chính thức.

### BR-07. Quy tắc ký hợp đồng

- [QT] P.QLKH&HTQT lập hợp đồng và gửi CNĐT.
- [QT] CNĐT kiểm tra và phản hồi nội dung hợp đồng.
- [QT] CNĐT ký hợp đồng tại đơn vị sau khi thống nhất.
- [QT] Đơn vị gửi hợp đồng đã ký về P.QLKH&HTQT.
- [QT] Quá thời gian ký theo thông báo mà CNĐT không ký thì đề tài bị hủy.
- [SYSTEM] Lưu ngày gửi, hạn ký, ngày ký và file hợp đồng.
- [SYSTEM] Ghi nhận lý do hủy và người xác nhận hủy.

### BR-08. Quy tắc thực hiện và điều chỉnh

- [QT] CNĐT thực hiện theo thuyết minh đã được duyệt.
- [QT] Kinh phí được tạm ứng và quyết toán theo tiến độ trong hợp đồng.
- [QT] Việc điều chỉnh/bổ sung thuyết minh phải có đơn đề nghị.
- [QT] Đơn đề nghị được trình Hiệu trưởng xem xét.
- [SYSTEM] Không ghi đè thuyết minh đã duyệt khi chưa lưu lịch sử thay đổi.
- [SYSTEM] Lưu yêu cầu điều chỉnh và kết quả xem xét.

### BR-09. Quy tắc báo cáo tiến độ

- [QT] CNĐT gửi đề nghị gia hạn đến P.QLKH&HTQT khi có nhu cầu theo trường hợp quy định.
- [QT] P.QLKH&HTQT tổ chức thủ tục thành lập hội đồng đánh giá tiến độ.
- [QT] Nhà trường xem xét gia hạn trên cơ sở ý kiến hội đồng.
- [QT] Nhà trường có thể kiểm tra đột xuất.
- [QT] CNĐT phải báo cáo theo yêu cầu của Hiệu trưởng.
- [QT] CNĐT không thể hoàn thành đề tài phải làm đơn xin thanh lý.
- [SYSTEM] Lưu báo cáo tiến độ, kết quả kiểm tra và đề nghị gia hạn.
- [SYSTEM] Không tự động chấp thuận gia hạn chỉ vì CNĐT đã gửi đề nghị.

### BR-10. Quy tắc nghiệm thu

- [QT] CNĐT nộp báo cáo và hồ sơ nghiệm thu cho đơn vị.
- [QT] Đơn vị đề xuất danh sách hội đồng nghiệm thu.
- [QT] P.QLKH&HTQT tiếp nhận hồ sơ và đề xuất thành lập hội đồng.
- [QT] Hội đồng đánh giá theo tiêu chí nghiệm thu.
- [QT] CNĐT trình bày kết quả nghiên cứu.
- [QT] Kết quả được ghi nhận bằng phiếu đánh giá và biên bản.
- [SYSTEM] Lưu hồ sơ nghiệm thu, thành viên hội đồng, phiếu đánh giá và kết quả.
- [SYSTEM] Kiểm tra các tài liệu bắt buộc trước khi tiếp nhận hồ sơ nghiệm thu.

### BR-11. Quy tắc hoàn thiện và bàn giao

- [QT] Đề tài đạt phải chỉnh sửa theo ý kiến hội đồng.
- [QT] CNĐT nộp báo cáo chỉnh sửa và báo cáo giải trình.
- [QT] CNĐT nộp sản phẩm cho đơn vị.
- [QT] Lập biên bản bàn giao sản phẩm.
- [QT] Đề tài không đạt hoặc có văn bản đề nghị thanh lý thì thực hiện thủ tục thanh lý theo quy định.
- [SYSTEM] Lưu báo cáo giải trình, tài liệu bàn giao và biên bản thanh lý.

### BR-12. Quy tắc quyết toán

- [QT] CNĐT lập hồ sơ quyết toán.
- [QT] Hồ sơ được chuyển cho P.KH-TC.
- [QT] P.KH-TC quyết toán theo quy trình thanh toán, tạm ứng của đơn vị.
- [SYSTEM] Theo dõi tình trạng hồ sơ quyết toán và kết quả xử lý.

### BR-13. Quy tắc lưu trữ

- [QT] P.QLKH&HTQT chịu trách nhiệm lưu trữ hồ sơ.
- [SYSTEM] Hồ sơ cần liên kết với đề tài, biểu mẫu, người nộp và thời điểm nộp.
- [SYSTEM] Không xóa lịch sử hồ sơ đã được xử lý.
- [SYSTEM] Cho phép tìm kiếm hồ sơ theo mã đề tài, loại biểu mẫu, đơn vị và năm đăng ký.

### BR-14. Quy tắc nhật ký

- [SYSTEM] Ghi nhật ký các thao tác quan trọng.
- [SYSTEM] Mỗi lần thay đổi trạng thái phải lưu trạng thái cũ, trạng thái mới, lý do, người thực hiện và thời điểm.
- [SYSTEM] Không cho phép Frontend tự ý thay đổi trạng thái mà không qua kiểm tra nghiệp vụ ở Backend.

---

## 5. FORM MANAGEMENT – QUẢN LÝ BIỂU MẪU

### 5.1. Danh mục biểu mẫu

| Mã | Tên biểu mẫu | Bước sử dụng |
|---|---|---|
| BM01 | Đề xuất đề tài | 1, 2 |
| BM02 | Giấy xác nhận tiếp nhận và sử dụng sản phẩm đề tài | 2 |
| BM03 | Danh mục đề tài | 2 |
| BM04 | Phiếu đánh giá đề xuất | 4 |
| BM05 | Biên bản họp hội đồng xác định danh mục | 4 |
| BM06 | Phiếu đánh giá thuyết minh | 5 |
| BM07 | Biên bản họp hội đồng tuyển chọn chủ nhiệm đề tài | 5 |
| BM08 | Đề nghị thay đổi, bổ sung thuyết minh đề tài | 8, 9 |
| BM09 | Báo cáo tình hình thực hiện đề tài | 9 |
| BM10 | Biên bản kiểm tra tình hình thực hiện đề tài | 9 |
| BM11 | Đề nghị nghiệm thu đề tài | 11 |
| BM12 | Biên bản bàn giao sản phẩm | 12 |
| BM13 | Quyết định thành lập hội đồng đánh giá nghiệm thu đề tài | 11 |
| BM14 | Phiếu đánh giá nghiệm thu | 11 |
| BM15 | Phiếu nhận xét phản biện | 11 |
| BM16 | Biên bản họp hội đồng đánh giá nghiệm thu đề tài | 11 |
| BM17 | Quyết định thành lập hội đồng thanh lý đề tài | 12 |
| BM18 | Phiếu nhận xét thanh lý đề tài | 12 |
| BM19 | Biên bản họp hội đồng thanh lý | 12 |
| BM20 | Giấy xác nhận hoàn thành đề tài | Danh mục lưu trữ |
| BM21 | Quyết định giao nhiệm vụ thực hiện đề tài | 6 |
| BM22 | Hợp đồng thực hiện đề tài | 7 |
| BM23 | Báo cáo giải trình hoàn thiện hồ sơ nghiệm thu đề tài | 12 |
| BM24 | Thuyết minh đề tài | 4, 8, 10 |
| BM25 | Báo cáo tổng kết đề tài cấp Trường | 11 |

### 5.2. Nguyên tắc quản lý biểu mẫu

1. Mỗi biểu mẫu phải có mã biểu mẫu.
2. Biểu mẫu phải liên kết với đề tài tương ứng.
3. Lưu thông tin người tạo, người nộp và thời điểm nộp.
4. Quản lý trạng thái xử lý của tài liệu.
5. Hỗ trợ lưu file đính kèm và nội dung biểu mẫu.
6. Quản lý phiên bản tài liệu khi có chỉnh sửa.
7. Không xóa hồ sơ đã được sử dụng làm căn cứ xét duyệt hoặc nghiệm thu.

---

## 6. WORKFLOW STATUS – QUẢN LÝ TRẠNG THÁI ĐỀ TÀI

### 6.1. Nguyên tắc

Database `de_tai.trang_thai` định nghĩa trạng thái phục vụ phần mềm. Các mã trạng thái này không phải tên trạng thái chính thức trong QT.01-KHCN.

Hệ thống phải ánh xạ trạng thái với các mốc nghiệp vụ thực tế.

### 6.2. Ánh xạ trạng thái

| Status | Ý nghĩa trong hệ thống | Mốc nghiệp vụ |
|---|---|---|
| `DRAFT` | Đang tạo bản nháp | Trước khi nộp đề xuất |
| `PROPOSED` | Đã gửi đề xuất | Bước 2 |
| `SCREENED` | Đã kiểm tra thông tin | Bước 3 |
| `LIST_APPROVED` | Được duyệt vào danh mục | Bước 4 |
| `PRELIMINARY_SUBMITTED` | Đã nộp thuyết minh dự tuyển | Sau bước 4, trước bước 5 |
| `SELECTION_APPROVED` | Được hội đồng tuyển chọn | Kết quả bước 5 |
| `CONTRACT_SIGNED` | Đã ký hợp đồng | Bước 7 |
| `IN_PROGRESS` | Đang thực hiện | Bước 8–10 |
| `MODIFICATION_REQUESTED` | Có yêu cầu điều chỉnh thuyết minh | Bước 8–9 |
| `ACCEPTANCE_REQUESTED` | Đã gửi đề nghị nghiệm thu | Bước 11 |
| `EVALUATED` | Hội đồng đã đánh giá | Bước 11 |
| `REVISION_REQUIRED` | Cần chỉnh sửa sau nghiệm thu | Bước 12 |
| `LIQUIDATED` | Đã hoàn thành thủ tục thanh lý | Bước 12 |
| `COMPLETED` | Đã hoàn tất quy trình quản lý | Sau các thủ tục hoàn thiện, bàn giao, quyết toán và lưu hồ sơ |
| `REJECTED` | Đề tài bị loại | Bước 4 hoặc 5 |
| `CANCELLATION_REQUESTED` | Đang đề nghị dừng/thanh lý | Bước 9 |
| `LIQUIDATED_EARLY` | Đã thanh lý trước khi hoàn thành | Theo quy định quản lý đề tài |

### 6.3. Những điểm cần lưu ý khi triển khai

**1. `SCREENED`**

Chỉ phản ánh kết quả kiểm tra thông tin tại bước 3. Nếu hồ sơ chưa đạt, hệ thống phải hỗ trợ luồng yêu cầu chỉnh sửa và quay lại xử lý.

**2. `LIST_APPROVED`**

Chỉ thể hiện đề tài được xác định đạt tại bước 4. Không có nghĩa đề tài đã được giao chính thức.

**3. `PRELIMINARY_SUBMITTED`**

Đây là trạng thái hệ thống dành cho việc nộp thuyết minh sau khi đề tài được duyệt danh mục. Nó không phải một bước độc lập trong quy trình 14 bước.

**4. `SELECTION_APPROVED`**

Chỉ thể hiện kết quả tuyển chọn tại bước 5. Không được xem là quyết định phê duyệt của Hiệu trưởng ở bước 6.

**5. `CONTRACT_SIGNED`**

Chỉ chuyển khi hợp đồng đã được ký theo quy trình.

**6. `EVALUATED`**

Cần lưu thêm kết quả đánh giá thực tế, bao gồm đạt hoặc không đạt. Không nên chỉ dựa vào một trạng thái chung để thể hiện toàn bộ kết quả nghiệm thu.

**7. `REJECTED`**

Cần lưu rõ đề tài bị loại ở bước xác định danh mục hay bước tuyển chọn chủ nhiệm.

**8. `LIQUIDATED` và `LIQUIDATED_EARLY`**

Phân biệt thanh lý theo quy trình với trường hợp thanh lý trước khi hoàn thành. Cần có hồ sơ làm căn cứ.

**9. `COMPLETED`**

Không tự động chuyển sang hoàn thành ngay khi hội đồng đánh giá đạt. Cần theo dõi cả bước hoàn thiện, bàn giao, quyết toán và lưu hồ sơ theo phạm vi triển khai hệ thống.

### 6.4. Nguyên tắc chuyển trạng thái

- Backend chịu trách nhiệm kiểm tra điều kiện chuyển trạng thái.
- Không cho phép Frontend tự gửi một trạng thái bất kỳ để cập nhật trực tiếp.
- Mỗi lần chuyển trạng thái phải có người thực hiện và lý do.
- Các trạng thái loại, hủy và thanh lý phải có căn cứ hồ sơ tương ứng.
- Kết quả đánh giá hội đồng và quyết định hành chính phải được lưu riêng biệt.

---

## 7. FUNCTIONAL REQUIREMENTS – YÊU CẦU CHỨC NĂNG

| ID | Chức năng | Mô tả |
|---|---|---|
| FR-01 | Authentication | Đăng nhập, đăng xuất và xác thực người dùng |
| FR-02 | User Management | Quản lý tài khoản, thông tin cá nhân và trạng thái tài khoản |
| FR-03 | Role Management | Quản lý vai trò và quyền truy cập |
| FR-04 | Organization Management | Quản lý khoa, phòng và đơn vị |
| FR-05 | Registration Management | Quản lý đợt đăng ký đề tài |
| FR-06 | Project Proposal | Tạo, cập nhật và gửi đề xuất đề tài |
| FR-07 | Proposal Reception | Tiếp nhận và tổng hợp đề xuất tại khoa |
| FR-08 | Proposal Screening | Kiểm tra thông tin và kinh phí đề xuất |
| FR-09 | Project List Evaluation | Quản lý hội đồng xác định danh mục |
| FR-10 | Project Description | Quản lý thuyết minh và các phiên bản |
| FR-11 | Principal Investigator Selection | Quản lý xét duyệt chủ nhiệm đề tài |
| FR-12 | Project Approval | Quản lý quyết định phê duyệt và giao nhiệm vụ |
| FR-13 | Contract Management | Quản lý hợp đồng thực hiện đề tài |
| FR-14 | Project Implementation | Quản lý quá trình triển khai đề tài |
| FR-15 | Modification Management | Quản lý yêu cầu điều chỉnh, bổ sung thuyết minh |
| FR-16 | Progress Management | Quản lý báo cáo và kiểm tra tiến độ |
| FR-17 | Extension Management | Quản lý đề nghị gia hạn và kết quả xem xét |
| FR-18 | Acceptance Management | Quản lý hồ sơ và hội đồng nghiệm thu |
| FR-19 | Evaluation Management | Quản lý phiếu đánh giá, điểm và biên bản |
| FR-20 | Project Handover | Quản lý bàn giao sản phẩm |
| FR-21 | Liquidation Management | Quản lý thủ tục thanh lý |
| FR-22 | Financial Settlement | Theo dõi quyết toán kinh phí |
| FR-23 | Document Management | Quản lý biểu mẫu, tài liệu và hồ sơ |
| FR-24 | Notification | Thông báo các hoạt động xử lý hồ sơ |
| FR-25 | Search and Statistics | Tra cứu và thống kê đề tài |
| FR-26 | Audit Log | Lưu nhật ký hoạt động và thay đổi trạng thái |

---

## 8. DATA AND VALIDATION RULES – QUY TẮC DỮ LIỆU

### 8.1. Quản lý đề tài

- Mỗi đề tài có mã đề tài duy nhất.
- Mỗi đề tài thuộc một đợt đăng ký.
- Mỗi đề tài có một chủ nhiệm được ghi nhận trong dữ liệu chính.
- Đề tài liên kết với khoa/đơn vị chủ trì.
- Đề tài có trạng thái theo ENUM trong database.
- Thông tin thuyết minh được quản lý theo nội dung và phiên bản.

### 8.2. Quản lý thành viên

- Một đề tài có thể có nhiều thành viên.
- Thành viên được quản lý thông qua bảng `thanh_vien_de_tai`.
- Vai trò thành viên trong đề tài phải được phân biệt với vai trò hệ thống.
- Quyền truy cập dữ liệu đề tài phải được kiểm tra ở Backend.

### 8.3. Quản lý hội đồng

- Hội đồng phải được liên kết với đề tài và loại hoạt động đánh giá.
- Thành viên hội đồng phải được ghi nhận.
- Vị trí trong hội đồng được quản lý riêng.
- Phiếu đánh giá phải liên kết với người đánh giá và đề tài tương ứng.
- Kết quả hội đồng phải được lưu cùng biên bản.

### 8.4. Quản lý kinh phí

Phân biệt các loại kinh phí:

- Kinh phí đề xuất.
- Kinh phí được giao.
- Kinh phí tạm ứng.
- Kinh phí đã sử dụng.
- Kinh phí quyết toán.

Kinh phí được giao lấy từ quyết định đề tài theo thiết kế SQL, không lưu trùng ở nhiều vị trí.

### 8.5. Quản lý tài liệu

Mỗi tài liệu cần lưu:
- Mã biểu mẫu.
- Đề tài liên quan.
- Người nộp.
- Thời điểm nộp.
- Phiên bản.
- Trạng thái xử lý.
- Đường dẫn file hoặc nội dung biểu mẫu.

### 8.6. Nhật ký hệ thống

Các lần thay đổi trạng thái đề tài phải ghi vào `nhat_ky_he_thong`.

Thông tin cần lưu:
- Người thực hiện.
- Hành động.
- Đối tượng bị tác động.
- Trạng thái trước.
- Trạng thái sau.
- Lý do thay đổi.
- Thời điểm thực hiện.

---

## 9. NON-FUNCTIONAL REQUIREMENTS – YÊU CẦU PHI CHỨC NĂNG

### NFR-01. Security

- Sử dụng xác thực người dùng.
- Mật khẩu phải được mã hóa dạng hash.
- Sử dụng JWT để xác thực API.
- Phân quyền theo vai trò.
- Kiểm tra quyền truy cập tài liệu và dữ liệu đề tài.
- Không lưu thông tin bí mật trong source code.

### NFR-02. Data Integrity

- Đảm bảo tính toàn vẹn khóa chính và khóa ngoại.
- Kiểm tra dữ liệu đầu vào.
- Sử dụng transaction cho các nghiệp vụ cập nhật nhiều bảng.
- Không để dữ liệu đánh giá, quyết định và hợp đồng bị sai lệch.

### NFR-03. Auditability

- Theo dõi lịch sử thay đổi.
- Lưu lịch sử trạng thái đề tài.
- Lưu phiên bản tài liệu.
- Truy vết được người thực hiện từng thao tác.

### NFR-04. Usability

- Giao diện dễ sử dụng.
- Hiển thị chức năng phù hợp với từng vai trò.
- Hiển thị rõ trạng thái đề tài.
- Hỗ trợ tìm kiếm, lọc và phân trang.
- Thông báo rõ lỗi nhập liệu và lỗi nghiệp vụ.

### NFR-05. Maintainability

- Tách biệt Frontend và Backend.
- Backend tổ chức theo các module nghiệp vụ.
- Tách Controller, Service, Repository và DTO.
- Tái sử dụng các thành phần giao diện.
- Dễ dàng mở rộng biểu mẫu và chức năng.

### NFR-06. Performance

- Tối ưu truy vấn dữ liệu.
- Hỗ trợ phân trang.
- Hạn chế truy vấn dư thừa.
- Đảm bảo thời gian phản hồi phù hợp với quy mô sử dụng của trường.

---

## 10. ITEMS REQUIRING CONFIRMATION – NỘI DUNG CẦN XÁC NHẬN

Các nội dung sau cần đối chiếu thêm với quy định quản lý đề tài cấp Trường, biểu mẫu đầy đủ hoặc quy định liên quan:

1. Tiêu chuẩn cụ thể đối với cá nhân/nhóm nghiên cứu được làm CNĐT.
2. Ngưỡng điểm và điều kiện đạt trong từng loại hội đồng.
3. Điều kiện hợp lệ của cuộc họp hội đồng.
4. Thời hạn cụ thể để ký hợp đồng theo thông báo.
5. Thời hạn và điều kiện gia hạn đề tài.
6. Điều kiện chi tiết để điều chỉnh nội dung và kinh phí.
7. Quy trình chi tiết xử lý đề tài không đạt.
8. Quy định thanh lý đề tài.
9. Quy định quyết toán và lưu trữ hồ sơ.
10. Quyền nghiệp vụ chi tiết của sinh viên, giảng viên và thành viên đề tài.
11. Quy trình riêng áp dụng cho `CAP_SINH_VIEN`.

Không tự đưa các nội dung này thành điều kiện bắt buộc trong Backend trước khi được xác nhận.

---

## 11. REFERENCES – TÀI LIỆU THAM CHIẾU

### 11.1. Quy trình nghiệp vụ

**QT.01-KHCN – Quản lý đề tài KH&CN cấp Trường**

Trường Đại học Sư phạm Kỹ thuật.

- Mã số: QT.01-KHCN.
- Lần ban hành: 01.
- Ngày ban hành: 15/03/2021.
- Trang 6–7: Lưu đồ quy trình.
- Trang 8–12: Diễn giải 14 bước và trách nhiệm.
- Trang 13–14: Danh mục biểu mẫu và nơi lưu trữ.

### 11.2. Cơ sở dữ liệu

**`DATN_lite.sql`**

Sử dụng để đối chiếu:
- Danh sách vai trò.
- Đợt đăng ký.
- Đề tài và trạng thái.
- Thành viên đề tài.
- Biểu mẫu và tài liệu.
- Hội đồng và đánh giá.
- Quyết định và hợp đồng.
- Báo cáo tiến độ.
- Kinh phí và quyết toán.
- Nhật ký hệ thống.

---

## 12. CONCLUSION – KẾT LUẬN

Hệ thống được xây dựng nhằm số hóa quy trình quản lý đề tài nghiên cứu khoa học theo quy trình QT.01-KHCN.

Toàn bộ nghiệp vụ được tổ chức theo 14 bước, từ thông báo đăng ký đến lưu hồ sơ. Mỗi bước được xác định trách nhiệm, biểu mẫu và kết quả xử lý tương ứng.

Backend phải kiểm soát các điều kiện nghiệp vụ, trạng thái đề tài, quyền truy cập và lịch sử xử lý. Frontend cung cấp giao diện thao tác theo vai trò. Database lưu trữ tập trung thông tin đề tài, biểu mẫu, hội đồng, quyết định, hợp đồng, tiến độ, nghiệm thu và kinh phí.

**Nguyên tắc quan trọng nhất:** Quy trình của nhà trường quyết định nghiệp vụ; database quyết định cách lưu trữ và biểu diễn nghiệp vụ trên phần mềm. Hai phần phải được ánh xạ chính xác, không được đánh đồng.