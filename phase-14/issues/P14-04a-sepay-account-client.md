# P14-04a — Viết adapter đọc tài khoản SePay Test Mode

**Epic:** P14-04  
**Trạng thái:** 🟡 Open — phụ thuộc đã hoàn thành
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-01, P14-02  
**Bị chặn bởi:** —
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

**API SePay cần dùng (kiểm chứng ở P14-01):** `GET https://userapi-sandbox.sepay.vn/v2/bank-accounts`; task này là adapter gọi SePay, không mở API công khai mới.

## Bối cảnh

Danh sách account sandbox và điều kiện VA phải được kiểm chứng ở P14-01 trước khi cố định mapping API.

## Mục tiêu

Có adapter riêng để lấy, phân trang và chuẩn hóa account sandbox cho application layer.

## Cách triển khai

Gọi API sandbox theo contract PoC; xử lý timeout/429/5xx, không log token hoặc số tài khoản đầy đủ.

### Trình tự triển khai cho người nhận task

1. Dùng biên bản P14-01 để cố định endpoint sandbox, cơ chế API Access, cấu trúc account ID/bank code và cách nhận biết account cần VA. Không tự suy đoán field từ tài liệu hoặc từ response mẫu chưa kiểm chứng.
2. Định nghĩa dữ liệu chuẩn mà application cần: providerAccountId, bankCode, accountNumber, accountName, trạng thái và khả năng tạo QR thường. Xử lý phân trang nếu sandbox trả nhiều trang; chuẩn hóa bank code trước khi so sánh.
3. Bao adapter bằng timeout, retry có giới hạn cho lỗi tạm thời, xử lý 429/5xx thành DEPENDENCY_UNAVAILABLE. Không retry vô hạn và không thay connection hiện hành khi đọc SePay thất bại.
4. Dùng fixture đã che thông tin nhạy cảm để kiểm mapping, account không tồn tại, sai ngân hàng, VA-only, trang rỗng và lỗi mạng. Token chỉ đọc từ cấu hình runtime, không đưa vào log hoặc fixture.

## Điều kiện chấp nhận

- [ ] Adapter trả provider account ID, bank code, số tài khoản, tên chủ và trạng thái/VA đúng payload PoC.
- [ ] Timeout hoặc SePay lỗi không tạo/cập nhật connection.
- [ ] Có test adapter bằng fixture payload đã ẩn dữ liệu.

## Kiểm chứng

Chạy test adapter và thử GET với credential sandbox do PM cấp trong môi trường thử.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

