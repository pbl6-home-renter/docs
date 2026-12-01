# Probe SePay Test Mode cho P14-01

Script `sepay-test-mode.mjs` chỉ phục vụ kiểm chứng. Nó không ghi database, không phân bổ khoản thu và không thay thế Payment Service.

1. Cấu hình `SEPAY_SANDBOX_API_TOKEN` và `SEPAY_SANDBOX_WEBHOOK_SECRET` bằng biến môi trường hoặc kho bí mật. Không ghi giá trị vào Git hoặc tài liệu.
2. Chạy `node sepay-test-mode.mjs accounts` để xem ID, ngân hàng và bốn số cuối của tài khoản Test Mode.
3. Chạy `node sepay-test-mode.mjs qr BANK ACCOUNT AMOUNT REFERENCE` để lấy URL ảnh VietQR theo hướng dẫn SePay; chỉ dùng tài khoản thử ở ngân hàng không bắt buộc VA.
4. Chạy `node sepay-test-mode.mjs listen`, chuyển webhook Test Mode tới `127.0.0.1:3033/webhook` bằng SePay CLI.
5. Mô phỏng một khoản chuyển đúng mã, đổi số tiền, đổi mã và phát lại webhook. So sánh cùng giao dịch trong API v2 rồi ghi kết quả đã che dữ liệu nhạy cảm vào P14-01.

Probe chỉ giữ ID đã nhận trong bộ nhớ; chạy lại process sẽ xóa lịch sử tạm này.
