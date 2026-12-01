# P14-08b — Event thông báo khoản thu đã phân bổ

**Epic:** P14-08  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-06c, P14-07a  
**Bị chặn bởi:** P14-06c, P14-07a chưa hoàn thành
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

## Bối cảnh

Khoản thu SePay hoặc khoản thu tay đã phân bổ cần thông báo cho landlord và tenant liên kết; broker có thể chậm hoặc gửi lặp. Event hoàn tiền và điều chỉnh được giao riêng tại P14-08e/P14-08f.

## Mục tiêu

Ghi notification.requested vào outbox cùng transaction phân bổ khoản thu và gửi đúng người nhận.

## Cách triển khai

Tách event factory/outbox adapter; lấy tenantIds theo invoice context; đối chiếu schema Community và cơ chế dedup khi consume. Nếu outbox cần schema, tạo migration trong task event này sau khi model được review, không làm migration hạ tầng trước mọi domain.

### Trình tự triển khai cho người nhận task

1. Chỉ tạo event khi allocation đầu tiên của receipt đã commit cho invoice; nguồn có thể là SePay, thu tay hoặc tra soát. Receipt needs_review, replay và allocation bị từ chối không phát event.
2. Dựng envelope P14-02: UUID event id, eventType notification.requested, sourceService payment-service, recipientUserIds duy nhất gồm landlord và tenant có account, type invoice, deepLink invoice, messageKey payment.received và amount thực nhận. Không đưa token, raw webhook hoặc số account đầy đủ vào payload.
3. Ghi outbox trong cùng transaction với ledger entry; nếu outbox cần schema, migration thuộc task event này. Publisher retry cho đến khi broker nhận, Community dedup theo event id. Không publish trực tiếp trước commit.
4. Xử lý tenantIds rỗng/thiếu account mà vẫn ghi khoản thu; event phải luôn có người nhận hợp lệ theo contract. Kiểm broker tắt, transaction rollback, replay webhook và hai người nhận.

## Điều kiện chấp nhận

- [ ] Một khoản thu đã phân bổ tạo một event; retry không tạo thông báo mới.
- [ ] Broker ngừng rồi chạy lại vẫn gửi đúng một thông báo mỗi người nhận.
- [ ] Tenant không có account không làm transaction thu tiền thất bại.

## Kiểm chứng

Integration test outbox và smoke RabbitMQ/Community với hai người nhận.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

