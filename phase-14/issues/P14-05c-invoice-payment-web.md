# P14-05c — Rà soát màn QR và số dư hóa đơn trên Web

**Epic:** P14-05  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03g, P14-05b  
**Bị chặn bởi:** P14-03g, P14-05b chưa hoàn thành
**Repo:** fe  
**Quyết định:** P14-D110, P14-D111

**API Web sử dụng (P14-02, qua Gateway `/api/v1`):** `GET /payments/invoices/{invoiceId}/qr`, `GET /payments/invoices/{invoiceId}/summary` và `GET /payments/invoices/{invoiceId}/history`.

## Bối cảnh

Web hiện có InvoicePaymentCard nhưng API Payment chưa được nghiệm thu; component cũ quá lớn và cần tách theo màn hình.

## Mục tiêu

Landlord và tenant xem đúng QR, số đã thu/còn thiếu và lịch sử; UI cập nhật khi có khoản thu mới.

## Cách triển khai

Review code Web hiện có; tách QR, summary, history thành component/hook nhỏ; bỏ nút QR khi đã đủ tiền, giữ cảnh báo sandbox.

## Điều kiện chấp nhận

- [ ] Hai vai trò thấy cùng số dư cho một invoice; mã giữ nguyên khi mở lại.
- [ ] Web không hiển thị QR khi chưa đủ điều kiện và không yêu cầu tenant xác nhận tay.
- [ ] Hiển thị theo `invoiceStatus` của Tenancy, không chỉ theo `collectionStatus` (P14-D113): `pending`/`void` ẩn khối thu tiền, `void` hiện "Đã hủy"; summary vẫn có số liệu cho mọi trạng thái.
- [ ] FE build/lint/i18n:check đạt; kiểm trên màn 360px.

## Kiểm chứng

Thử invoice chưa thu, trả thiếu, thu đủ và account chưa cấu hình với API thật.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

