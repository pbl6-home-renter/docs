# P14-04g — Gỡ UI và type payoutAccount cũ trên Web

**Epic:** P14-04
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** FE Lead, API owner
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-04b, P14-04f
**Bị chặn bởi:** P14-04b, P14-04f chưa hoàn thành
**Repo:** fe
**Quyết định:** P14-D112

**API Web cần chuyển sang:** hồ sơ Identity dùng `GET/PATCH /me`, admin đọc `GET /users/{userId}` mà không có `payoutAccount`; tài khoản nhận dùng `GET/PUT /payments/receiving-account`.

## Bối cảnh

Web còn type và màn admin hiển thị payoutAccount từ hồ sơ Identity, dù tài khoản nhận đã chuyển hoàn toàn sang Payment.

## Mục tiêu

Không màn hình hoặc client type nào đọc/ghi account qua Identity; form tài khoản nhận Payment tiếp tục dùng API Payment.

## Cách triển khai

1. Gỡ payoutAccount khỏi type user/admin, payload cập nhật hồ sơ, các card/thông tin hoạt động admin và nhãn i18n của trường Identity cũ.
2. Kiểm mọi form/profile mutation không gửi payoutAccount hoặc payoutAccount:null cho PATCH /me. Nếu có chức năng xem tài khoản nhận mới, lấy từ Payment theo quyền của API Payment thay vì ghép vào user DTO.
3. Giữ form cấu hình SePay của P14-04c, kiểm trạng thái chưa cấu hình/đã xác minh/lỗi theo contract Payment.
4. Build, lint, i18n check và thử các màn hồ sơ/admin/Payment bằng response Identity không có payoutAccount.

## Điều kiện chấp nhận

- [ ] Web không tham chiếu payoutAccount trong user type, màn admin hay request Identity.
- [ ] Form Payment vẫn hoạt động qua GET/PUT receiving-account; hồ sơ người dùng không bị lỗi khi field cũ biến mất.
- [ ] Build/lint/i18n và kiểm màn liên quan đạt.

## Kiểm chứng

Tìm toàn Web cho payoutAccount cũ, chạy kiểm tĩnh và thử hồ sơ landlord/admin với API Identity mới.

## Bàn giao

PR Web riêng, liên kết contract P14-04f và kết quả kiểm chứng.
