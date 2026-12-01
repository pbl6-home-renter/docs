# P14-04c — Rà soát màn cấu hình tài khoản nhận trên Web

**Epic:** P14-04  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-04b  
**Bị chặn bởi:** P14-04b chưa hoàn thành
**Repo:** fe  
**Quyết định:** P14-D110, P14-D111

**API Web sử dụng (P14-02, qua Gateway `/api/v1`):** `GET /payments/receiving-account` và `PUT /payments/receiving-account`.

## Bối cảnh

Web hiện có mã PaymentAccountCard nhưng chưa được nghiệm thu với API Payment; hồ sơ Identity cũ không còn là luồng cấu hình thanh toán.

## Mục tiêu

Chủ trọ nhập tài khoản thử, thấy trạng thái xác minh và lỗi rõ ràng bằng API Payment.

## Cách triển khai

Review mã Web hiện có, tách query/mutation/form theo quy ước FE; không cho chọn account từ danh sách SePay; không gửi payoutAccount qua PATCH /me.

## Điều kiện chấp nhận

- [ ] Lưu account hợp lệ hiển thị ngân hàng/người hưởng đã xác minh.
- [ ] Sai số, VA-only, SePay lỗi và tài khoản bị khóa có trạng thái phù hợp.
- [ ] FE build, lint, i18n:check đạt trên contract đã nghiệm thu.

## Kiểm chứng

Chạy kiểm tra FE và thử form với hai account sandbox.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

