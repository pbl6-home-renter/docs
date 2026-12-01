# P14-04 — Chuyển hoàn toàn tài khoản nhận sang Payment

**Trạng thái:** 🟡 Open — nhóm việc, giao P14-04a đến P14-04g
**Người phụ trách:** Theo task con trong tracker Phase 14
**Người review:** BE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** Theo task con; model connection P14-03b cho API, không chờ toàn bộ P14-03
**Repo:** `Identity-Service`, Payment Service, `api-docs`, `fe`
**Quyết định:** P14-D110, P14-D111, P14-D112 (ưu tiên D112 cho Identity)

## Bối cảnh

Identity vẫn đang có `payoutAccount` trong API, domain và database. Theo D112, phải xóa hẳn phần này, không giữ legacy. Payment là nguồn dữ liệu duy nhất cho tài khoản nhận dùng cấp QR và kiểm webhook. Số nhập đúng định dạng vẫn có thể không tồn tại trong SePay Test Mode hoặc đã thuộc chủ trọ khác.

## Mục tiêu

Chủ trọ nhập số tài khoản thử trong form Payment riêng và nhận kết quả xác minh ngay. QR chỉ bật khi Payment lưu cấu hình đã xác minh; Identity không còn nhận, trả hoặc lưu tài khoản nhận.

## Phạm vi và cách triển khai

- Web gọi API Payment; Payment tra `GET /v2/bank-accounts` sandbox, kiểm số/ngân hàng, điều kiện không cần VA và ràng buộc chưa gán cho người khác.
- Payment lưu một tài khoản hiện hành cho mỗi chủ trọ cùng lịch sử kết nối. P14-04d/e xóa API, domain, event và schema account của Identity; P14-04f/g xóa contract và UI cũ. Không chuyển dữ liệu Identity sang Payment.
- Khi đổi tài khoản, cấu hình cũ chuyển sang theo dõi đến khi hóa đơn liên quan thu đủ hoặc hết 30 ngày, điều nào đến trước. QR mới dùng tài khoản mới; tài khoản cũ chưa được cấp cho chủ trọ khác trong thời gian theo dõi.
- FE dùng form và API Payment riêng, hiển thị lỗi số không tồn tại, đã gán hoặc ngân hàng cần VA; không làm danh sách tài khoản để chọn.

## Điều kiện chấp nhận

- [ ] Nhập đúng tài khoản thử phù hợp → Payment lưu tài khoản hiện hành; QR được bật.
- [ ] Sai số, sai ngân hàng, tài khoản đã gán hoặc yêu cầu VA → lỗi rõ ràng, QR không bật.
- [ ] Payment/SePay tạm lỗi khi cập nhật → không có QR dùng cấu hình chưa xác minh; gửi lại thao tác an toàn.
- [ ] Đổi tài khoản không cấp QR mới bằng tài khoản cũ, nhưng webhook cũ còn được theo dõi đúng thời hạn.
- [ ] Identity, OpenAPI và Web không còn `payoutAccount` cũ ở request, response, domain, database hoặc UI.

## Definition of Done

- [ ] Contract, error code, migration từng domain và thứ tự xóa Identity/OpenAPI/Web được review.
- [ ] Không log số tài khoản đầy đủ, token hoặc webhook secret.
