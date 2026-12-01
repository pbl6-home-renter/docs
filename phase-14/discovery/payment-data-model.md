# Mô hình dữ liệu Payment — P14-03b đến P14-03f

**Trạng thái:** Thiết kế đã chốt ngày 01/12/2026 để dựng entity/persistence. Nguồn nghiệp vụ: [P14-D110/D111](../decisions.md), [hợp đồng Payment v1](payment-contract-v1.md). Tài liệu này cho member viết use case/API mà không phải chờ đọc code.

## Nguyên tắc chung

- Mỗi domain là **một module NestJS riêng** trong `payment-service/src/modules/`, có entity domain, repository port (Symbol DI token), TypeORM entity/mapper/adapter và **migration riêng**. Task entity không có controller hay use case.
- **Không FK chéo module** và không FK sang service khác: tham chiếu bằng UUID (`landlordId`, `invoiceId`, `receiptId`, `receivingConnectionId`). FK chỉ dùng trong cùng module. Use case kiểm toàn vẹn chéo module trong cùng transaction (`UnitOfWork`).
- Số tiền là **số nguyên VND**: cột `bigint`, domain dùng `number` an toàn; response trả chuỗi theo contract.
- Ghi theo idempotency (`Idempotency-Key`): lưu `idempotency_key` + `request_hash` (SHA-256 payload chuẩn hóa) để trả kết quả cũ hoặc `409 IDEMPOTENCY_KEY_REUSED`.
- Thứ tự commit giữa phân bổ tiền và giữ quyền hủy invoice được quyết định bằng khóa hàng `invoice_collection_locks` (`SELECT … FOR UPDATE`).

```mermaid
erDiagram
  receiving_connections ||..o{ payment_qr_issuances : "receiving_connection_id (UUID)"
  payment_references ||--o{ payment_qr_issuances : "FK"
  receiving_connections ||..o{ money_receipts : "receiving_connection_id (UUID)"
  money_receipts ||..o{ receipt_ledger_entries : "receipt_id (UUID)"
  invoice_collection_locks ||..o{ receipt_ledger_entries : "invoice_id"
  invoice_collection_locks ||..o{ invoice_refunds : "invoice_id"
```

## Bảng theo domain

| Task / module | Bảng | Cột chính | Ràng buộc quan trọng |
|---|---|---|---|
| 03b `receiving-connection` | `receiving_connections` | `landlord_id`, `environment=sandbox`, `provider_account_id`, `bank_code`, `account_number`, `account_name`, `status=active\|monitored\|closed`, `verified_at`, `replaced_at`, `monitor_until`, `closed_at` | Unique `(landlord_id)` khi `active`; unique `(environment, provider_account_id)` khi `active`/`monitored` |
| 03c `payment-reference` | `payment_references` | `invoice_id`, `landlord_id`, `code` | Unique `invoice_id`; unique `code` |
| 03c | `payment_qr_issuances` | `payment_reference_id` (FK), `receiving_connection_id`, `amount`, `issued_at`, `issued_by_user_id` | `amount > 0` |
| 03d `money-receipt` | `money_receipts` | `source=sepay\|manual`, `method=sepay\|cash\|external_transfer`, `amount`, `occurred_at`, `landlord_id?`, `receiving_connection_id?`, `source_key?`, `provider_transaction_id?`, `payment_code?`, `bank_code?`, `content?`, `note?`, `raw_payload?`, `status=needs_review\|allocated\|quarantined`, `review_reason?`, `candidate_invoice_id?`, `idempotency_key?`, `request_hash?`, `created_by_user_id?`, `allocated_at?` | Unique `source_key`; unique `provider_transaction_id` (SePay); unique `(landlord_id, idempotency_key)`; `amount > 0`; SePay ⇔ `method=sepay`; nhập tay bắt buộc landlord + key |
| 03e `receipt-ledger` | `receipt_ledger_entries` (append-only) | `receipt_id`, `invoice_id`, `landlord_id`, `kind=allocation\|adjustment`, `amount` (có dấu với adjustment), `allocation_source?`, `reason?`, `actor_id?`, `occurred_at`, `idempotency_key?`, `request_hash?` | Unique `(receipt_id)` khi `allocation`; unique `(landlord_id, idempotency_key)`; allocation `> 0`, adjustment `≠ 0` |
| 03e | `invoice_collection_locks` | `invoice_id`, `landlord_id`, `state=open\|void_pending\|voided`, `cancellation_id?`, `reserved_at?`, `completed_at?` | Unique `invoice_id` |
| 03f `invoice-refund` | `invoice_refunds` | `invoice_id`, `landlord_id`, `amount`, `occurred_at`, `actor_id`, `reason`, `idempotency_key`, `request_hash` | Unique `(landlord_id, idempotency_key)`; `amount > 0` |

`source_key` của SePay = `sepay:<providerAccountId>:<bankReference>` (giả định P14-01). Thiếu khóa hoặc chưa rõ landlord → `quarantined`, không tự cộng tiền.

## Vòng đời và quy tắc domain

- **Connection:** tạo sau xác minh → `active`; đổi account → account cũ `monitored`, `monitor_until = lúc đổi + 30 ngày`; `monitored` → `closed` khi mọi invoice liên quan đã đủ hoặc quá hạn (job quyết định). Landlord quay lại account cũ đang `monitored` thì `reactivate`. Chỉ `active` được cấp QR; `active`/`monitored` còn hạn được tự khớp tiền.
- **Reference:** mỗi invoice một mã `RTF` + 10 ký tự, tạo khi GET QR lần đầu, không đổi. Mỗi lần cấp QR ghi `payment_qr_issuances` với connection đang dùng; matcher chỉ khớp khi cặp mã–connection đã từng được cấp.
- **Receipt:** nguồn tiền vào, không gắn invoice. `needs_review` không làm tăng số đã thu; `allocated` sau khi có bút toán phân bổ; `candidate_invoice_id` giữ invoice đã khớp nhưng chưa được phân bổ vì đang `void_pending`.
- **Ledger:** mỗi receipt tối đa một bút toán `allocation`; adjustment có dấu chỉ cho receipt nhập tay, tổng hiệu lực của receipt không âm. Không sửa/xóa bút toán.
- **Collection lock:** `reserveVoid` chỉ thành công khi tổng hiệu lực của invoice = 0; trong `void_pending`/`voided` không phân bổ mới. `completeVoid(succeeded)` → `voided`, ngược lại về `open` để phân bổ lại receipt đang giữ.
- **Refund:** chỉ ghi nhận đã hoàn ngoài Rentify; không sửa receipt/ledger. Use case P14-07c kiểm `amount ≤ excess` dưới khóa collection lock.

## Port cho use case

| Port | Thao tác chính | Dùng bởi |
|---|---|---|
| `ReceivingConnectionRepository` | `findActiveByLandlord`, `findActiveByLandlordForUpdate`, `findTrackedByProviderAccount`, `findMonitoredByLandlordAndProviderAccount`, `findMonitoredDueForClosing`, `save` | 04b, 05b, 06c |
| `PaymentReferenceRepository` | `insertIfAbsent`, `findByInvoiceId`, `findByCode` | 05b, 06c |
| `PaymentQrIssuanceRepository` | `save`, `findConnectionIdsByReference` | 05b, 06c |
| `MoneyReceiptRepository` | `insertOnce`, `findBySourceKey`, `findByProviderTransactionId`, `findByLandlordIdempotencyKey`, `findByIdForUpdate`, `findHeldForInvoice`, `save` | 06b, 06c, 07a, 07d, 05d, 08a |
| `LedgerEntryRepository` | `append`, `findAllocationByReceipt` (có khóa), `sumEffectiveByReceipt`, `sumEffectiveByInvoice`, `findByLandlordIdempotencyKey` | 03g, 06c, 07a/b/d, 05d |
| `InvoiceCollectionLockRepository` | `getOrCreateForUpdate`, `findByInvoiceId`, `save` | 05d, 06c, 07a/c/d |
| `InvoiceRefundRepository` | `insertOnce`, `findByLandlordIdempotencyKey`, `sumByInvoice` | 03g, 07c |

Danh sách có phân trang (history, hàng chờ tra soát) đọc qua port `PAGE_QUERY` của task API (03g, 07d), không thêm vào repository domain.

## Việc còn lại sau khi entity merge

- Chạy migration up/down và kiểm race (đổi account đồng thời, 2 GET QR, webhook trùng, 2 allocation) trên PostgreSQL thử; ghi kết quả vào PR/issue.
- Nếu biên bản PoC P14-01 cho khóa SePay khác giả định, mở task sửa `source_key` của 03d.
