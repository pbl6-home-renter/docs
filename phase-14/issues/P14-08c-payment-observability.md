# P14-08c — Theo dõi lỗi webhook, đối soát và hàng tra soát

**Epic:** P14-08  
**Trạng thái:** 🔵 In progress — chờ review: [payment-service#21](https://github.com/pbl6-home-renter/payment-service/pull/21), [infra#8](https://github.com/pbl6-home-renter/infra/pull/8)
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-06b, P14-08a  
**Bị chặn bởi:** — (P14-06b, P14-08a đã merge vào `payment-service` main)
**Repo:** Payment-Service, infra  
**Quyết định:** P14-D110, P14-D111

## Bối cảnh

Không thể vận hành webhook và job nếu không biết giao dịch chờ tra soát, job lỗi và outbox tồn đọng.

## Mục tiêu

Có log/metric an toàn để phát hiện chậm cập nhật và hỗ trợ đối soát thủ công.

## Cách triển khai

Định nghĩa metric hoặc structured log cho tuổi outbox, needs_review, job error/lag và webhook failure; che dữ liệu nhạy cảm, ghi runbook xử lý.

### Trình tự triển khai cho người nhận task

1. Chọn tín hiệu đủ để thấy luồng đang tắc: số/tuổi receipt needs_review, webhook xác thực thất bại, lỗi lưu DB, độ trễ ingest, checkpoint đối soát, 429/5xx từ SePay và tuổi outbox chưa phát.
2. Gắn correlation ID hoặc provider transaction identity đã che vào log để lần theo webhook → receipt → allocation → event mà không lộ raw payload, secret hoặc số tài khoản đầy đủ.
3. Đặt ngưỡng cảnh báo cho job không tiến checkpoint, outbox quá tuổi và hàng tra soát tăng bất thường; phân biệt lỗi provider, Gateway, DB và broker để người vận hành biết xử lý.
4. Viết runbook: kiểm trạng thái từng bước, chạy backfill theo khoảng thời gian an toàn, xác nhận không cộng trùng và xử lý giao dịch mơ hồ bằng tra soát. Mô phỏng từng lỗi để kiểm log/metric/runbook.

## Điều kiện chấp nhận

- [ ] Nhìn được số receipt needs_review và tuổi outbox mà không xem raw payload.
- [ ] 429/5xx và lỗi DB có tín hiệu phân biệt trong log/metric.
- [ ] Runbook nêu cách backfill an toàn và không cộng trùng.

## Kiểm chứng

Mô phỏng SePay lỗi, DB lỗi và broker tắt; kiểm metric/log không lộ secret.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

## Kết quả triển khai

- Log một dòng `event=... key=value`, lỗi gắn `kind` (`sepay_*`, `db_error`, `broker_error`, `peer_unavailable`...). ID giao dịch SePay chỉ log fingerprint; số tài khoản che bằng `BankAccount.mask`.
- Module `payment-ops`: cứ 5 phút log `payment.ops.snapshot` (receipt chờ tra soát, tuổi outbox, độ trễ checkpoint) và `payment.ops.alert` khi vượt ngưỡng `PAYMENT_OPS_*`.
- Workflow GitHub Actions **Fetch Payment Logs** lấy log từ EC2, tóm tắt theo `kind`/cảnh báo, không cần SSH.
- Runbook: `payment-service/docs/runbook-payment-ops.md` (backfill an toàn, kiểm không cộng trùng, xử lý giao dịch mơ hồ, outbox FAILED).
- Kiểm chứng: build, lint và 26 suite unit test đều pass; integration test đã thêm assert `kind=db_error` nhưng chưa chạy được vì máy local không có PostgreSQL. Mô phỏng SePay/DB/broker trên staging theo mục 7 của runbook vẫn còn phải làm.
