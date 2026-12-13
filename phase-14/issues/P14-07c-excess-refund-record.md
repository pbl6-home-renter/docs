# P14-07c — Khai báo đã hoàn tiền thừa ngoài Rentify

**Epic:** P14-07  
**Trạng thái:** 🔵 In progress — code xong trên nhánh, chờ chạy integration test PostgreSQL và review
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03f, P14-03g, P14-07a  
**Bị chặn bởi:** Không — P14-03f, P14-03g, P14-07a, P14-07b đã có trên `payment-service/main`
**Repo:** Payment-Service, api-docs  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `POST /payments/invoices/{invoiceId}/refunds`.

## Bối cảnh

Rentify chỉ ghi nhận chủ trọ đã hoàn tiền thừa; không phát lệnh chuyển tiền và không giảm số đã thu để trả invoice.

## Mục tiêu

API lưu refund record tối đa phần dư chưa hoàn, có actor, thời điểm và lý do; chưa yêu cầu tải chứng từ trong Phase 14.

## Cách triển khai

Tách refund command và repository; khóa invoice reference/summary để tránh hai khoản hoàn đồng thời vượt phần dư.

### Trình tự triển khai cho người nhận task

1. POST nhận invoiceId, amount dương, occurredAt, reason và UUID Idempotency-Key; chỉ landlord active sở hữu invoice issued được khai báo khoản đã hoàn ngoài Rentify. Không gọi ngân hàng và không yêu cầu upload chứng từ Phase 14.
2. Trong transaction, khóa phạm vi số dư invoice, tính excess chưa hoàn từ P14-03g rồi kiểm amount <= excess. Hai refund đồng thời phải cùng nhìn số dư tuần tự; vượt dư trả REFUND_EXCEEDS_EXCESS.
3. Lưu refund record bất biến và idempotency result. Cùng key/payload trả bản cũ; khác payload trả IDEMPOTENCY_KEY_REUSED. Không sửa receipt, ledger hoặc trạng thái paid suy ra.
4. Event hoàn tiền thuộc P14-08e, phát sau khi bản ghi hợp lệ commit qua outbox; không phát khi refund bị từ chối.
5. Kiểm invoice 3 triệu thu 3,1 triệu, hoàn 100 nghìn, hoàn 101 nghìn, hai refund đồng thời, retry và landlord khác.

## Điều kiện chấp nhận

- [ ] Invoice 3 triệu thu 3,1 triệu chỉ ghi hoàn tối đa 100 nghìn.
- [ ] Hai request hoàn đồng thời không vượt phần dư; retry cùng key không ghi trùng.
- [ ] Refund không làm invoice chuyển từ paid thành partial.

## Kiểm chứng

Integration test refund 100 nghìn, over-refund và concurrent requests.


## Kết quả triển khai

PR: [payment-service#15](https://github.com/pbl6-home-renter/payment-service/pull/15), [api-doc#100](https://github.com/pbl6-home-renter/api-doc/pull/100).

- Payment-Service, nhánh `feature/p14-07c-excess-refund`: `ExcessRefundRecordCommandHandler` + `InvoiceRefundController` (`POST /payments/invoices/{invoiceId}/refunds`), lỗi `REFUND_EXCEEDS_EXCESS`. Khóa `invoice_collection_locks` trước khi tính excess; replay idempotency kiểm trước mọi điều kiện nghiệp vụ. Không ghi outbox (P14-08e).
- api-docs, nhánh `docs/p14-07c-excess-refund`: `reason` maxLength 500, thêm `INVOICE_NOT_ISSUED` vào 409, chuyển `released`, đã bundle.
- Gom validation DTO payment (áp dụng cả DTO 07a/07b): định dạng số tiền lấy từ `VndAmount.PATTERN`/`SignedVndAmount.PATTERN` + `parse()` ở domain; `occurredAt` dùng `@IsOffsetDateTime()` (ghép `IsRFC3339` + `IsISO8601` strict có sẵn của class-validator, bỏ regex tự viết); giới hạn 500 ký tự ở `PaymentTextLimitConstant`. Thay đổi hành vi duy nhất: 07a không còn nhận `t`/`z` chữ thường trong `occurredAt`.
- Unit test: `excess-refund-record.command-handler.spec.ts` (11 ca) và `is-offset-date-time.decorator.spec.ts` (10 ca); toàn bộ 148 test pass.
- Integration test: `test/integration/excess-refund-record.spec.ts` (100k, 101k, hai refund đồng thời, retry, landlord khác, validation). **Chưa chạy** — cần DB `p14_excess_refunds_test` qua `P14_EXCESS_REFUND_TEST_DATABASE_URL`.

## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

