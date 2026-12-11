# Phase 14 — Tracker thanh toán SePay Test Mode

Nguồn nghiệp vụ: [P14-D110 đến D112](../decisions.md). Owner đã được phân theo task con; ước lượng vẫn chờ từng người nhận task chốt. P14-01 được PM coi là Done theo giả định (biên bản PoC bổ sung sau), P14-02 đã chốt và merge contract. **P14-03 đến P14-08 là nhóm việc; dùng owner và gate của từng task con để giao việc.** Thiết kế dữ liệu Payment: [payment-data-model](../discovery/payment-data-model.md).

| ID | Issue | Owner | Phụ thuộc | Trạng thái |
|---|---|---|---|---|
| P14-01 | [Kiểm chứng SePay Test Mode](P14-01-sepay-test-mode-gate.md) | `leminhkhai345` | — | ✅ Done — PM chấp nhận theo giả định khóa `(providerAccountId, bankReference)`; biên bản PoC sandbox bổ sung sau |
| P14-02 | [Chốt contract Payment](P14-02-payment-contracts.md) | `baoduong17` | P14-01 | ✅ Done — api-docs #87, #90 đã merge và review |
| P14-03 | [Tách domain dữ liệu và sổ thu](P14-03-payment-ledger.md) | `baoduong17` | P14-02 | 🔵 In progress — 03b–03f đang dựng entity/persistence |
| P14-04 | [Chuyển tài khoản nhận sang Payment](P14-04-payout-sync.md) | Theo task con | Theo task con | 🟡 Open — nhóm việc |
| P14-05 | [QR và số dư hóa đơn](P14-05-invoice-qr-summary.md) | Theo task con | Theo task con | 🟡 Open — nhóm việc |
| P14-06 | [Webhook và phân bổ tự động](P14-06-sepay-webhook.md) | Theo task con | Theo task con | 🟡 Open — nhóm việc |
| P14-07 | [Ghi thu ngoài SePay và tra soát](P14-07-manual-review.md) | Theo task con | Theo task con | 🟡 Open — nhóm việc |
| P14-08 | [Đối soát và thông báo](P14-08-reconcile-notify.md) | Theo task con | Theo task con | 🟡 Open — nhóm việc |
| P14-09 | [Nghiệm thu đầu cuối](P14-09-e2e-acceptance.md) | `baoduong17` | P14-01, P14-04b, P14-04e, P14-04g, P14-05c, P14-05f, P14-06c, P14-07e, P14-07f, P14-07g, P14-08a, P14-08c, P14-08d | ⚪ Blocked — chờ các task phụ thuộc |

## Task con để giao owner

Mỗi task có bối cảnh, mục tiêu, cách triển khai, điều kiện chấp nhận và cách kiểm chứng trong issue riêng. P14-03a là mốc nền đã triển khai. Các task còn lại đã có owner; trạng thái **⚪ Blocked** nghĩa là các task ghi trong cột phụ thuộc chưa hoàn thành. P14-01 và P14-02 đã Done; các task chỉ phụ thuộc hai gate này được mở. Sau khi gate hoàn tất, người nhận task cập nhật trạng thái issue và tracker trước khi triển khai.

| ID | Kết quả cần giao | Repo chính | Owner | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|
| [P14-03a](P14-03a-payment-service-foundation.md) | Nền service/deploy đã triển khai; mốc hiện trạng, không giao lại | Payment | Mốc đã xong | — | ✅ Done |
| [P14-03b](P14-03b-receiving-connection-model.md) | Connection: model, persistence, migration | Payment | `baoduong17` | P14-02 | 🔵 In progress |
| [P14-03c](P14-03c-payment-reference-model.md) | Payment reference: model, persistence, migration | Payment | `baoduong17` | P14-03b, P14-02 | 🔵 In progress |
| [P14-03d](P14-03d-money-receipt-model.md) | Receipt nguồn: model, persistence, migration | Payment | `baoduong17` | P14-03b, P14-02, P14-01 | 🔵 In progress |
| [P14-03e](P14-03e-ledger-entry-model.md) | Ledger/adjustment: model, persistence, migration | Payment | `baoduong17` | P14-03c, P14-03d | 🔵 In progress |
| [P14-03f](P14-03f-refund-model.md) | Refund: model, persistence, migration | Payment | `baoduong17` | P14-03e | 🔵 In progress |
| [P14-03g](P14-03g-invoice-collection-query.md) | API đọc summary/history và calculator | Payment | `baoduong17` | P14-03d, P14-03e, P14-03f, P14-05a | 🔵 In progress |
| [P14-04a](P14-04a-sepay-account-client.md) | Adapter danh sách account sandbox | Payment | `leminhkhai345` | P14-01, P14-02 | 🟡 Open — đã hết phụ thuộc |
| [P14-04b](P14-04b-receiving-account-api.md) | API xác minh và đổi account | Payment | `leminhkhai345` | P14-03b, P14-04a | ⚪ Blocked |
| [P14-04c](P14-04c-receiving-account-web.md) | Review form account Web đã có | Web | `ThaiBao11125` | P14-04b | ⚪ Blocked |
| [P14-04d](P14-04d-identity-remove-payout-api.md) | Gỡ account khỏi API/application Identity | Identity | `huynhtiennhat0403` | P14-02 | 🟡 Open — đã hết phụ thuộc |
| [P14-04e](P14-04e-identity-remove-payout-storage.md) | Gỡ domain/persistence/schema account Identity | Identity | `huynhtiennhat0403` | P14-04d | ⚪ Blocked |
| [P14-04f](P14-04f-remove-payout-api-docs.md) | Xóa account khỏi OpenAPI Identity | API docs | `huynhtiennhat0403` | P14-04d, P14-02 | ⚪ Blocked |
| [P14-04g](P14-04g-remove-payout-web.md) | Xóa UI/type account Identity trên Web | Web | `ThaiBao11125` | P14-04b, P14-04f | ⚪ Blocked |
| [P14-05a](P14-05a-tenancy-invoice-context.md) | Triển khai API nội bộ ngữ cảnh invoice | Tenancy | `leminhkhai345` | P14-02 | ✅ Done — Tenancy #81, api-docs #90 |
| [P14-05b](P14-05b-invoice-qr-usecase.md) | Mã và QR theo invoice | Payment | `leminhkhai345` | P14-03c, P14-03g, P14-04b, P14-05a | ⚪ Blocked |
| [P14-05c](P14-05c-invoice-payment-web.md) | Review QR/summary Web đã có | Web | `ThaiBao11125` | P14-03g, P14-05b | ⚪ Blocked |
| [P14-05d](P14-05d-invoice-cancel-saga.md) | Giữ quyền hủy bên Payment | Payment | `baoduong17` | P14-03e, P14-06c | ⚪ Blocked |
| [P14-05e](P14-05e-tenancy-cancel-coordination.md) | Triển khai phối hợp hủy bên Tenancy | Tenancy | `leminhkhai345` | P14-05a, P14-05d | ⚪ Blocked |
| [P14-05f](P14-05f-cancel-pending-web.md) | Web hiển thị hủy đang xử lý | Web | `ThaiBao11125` | P14-05g | ⚪ Blocked |
| [P14-05g](P14-05g-tenancy-cancel-status-recovery.md) | API trạng thái và worker phục hồi hủy | Tenancy | `leminhkhai345` | P14-05d, P14-05e | ⚪ Blocked |
| [P14-06a](P14-06a-sepay-webhook-auth.md) | Transport webhook và HMAC | Payment | `leminhkhai345` | P14-01, P14-02 | 🟡 Open — đã hết phụ thuộc |
| [P14-06b](P14-06b-webhook-receipt-inbox.md) | Lưu receipt nguồn chống trùng | Payment | `leminhkhai345` | P14-03d, P14-06a | ⚪ Blocked |
| [P14-06c](P14-06c-automatic-allocation.md) | Khớp mã + account, tự phân bổ | Payment | `baoduong17` | P14-03e, P14-03g, P14-05b, P14-06b | ⚪ Blocked |
| [P14-07a](P14-07a-manual-receipts.md) | API thu ngoài SePay | Payment | `leminhkhai345` | P14-03d, P14-03e, P14-03g, P14-05a | ⚪ Blocked |
| [P14-07b](P14-07b-manual-adjustments.md) | Điều chỉnh khoản thu tay | Payment | `baoduong17` | P14-07a | ⚪ Blocked |
| [P14-07c](P14-07c-excess-refund-record.md) | Ghi nhận hoàn tiền thừa | Payment | `baoduong17` | P14-03f, P14-03g, P14-07a | ⚪ Blocked |
| [P14-07d](P14-07d-review-unmatched-receipts.md) | API tra soát/gắn receipt | Payment | `leminhkhai345` | P14-06b, P14-03e, P14-03g, P14-05a | ⚪ Blocked |
| [P14-07e](P14-07e-manual-review-web.md) | Form thu ngoài SePay trên Web | Web | `ThaiBao11125` | P14-07a | ⚪ Blocked |
| [P14-07f](P14-07f-unmatched-review-web.md) | Hàng chờ tra soát trên Web | Web | `ThaiBao11125` | P14-07d | ⚪ Blocked |
| [P14-07g](P14-07g-adjust-refund-web.md) | Form điều chỉnh/hoàn trên Web | Web | `ThaiBao11125` | P14-07b, P14-07c | ⚪ Blocked |
| [P14-08a](P14-08a-sepay-reconciliation.md) | Job đối soát API v2 | Payment | `leminhkhai345` | P14-01, P14-06b, P14-06c | ⚪ Blocked |
| [P14-08b](P14-08b-payment-notifications.md) | Event/outbox khoản thu đã phân bổ | Payment | `leminhkhai345` | P14-06c, P14-07a | ⚪ Blocked |
| [P14-08c](P14-08c-payment-observability.md) | Log/metric/runbook vận hành | Payment | `leminhkhai345` | P14-06b, P14-08a | ⚪ Blocked |
| [P14-08d](P14-08d-community-payment-notification.md) | Kiểm nhận event bên Community | Community | `huynhtiennhat0403` | P14-08b, P14-08e, P14-08f | 🔵 In progress — consumer verified; awaiting review and RabbitMQ smoke |
| [P14-08e](P14-08e-refund-notification-event.md) | Event/outbox hoàn tiền thừa | Payment | `leminhkhai345` | P14-07c, P14-08b | ⚪ Blocked |
| [P14-08f](P14-08f-adjustment-notification-event.md) | Event/outbox điều chỉnh thu tay | Payment | `leminhkhai345` | P14-07b, P14-08b | ⚪ Blocked |
| [P14-10](P14-10-tenancy-remove-mark-paid.md) | Gỡ mark-paid/`paid` khỏi Tenancy và OpenAPI | Tenancy, API docs | `leminhkhai345` | — | 🟡 Open |
| [P14-11](P14-11-tenancy-block-zero-invoice.md) | Chặn phát hành hóa đơn 0đ (P14-D113) | Tenancy, API docs | Chưa giao | — | 🟡 Open |

**Mốc kiểm tra:** Sau P14-01 có hai tài khoản thử, QR mô phỏng và webhook HMAC. Sau P14-06 gửi lặp không ghi trùng. P14-09 xác nhận hai chủ trọ không ghi chéo và các ca thiếu/đủ/dư/void đúng P14-D111.
