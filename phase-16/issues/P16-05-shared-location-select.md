# P16-05 — Chuẩn hóa ô chọn địa giới hành chính (Tỉnh/Thành phố – Phường/Xã)

**Loại:** Refactor + Bug UI
**Trạng thái:** 🟡 Open
**Người phụ trách:** _(chưa gán)_
**Người review:** PM/leader
**Ước lượng:** 2 point
**Repo:** fe
**Phát hiện:** 13/12/2026, staging, màn hồ sơ ở ghép (card "Khu vực & Ngân sách mong muốn")

## Mô tả

Đã có component chung `ProvinceWardSelect` (`fe/src/features/administrative-units/components/province-ward-select.tsx`) và cả 5 màn đều dùng nó. Nhưng mỗi màn lại tự bọc thêm một lớp riêng, nên trông và chạy không đồng nhất:

1. **API thừa callback, caller gọi trùng.** Component nhận cùng lúc `onChange`, `onProvinceChange`, `onWardChange` và gọi **cả ba** mỗi lần đổi. 3/5 caller truyền cả ba, nên mỗi lần chọn thì state bị set 2–3 lần. Ví dụ `roommate-search-filter-sidebar.tsx` tính lại `preferredArea` 2 lần mỗi lần đổi.
2. **Nhãn nhóm "Khu vực" tự viết ở từng màn, mỗi màn một style:** `font-bold` / `font-bold uppercase tracking-wide` / `font-semibold`, và mỗi màn một key i18n (`search.locationTitle`, `search.locationGroup`, `filter.locationLabel`). `tenant-filter-modal.tsx:86` còn dùng class sai `text-rentify-text-rentify-primary` (không tồn tại nên không có màu).
3. **Placeholder bị override lẻ tẻ.** 2 bộ lọc phòng truyền `search.selectProvincePlaceholder` / `search.selectWardPlaceholder`; các màn khác dùng mặc định `administrativeUnits.*`. Cùng một ô mà mỗi màn một chữ.
4. **Logic ghép chuỗi khu vực bị lặp.** `[ward, province].filter(Boolean).join(', ')` để tạo `preferredArea` được viết lại ở `roommate-profile-form.tsx:51` và `roommate-search-filter-sidebar.tsx:35,70`.

## Danh sách chỗ đang dùng

| # | File | Màn | Callback truyền vào | Nhãn nhóm | Ghi chú |
|---|---|---|---|---|---|
| 1 | `fe/src/features/buildings/components/building-info-form.tsx:44` | Tạo/sửa tòa | `onChange` | — (dùng label mặc định của 2 ô) | Có `isLocked`, error; đúng chuẩn nhất |
| 2 | `fe/src/features/roommates/components/profile/roommate-profile-form.tsx:105` | Hồ sơ ở ghép (ảnh) | `onChange` | `filter.locationLabel`, `font-semibold` | Ghép `preferredArea` tại chỗ |
| 3 | `fe/src/features/roommates/components/search/roommate-search-filter-sidebar.tsx:61` | Lọc ở ghép | cả 3 | `filter.locationLabel`, `font-semibold` | Ghép `preferredArea` ở 2 chỗ |
| 4 | `fe/src/features/rooms/components/search/room-filter-modal.tsx:118` | Lọc phòng công khai | cả 3 | `search.locationGroup`, `uppercase` | Override placeholder |
| 5 | `fe/src/features/dashboard/components/tenant/tenant-filter-modal.tsx:87` | Lọc phòng dashboard tenant | cả 3 | `search.locationTitle`, class sai | Override placeholder |

Liên quan: hook `fe/src/features/administrative-units/hooks/use-province-ward-select.ts` (khớp tỉnh **theo tên**, không theo mã), key i18n `common.json → administrativeUnits.*`, `rooms.json → search.selectProvincePlaceholder / selectWardPlaceholder / locationGroup / locationTitle`, `roommates.json → filter.locationLabel`.

## Kết quả mong muốn

1. **Một callback duy nhất:** `onChange({ province, ward })`. Đổi tỉnh thì trả `ward: ''`. Bỏ `onProvinceChange` / `onWardChange`.
2. **Nhãn nhóm nằm trong component:** thêm prop `groupLabel?: string` (hoặc `variant: 'form' | 'filter'`), render theo một style chuẩn của design system. Caller không tự viết `<label>` nữa.
3. **Một bộ placeholder:** chỉ dùng `administrativeUnits.*`. Xóa `search.selectProvincePlaceholder` / `selectWardPlaceholder` và các key nhóm trùng; chốt nhãn nhóm là **"Khu vực"** (en: "Location"). Chạy `i18n:sync`.
4. **Helper chung** `formatAreaLabel(ward, province)` trong `administrative-units` (ví dụ `utils/format-area-label.ts`), thay 3 chỗ ghép chuỗi.
5. Layout giữ mặc định 2 cột ≥ md, 1 cột trên mobile; caller chỉ truyền `className` khi thật sự cần (ví dụ sidebar hẹp ở #3 nên luôn 1 cột).
6. Không đổi giá trị gửi lên API / query string (`province`, `ward`, `preferredProvince`, `preferredDistrict`, `preferredArea`). Không sửa BE hay api-docs. Việc chuyển từ khớp theo tên sang theo mã **ngoài phạm vi** issue này.

## Điều kiện chấp nhận

- [ ] `ProvinceWardSelectProps` chỉ còn một callback `onChange`; cả 5 caller đã cập nhật.
- [ ] Không caller nào còn tự viết `<label>` cho nhóm khu vực; 5 màn hiển thị nhãn nhóm cùng style, cùng chữ.
- [ ] Placeholder giống nhau ở cả 5 màn (vi + en).
- [ ] `grep -rn "filter(Boolean).join(', ')" fe/src/features/roommates` không còn kết quả.
- [ ] Chọn tỉnh → reset phường; chọn phường → giữ tỉnh. Lọc phòng (2 màn), lọc ở ghép, lưu hồ sơ ở ghép, tạo/sửa tòa (kể cả khi `isLocked`) vẫn gửi đúng giá trị như trước (kiểm qua Network).
- [ ] `npm run build`, `npm run lint`, `npm run i18n:check` đạt; PR có ảnh chụp trước/sau ở 360px và desktop.
