# P14-10 — Gỡ mark-paid và trạng thái `paid` khỏi Tenancy

**Epic:** P14-05
**Trạng thái:** 🟡 Open
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** API owner, BE Lead
**Phụ thuộc:** —
**Bị chặn bởi:** —
**Repo:** Tenancy-Service, api-docs, fe nếu Web đã gọi endpoint
**Quyết định:** P14-D110, P14-D111 (thay P13-D104)

## Bối cảnh

P13-07 bản cũ (“đánh dấu Đã thu”) đã được merge: Tenancy PR #80 và api-docs PR #88 ngày 29/11/2026. P14-D110 thay P13-D104: Invoice chỉ giữ `pending | issued | void`, `paid` là trạng thái suy ra từ sổ thu của Payment. Code hiện tại trái quyết định và làm Web/Mobile có hai nguồn sự thật cho “đã thu”.

## Mục tiêu

Tenancy và OpenAPI không còn endpoint mark-paid, `InvoiceStatus.paid`, `paidAt`, `paidBy`. Ghi khoản thu ngoài SePay chuyển sang Payment (P14-07a).

## Cách triển khai

1. Tenancy: xóa endpoint, command/handler, request/response DTO, domain method/exception liên quan tới mark-paid; bỏ `paid` khỏi enum và mọi rule chuyển trạng thái/hủy dựa trên `paid`.
2. Tạo migration **mới** bỏ cột `paid_at`, `paid_by` và giá trị `paid` (không sửa migration lịch sử). Nếu đã có invoice `paid` trên môi trường dev, chuyển về `issued` trong migration và ghi rõ tác động dữ liệu; `down()` chỉ khôi phục cấu trúc.
3. api-docs: xóa path mark-paid và trường `paid*` khỏi schema Invoice, bỏ `paid` khỏi enum; `npm run lint` + `npm run bundle`.
4. Kiểm tra `fe`/`mobile` có gọi endpoint hoặc hiển thị `paid` từ Tenancy không; nếu có, tạo PR gỡ và chuyển sang summary Payment (`collectionStatus`).

## Điều kiện chấp nhận

- [ ] Không còn `paid`/`paidAt`/`paidBy`/mark-paid trong Tenancy và OpenAPI (grep sạch, trừ migration lịch sử).
- [ ] Migration up/down chạy được; invoice `issued` cũ không bị ảnh hưởng.
- [ ] Build, lint, unit test Tenancy đạt; `reference/rentify.json` đã bundle lại.

## Bàn giao

PR Tenancy và PR api-docs riêng, liên kết với nhau và với P13-07 (file issue đã đổi phạm vi).
