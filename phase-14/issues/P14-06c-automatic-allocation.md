# P14-06c — Tự phân bổ giao dịch khớp mã và tài khoản

**Epic:** P14-06  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03e, P14-03g, P14-05b, P14-06b  
**Bị chặn bởi:** P14-03e, P14-03g, P14-05b, P14-06b chưa hoàn thành
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

**Điểm vào theo contract:** receipt từ `POST /api/v1/payments/webhooks/sepay` hoặc job P14-08a đi qua matcher của task này; không mở API tự phân bổ công khai.

## Bối cảnh

Tiền thực nhận có thể khác số QR; chỉ mã hóa đơn và tài khoản nhận cùng khớp mới được cộng vào invoice.

## Mục tiêu

Receipt hợp lệ tạo một allocation; receipt mơ hồ giữ needs_review.

## Cách triển khai

Tách matcher thuần, application use case và transaction ghi ledger; tra cặp reference–connection đã từng cấp QR, kiểm invoice issued; xử lý account cũ trong thời gian theo dõi.

### Trình tự triển khai cho người nhận task

1. Matcher nhận receipt đã lưu, tách mã thanh toán từ nội dung theo quy tắc P14-01 và tìm payment reference duy nhất. Chỉ tiếp tục nếu connection nhận tiền nằm trong lịch sử cặp mã–account đã cấp QR và còn thời gian theo dõi.
2. Đọc invoice context từ Tenancy: invoice phải issued, landlordId phải trùng chủ account, không ở void_pending. Sai mã, sai account, invoice void, quyền sở hữu không rõ hoặc dependency lỗi đưa vào needs_review/quarantine; không đoán bằng amount, thời gian hay tên người chuyển.
3. Trong một transaction, khóa receipt và trạng thái invoice-payment, kiểm chưa phân bổ rồi ghi đúng một ledger entry bằng toàn bộ transferAmount thực nhận. Chênh lệch so với QR tạo partial/paid/excess qua P14-03g; không cắt số tiền về theo remaining.
4. Khi webhook lặp, job đối soát lặp hoặc hai worker xử lý đồng thời, trả kết quả đã có và không ghi thêm entry/event. Event khoản thu do P14-08b gắn vào cùng transaction sau khi use case này ổn định.
5. Kiểm hai landlord, account cũ, mã đúng nhưng account sai, invoice void, webhook trong lúc giữ quyền hủy, thu 1+2 triệu và thu dư 100 nghìn.

## Điều kiện chấp nhận

- [ ] Đúng mã và account ghi toàn bộ số thực nhận kể cả thiếu/dư.
- [ ] Sai/thiếu mã, account khác hoặc invoice void chỉ needs_review, không cộng summary.
- [ ] Giao dịch landlord A không phân bổ vào invoice B; replay không tạo allocation thứ hai.

## Kiểm chứng

Unit test matcher và integration test hai landlord, QR cũ, invoice void, replay.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

