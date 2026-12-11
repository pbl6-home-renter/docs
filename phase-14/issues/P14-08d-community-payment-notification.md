# P14-08d — Kiểm tra Community nhận event thanh toán

**Epic:** P14-08  
**Trạng thái:** 🔵 In progress — consumer verification complete; awaiting review and RabbitMQ smoke
**Người phụ trách:** `huynhtiennhat0403` (Huỳnh Tiến Nhật)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-08b, P14-08e, P14-08f  
**Bị chặn bởi:** No remaining producer dependency; live RabbitMQ smoke is pending connectivity.
**Repo:** community-service  
**Quyết định:** P14-D110, P14-D111

## Bối cảnh

Community có subscriber notification.requested chung; cần xác minh payload Payment đúng schema và dedup.

## Mục tiêu

Landlord và tenant có account nhận thông báo một lần cho khoản thu, điều chỉnh và hoàn tiền.

## Cách triển khai

Dùng event fixture Payment đã chốt; sửa mapper/translation nếu cần; kiểm thiếu account và replay.

### Trình tự triển khai cho người nhận task

1. Lấy fixture event từ P14-08b/P14-08e/P14-08f; kiểm envelope notification.requested, sourceService, recipientUserIds, type invoice, deepLink và messageKey payment.received/payment.adjusted/payment.refunded.
2. Consumer kiểm event id trước khi tạo thông báo; replay hoặc broker redelivery không tạo bản thứ hai cho cùng người nhận. Ghi nhận lỗi tạm thời để retry thay vì ack rồi mất thông báo.
3. Map title/body/deepLink/data theo contract; landlord và tenant có account thấy đúng invoice, recipient trùng trong payload chỉ nhận một lần. Không hiển thị raw webhook, token hoặc account đầy đủ.
4. Kiểm event thu, điều chỉnh âm/dương, refund, tenant không có account, replay và event đến trễ bằng integration test với broker/consumer.

## Điều kiện chấp nhận

- [ ] Hai người nhận có account thấy đúng deep link invoice.
- [ ] Replay event không tạo thông báo trùng.
- [ ] Payload không lộ số tài khoản hoặc raw webhook.

## Kiểm chứng

Integration test subscriber với event Payment và broker replay.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.


## Implementation evidence — 2026-12-11

- P14-08b, P14-08e and P14-08f merged in Payment-Service PRs #20, #22 and #23. PR #24 (revert) closed without merging.
- Community PR: [#48](https://github.com/pbl6-home-renter/community-service/pull/48), commit `d3865ef`. Branch: `feature/p14-08d-community-payment-notifications`. Verification report: `community-service/docs/p14-08d-verification.md`; synthetic producer fixtures: `community-service/test/fixtures/payment-notifications/events.json`.
- The existing generic subscriber supports all three payment keys, including signed `data.delta` for adjustments. No new subscriber, migration or HTTP response contract is needed.
- 27 PostgreSQL integration checks passed, covering four producer fixtures, concurrency/redelivery, rollback and retry, landlord-only recipients, delayed events, notification history and Socket/FCM payload construction. Delivery adapters are test doubles; live Socket/FCM delivery is not claimed.
- RabbitMQ TCP connection timed out on 2026-12-11. AMQP delivery, broker redelivery/retry and real end-to-end transport remain unverified. The user explicitly accepted recording this limitation while proceeding. Do not mark Done before review and the remaining transport verification.
