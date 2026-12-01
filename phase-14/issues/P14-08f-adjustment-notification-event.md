# P14-08f — Event thông báo điều chỉnh khoản thu tay

**Epic:** P14-08
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-07b, P14-08b
**Bị chặn bởi:** P14-07b, P14-08b chưa hoàn thành
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Điều chỉnh có dấu thay đổi số đã thu nhưng không sửa receipt gốc. Người liên quan cần thấy số thay đổi, trong khi retry API hoặc broker không được nhân đôi thông báo.

## Mục tiêu

Phát notification.requested cho bút toán điều chỉnh đã commit, bằng outbox trong cùng transaction nghiệp vụ.

## Cách triển khai

Tạo payload theo contract P14-02 với invoiceId, delta, người nhận và messageKey cho điều chỉnh. Dùng khóa event ổn định để Community dedup. Không phát khi lệnh điều chỉnh bị từ chối.

### Trình tự triển khai cho người nhận task

1. Trigger từ bút toán adjustment P14-07b đã commit; điều chỉnh bị từ chối, receipt SePay hoặc retry cùng key không tạo event.
2. Dùng envelope chung của P14-08b với messageKey=payment.adjusted, invoiceId và delta có dấu để người nhận phân biệt tăng/giảm số đã thu. Event id ổn định theo adjustment, recipientUserIds không lặp.
3. Ghi outbox cùng transaction tạo bút toán; publisher retry sau broker outage, Community dedup theo event id. Không đưa ghi chú nhạy cảm hoặc số tài khoản đầy đủ vào payload.
4. Kiểm delta âm/dương, rollback, replay API, broker replay và landlord/tenant cùng nhận đúng một thông báo.

## Điều kiện chấp nhận

- [ ] Một bút toán điều chỉnh hợp lệ tạo đúng một event; retry cùng khóa không tạo event khác.
- [ ] Điều chỉnh bị từ chối vì số hiệu lực âm hoặc receipt SePay không phát event.
- [ ] Broker gián đoạn rồi hoạt động lại không làm mất hoặc nhân đôi thông báo.

## Kiểm chứng

Integration test transaction/outbox với delta âm và dương, replay API và consumer dedup.

## Bàn giao

PR riêng cho event điều chỉnh và kết quả kiểm chứng; Community consumer được kiểm tại P14-08d.
