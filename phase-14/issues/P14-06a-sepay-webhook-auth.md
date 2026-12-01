# P14-06a — Nhận webhook SePay và xác thực HMAC

**Epic:** P14-06  
**Trạng thái:** 🟡 Open — phụ thuộc đã hoàn thành
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-01, P14-02  
**Bị chặn bởi:** —
**Repo:** Payment-Service, api-gateway  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `POST /payments/webhooks/sepay`; chữ ký/header và payload phải được P14-01 xác nhận trên sandbox.

## Bối cảnh

Gateway đã route /payments/webhooks/*; Payment chưa có handler. Chữ ký phải được kiểm trên raw body và timestamp trước khi tin payload.

## Mục tiêu

Có endpoint webhook xác thực đúng nguồn sandbox và trả response SePay quy định.

## Cách triển khai

Tách transport controller và HMAC verifier; giữ raw body ở middleware, giới hạn kích thước, kiểm timestamp và secret theo môi trường. Chưa ghi sổ ở task này; adapter giao payload hợp lệ sang use case.

### Trình tự triển khai cho người nhận task

1. Dùng kết quả P14-01 để chốt đường đi Gateway, tên header chữ ký/timestamp, chuỗi ký và cửa sổ thời gian hợp lệ. Giữ byte raw body trước mọi JSON parser; đặt giới hạn kích thước request.
2. Kiểm timestamp rồi tính HMAC bằng secret sandbox theo đúng byte raw body; so sánh chữ ký bằng thao tác constant-time. Chữ ký sai/thiếu/quá hạn trả 401 và tuyệt đối không gọi ingest.
3. Sau xác thực mới parse payload, chỉ nhận sự kiện tiền vào thuộc cấu hình webhook. Chuyển payload đã xác thực sang use case P14-06b; response 200 {"success":true} chỉ được gửi sau khi ingest báo đã lưu bền vững hoặc đã thấy giao dịch trùng.
4. Lỗi persistence phải trả 5xx để SePay retry; không trả 204/409 cho webhook hợp lệ lặp. Test raw body có khác thứ tự field/khoảng trắng, chữ ký sai, timestamp quá hạn và Gateway có giữ nguyên body/header.

## Điều kiện chấp nhận

- [ ] Chữ ký/timestamp sai bị từ chối và không gọi use case.
- [ ] Chữ ký đúng giữ nguyên bytes raw body; response thành công theo PoC P14-01.
- [ ] Không log secret, raw payload hoặc số tài khoản đầy đủ.

## Kiểm chứng

Test chữ ký đúng/sai/quá hạn và probe qua Gateway bằng payload sandbox đã ẩn dữ liệu.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

