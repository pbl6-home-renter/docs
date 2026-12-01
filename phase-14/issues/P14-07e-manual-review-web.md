# P14-07e — Rà soát form ghi khoản thu ngoài SePay trên Web

**Epic:** P14-07  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-07a  
**Bị chặn bởi:** P14-07a chưa hoàn thành
**Repo:** fe  
**Quyết định:** P14-D110, P14-D111

**API Web sử dụng (P14-02, qua Gateway `/api/v1`):** `POST /payments/invoices/{invoiceId}/manual-receipts`, sau đó đọc `GET /payments/invoices/{invoiceId}/summary` và `GET /payments/invoices/{invoiceId}/history`.

## Bối cảnh

Web đang có form thu tay trong một card Payment lớn; cần tách riêng sau khi API thu tay ổn định.

## Mục tiêu

Landlord ghi một khoản cash hoặc external_transfer và thấy lịch sử cập nhật.

## Cách triển khai

Review code hiện có, tách form thu tay, hook mutation, query key và i18n; giữ người thuê chỉ đọc.

## Điều kiện chấp nhận

- [ ] Form kiểm số tiền, phương thức, ghi chú và đang gửi; retry dùng key ổn định.
- [ ] Landlord thấy lịch sử cập nhật sau thành công; tenant không thấy form.
- [ ] FE build/lint/i18n:check đạt trên API thật.

## Kiểm chứng

Thử cash/external_transfer với invoice issued và account SePay đã kết nối.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

