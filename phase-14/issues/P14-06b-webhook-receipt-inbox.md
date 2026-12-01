# P14-06b — Lưu giao dịch nguồn idempotent từ webhook

**Epic:** P14-06  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03d, P14-06a  
**Bị chặn bởi:** P14-03d, P14-06a chưa hoàn thành
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

**Điểm vào theo contract:** `POST /api/v1/payments/webhooks/sepay` gọi use case ingest của task này; job P14-08a dùng lại cùng use case, không mở endpoint ingest công khai khác.

## Bối cảnh

SePay có thể gửi lặp hoặc gửi hai request đồng thời; Payment phải lưu nguồn trước khi trả thành công.

## Mục tiêu

Mỗi giao dịch tiền vào có đúng một money receipt; replay trả thành công mà không ghi lặp.

## Cách triển khai

Tách parser payload và ingest use case; chuẩn hóa định danh provider, lưu payload cần tra soát, dùng unique constraint và transaction; chỉ nhận chiều tiền vào.

### Trình tự triển khai cho người nhận task

1. Nhận payload đã xác thực từ P14-06a; chuẩn hóa provider account, transaction identity, transfer amount, occurredAt, nội dung và chiều tiền. Chỉ ingest tiền vào, không tin mã invoice trong payload như bằng chứng đã thu.
2. Dùng khóa nguồn đã chốt ở P14-01 để insert-once trong transaction. Replay và hai webhook đồng thời phải trả receipt cũ; API v2 sau này gọi cùng ingest use case. Hai giao dịch khác ID cùng số tiền phải thành hai receipt.
3. Tìm connection theo account và môi trường. Account không rõ/không còn theo dõi hoặc thiếu khóa tương quan đáng tin được lưu vào quarantine/needs_review mà không tạo allocation. Giữ dữ liệu cần tra soát nhưng không lộ raw payload trong API public.
4. Commit receipt hoặc trạng thái trùng trước khi cho transport trả 200. Nếu DB/transaction thất bại, trả lỗi để provider retry, không nuốt lỗi rồi báo success.
5. Kiểm replay, concurrent insert, unknown account, account monitored, amount không hợp lệ và lỗi DB; chứng minh collectedAmount chưa đổi chỉ vì receipt được lưu.

## Điều kiện chấp nhận

- [ ] Hai webhook đồng thời cùng ID tạo đúng một receipt.
- [ ] Hai giao dịch khác ID cùng số tiền tạo hai receipt.
- [ ] DB lỗi thì endpoint không trả success để SePay retry.

## Kiểm chứng

Integration test duplicate/concurrent insert trên PostgreSQL và replay qua sandbox.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

