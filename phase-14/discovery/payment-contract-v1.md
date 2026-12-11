# Hợp đồng Payment v1 — P14-02

**Trạng thái:** Bản chốt nghiệp vụ để API owner và FE Lead review. Chỉ SePay Test Mode; P14-01 vẫn cần PoC thật trước khi nghiệm thu tích hợp. **Không phải bằng chứng module Payment đã chạy.**

## Quyền sở hữu và số tiền

- Tenancy giữ `Invoice(id, totalAmount, status=pending|issued|void, landlordId)` và quyền xem hóa đơn. Payment giữ receiving connection, mã chuyển khoản, chứng từ tiền vào, bút toán phân bổ, hoàn tiền và trạng thái tra soát. Không có FK xuyên database hoặc `InvoiceStatus.paid`.
- Mọi số tiền là chuỗi số nguyên VND không âm trong response; số tiền tạo receipt/refund phải dương. `collectedAmount` là tổng bút toán đã phân bổ, không trừ refund; `remainingAmount=max(total-collected,0)`; `excessAmount=max(collected-total-refunded,0)`; `collectionStatus=unpaid|partial|paid` theo `collected` so với `total`. Refund chỉ dùng phần dư chưa hoàn và không đổi trạng thái `paid`.
- Landlord sở hữu hóa đơn và tenant được Tenancy cho xem hóa đơn `issued` có quyền đọc summary/history. Tài khoản bị khóa chỉ đọc, không lấy QR mới hoặc ghi thao tác mới. Người ngoài nhận `404 INVOICE_NOT_FOUND` để không lộ hóa đơn. Landlord có thể chia sẻ ảnh QR cho tenant chưa có account, nhưng QR không được cấp cho actor bị khóa.
- Một receipt chỉ gắn tối đa một invoice trong phase này; receipt `needs_review` không tăng `collectedAmount`. Mã chuyển khoản được tạo khi GET QR lần đầu, giữ nguyên về sau. Mỗi lần cấp QR lưu cặp mã–connection đã xuất hiện; account cũ tiếp tục theo dõi theo P14-D111.

## API công khai qua Gateway (`/api/v1`)

| Method và path | Quyền | Hợp đồng chính |
|---|---|---|
| `GET /payments/receiving-account` | landlord, đọc khi locked | `200` trả connection hiện hành hoặc `data: null`. |
| `PUT /payments/receiving-account` | landlord active | `bankCode`, `accountNumber`; xác minh sandbox, trả connection đã lưu. Identity xóa hẳn `payoutAccount` theo P14-D112. |
| `GET /payments/invoices/{invoiceId}/summary` | landlord/tenant được Tenancy cho xem | Tổng, đã thu, còn thiếu, dư chưa hoàn, đã hoàn và trạng thái suy ra. |
| `GET /payments/invoices/{invoiceId}/qr` | landlord/tenant active có quyền | Mã cố định, account, số còn thiếu và `qrUrl`; không cấp nếu invoice chưa `issued`, đã đủ hoặc thiếu account hợp lệ. |
| `GET /payments/invoices/{invoiceId}/history` | landlord/tenant được Tenancy cho xem | Cursor opaque, `limit` mặc định 20, tối đa 50; `items`, `nextCursor`, mới nhất trước. Không trả raw webhook. |
| `POST /payments/invoices/{invoiceId}/manual-receipts` | landlord active | `Idempotency-Key` UUID; `amount`, `method=cash|external_transfer`, `occurredAt`, `note`. Với `external_transfer`, bắt buộc `acknowledgedOutsideSepay=true`; không yêu cầu bank/account. |
| `POST /payments/manual-receipts/{receiptId}/adjustments` | landlord active | UUID key; `delta` nguyên có dấu khác 0, `reason`; chỉ receipt nhập tay, số hiệu lực không âm. |
| `POST /payments/invoices/{invoiceId}/refunds` | landlord active | UUID key; `amount`, `occurredAt`, `reason`; chỉ ghi nhận đã hoàn ngoài Rentify, chưa upload chứng từ. |
| `GET /payments/receipts/review` | landlord active hoặc locked đọc | Cursor/limit như history; chỉ receipt thuộc connection của landlord, chưa phân bổ. |
| `POST /payments/receipts/{receiptId}/allocations` | landlord active | `invoiceId`, `reason`; một receipt chỉ phân bổ một lần vào invoice `issued` cùng landlord. |
| `POST /payments/webhooks/sepay` | SePay HMAC, không JWT | `200 {"success":true}` sau commit kể cả replay; chữ ký/timestamp sai `401`. |

Các GET danh sách sắp xếp `(occurredAt DESC, id DESC)` để cursor ổn định. Sai cursor là `400 INVALID_CURSOR`; `nextCursor=null` ở trang cuối. Public API dùng envelope `{statusCode,code,data}` hiện có, riêng webhook trả đúng JSON của SePay. Header idempotency dùng UUID do client tạo; cùng key + cùng payload trả kết quả cũ, cùng key + payload khác trả `409 IDEMPOTENCY_KEY_REUSED`.

Các lỗi nghiệp vụ cần ghi trong OpenAPI: `PAYMENT_ACCOUNT_NOT_CONFIGURED`, `PAYMENT_ACCOUNT_UNAVAILABLE`, `PAYMENT_ACCOUNT_ALREADY_ASSIGNED`, `INVOICE_NOT_ISSUED`, `INVOICE_FULLY_PAID`, `INVOICE_PAYMENT_CLOSING`, `INVOICE_HAS_RECEIPTS`, `RECEIPT_ALREADY_ALLOCATED`, `REFUND_EXCEEDS_EXCESS`, `DEPENDENCY_UNAVAILABLE`. Lỗi dữ liệu body dùng `422 VALIDATION_FAILED`; sai role `403 FORBIDDEN`; invoice của người khác `404 INVOICE_NOT_FOUND`. Account sandbox lỗi/timeout không làm đổi connection hiện hành.

**Rủi ro chuyển ngoài SePay:** vì chủ trọ chỉ nhập ghi chú, Payment không thể tự chứng minh khoản `external_transfer` không phải giao dịch vào account SePay đang kết nối. UI yêu cầu xác nhận trước khi ghi; receipt có actor, thời điểm, ghi chú và dấu nguồn nhập tay. Nếu webhook sau đó ghi trùng, landlord sửa bằng bút toán điều chỉnh có audit. Không tự ghép hai giao dịch chỉ theo số tiền/thời điểm.

## Hủy invoice và API nội bộ

- `GET /internal/payment/invoices/{invoiceId}` do Tenancy phục vụ, xác thực service token. Khi có actor context, Tenancy kiểm quyền và trả `invoiceId`, `totalAmount`, `invoiceStatus`, `landlordId`, `tenantIds` liên kết tại thời điểm phát hành. Payment không tin amount/landlordId từ request Web.
- Payment phục vụ `POST /internal/payments/invoices/{invoiceId}/void-reservation` với `landlordId`, `cancellationId` và `POST .../void-completion` với `cancellationId`, `succeeded`. Reserve chỉ thành công khi tổng đã thu hiệu lực bằng 0; webhook trong `void_pending` được lưu và giữ chờ. Finalize `succeeded=true` đưa receipt chờ sang tra soát; `false` phân bổ lại nếu invoice vẫn `issued`. Kết quả không rõ được worker đối chiếu với Tenancy trước khi mở khóa.
- Web gửi UUID trong `Idempotency-Key` cho `POST /invoices/{invoiceId}/cancel-invoice`; Tenancy dùng chính UUID làm `requestId` và lưu trạng thái yêu cầu. Trả `200 INVOICE_CANCELLED` khi commit đã xác nhận; nếu chưa xác định được kết quả, trả `202 INVOICE_CANCELLATION_PENDING` cùng `requestId`. `GET /invoices/{invoiceId}/cancel-requests/{requestId}` trả `pending|succeeded|failed`, `invoiceStatus`, `failureCode?`; Web poll hoặc retry POST cùng key. Không tìm thấy operation trả 404, Web retry cùng key. Cùng key + reason khác trả 409. Payment không khả dụng thì không void invoice.

## Webhook, đối soát và event

- HMAC được kiểm trên `{timestamp}.{raw_body}` trước khi tin JSON. Sau xác thực, lưu chứng từ nguồn một lần theo provider transaction ID. Giả định PoC xác nhận `(providerAccountId, bankReference)` là khóa chung tin cậy giữa webhook và API v2; chỉ khi có khóa này mới tự hợp nhất nguồn. Thiếu khóa chung hoặc account lạ: giữ dữ liệu trong hàng kiểm tra vận hành, không tự cộng và không đoán bằng amount/time.
- Chỉ tự phân bổ khi mã hóa đơn và account đã từng cấp QR cùng khớp, invoice còn `issued`, connection còn trong thời gian theo dõi. Số chuyển có thể thấp/cao hơn QR và luôn ghi số thực nhận. Sai mã, sai account, invoice `void` hoặc chưa rõ landlord vào `needs_review`/quarantine; webhook hợp lệ vẫn `200` sau khi lưu. Lỗi ghi bền vững trả 5xx để SePay retry.
- Payment ghi `notification.requested` vào outbox cùng transaction tạo allocation hoặc refund. Envelope có UUID `id`, `eventType`, `payload.sourceService="payment-service"`, `recipientUserIds` không lặp, `notification.type="invoice"`, `title`, `body`, `deepLink="/invoices/{invoiceId}"`, `data.messageKey=payment.received|payment.adjusted|payment.refunded`, `invoiceId`; `amount` is a positive decimal VND string for received/refunded events, while adjusted events carry a non-zero signed decimal VND string in `delta` (P14-08f / Payment-Service #23). Community dedup theo event ID. Không đưa raw payload, token hoặc số account đầy đủ vào event.

## Ví dụ chấp nhận

Invoice `3.000.000`: chưa thu `0/3.000.000`, QR đầu `3.000.000`; nhận `1.000.000` → `partial`, QR mới `2.000.000` cùng mã; nhận `2.000.000` → `paid`, không cấp QR mới; nhận thêm `100.000` qua QR cũ → dư `100.000`; khai báo hoàn `100.000` → dư chưa hoàn `0`, vẫn `paid`. Webhook lặp không đổi tổng hoặc số thông báo. Landlord khác không xem/ghi/tra soát khoản của chủ tài khoản.

## Tương thích và trạng thái

- Các endpoint Payment cũ `/payments`, `/me/payments`, `/payments/create-intent`, `/payments/record-cash-payment` và webhook provider cũ tiếp tục đánh dấu deprecated, ghi link thay thế. Riêng `payoutAccount` của Identity được xóa hoàn toàn theo P14-D112, không giữ deprecated/legacy. P13-07 chuyển thành task ghi khoản thu ngoài SePay; không thêm `InvoiceStatus.paid`, `paidAt`, `paidBy` hay endpoint mark-paid.
- P14-02 chỉ được Done sau lint/bundle OpenAPI và review API owner + FE Lead. Cho phép chốt thiết kế theo giả định SePay hoạt động nhưng giữ P14-01 Blocked cho đến khi có PoC; các task gọi sandbox thật vẫn phụ thuộc P14-01.
