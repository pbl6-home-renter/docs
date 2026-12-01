# P14-02 — Chốt contract Payment và các dịch vụ liên quan

**Trạng thái:** ✅ Done — api-docs #87 và #90 đã merge; owner xác nhận đã review DTO
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, FE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-01 cho PoC và nghiệm thu tích hợp; bản thiết kế dùng giả định SePay khả dụng theo quyết định PM
**Bị chặn bởi:** —
**Repo:** `pm`, `api-docs`, tài liệu tích hợp các service
**Quyết định:** P14-D110, P14-D111, P1-D39; điều chỉnh P13-D104/P13-07

## Bối cảnh

Bản hợp đồng nghiệp vụ để review: [Payment v1](../discovery/payment-contract-v1.md). OpenAPI mới giữ trạng thái `designing`; chưa có module Payment tương ứng.

OpenAPI hiện đánh dấu `payments/*` deprecated; contract webhook cũ trả `204` hoặc `409 DUPLICATE_WEBHOOK`, không đúng phản hồi SePay yêu cầu. P13-07 dự kiến đổi trực tiếp Invoice sang `paid`, trái quy tắc sổ thu của Phase 14.

## Mục tiêu

Có một hợp đồng API và event thống nhất để BE/Web triển khai mà không tự đặt thêm quy tắc tiền, quyền hoặc trạng thái.

## Phạm vi và cách triển khai

- Định nghĩa API công khai cho: thông tin QR theo hóa đơn, summary đã thu/còn thiếu/thu dư, danh sách khoản thu, nhập khoản ngoài SePay và hàng chờ tra soát. Nêu role, idempotency key, mã lỗi và ví dụ 3 triệu trả 1 + 2 triệu.
- Định nghĩa endpoint webhook SePay riêng, nhận raw body và HMAC; phản hồi đúng `200/201 {"success": true}` sau lưu bền vững. Gửi lặp phải trả thành công mà không ghi tiền lần nữa.
- Chốt API nội bộ: Tenancy trả invoiceId, tổng tiền, trạng thái, landlordId, tenantIds và quyền actor; Payment giữ quyền trước khi Tenancy hủy hóa đơn. Web gọi Payment trực tiếp để xác minh tài khoản nhận, không đồng bộ payout account từ Identity. Xác định event khoản thu và hoàn tiền cho thông báo.
- Sửa P13-07 thành thao tác tạo khoản thu ngoài SePay. Quy định hủy Invoice khi đã có khoản thu và cách hiển thị `paid` dưới dạng projection.
- Cập nhật OpenAPI, diagram, DTO, trạng thái endpoint. Chỉ đánh dấu `released` khi code tương ứng đã nghiệm thu.

## Điều kiện chấp nhận

- [x] Contract mô tả đủ ca chưa thu, trả thiếu, đủ, dư, sai mã, `void`, tài khoản bị khóa và webhook lặp.
- [x] Endpoint webhook SePay mới trả `200 {"success": true}` sau lưu bền vững, kể cả khi lặp; endpoint provider cũ được ghi rõ deprecated.
- [x] Chỉ Payment tính số dư; Invoice không giữ nguồn trạng thái `paid` độc lập.
- [ ] API owner và FE Lead xác nhận DTO đủ cho màn Web.

## Definition of Done

- [ ] `api-docs` bundle/lint theo quy ước repo, ví dụ response đối chiếu được với P14-D110.
- [ ] Ghi rõ contract nào thay thế endpoint deprecated và liên kết PR của các repo liên quan.

**Kiểm tra hiện có (29/11/2026):** 366 file YAML parse thành công, mọi `$ref` trỏ đúng file/fragment, 20 operation Payment/hủy hóa đơn có operationId, path parameter, security scheme và response 2xx hợp lệ; `git diff --check` sạch. Chưa chạy Redocly bundle/lint vì workspace chưa có CLI và không cài thêm dependency trong lượt này. Chưa có PR để liên kết; API owner và FE Lead vẫn cần review DTO. P14-01 vẫn Blocked cho PoC sandbox.
