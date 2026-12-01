# P14-03f — Domain hoàn tiền thừa: model và persistence

**Epic:** P14-03
**Trạng thái:** 🔵 In progress — đang dựng entity/persistence theo [payment-data-model](../discovery/payment-data-model.md)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-03e
**Bị chặn bởi:** —
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Rentify chỉ ghi nhận khoản hoàn tiền thừa đã thực hiện ngoài hệ thống. Refund không sửa receipt hoặc làm giảm số đã thu để trả invoice.

## Mục tiêu

Có model và persistence riêng cho refund với invoiceId, amount, actor, occurredAt, reason và idempotency key. API khai báo hoàn nằm ở P14-07c; event thông báo nằm ở P14-08e.

## Cách triển khai

Tạo ràng buộc dữ liệu và migration của domain refund sau khi model được review. Quy tắc không vượt dư chưa hoàn được kiểm trong transaction của P14-07c, dùng cùng nguồn số dư của P14-03g.

### Trình tự triển khai cho người nhận task

1. Lưu refund là bản ghi riêng theo invoiceId, amount dương, occurredAt, actorId, reason và idempotency key; trạng thái phản ánh việc landlord khai báo đã hoàn ngoài Rentify, không phải lệnh chuyển tiền.
2. Định nghĩa thao tác lưu một lần theo key, lấy tổng đã hoàn theo invoice và tra lịch sử refund. Không sửa receipt hoặc ledger khi tạo refund.
3. Ràng buộc dữ liệu cơ bản trong DB; quy tắc refund không vượt phần dư chưa hoàn sẽ được P14-07c kiểm dưới khóa transaction dựa trên số dư P14-03g. Ghi rõ hành vi nếu adjustment sau refund làm số dư còn lại âm: từ chối adjustment.
4. Review model rồi tạo migration của riêng refund; kiểm up/down, key lặp, amount không hợp lệ và tổng đã hoàn trong nhiều bản ghi.

## Điều kiện chấp nhận

- [ ] Refund có số tiền dương, actor, thời điểm, lý do và khóa idempotency.
- [ ] Gửi lặp cùng khóa không tạo hai bản ghi; dữ liệu nguồn/ledger cũ bất biến.
- [ ] Migration up/down và kiểm ràng buộc đạt trên PostgreSQL.

## Kiểm chứng

Test insert/replay và truy vấn tổng đã hoàn theo invoice. Không gọi ngân hàng trong task này.

## Bàn giao

PR chỉ chứa model, persistence và migration của refund; ghi kết quả kiểm chứng.
