# P14-08e — Event thông báo khoản hoàn tiền thừa

**Epic:** P14-08
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-07c, P14-08b
**Bị chặn bởi:** P14-07c, P14-08b chưa hoàn thành
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Sau khi landlord khai báo đã hoàn tiền thừa, landlord và tenant liên kết cần nhận thông báo. Retry API hoặc broker không được tạo thông báo lặp.

## Mục tiêu

Phát notification.requested cho refund đã commit, bằng outbox trong cùng transaction nghiệp vụ; không phát khi khai báo hoàn bị từ chối.

## Cách triển khai

Tạo payload theo contract P14-02, gồm invoiceId, amount và người nhận hợp lệ, không chứa số tài khoản đầy đủ hay raw webhook. Dùng khóa event ổn định để Community dedup.

### Trình tự triển khai cho người nhận task

1. Trigger từ refund record P14-07c đã commit; refund bị từ chối, replay cùng idempotency key hoặc transaction rollback không tạo event mới.
2. Dùng envelope chung của P14-08b nhưng messageKey=payment.refunded, amount là số VND đã hoàn, invoiceId và recipientUserIds lấy từ Tenancy context. Event id ổn định cho mỗi refund để consumer dedup.
3. Ghi outbox cùng transaction tạo refund; publisher có thể retry sau broker outage. Không gắn chứng từ, số tài khoản, secret hoặc raw provider payload.
4. Kiểm một refund có hai người nhận, retry API, broker replay, tenantIds rỗng và refund vượt dư bị chặn.

## Điều kiện chấp nhận

- [ ] Một refund hợp lệ tạo đúng một event dù API retry.
- [ ] Broker gián đoạn rồi hoạt động lại không làm mất hoặc nhân đôi thông báo.
- [ ] Người thuê không có account không làm lệnh ghi refund thất bại.

## Kiểm chứng

Integration test transaction/outbox, retry và consumer dedup với hai người nhận.

## Bàn giao

PR riêng cho event refund và kết quả kiểm chứng; Community consumer được kiểm tại P14-08d.
