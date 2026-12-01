# P14-05a — Triển khai API nội bộ ngữ cảnh hóa đơn cho Payment

**Epic:** P14-05  
**Trạng thái:** ✅ Done — Tenancy #81, api-docs #90 đã merge
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-02  
**Bị chặn bởi:** —
**Repo:** Tenancy-Service  
**Quyết định:** P14-D110, P14-D111

**API nội bộ đã thiết kế (P14-02):** `GET /internal/payment/invoices/{invoiceId}` do Tenancy phục vụ, xác thực bằng service token.

## Bối cảnh

Tenancy là nguồn duy nhất của tổng tiền, trạng thái invoice và quyền truy cập. Mã thử nghiệm trước đó đã được undo; task này triển khai API nội bộ mới theo contract P14-02.

## Mục tiêu

Payment đọc được invoice context theo actor mà không tin amount/landlordId từ Web.

## Cách triển khai

Thiết kế API service-to-service với service token và actor context; đọc snapshot hóa đơn và quyền người gọi từ Tenancy.

### Trình tự triển khai cho người nhận task

1. Triển khai API nội bộ theo P14-02: service token bắt buộc, invoiceId, totalAmount, invoiceStatus, landlordId và tenantIds tại thời điểm phát hành. Nhận actorId/action để Tenancy kiểm quyền theo từng mục đích read/create_qr/write; không cho bỏ actor context ở luồng phục vụ Web.
2. Lấy amount/status/landlordId từ nguồn Invoice của Tenancy; không nhận các giá trị này từ Payment hoặc Web. Với tenant, xác định quyền xem từ thành viên hợp đồng tại thời điểm phát hành; với landlord, kiểm sở hữu invoice.
3. Trả 404 cho invoice không tồn tại hoặc actor không được xem; xử lý pending/void theo action và ghi rõ trường hợp Payment phải từ chối QR/ghi tiền. Service token sai trả lỗi xác thực nội bộ.
4. Kiểm bằng landlord sở hữu, landlord khác, tenant liên kết/không liên kết, invoice pending/issued/void và thành viên rời hợp đồng sau phát hành. Đối chiếu DTO thực tế với contract trước khi giao P14-03g/P14-05b.

## Điều kiện chấp nhận

- [ ] Landlord khác và tenant ngoài hợp đồng không đọc được invoice context.
- [ ] Tổng tiền, trạng thái và landlordId lấy từ Tenancy; tenantIds đúng mốc phát hành.
- [ ] Build/lint và test quyền truy cập đạt.

## Kiểm chứng

Gọi internal endpoint với landlord, tenant hợp lệ và người ngoài; chạy focused test.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

