# P14-05f — Hiển thị trạng thái hủy đang xử lý trên Web

**Epic:** P14-05  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-05g  
**Bị chặn bởi:** P14-05g chưa hoàn thành
**Repo:** fe  
**Quyết định:** P14-D110, P14-D111

**API Web sử dụng (P14-02, qua Gateway `/api/v1`):** `POST /invoices/{invoiceId}/cancel-invoice` và `GET /invoices/{invoiceId}/cancel-requests/{requestId}`.

## Bối cảnh

Theo D111, kết quả hủy chưa rõ không được hiển thị như đã thất bại hoặc đã thành công.

## Mục tiêu

Web cho người dùng biết hủy đang xử lý và truy vấn trạng thái yêu cầu hủy theo requestId.

## Cách triển khai

Web tạo một UUID Idempotency-Key cho mỗi thao tác hủy; khi nhận 202, giữ requestId và poll GET trạng thái P14-05g. Retry POST dùng lại cùng key/body, không tạo yêu cầu mới khi đang chờ.

## Điều kiện chấp nhận

- [ ] Timeout trả trạng thái đang xử lý, không thông báo sai là đã hủy.
- [ ] Khi Tenancy xác nhận void hoặc issued, Web cập nhật trạng thái cuối.
- [ ] FE build/lint/i18n:check đạt.

## Kiểm chứng

Mock 202 pending, GET succeeded/failed và timeout khi poll; xác nhận Web dùng lại requestId/Idempotency-Key và cập nhật invoice theo kết quả cuối.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

