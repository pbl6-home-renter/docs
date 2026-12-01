# P14-05 — Cấp QR theo hóa đơn và trả số dư đã thu

**Trạng thái:** 🟡 Open — nhóm việc, giao P14-05a đến P14-05g
**Người phụ trách:** Theo task con trong tracker Phase 14
**Người review:** BE Lead, FE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** Theo task con; QR cần P14-03c/P14-03g/P14-04b, không chờ toàn bộ domain khác
**Repo:** Payment Service, `Tenancy-Service`, `fe`, `api-docs`
**Quyết định:** P14-D110, P14-D111

## Bối cảnh

Tenancy phát hành Invoice nhưng chưa có số dư thu. Web đã có trang chi tiết hóa đơn; QR hiện tại nếu có chưa được cấp theo khoản còn thiếu và kết nối SePay đã xác minh.

## Mục tiêu

Người thuê hoặc chủ trọ có quyền xem QR SePay của hóa đơn `issued` còn nợ; hai bên thấy cùng số đã thu, còn thiếu và thu dư.

## Phạm vi và cách triển khai

- Tenancy cung cấp ngữ cảnh hóa đơn cho Payment: tổng tiền snapshot, trạng thái, contractId, landlordId, quyền người gọi và mốc cập nhật. Không tin `amount` hoặc `landlordId` từ Web.
- Payment tạo mã thanh toán duy nhất khi mở QR lần đầu cho invoice, giữ nguyên khi cấp lại. Dùng bản cấu hình tài khoản đã xác minh, số còn thiếu nguyên VND và mã để tạo URL ảnh QR theo hướng dẫn SePay. Tài khoản thử chỉ dùng simulator SePay, không hướng dẫn dùng app ngân hàng thật.
- API summary trả từng khoản thu hợp lệ, tổng đã thu, còn thiếu, thu dư và trạng thái hiển thị. Sau một lần trả thiếu, QR mới tính lại số còn thiếu.
- Web hiển thị QR, người hưởng, mã/nội dung chuyển và trạng thái đang chờ ghi nhận; chủ trọ xem hoặc tải QR để gửi cho người thuê chưa có tài khoản.
- Không cấp QR nếu hóa đơn chưa `issued`, đã thu đủ, thiếu kết nối hợp lệ hoặc tài khoản đang bị khóa. Hóa đơn vẫn phát hành/đọc được khi không có QR.
- Tenancy triển khai mới API ngữ cảnh hóa đơn, phối hợp giữ quyền hủy với Payment, trạng thái yêu cầu hủy và tác vụ phục hồi; chặn hủy khi số đã thu hiệu lực lớn hơn 0.

## Điều kiện chấp nhận

- [ ] Hóa đơn 3 triệu: QR đầu 3 triệu; sau thu 1 triệu, QR mới 2 triệu và giữ cùng mã.
- [ ] Thu đủ → không cấp QR mới; thu thêm qua QR cũ vẫn ghi thu dư.
- [ ] Người ngoài hợp đồng, chủ trọ khác và tài khoản bị khóa không lấy được QR mới.
- [ ] Chủ trọ lấy được QR để chia sẻ khi người thuê không có account; hủy hóa đơn đã có khoản thu bị chặn.

## Definition of Done

- [ ] Contract OpenAPI khớp API chạy thật; Web build/lint/i18n theo quy ước.
- [ ] Kiểm tra số dư và quyền bằng các ví dụ đầu cuối nêu trên.
