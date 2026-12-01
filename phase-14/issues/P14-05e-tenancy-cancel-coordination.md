# P14-05e — Triển khai phối hợp hủy hóa đơn giữa Tenancy và Payment

**Epic:** P14-05  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-05a, P14-05d  
**Bị chặn bởi:** P14-05a, P14-05d chưa hoàn thành
**Repo:** Tenancy-Service  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02):** Web gọi `POST /api/v1/invoices/{invoiceId}/cancel-invoice`; Tenancy gọi `POST /internal/payments/invoices/{invoiceId}/void-reservation` và `POST /internal/payments/invoices/{invoiceId}/void-completion`.

## Bối cảnh

Mã thử nghiệm gọi reservation/finalization đã được undo. Tenancy phải triển khai mới luồng hủy invoice `issued` dựa trên API Payment và idempotency theo P14-02.

## Mục tiêu

Hủy invoice issued chỉ thành công khi Payment cho phép và kết quả không rõ không mở khóa nhầm.

## Cách triển khai

Xây command hủy với requestId bền vững, gọi reserve/finalize qua service token và giữ transaction Tenancy ngắn.

### Trình tự triển khai cho người nhận task

1. Web gửi UUID Idempotency-Key; Tenancy lưu nó làm requestId cùng invoiceId, actor, reason và trạng thái pending/succeeded/failed. Cùng key + cùng body trả kết quả cũ, cùng key + reason khác trả 409.
2. Với invoice issued, kiểm quyền landlord rồi gọi Payment reserve trước khi ghi void; Payment không khả dụng hoặc từ chối vì đã thu thì không đổi Invoice. Giữ transaction Tenancy ngắn, không giữ DB lock xuyên cuộc gọi mạng lâu.
3. Sau commit void, gọi Payment completion succeeded=true; nếu Tenancy không commit, completion=false. Khi kết quả liên service chưa chắc chắn, giữ operation pending và trả 202 requestId thay vì báo hủy thành công sai.
4. Lưu đủ trạng thái operation để P14-05g triển khai GET status và worker phục hồi; với kết quả chưa rõ trả 202 kèm requestId. Không thay đổi luồng hủy invoice pending ngoài phạm vi.
5. Kiểm mất kết nối trước reserve, sau reserve, sau commit void và sau completion; kiểm retry POST cùng key, actor khác và webhook đồng thời. P14-05g kiểm GET/poll và phục hồi.

## Điều kiện chấp nhận

- [ ] Payment không khả dụng hoặc đã thu tiền thì Tenancy không void.
- [ ] Hủy thành công/thất bại đều finalize đúng; không chắc kết quả thì để recovery xử lý.
- [ ] Không đổi logic hủy invoice pending ngoài phạm vi.

## Kiểm chứng

Test unit/integration ca mất kết nối trước/sau commit và race webhook.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

