# P14-08a — Đối soát giao dịch SePay API v2

**Epic:** P14-08  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-01, P14-06b, P14-06c  
**Bị chặn bởi:** P14-01, P14-06b, P14-06c chưa hoàn thành
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

**API SePay cần dùng (kiểm chứng ở P14-01):** `GET /v2/transactions` trên SePay sandbox để đọc giao dịch theo tài khoản; job dùng lại ingest của webhook, không mở API đối soát công khai.

## Bối cảnh

Webhook có thể bị bỏ lỡ; API v2 dùng định danh có thể khác webhook, nên phải dùng khóa tương quan đã chứng minh trong PoC.

## Mục tiêu

Job bù giao dịch thiếu mà không nhân đôi khoản đã nhận qua webhook.

## Cách triển khai

Tách scheduler, SePay API client và checkpoint; quét phân trang với khoảng chồng lấp, xử lý 429/5xx, dùng cùng ingest use case. Dữ liệu mơ hồ vào tra soát.

### Trình tự triển khai cho người nhận task

1. Dùng API v2 và khóa tương quan đã được P14-01 chứng minh; chỉ quét account active hoặc monitored còn trong cửa sổ theo dõi. Lưu checkpoint theo account/khoảng thời gian và có vùng chồng lấp để không mất giao dịch ở ranh giới trang.
2. Adapter đọc từng trang, chuẩn hóa giao dịch tiền vào thành cùng input của ingest P14-06b; không tạo receipt bằng đường riêng. Sau ingest, chạy cùng matcher/phân bổ P14-06c.
3. Chỉ tiến checkpoint sau khi toàn bộ trang đã được lưu bền vững. 429/5xx/timeout giữ checkpoint và retry có giới hạn; hỗ trợ backfill thủ công theo khoảng thời gian khi outage vượt cửa sổ quét.
4. Nếu webhook và API v2 không có khóa chung tin cậy, giữ giao dịch mơ hồ trong hàng tra soát; không ghép theo amount/time và không cộng hai lần. Account cũ hết hạn theo dõi không tiếp tục tự phân bổ.
5. Kiểm webhook đến trước/sau job, hai worker cùng quét, trang lặp, giao dịch ở ranh giới, 429/5xx và outage dài; so receipt/ledger trước và sau replay.

## Điều kiện chấp nhận

- [ ] Mất webhook nhưng API v2 có giao dịch thì tạo một receipt/allocation hợp lệ.
- [ ] Webhook và job cùng thấy giao dịch vẫn chỉ một receipt/entry.
- [ ] Job lỗi giữ checkpoint để chạy lại; outage > cửa sổ quét có cách backfill được kiểm chứng.

## Kiểm chứng

Test fixture hai ID khác nhau cùng giao dịch, 429/5xx và smoke sandbox sau gián đoạn.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

