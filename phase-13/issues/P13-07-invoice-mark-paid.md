# P13-07 — Ghi nhận khoản thu ngoài SePay cho hóa đơn

**Trạng thái:** 🟡 Open — chuyển phạm vi theo P14-D110; triển khai trong P14-07

**Người phụ trách:** PM giao theo P14-07

**Người review:** API owner, BE Lead, FE Lead

**Phụ thuộc:** P14-02, P14-03, P14-05, P14-07

**Repo:** `Payment-Service`, `api-docs`, `fe`, `mobile` nếu có màn hóa đơn

> Quyết định P13-D104 về `InvoiceStatus.paid` đã được P14-D110 thay thế. Không triển khai endpoint `mark-paid`, cột `paidAt`/`paidBy` hoặc migration cho trạng thái `paid` trong Tenancy. Tên file được giữ để không làm gãy liên kết lịch sử.

## Bối cảnh

Landlord vẫn cần ghi nhận tiền mặt hoặc chuyển khoản ngoài tài khoản SePay đã kết nối. Phase 14 chuyển quyền sở hữu chứng từ và số dư hóa đơn sang Payment Service; Tenancy chỉ giữ hóa đơn `pending|issued|void` và tổng tiền.

## Mục tiêu

Landlord tạo một khoản thu thực nhận trên hóa đơn đã phát hành. Tenant xem trạng thái `unpaid|partial|paid` được Payment suy ra từ sổ thu, kể cả khi trả từng phần.

## Cách triển khai

1. Dùng `POST /payments/invoices/{invoiceId}/manual-receipts` với UUID `Idempotency-Key`, số tiền nguyên VND dương, `method=cash|external_transfer`, thời điểm nhận và ghi chú.
2. Với `external_transfer`, Web yêu cầu landlord xác nhận khoản này nằm ngoài tài khoản SePay đang kết nối. Không thu số ngân hàng hoặc số tài khoản để tự đối chiếu.
3. Payment lưu receipt và allocation bất biến; sửa sai bằng `POST /payments/manual-receipts/{receiptId}/adjustments` có `delta` và `reason`, lưu audit. Không tự ghép giao dịch theo số tiền/thời gian.
4. Web/mobile hiển thị tổng đã thu, còn thiếu, dư và trạng thái do `GET /payments/invoices/{invoiceId}/summary` trả về; không đọc `InvoiceStatus.paid`.

Contract chi tiết: [P14-02](../../phase-14/issues/P14-02-payment-contracts.md) và [Payment v1](../../phase-14/discovery/payment-contract-v1.md).

## Điều kiện chấp nhận

- [ ] Hóa đơn `issued` nhận khoản thu một phần hoặc toàn bộ; `pending`/`void` bị từ chối.
- [ ] Gửi lại cùng khóa và payload không tạo thêm khoản thu; khác payload trả `409 IDEMPOTENCY_KEY_REUSED`.
- [ ] `external_transfer` không có xác nhận ngoài SePay bị từ chối; UI cảnh báo rủi ro trùng với webhook.
- [ ] Landlord khác và tenant không tạo/sửa khoản thu; tài khoản bị khóa chỉ đọc.
- [ ] Tenant thấy trạng thái thu suy ra từ Payment; không có `paidAt`, `paidBy` trong Tenancy.

## Definition of Done

- [ ] API owner và FE Lead xác nhận contract P14-02.
- [ ] Task P14-07 tương ứng triển khai và nghiệm thu; trạng thái issue này được cập nhật cùng task đó.
