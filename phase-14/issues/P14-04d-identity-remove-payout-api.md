# P14-04d — Gỡ payoutAccount khỏi API và application của Identity

**Epic:** P14-04
**Trạng thái:** 🟡 Open — phụ thuộc đã hoàn thành
**Người phụ trách:** `huynhtiennhat0403` (Huỳnh Tiến Nhật)
**Người review:** BE Lead, API owner
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-02
**Bị chặn bởi:** —
**Repo:** Identity-Service
**Quyết định:** P14-D112

**API Identity cần sửa:** `GET /me`, `PATCH /me` và `GET /users/{userId}`; xóa `payoutAccount` khỏi request/response liên quan, không tạo endpoint thay thế trong Identity.

## Bối cảnh

Identity vẫn nhận và trả payoutAccount trong cập nhật/xem hồ sơ landlord và màn admin. Payment đã là chủ sở hữu duy nhất của tài khoản nhận; không giữ trường legacy hoặc deprecated trong Identity.

## Mục tiêu

Các API hồ sơ Identity không còn nhận, lưu hoặc trả payoutAccount; thao tác cập nhật tên/số điện thoại và các quyền khác vẫn hoạt động.

## Cách triển khai

1. Gỡ payoutAccount khỏi request cập nhật hồ sơ, command/input, handler, kết quả query và response của /me, cập nhật /me và chi tiết admin. Nếu client vẫn gửi trường này, xác định phản hồi validation rõ ràng theo contract mới; không âm thầm lưu.
2. Bỏ nhánh tạo/cập nhật landlord profile chỉ để giữ account, cùng validation/exception riêng cho account. Không phát landlord.payout_account_updated từ thao tác hồ sơ.
3. Rà mọi query/mapper ghép account vào hồ sơ; không để response chứa payoutAccount:null như một dạng tương thích cũ. Giữ nguyên dữ liệu người dùng không liên quan Payment.
4. Sửa test theo contract mới: landlord/tenant/admin cập nhật hồ sơ không cần trường account; trường cũ bị từ chối; GET /me và chi tiết admin không có payoutAccount. Build/lint đạt.
5. Bàn giao P14-04e gỡ domain/persistence còn lại và migration sau khi đường API/application không còn phụ thuộc bảng.

## Điều kiện chấp nhận

- [ ] API Identity không nhận và không trả payoutAccount dưới bất kỳ dạng legacy/deprecated nào.
- [ ] Cập nhật hồ sơ thông thường không cần account; request có account không tạo sự kiện hoặc thay đổi dữ liệu nhận tiền.
- [ ] Build/lint và test API, quyền, validation đạt.

## Kiểm chứng

Dùng request có và không có payoutAccount, so response /me, cập nhật /me và chi tiết admin; kiểm không có event payout được ghi.

## Bàn giao

PR chỉ chứa gỡ API/application, kèm kết quả test và nêu rõ P14-04e là bước schema tiếp theo.
