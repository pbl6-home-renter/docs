# P16-08 — Bấm "Ghép bạn" không có phản hồi trên staging (`crypto.randomUUID` không tồn tại trên HTTP)

**Loại:** Bug
**Trạng thái:** 🟡 Open
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** PM/leader
**Ước lượng:** 0.5 point
**Repo:** fe
**Phát hiện:** 13/12/2026, staging, màn `Ghép bạn` (tìm bạn ở ghép)

## Mô tả

Trên staging, bấm nút **"Ghép bạn"** ở thẻ hồ sơ hoặc trong modal chi tiết thì không có gì xảy ra: không toast, nút không đổi sang "Thu hồi lời mời", và không có request nào gửi lên BE.

## Nguyên nhân

- `fe/src/features/roommates/api/roommate.api.ts:47` tạo header `Idempotency-Key` bằng `crypto.randomUUID()`.
- `crypto.randomUUID` **chỉ có trong secure context** (HTTPS hoặc `localhost`). Staging chạy HTTP thuần (`infra/caddy/Caddyfile`: `:80`, `:5173`), nên trên đó hàm này là `undefined`.
- Lời gọi ném `TypeError: crypto.randomUUID is not a function` **trước khi axios gửi request**. Interceptor toast lỗi trong `lib/api/client.ts` chỉ bắt lỗi của axios, nên lỗi bị nuốt im lặng.
- Chạy local trên `localhost` thì không gặp lỗi, nên lúc dev không phát hiện ra.

Repo đã có sẵn helper `createUuid()` ở `fe/src/lib/utils/uuid.ts`, viết riêng cho trường hợp này: tự chuyển sang `crypto.getRandomValues` khi không có `randomUUID`. Màn hóa đơn và chat composer đã dùng helper này; còn 2 chỗ bị sót.

## Tái hiện

1. Mở staging bằng `http://<EC2_PUBLIC_IP>:5173`, đăng nhập tenant.
2. Vào **Ghép bạn**, bấm **"Ghép bạn"** trên một thẻ hồ sơ.
3. DevTools → Console: có lỗi `crypto.randomUUID is not a function`. Tab Network: không có `POST /match-requests`.

## Cách sửa

Thay `crypto.randomUUID()` bằng `createUuid()` (`import { createUuid } from '@/lib/utils/uuid';`) ở **cả 2 chỗ**:

| File | Chức năng bị ảnh hưởng |
|---|---|
| `fe/src/features/roommates/api/roommate.api.ts:47` | Gửi lời mời ghép bạn |
| `fe/src/features/chat/hooks/use-bot-reminder.ts:61` | Tạo nhắc nhở bot trong chat. Cùng lỗi, staging cũng đang hỏng |

Sau khi sửa, chạy lệnh dưới. Lệnh chỉ được trả về đúng dòng trong `lib/utils/uuid.ts`:

```bash
grep -rn "crypto.randomUUID" src
```

**Tiện thể (khuyến nghị):** thêm rule lint `no-restricted-properties` cho `crypto.randomUUID` (trỏ người dùng sang `createUuid`), loại trừ riêng `lib/utils/uuid.ts`, để lỗi này không lặp lại. Nếu oxlint không hỗ trợ rule này thì ghi chú vào `fe/docs/` là đủ.

## Điều kiện chấp nhận

- [ ] Trên staging (HTTP), bấm "Ghép bạn" → có `POST /match-requests` kèm header `Idempotency-Key` hợp lệ; hiện toast "Đã gửi lời mời ghép bạn thành công!"; nút đổi sang "Thu hồi lời mời".
- [ ] Gửi từ modal chi tiết hồ sơ cũng chạy như trên.
- [ ] Tạo nhắc nhở bot trong chat chạy được trên staging.
- [ ] `grep -rn "crypto.randomUUID" fe/src` chỉ còn trong `lib/utils/uuid.ts`.
- [ ] `npm run build`, `npm run lint` đạt; PR có ảnh chụp Network/toast sau khi sửa (trên staging hoặc qua IP LAN dạng HTTP, không phải `localhost`).
