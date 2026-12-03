# P14-05b — Tạo mã chuyển khoản và QR theo hóa đơn

**Epic:** P14-05  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03c, P14-03g, P14-04b, P14-05a  
**Bị chặn bởi:** P14-03c, P14-03g, P14-04b, P14-05a chưa hoàn thành
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `GET /payments/invoices/{invoiceId}/qr`; use case đọc ngữ cảnh từ `GET /internal/payment/invoices/{invoiceId}`.

## Bối cảnh

Mã phải xuất hiện lần đầu khi mở QR, giữ nguyên về sau; số QR bằng phần còn thiếu mới nhất.

## Mục tiêu

GET QR trả account đã xác minh, mã cố định và URL VietQR cho invoice issued còn nợ.

## Cách triển khai

Tách use case cấp mã, repository lưu cặp reference–connection, adapter tạo URL QR; khóa cạnh tranh giữa mở QR và đổi account.

### Trình tự triển khai cho người nhận task

1. GET nhận invoiceId và actor từ auth, gọi Tenancy context để kiểm quyền và invoice issued. Kiểm actor active, connection đã xác minh và remainingAmount >0; map lỗi thành INVOICE_NOT_ISSUED, INVOICE_FULLY_PAID, PAYMENT_ACCOUNT_NOT_CONFIGURED hoặc INVOICE_PAYMENT_CLOSING.
2. Trong transaction, lấy hoặc tạo mã chuyển khoản duy nhất cho invoice; xử lý hai request đồng thời bằng khóa/unique constraint, không tạo intent mới mỗi lần mở QR.
3. Tính amount từ số còn thiếu mới nhất, chọn connection active hiện hành, tạo URL QR theo kết quả P14-01 và lưu lần cấp QR với cặp mã–connection–amount. Sau đổi account, mã giữ nguyên nhưng account trong QR mới thay đổi.
4. Trả code, amount, bankCode, accountNumber, accountName và qrUrl theo DTO; không cấp QR cho void, paid, actor locked hoặc khi đang giữ quyền hủy. Nếu SePay tạm lỗi sau khi đã có URL QR hợp lệ, xác định cách Web dùng lại và cảnh báo cập nhật chậm theo P14-D111.
5. Kiểm hai lần mở QR, đổi account, thu thiếu 1/3 triệu, race giữa mở QR/đổi account/hủy invoice và URL sandbox đã xác nhận trong PoC.

## Điều kiện chấp nhận

- [ ] Mở QR hai lần giữ mã; sau trả thiếu 1/3 triệu, QR mới là 2 triệu.
- [ ] Đổi account thì QR mới dùng account mới, lịch sử account cũ vẫn còn.
- [ ] Invoice void, đã đủ tiền, thiếu account hoặc actor locked không được cấp QR.
- [ ] Không cấp QR khi `remaining = 0`, kể cả hóa đơn 0đ đã lỡ phát hành (P14-D113): VietQR số tiền 0 cho người chuyển tự nhập số tiền.

## Kiểm chứng

Test QR/mã/amount bằng invoice 3 triệu và hai account; kiểm URL với PoC sandbox.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

