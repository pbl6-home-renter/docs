# P16-06 — Dùng một component nhập tiền (VNĐ) chung + sửa ô năm sinh

**Loại:** Refactor + Bug UI
**Trạng thái:** 🟡 Open
**Người phụ trách:** _(chưa gán)_
**Người review:** PM/leader
**Ước lượng:** 3 point
**Repo:** fe
**Phát hiện:** 13/12/2026, staging, màn hồ sơ ở ghép (ô "Ngân sách tối thiểu (đ/tháng)")

## Mô tả

Đã có sẵn `NumberInput` (`fe/src/components/ui/number-input.tsx`): tự chèn dấu chấm ngăn nghìn, có `formatVnd` / `unitSuffix` để hiện hậu tố "đ". Nhưng chỉ **4/14** ô nhập tiền dùng nó; 10 ô còn lại dùng `Input` thường theo 3 kiểu khác nhau. Hệ quả:

1. **Không có dấu ngăn nghìn** ở form phòng, hợp đồng, bảng giá dịch vụ, hóa đơn. Gõ `3500000` rất dễ sai một số 0, nhất là khi nhập tiền cọc và tiền thuê.
2. **`type="number"`** (6 ô) cho phép gõ `e`, `-`, `.`; cuộn chuột trên ô sẽ làm đổi giá trị; spinner `step=50000` không phù hợp với ô tiền.
3. **Đơn vị hiển thị lung tung.** Có ô ghi đơn vị trong label ("(đ/tháng)"), có ô không ghi gì, không ô nào dùng hậu tố `đ` của `NumberInput` (kể cả 4 ô đang dùng nó).
4. **Placeholder chưa format:** `"2000000"`, `"4000000"` (`roommate-profile-form.tsx:113,120`), `"3800"` (`rate-item-form-field.tsx:109`).
5. **`NumberInput` không gắn được với react-hook-form bằng `register`**, nên các form RHF phải tự `watch` + `setValue`, hoặc bỏ luôn `NumberInput` và dùng `Input` thường.
6. **Bug trong `NumberInput`:** `min` chỉ clamp khi `!isFocused`, mà `handleChange` chỉ chạy lúc đang focus, nên `min` không bao giờ có tác dụng.
7. **Bug "Năm sinh" hiện `2.005`.** Ô năm sinh ở hồ sơ ở ghép (`roommate-profile-form.tsx:83`) dùng `NumberInput`, mà `NumberInput` **luôn** chèn dấu ngăn nghìn, nên gõ `2005` thành `2.005`. Ô năm không phải tiền, không được có dấu ngăn nghìn. Hiện không validate khoảng năm hợp lệ.

## Danh sách chỗ đang dùng

### Ô nhập tiền

| # | File | Ô | Đang dùng | Vấn đề |
|---|---|---|---|---|
| 1 | `fe/src/features/roommates/components/profile/roommate-profile-form.tsx:109` | Ngân sách tối thiểu (ảnh) | `NumberInput` | Không hậu tố; placeholder chưa format |
| 2 | `fe/src/features/roommates/components/profile/roommate-profile-form.tsx:116` | Ngân sách tối đa | `NumberInput` | Như trên |
| 3 | `fe/src/features/dashboard/components/tenant/tenant-filter-modal.tsx:110` | Giá từ | `NumberInput` | Đơn vị ghi trong label nhóm |
| 4 | `fe/src/features/dashboard/components/tenant/tenant-filter-modal.tsx:117` | Giá đến | `NumberInput` | Như trên |
| 5 | `fe/src/features/rooms/components/room-create-form-fields.tsx:60` | Giá thuê | `Input type="number"` | Không ngăn nghìn |
| 6 | `fe/src/features/rooms/components/room-edit-modal.tsx:97` | Giá thuê | `Input type="number"` | Trùng #5 |
| 7 | `fe/src/features/contracts/components/contract-create-form-fields.tsx:86` | Tiền thuê | `Input type="number"` | Không ngăn nghìn |
| 8 | `fe/src/features/contracts/components/contract-create-form-fields.tsx:96` | Tiền cọc | `Input type="number"` | Không ngăn nghìn |
| 9 | `fe/src/features/billing/components/rate-item-form-field.tsx:107` | Đơn giá dịch vụ | `Input type="number"` (controlled) | Không ngăn nghìn; giá trị là string |
| 10 | `fe/src/features/invoices/components/invoice-manual-receipt-section.tsx:61` | Số tiền phiếu thu | `Input inputMode="numeric"` | Text tự do, không format |
| 11 | `fe/src/features/invoices/components/invoice-refund-dialog.tsx:70` | Số tiền hoàn | `Input inputMode="numeric"` | Như trên |
| 12 | `fe/src/features/invoices/components/invoice-other-fees-dialog.tsx:103` | Số tiền phí khác | `Input` | Như trên |
| 13 | `fe/src/features/issues/components/issue-edit-dialog.tsx:22` | Chi phí sửa chữa | `Input inputMode="numeric"` | Như trên |
| 14 | `fe/src/features/invoices/components/invoice-manual-adjustment-dialog.tsx:83` | Điều chỉnh (+/−) | `Input inputMode="text"` | **Có dấu âm**: cần chế độ cho phép số âm |

Ngoài phạm vi: thanh trượt giá `rooms/components/search/dual-range-slider.tsx` (không phải ô nhập) và ô chỉ số công tơ (`meter-readings/*`, không phải tiền).

### Hiển thị số tiền tự format (không dùng `formatVnd`)

`formatVnd` (`fe/src/lib/utils/format.ts:9`) đã được dùng ở hơn 30 file, nhưng vẫn còn chỗ tự format:
- `fe/src/features/billing/components/rate-policy-card.tsx:128,136` — `toLocaleString('vi-VN')`
- `fe/src/features/buildings/components/building-rate-policies-card.tsx:38` — `toLocaleString('vi-VN')`
- `fe/src/features/rooms/components/detail/room-specs-card.tsx:14` — `Intl.NumberFormat` + `units.currency`
- `fe/src/features/rooms/components/room-card.tsx:22` — `Intl.NumberFormat`
- `fe/src/features/issues/pages/issue-detail-page.tsx:85` — `Intl.NumberFormat(i18n.language)`

## Kết quả mong muốn

1. **Component `MoneyInput`** (`fe/src/components/ui/money-input.tsx`), xây trên `NumberInput`:
   - Luôn format ngăn nghìn kiểu vi-VN, luôn có hậu tố **"đ"**; prop `perMonth?: boolean` để hiện "đ/tháng" khi cần.
   - `allowNegative?: boolean` cho ô điều chỉnh (#14).
   - `value: number | null`, `onChangeValue(number | null)`; không cho nhập ký tự khác số.
   - Sửa bug `min`: clamp khi blur.
2. **Bản cho react-hook-form** `FormMoneyInput` (bọc `Controller`, nhận `control` + `name`, tự lấy error), để form RHF không phải `watch`/`setValue` thủ công.
3. Thay cả **14 ô** ở bảng trên. Bỏ chữ đơn vị trong label khi đã có hậu tố. Sửa schema zod tương ứng nếu đang nhận string (ví dụ các form hóa đơn) sang `number`; vẫn validate ≥ 0 hoặc ≠ 0 như hiện tại.
4. Thay 5 chỗ hiển thị tự format bằng `formatVnd`.
5. **Sửa ô năm sinh:** thêm prop `grouping?: boolean` vào `NumberInput` (mặc định `true`, `MoneyInput` luôn bật). Ô năm sinh dùng `grouping={false}`, `maxLength={4}`, và zod giới hạn khoảng năm hợp lệ (ví dụ 1900 → năm hiện tại − 16; chốt con số khi làm, khớp validate BE nếu BE có).
6. Cập nhật trang showcase `fe/src/app/pages/design-system-showcase-page.tsx` với `MoneyInput`.
7. Không đổi payload gửi lên API (vẫn là số nguyên VNĐ; năm sinh vẫn là số). Không sửa BE hay api-docs.

## Điều kiện chấp nhận

- [ ] Cả 14 ô hiển thị `1.000.000 đ` khi gõ `1000000`; không gõ được chữ / `e`; cuộn chuột không đổi giá trị.
- [ ] Ô năm sinh gõ `2005` hiển thị đúng `2005` (không có dấu chấm), tối đa 4 chữ số; năm ngoài khoảng hợp lệ báo lỗi.
- [ ] Ô điều chỉnh nhập được `-50.000` và `+50.000`; các ô khác không nhận dấu âm.
- [ ] `grep -rnE "type=\"number\"" fe/src/features/{rooms,contracts,billing}` không còn ô tiền nào.
- [ ] `grep -rn "toLocaleString('vi-VN')\|NumberFormat('vi-VN')" fe/src/features` không còn kết quả.
- [ ] Tạo/sửa phòng, tạo hợp đồng, sửa bảng giá dịch vụ, ghi phiếu thu, hoàn tiền, thêm phí khác, điều chỉnh, sửa chi phí sự cố, lưu hồ sơ ở ghép, lọc phòng vẫn gửi đúng số như trước (kiểm qua Network).
- [ ] `npm run build`, `npm run lint`, `npm run i18n:check` đạt; PR có ảnh chụp trước/sau.
