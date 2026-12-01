# P14-07f — Tách giao diện tra soát giao dịch chưa khớp

**Epic:** P14-07  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-07d  
**Bị chặn bởi:** P14-07d chưa hoàn thành
**Repo:** fe  
**Quyết định:** P14-D110, P14-D111

**API Web sử dụng (P14-02, qua Gateway `/api/v1`):** `GET /payments/receipts/review` và `POST /payments/receipts/{receiptId}/allocations`.

## Bối cảnh

Receipt needs_review không được cộng vào số đã thu trước khi landlord quyết định gắn vào invoice.

## Mục tiêu

Landlord thấy hàng chờ của mình, chọn invoice và nhập lý do trước khi phân bổ.

## Cách triển khai

Tách danh sách review và mutation allocate khỏi card QR/summary; dùng trạng thái loading/empty/error và quyền landlord.

## Điều kiện chấp nhận

- [ ] Tenant không thấy hàng chờ; landlord không thể phân bổ khi thiếu lý do.
- [ ] Sau phân bổ thành công, receipt rời hàng chờ và summary cập nhật.
- [ ] FE build/lint/i18n:check đạt.

## Kiểm chứng

Thử receipt sai mã và invoice issued/void qua API thật.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

