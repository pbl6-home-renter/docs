# P14-06 — Nhận webhook SePay và tự phân bổ khoản thu

**Trạng thái:** 🟡 Open — nhóm việc, giao P14-06a đến P14-06c
**Người phụ trách:** Theo task con trong tracker Phase 14
**Người review:** BE Lead, API owner
**Ước lượng:** Chưa ước lượng; tách PR nếu vượt 3 points
**Phụ thuộc:** Theo task con; HMAC có thể làm sau P14-01/P14-02, ingest cần P14-03d, phân bổ cần P14-03e/P14-05b
**Repo:** Payment Service, `api-gateway`, `api-docs`
**Quyết định:** P14-D110

## Bối cảnh

Gateway đã có route công khai `/payments/webhooks/*`, nhưng chưa có Payment Service. OpenAPI webhook cũ trả `204` hoặc `409` cho trùng lặp; SePay chỉ công nhận `200/201` kèm `{"success": true}` trong 30 giây.

## Mục tiêu

SePay mô phỏng tiền vào → Payment xác thực nguồn, lưu bền vững, ghi đúng một khoản thu cho hóa đơn khớp; các giao dịch chưa rõ đi vào hàng chờ tra soát.

## Phạm vi và cách triển khai

- Gateway chuyển nguyên bytes body và header `X-SePay-Signature`, `X-SePay-Timestamp` đến handler. Payment xác thực HMAC-SHA256 trên `timestamp.raw_body`, cửa sổ thời gian và môi trường sandbox trước khi parse JSON.
- Sau xác thực, lưu giao dịch nguồn với định danh duy nhất và payload cần tra soát trong DB. Chỉ phản hồi thành công sau commit; request trùng cũng trả success nhưng không cộng tiền lần hai. Lỗi lưu DB trả lỗi để SePay retry.
- Chỉ xử lý chiều tiền vào. Kiểm mã thanh toán, tài khoản nhận và landlord kết nối. Không dùng tên người chuyển hoặc số tiền dự kiến để ghép. Ghi toàn bộ số thực nhận khi invoice `issued`.
- Sai/thiếu mã, sai tài khoản, nhiều khả năng khớp hoặc invoice `void`: giữ giao dịch nguồn `needs_review`, không tạo khoản thu. Ghi outbox khi khoản thu hợp lệ.

## Điều kiện chấp nhận

- [ ] HMAC đúng → `200/201 {"success": true}`; HMAC hoặc timestamp sai → từ chối, không ghi DB.
- [ ] Hai webhook đồng thời cùng SePay ID → một giao dịch nguồn và tối đa một khoản thu; replay trả success.
- [ ] Hai giao dịch độc lập cùng số tiền và mã → hai khoản thu.
- [ ] Đúng mã nhưng khác số QR → ghi số thực; sai mã hoặc tài khoản → chờ tra soát.
- [ ] Giao dịch của chủ trọ A không được ghi vào hóa đơn của B.

## Definition of Done

- [ ] Kiểm tra thực tế bằng webhook Test Mode; build/lint và kiểm tra cạnh tranh ghi trùng.
- [ ] Không log raw body, tài khoản đầy đủ hoặc HMAC secret; OpenAPI mô tả đúng phản hồi SePay.
