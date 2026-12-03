# Hướng dẫn PoC SePay Test Mode (P14-01)

Mục tiêu: chứng minh bằng workspace thật của nhóm rằng **tiền vào tài khoản thử → SePay gửi webhook có chữ ký → app nhận đúng**, và xác định khóa để webhook với API v2 không ghi trùng. Thời gian khoảng 30–45 phút.

Script `sepay-test-mode.mjs` chỉ phục vụ kiểm chứng: không ghi database, không phân bổ, không thay thế Payment Service.

> ⚠️ Không ghi token, secret, số tài khoản đầy đủ vào Git, issue hay chat. Script tự che số tài khoản, chỉ hiện 4 số cuối.

## Những gì đã biết từ tài liệu SePay

| Mục | Giá trị | Nguồn |
|---|---|---|
| Header chữ ký | `X-SePay-Signature: sha256=<hex>`, `X-SePay-Timestamp` (giây Unix) | [xác thực](https://developer.sepay.vn/en/sepay-webhooks/xac-thuc) |
| Chuỗi ký | HMAC-SHA256 trên `{timestamp}.{raw_body}`, lệch tối đa 300 giây | [bảo mật](https://developer.sepay.vn/en/sepay-webhooks/bao-mat) |
| Phản hồi thành công | `200/201` với body `{"success": true}`, trong 30 giây | [tích hợp](https://developer.sepay.vn/en/sepay-webhooks/tich-hop-webhook) |
| Gửi lại | 8 lần trong khoảng 33 phút; `id` giữ nguyên | [xử lý lỗi](https://developer.sepay.vn/en/sepay-webhooks/xu-ly-loi) |
| API sandbox | `https://userapi-sandbox.sepay.vn/v2`, `Authorization: Bearer <token>` | [sandbox](https://developer.sepay.vn/en/sepay-api/v2/sandbox) |
| `id` webhook và API v2 | **Khác nhau**: webhook là số nguyên, API v2 là UUID | [giao dịch v2](https://developer.sepay.vn/en/sepay-api/v2/giao-dich/danh-sach) |
| Mã tham chiếu | Webhook `referenceCode`, API v2 `reference_number`. Giao dịch mô phỏng tự sinh `SB...` | [mô phỏng](https://developer.sepay.vn/en/tien-ich-khac/test-mode/mo-phong-giao-dich) |

PoC cần xác nhận bằng dữ liệu thật hai điểm cuối của bảng.

## Bước 0 — Chuẩn bị (một lần)

1. Vào [my.sepay.vn](https://my.sepay.vn), bật **Test Mode** ở sidebar.
2. Tạo **2 tài khoản ngân hàng thử** ở **2 ngân hàng khác nhau**, loại không bắt buộc VA (`va_only = 0`).
   Lưu ý: `accounts` trả `va_only: false` mới dùng được, `va_only: true` (ví dụ VCB trong Test Mode) thì không.
3. **Cấu trúc mã thanh toán** (trong cài đặt công ty): tiền tố `RTF`, phần hậu tố dài 10 ký tự, khớp `payment-service/.../payment-code.constants.ts`. Thiếu bước này thì webhook trả `code = null`. Mã hợp lệ có dạng `RTF` + 10 ký tự trong `A–Z, 2–9`, không dùng `0, 1, I, O`. Ví dụ: `RTFABCDEFGH23`.
   **Cài đặt công ty → API Access**: tạo API token. Token tạo trong Test Mode chỉ dùng được với URL sandbox.
4. **Webhook**: tạo một webhook với các thiết lập:
   - Sự kiện: chỉ **tiền vào**.
   - Cách nhận: **Nhận qua SePay CLI**.
   - Xác thực: **HMAC-SHA256**, sinh Secret Key và copy lại.
   - Bật **"Tự động gửi lại khi server trả lỗi"**.
5. Tạo file cấu hình cục bộ: copy `sepay.config.example.mjs` thành `sepay.config.local.mjs`, rồi điền giá trị. File `*.local.mjs` đã được `pm/.gitignore` loại khỏi Git.

   | Khóa | Lấy ở đâu |
   |---|---|
   | `apiBase` | Giữ `https://userapi-sandbox.sepay.vn`. Token Test Mode chỉ dùng được với URL này |
   | `apiToken` | my.sepay.vn (đang bật Test Mode) → **Cài đặt công ty → API Access** → tạo token, copy |
   | `webhookSecret` | my.sepay.vn (Test Mode) → **Webhooks** → mở webhook ở bước 4 → mục **Bảo mật** (HMAC-SHA256) → **Secret Key** |

   ```powershell
   Copy-Item sepay.config.example.mjs sepay.config.local.mjs
   git check-ignore -v sepay.config.local.mjs   # phải in ra dòng .gitignore; không in gì là chưa được ignore
   ```
6. Cài SePay CLI (PowerShell), rồi đăng nhập theo hướng dẫn trên màn hình:
   ```powershell
   irm https://get.sepay.vn/sepay-cli-install.ps1 | iex
   sepay version
   sepay sandbox init --with-webhook-listen
   ```

## Bước 1 — Mở 3 terminal trong `pm/phase-14/poc`

Script tự đọc `sepay.config.local.mjs`, không cần đặt biến môi trường.

| Terminal | Lệnh | Vai trò |
|---|---|---|
| T1 | `node sepay-test-mode.mjs listen` | Giả làm Payment: kiểm HMAC, in payload |
| T2 | `sepay webhook listen --forward localhost:3033/webhook --print` | Chuyển webhook từ SePay xuống máy |
| T3 | Chạy các ca bên dưới | |

Kiểm tra nhanh logic HMAC (không cần SePay): ở T3 chạy `node sepay-test-mode.mjs selftest`. Kết quả mong đợi: `valid` và `replay` trả 200; `tampered body`, `wrong secret`, `stale ts` trả 401.

## Bước 2 — Các ca kiểm thử

```powershell
node sepay-test-mode.mjs accounts      # ghi lại id (UUID) của 2 tài khoản
```

| # | Ca | Lệnh (T3) | Kết quả mong đợi ở T1 |
|---|---|---|---|
| 1 | Liệt kê 2 tài khoản | `accounts` | 2 dòng, 2 ngân hàng khác nhau, `va_only` = 0 hoặc false |
| 2 | Tạo QR | `node sepay-test-mode.mjs qr <BANK> <SỐ_TK> 100000 RTFABCDEFGH23` | Mở URL, thấy ảnh QR |
| 3 | Chuyển đúng mã, tài khoản A | `sepay sandbox simulate payment_in --bank-account <idA> --amount 100000 --code RTFABCDEFGH23` | `ACCEPT`, `code`=RTFABCDEFGH23, `transferType`=in, `referenceCode` có giá trị |
| 4 | Đổi số tiền | Như ca 3 với `--amount 70000` | `ACCEPT`, `transferAmount`=70000 |
| 5 | Sai hoặc thiếu mã | Mô phỏng trên dashboard với nội dung không có mã | `ACCEPT`, `code` = null |
| 6 | Tài khoản B | Như ca 3 với `<idB>`, mã `RTFKHMN4567PQ` | `accountNumber` là của B |
| 7 | Phát lại | Dashboard → lịch sử webhook → gửi lại giao dịch ca 3 | `REPLAY id=...`, vẫn trả 200 |
| 8 | Đối chiếu API v2 | `node sepay-test-mode.mjs transactions <idA>` | Thấy giao dịch ca 3 và 4 |

Nếu `sepay sandbox simulate` báo lỗi, dùng **"Mô phỏng giao dịch"** trên dashboard với cùng tham số.

## Bước 3 — Ghi lại kết quả

Với ca 8, so giao dịch ca 3 giữa T1 (webhook) và output `transactions` (API v2):

| Câu hỏi | Webhook | API v2 | Trùng? |
|---|---|---|---|
| Mã tham chiếu | `referenceCode` = | `reference_number` = | |
| Tài khoản | `accountNumber` (4 số cuối) = | `bank_account_id` = / `account_number` = | |
| ID giao dịch | `id` = | `id` = | (dự kiến không trùng) |

Copy vào P14-01 (mục "Biên bản PoC"):
- Dòng `keys: [...]` của một payload webhook và dòng `Item keys:` của `accounts` và `transactions`.
- Kết quả từng ca 1–8 (đạt/không đạt kèm ghi chú).
- Bảng đối chiếu ở trên.
- Giới hạn gặp phải, ví dụ ngân hàng không có trong Test Mode hoặc quota 500 giao dịch mô phỏng mỗi ngày.

**Cách đọc kết quả:**
- Nếu `referenceCode` = `reference_number` → khóa hiện tại `(providerAccountId, bankReference)` của `SepaySourceKey` là đúng, không cần sửa code.
- Nếu khác → báo lại, phải sửa `SepaySourceKey` trước khi làm P14-06b.

Probe chỉ giữ các ID đã nhận trong bộ nhớ; chạy lại process sẽ xóa lịch sử tạm này.
