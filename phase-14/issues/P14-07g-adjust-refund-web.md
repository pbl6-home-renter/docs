# P14-07g — Tách giao diện điều chỉnh khoản thu và ghi hoàn tiền thừa

**Epic:** P14-07  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-07b, P14-07c  
**Bị chặn bởi:** P14-07b, P14-07c chưa hoàn thành
**Repo:** fe  
**Quyết định:** P14-D110, P14-D111

**API Web sử dụng (P14-02, qua Gateway `/api/v1`):** `POST /payments/manual-receipts/{receiptId}/adjustments`, `POST /payments/invoices/{invoiceId}/refunds` và `GET /payments/invoices/{invoiceId}/history`.

## Bối cảnh

Điều chỉnh và hoàn tiền là hai hành động khác nhau, đều cần lý do và kiểm số tiền riêng.

## Mục tiêu

Landlord xem lịch sử và thực hiện adjustment/refund mà không sửa trực tiếp receipt SePay.

## Cách triển khai

Tách hai form/dialog và hook mutation; xác nhận số tiền tối đa trước khi submit, dùng API error cho race.

## Điều kiện chấp nhận

- [ ] Chỉ receipt tay có nút điều chỉnh; hoàn tiền chỉ hiện khi có dư.
- [ ] Lịch sử hiển thị receipt gốc, adjustment và refund riêng.
- [ ] FE build/lint/i18n:check đạt.

## Kiểm chứng

Thử giảm khoản thu tay và hoàn 100 nghìn dư trên invoice sandbox.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

