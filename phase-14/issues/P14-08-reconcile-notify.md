# P14-08 — Đối soát giao dịch bỏ sót và thông báo khoản thu

**Trạng thái:** 🟡 Open — nhóm việc, giao P14-08a đến P14-08f
**Người phụ trách:** Theo task con trong tracker Phase 14
**Người review:** BE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** Theo task con; đối soát, event thu và event hoàn có gate riêng trong tracker
**Repo:** Payment Service, `Tenancy-Service`, `community-service`
**Quyết định:** P14-D110, P14-D111

## Bối cảnh

Webhook có thể bị bỏ lỡ khi endpoint ngừng quá lịch retry của SePay. Thông báo qua RabbitMQ có thể đến lặp hoặc trễ. Hai tình huống này không được làm lệch sổ thu hoặc gửi nhiều thông báo cho cùng một khoản.

## Mục tiêu

Tự bổ sung giao dịch thiếu từ API v2 và thông báo đúng một lần cho mỗi khoản thu, điều chỉnh hoặc hoàn tiền hợp lệ.

## Phạm vi và cách triển khai

- Job định kỳ đọc `/v2/transactions` trên sandbox theo tài khoản/khoảng thời gian có chồng lấp, phân trang và xử lý 429. Dùng khóa tương quan đã xác minh ở P14-01; nếu không chắc cùng giao dịch với webhook, đưa vào tra soát thay vì tự cộng.
- Giao dịch từ job đi qua cùng bước xác thực tài khoản, khớp mã, phân bổ và ràng buộc chống trùng như webhook.
- Payment lấy người thuê liên kết từ ngữ cảnh hóa đơn của Tenancy, rồi ghi `notification.requested` vào outbox cùng transaction phân bổ, điều chỉnh hoặc ghi hoàn. P14-08b, P14-08e và P14-08f là các task event riêng; Community gửi thông báo invoice cho landlord và tenant có tài khoản. Thiếu tenant account vẫn ghi thu, không làm hỏng luồng.
- Theo dõi tuổi outbox, số giao dịch chờ tra soát, số lần job lỗi và độ trễ đối soát. Khi SePay tạm lỗi, Web báo khả năng cập nhật chậm.

## Điều kiện chấp nhận

- [ ] Mất webhook nhưng giao dịch có trong API v2 → job bổ sung đúng một khoản thu.
- [ ] Webhook và job cùng thấy một giao dịch → vẫn chỉ một khoản thu và một sự kiện.
- [ ] RabbitMQ ngừng rồi chạy lại → hai người nhận có account nhận đúng một thông báo.
- [ ] API SePay trả 429/5xx → job thử lại có kiểm soát, không đánh dấu giao dịch là đã đối soát.

## Definition of Done

- [ ] Có biên bản ca gián đoạn và khôi phục; các chỉ số lỗi/độ trễ có thể quan sát.
- [ ] Event schema và nội dung thông báo được ghi trong contract liên quan.
