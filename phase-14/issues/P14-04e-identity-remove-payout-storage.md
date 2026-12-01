# P14-04e — Gỡ domain và dữ liệu payoutAccount khỏi Identity

**Epic:** P14-04
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `huynhtiennhat0403` (Huỳnh Tiến Nhật)
**Người review:** BE Lead, API owner
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-04d
**Bị chặn bởi:** P14-04d chưa hoàn thành
**Repo:** Identity-Service
**Quyết định:** P14-D112

## Bối cảnh

Bảng landlord profile của Identity hiện chỉ giữ thông tin payoutAccount. Sau P14-04d, phần domain/persistence và dữ liệu cũ không còn chức năng nghiệp vụ.

## Mục tiêu

Xóa hoàn toàn model, repository, mapper, relation, event và schema lưu tài khoản nhận của Identity bằng migration mới; không chuyển dữ liệu cũ sang Payment.

## Cách triển khai

1. Rà toàn bộ phụ thuộc vào landlord profile, kể cả query người dùng và soft-delete; gỡ các phụ thuộc chỉ phục vụ payoutAccount để ứng dụng vẫn khởi động và các nghiệp vụ user/delete không lỗi.
2. Gỡ value object, entity, repository/mapper, module, validation và event landlord.payout_account_updated khi không còn tham chiếu. Không giữ lớp giả hoặc cột nullable chỉ để tương thích.
3. Tạo migration mới xóa cấu trúc lưu payoutAccount; không sửa migration lịch sử đã chạy. Migration down có thể dựng lại schema để rollback nhưng không khôi phục được số tài khoản cũ. Ghi rõ tác động xóa dữ liệu trong PR/deploy note.
4. Chạy migration up/down/up trên database thử có dữ liệu landlord cũ; kiểm các bảng/quan hệ User còn đúng, build/lint/test đạt và tìm toàn repo không còn tham chiếu payoutAccount thuộc Identity.

## Điều kiện chấp nhận

- [ ] Identity không còn bảng/cột, domain hoặc event sở hữu tài khoản nhận tiền.
- [ ] Migration mới chạy và rollback schema được; dữ liệu tài khoản cũ không bị sao chép sang Payment.
- [ ] Query hồ sơ, xóa user và các chức năng Identity không liên quan vẫn hoạt động.

## Kiểm chứng

Kiểm schema PostgreSQL trước/sau migration, build/lint/test và tìm tham chiếu payoutAccount/event cũ trong Identity.

## Bàn giao

PR riêng cho domain/schema, kèm biên bản migration và tác động dữ liệu; phối hợp thứ tự triển khai với P14-04d.
