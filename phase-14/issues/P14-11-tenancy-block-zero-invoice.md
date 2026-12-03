# P14-11 — Chặn phát hành hóa đơn tổng 0đ

**Epic:** P14-05
**Trạng thái:** 🟡 Open
**Người phụ trách:** Chưa giao
**Người review:** API owner, BE Lead
**Ước lượng:** Nhỏ (dưới nửa ngày)
**Phụ thuộc:** —
**Bị chặn bởi:** —
**Repo:** Tenancy-Service, api-docs, fe nếu cần hiện lỗi
**Quyết định:** P14-D113

## Bối cảnh

Bộ tính hóa đơn của Tenancy chỉ chặn tổng âm (`TOTAL_NEGATIVE`). Hóa đơn tổng 0đ vẫn phát hành được. Payment sẽ coi hóa đơn này là đã thu đủ mà không có khoản nào, và nếu tới bước cấp QR thì VietQR số tiền 0 cho người chuyển tự nhập số tiền.

## Mục tiêu

Hóa đơn 0đ vẫn được sinh ở `pending` để chủ trọ thấy, nhưng không phát hành được.

## Cách triển khai

1. Trong use case phát hành (đơn lẻ và hàng loạt), từ chối hóa đơn có `totalAmount = 0` bằng mã lỗi mới `INVOICE_TOTAL_ZERO` (422). Phát hành hàng loạt trả mã này theo từng hóa đơn như các lỗi hiện có, không làm hỏng cả lô.
2. Không đổi bước sinh hóa đơn và không đụng hóa đơn đã phát hành trước đó.
3. api-docs: thêm `INVOICE_TOTAL_ZERO` vào các path phát hành; `npm run lint` + `npm run bundle`.
4. Web: nếu màn phát hành hiện lỗi theo mã, thêm bản dịch cho mã mới (`i18n:check`).

## Điều kiện chấp nhận

- [ ] Phát hành hóa đơn 0đ trả `INVOICE_TOTAL_ZERO`; hóa đơn vẫn ở `pending`.
- [ ] Phát hành hàng loạt có hóa đơn 0đ: các hóa đơn khác vẫn phát hành bình thường.
- [ ] Unit test domain/use case; build, lint Tenancy đạt; `reference/rentify.json` đã bundle lại.

## Bàn giao

PR Tenancy và PR api-docs riêng, liên kết với nhau và với P14-D113.
