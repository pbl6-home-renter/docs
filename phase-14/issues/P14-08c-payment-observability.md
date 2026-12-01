# P14-08c — Theo dõi lỗi webhook, đối soát và hàng tra soát

**Epic:** P14-08  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-06b, P14-08a  
**Bị chặn bởi:** P14-06b, P14-08a chưa hoàn thành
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

