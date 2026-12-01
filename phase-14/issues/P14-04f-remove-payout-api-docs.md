# P14-04f — Cập nhật OpenAPI sau khi Identity bỏ payoutAccount

**Epic:** P14-04
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `huynhtiennhat0403` (Huỳnh Tiến Nhật)
**Người review:** API owner, FE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-04d, P14-02
**Bị chặn bởi:** P14-04d, P14-02 chưa hoàn thành
**Repo:** api-docs
**Quyết định:** P14-D112

**Contract cần sửa:** `GET /me`, `PATCH /me` và `GET /users/{userId}` trong OpenAPI; tài khoản nhận mới thuộc `GET/PUT /payments/receiving-account`.

## Bối cảnh

OpenAPI vẫn yêu cầu hoặc trả payoutAccount ở hồ sơ người dùng và admin. Điều này trái quyết định Payment sở hữu tài khoản nhận và khiến client tiếp tục dùng endpoint cũ.

## Mục tiêu

Contract Identity không còn payoutAccount trong request/response, ví dụ, trường bắt buộc hoặc sự kiện liên quan. Contract Payment receiving-account vẫn là nơi cấu hình tài khoản nhận.

## Cách triển khai

1. Gỡ field khỏi DTO cập nhật hồ sơ, GET /me, response cập nhật /me, chi tiết admin và mọi example/description liên quan. Không để payoutAccount:null hay đánh dấu deprecated.
2. Cập nhật mô tả PATCH /me chỉ còn các trường hồ sơ thực sự do Identity sở hữu; bỏ mô tả landlord.payout_account_updated.
3. Đối chiếu với API Payment receiving-account để Web biết đường gọi mới. Không thay đổi refundPayoutAccount của nghiệp vụ quyết toán cọc vì đó là dữ liệu khác.
4. Chạy bundle/lint OpenAPI, kiểm ref và ví dụ response; xác nhận không còn payoutAccount trong hợp đồng Identity.

## Điều kiện chấp nhận

- [ ] Không request/response Identity nào còn payoutAccount; API Payment vẫn có receiving-account.
- [ ] Bundle/lint đạt và ví dụ /me/admin khớp code Identity mới.
- [ ] FE Lead xác nhận type/flow đủ để gỡ UI cũ.

## Kiểm chứng

Tìm toàn OpenAPI cho payoutAccount thuộc Identity, kiểm bundle/lint và so response thực tế của P14-04d.

## Bàn giao

PR contract riêng hoặc đi cùng P14-04d; ghi rõ thay đổi phá tương thích để FE triển khai P14-04g.
