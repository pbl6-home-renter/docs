# P14-01 — Kiểm chứng SePay Test Mode trước triển khai

**Trạng thái:** ✅ Done — PM chấp nhận theo giả định ngày 01/12/2026: khóa chung webhook–API v2 là `(providerAccountId, bankReference)`; biên bản PoC sandbox bổ sung sau, nếu khác giả định thì mở task sửa P14-03d/P14-06b
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead, PM
**Ước lượng:** Chờ kết quả kiểm tra quyền SePay
**Phụ thuộc:** —
**Bị chặn bởi:** —
**Repo:** `pm`; PoC dùng [script tạm](../poc/README.md), không merge credential
**Quyết định:** P14-D110

## Bối cảnh

P11-09 đã nghiên cứu tài liệu SePay nhưng chưa thử bằng workspace của nhóm. SePay Test Mode có tài khoản giả lập, QR, webhook và API v2; quyền sử dụng, ngân hàng phù hợp và định danh giao dịch giữa webhook/API v2 vẫn chưa được xác minh thực tế.

## Mục tiêu

Chứng minh một hóa đơn có thể tạo QR từ tài khoản thử, mô phỏng chuyển khoản và nhận webhook HMAC mà không dùng tiền thật. Xác nhận mô hình hoạt động riêng cho hai chủ trọ.

## Phạm vi và cách triển khai

1. Bật Test Mode; tạo hoặc dùng hai tài khoản thử thuộc hai ngân hàng khác nhau, không bắt buộc VA. Tạo API Access sandbox và webhook chỉ nhận tiền vào, bật gửi lại khi lỗi, dùng HMAC-SHA256.
2. Gọi `GET https://userapi-sandbox.sepay.vn/v2/bank-accounts`; ghi cấu trúc response, ID tài khoản, bank code và cách tra cứu tài khoản theo số/chủ sở hữu. Che số tài khoản trong bằng chứng.
3. Sinh QR với số tiền và mã mẫu đúng cấu trúc SePay; mô phỏng quét, đổi số tiền, đổi nội dung rồi xác nhận. Ghi payload webhook tương ứng.
4. Đưa webhook qua Gateway hoặc probe tạm, kiểm raw body, header chữ ký/timestamp, phản hồi `200/201` và `{"success": true}`. Phát lại cùng giao dịch.
5. Đọc cùng giao dịch từ API v2, chốt khóa để webhook và job đối soát không ghi trùng. Nếu không có khóa chung tin cậy, đánh dấu trường hợp mơ hồ cần tra soát trong contract.

## Điều kiện chấp nhận

- [ ] Hai tài khoản thử ở hai ngân hàng phù hợp được liệt kê qua API sandbox; không cần VA.
- [ ] Mô phỏng QR tạo được giao dịch và webhook có `code`, tài khoản nhận, chiều tiền, số thực nhận.
- [ ] HMAC đúng được nhận; sai chữ ký hoặc timestamp bị từ chối; replay được nhận biết.
- [ ] Có quy tắc đối chiếu webhook với bản ghi API v2 và bằng chứng đã che dữ liệu nhạy cảm.
- [ ] Không có token, secret hoặc số tài khoản thật trong Git/issue.

## Definition of Done

- [ ] Biên bản PoC nêu rõ kết quả từng ca, giới hạn ngân hàng và vấn đề chưa giải được.
- [ ] PM và BE Lead review biên bản trước khi mở P14-02.
