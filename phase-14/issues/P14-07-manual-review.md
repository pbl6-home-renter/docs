# P14-07 — Ghi thu ngoài SePay và xử lý giao dịch chờ tra soát

**Trạng thái:** 🟡 Open — nhóm việc, giao P14-07a đến P14-07g
**Người phụ trách:** Theo task con trong tracker Phase 14
**Người review:** BE Lead, FE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** Theo task con; thu tay, điều chỉnh, refund và tra soát có gate riêng trong tracker
**Repo:** Payment Service, `fe`, `api-docs`
**Quyết định:** P14-D110, P14-D111; thay thế cách đánh dấu tay của P13-07

## Bối cảnh

Chủ trọ vẫn có thể thu tiền mặt hoặc chuyển khoản ngoài tài khoản kết nối SePay. Web cũng cần xử lý giao dịch đã đến ngân hàng nhưng nội dung không khớp hóa đơn, thay vì âm thầm bỏ qua.

## Mục tiêu

Chủ trọ ghi từng khoản ngoài SePay theo số thực nhận; chỉ chủ sở hữu tài khoản nhận được phân bổ giao dịch chờ tra soát vào hóa đơn của mình.

## Phạm vi và cách triển khai

- API nhập tay nhận invoiceId, phương thức `cash` hoặc `external_transfer`, số nguyên VND dương, thời điểm nhận, ghi chú và idempotency key. Mã giao dịch/ảnh chứng từ tùy chọn nếu contract hỗ trợ. Không dùng endpoint này cho tài khoản SePay đang kết nối.
- Kiểm quyền chủ trọ sở hữu hóa đơn, trạng thái `issued` và tài khoản không bị khóa. Lưu một khoản thu mỗi lần nhập; tính lại summary và phát sự kiện.
- API danh sách giao dịch `needs_review` chỉ trả giao dịch thuộc tài khoản của chủ trọ; thao tác phân bổ yêu cầu invoiceId và lý do, kiểm lại hóa đơn `issued`, chủ trọ và chống phân bổ hai lần.
- Web hiển thị bảng khoản thu, form ghi thu và hàng chờ tra soát. Không có nút “Tôi đã chuyển tiền” ở phía tenant; chức năng đổi invoice cho khoản đã phân bổ để sau.
- Sai sót ở khoản thu nhập tay được sửa bằng bút toán điều chỉnh có dấu, lý do và idempotency key; không sửa giao dịch nguồn hoặc làm số hiệu lực của một khoản thu âm. Chủ trọ được khai báo đã hoàn tối đa phần tiền thừa ngoài Rentify; không tự chuyển tiền.

## Điều kiện chấp nhận

- [ ] Nhập 1 triệu tiền mặt rồi 2 triệu chuyển khoản ngoài SePay cho hóa đơn 3 triệu → thu đủ, hai dòng lịch sử.
- [ ] Gửi lại cùng idempotency key không cộng tiền lần hai; dữ liệu khác cùng key bị từ chối.
- [ ] Landlord khác không thấy/không phân bổ giao dịch; phân bổ sang invoice `void` bị chặn.
- [ ] Một giao dịch chờ tra soát chỉ được phân bổ một lần và lưu người thao tác, thời điểm, lý do.

## Definition of Done

- [ ] API, quyền và mã lỗi được ghi trong OpenAPI; Web build/lint/i18n.
- [ ] Kiểm tra thao tác nhập tay và tra soát với dữ liệu Test Mode đã ẩn thông tin nhạy cảm.
