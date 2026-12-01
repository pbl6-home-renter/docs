# Nghiên cứu nghiệp vụ Payment — kết quả thảo luận

Các phương án ban đầu đã được chốt thành [P14-D110](../decisions.md). File này giữ các câu hỏi cần kiểm chứng bằng SePay Test Mode trước khi code, không thay thế quyết định.

| Câu hỏi kỹ thuật | Bằng chứng cần thu tại P14-01 |
|---|---|
| Tài khoản thử ở hai ngân hàng nào tạo QR bằng tài khoản chính, không cần VA? | Danh sách tài khoản sandbox và QR mô phỏng đã ẩn số nhạy cảm. |
| Nội dung QR có được SePay trích thành `code` ổn định? | Một giao dịch đúng mã, một giao dịch sửa mã, payload webhook tương ứng. |
| Webhook và API v2 dùng định danh nào để nhận ra cùng một giao dịch? | Cặp payload của cùng một lần mô phỏng; quy tắc chống trùng khi webhook và job đối soát chạy cùng lúc. |
| Gateway có giữ raw body và header chữ ký/timestamp? | Webhook HMAC đúng được nhận; sửa một byte hoặc sai secret bị từ chối. |
| SePay gửi lại khi endpoint lỗi và phản hồi nào được chấp nhận? | Lịch sử gửi, replay và phản hồi `200/201` với `{"success": true}`. |

Sau PoC, ghi kết quả và những giới hạn thực tế vào issue P14-01 rồi mới hoàn thiện contract P14-02.
