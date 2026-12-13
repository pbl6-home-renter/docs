# P16-04 — Gom chọn/hiển thị giới tính về một component chung

**Loại:** Refactor + Bug UI
**Trạng thái:** 🟡 Open
**Người phụ trách:** _(chưa gán)_
**Người review:** PM/leader
**Ước lượng:** 2 point
**Repo:** fe
**Phát hiện:** 13/12/2026, staging, màn hồ sơ tìm bạn ở ghép (card "Thông tin cơ bản")

## Mô tả

Ô chọn giới tính đang được viết lại ở **5 chỗ**, mỗi chỗ tự dựng danh sách option, dùng 2 bộ hằng số khác nhau và 3 nhóm key i18n khác nhau. Hệ quả là nhãn và lựa chọn không nhất quán, và đã sinh bug:

1. **Hồ sơ cá nhân cho chọn "Tất cả giới tính".** Ở form hồ sơ ở ghép, dropdown "Giới tính" (giới tính của chính người dùng) có option "Tất cả giới tính" — vô nghĩa với một người. Nguyên nhân: form tái dùng `ROOMMATE_GENDER_OPTIONS` (vốn dành cho bộ lọc) rồi map `'all' → ''`.
2. **Bộ lọc phòng ở dashboard tenant có 2 option "tất cả".** `tenant-filter-modal.tsx` thêm `{ value: '', label: 'Tất cả giới tính' }` rồi nối thêm `GENDER_POLICY_OPTIONS` (đã có `any` = "Tất cả (Không giới hạn)").
3. **Cùng một khái niệm, nhiều nhãn.** "Tất cả" / "Tất cả giới tính" / "Tất cả (Không giới hạn)"; label ô là "Giới tính" / "Chính sách giới tính" / "Đối tượng" tùy màn. Hai bộ lọc phòng (modal tìm phòng công khai vs dashboard tenant) dùng 2 control khác nhau (segmented vs dropdown).
4. **Hiển thị nhãn bị lặp logic.** Việc đổi value → nhãn được viết riêng ở 5 nơi, có chỗ hardcode ternary nam/nữ.

## Danh sách chỗ đang dùng

Có 2 khái niệm, **không được gộp làm một**:
- **Giới tính người** (`male | female | other`) — hồ sơ ở ghép.
- **Chính sách giới tính của phòng** (`GenderPolicy`: `any | male | female`) — phòng.

### Ô chọn (input / filter)

| # | File | Khái niệm | Control | Option | Vấn đề |
|---|---|---|---|---|---|
| 1 | `fe/src/features/roommates/components/profile/roommate-profile-form.tsx:43,76` | Người (hồ sơ) | `SelectDropdown` | all/male/female/other | Có "Tất cả giới tính" (bug 1) |
| 2 | `fe/src/features/roommates/components/search/roommate-search-filter-sidebar.tsx:27,80` | Người (lọc) | `SelectDropdown` | all/male/female/other | — |
| 3 | `fe/src/features/rooms/components/room-create-form-fields.tsx:109` | Phòng (form) | `SelectDropdown` | any/male/female | Map options inline |
| 4 | `fe/src/features/rooms/components/room-edit-modal.tsx:118` | Phòng (form) | `SelectDropdown` | any/male/female | Trùng y hệt #3 |
| 5 | `fe/src/features/rooms/components/search/room-filter-modal.tsx:71,164` | Phòng (lọc) | `SegmentedControl` | ''/male/female | Option + key i18n riêng (`search.genderAll/Male/Female`) |
| 6 | `fe/src/features/dashboard/components/tenant/tenant-filter-modal.tsx:28,129` | Phòng (lọc) | `SelectDropdown` | ''+any/male/female | 2 option "tất cả" (bug 2), khác control với #5 |

### Hiển thị nhãn (read-only)

| # | File | Cách làm hiện tại |
|---|---|---|
| 7 | `fe/src/features/roommates/components/search/roommate-card.tsx:76` | `getGenderLabelKey()` |
| 8 | `fe/src/features/roommates/components/search/roommate-detail-modal.tsx:55` | `getGenderLabelKey()` |
| 9 | `fe/src/features/rooms/components/detail/room-specs-card.tsx:79` | `` t(`gender.${room.genderPolicy}` as never) `` |
| 10 | `fe/src/features/rooms/components/search/room-public-card.tsx:36` | `GENDER_POLICY_OPTIONS.find(...)` |
| 11 | `fe/src/features/rooms/hooks/use-room-public-detail.ts:50` | `GENDER_POLICY_OPTIONS.find(...)` (trùng #10) |
| 12 | `fe/src/features/rooms/hooks/use-active-search-chips.ts:78` | Ternary hardcode male/female |

### Hằng số & i18n liên quan

- `fe/src/features/roommates/constants/roommate.constants.ts:43-63` — `ROOMMATE_GENDER_OPTIONS`, `GENDER_LABEL_KEYS`, `getGenderLabelKey`, type union `RoommateGender`.
- `fe/src/features/rooms/constants/room.constants.ts:30-38` — `GENDER_POLICY_OPTIONS`; enum `fe/src/features/rooms/enums/gender-policy.enum.ts`.
- Union `'male' | 'female' | 'other'` lặp ở `roommate-profile.schema.ts:6`, `use-roommate-profile-form.ts:47,73`, `roommate-profile-form.tsx:80`.
- i18n: `roommates.json` → `gender.*`, `profile.genderLabel`, `filter.genderLabel`; `rooms.json` → `gender.*`, `search.genderAll/Male/Female/genderGroup/allGenders/genderPolicyLabel`, `form.genderPolicy`, `detail.specs.genderPolicy`.

## Kết quả mong muốn

1. **Enum + hằng số dùng chung** (1 type / 1 file, dùng enum thay union string):
   - `fe/src/shared/.../enums/gender.enum.ts` — `Gender { MALE, FEMALE, OTHER }` cho người.
   - Giữ `GenderPolicy` của phòng (có thể chuyển sang cùng chỗ để dễ tìm).
   - Một nguồn duy nhất map value → key i18n cho mỗi enum.
2. **Component chung**, ví dụ `fe/src/components/gender/`:
   - `GenderSelect` — props: `kind: 'person' | 'roomPolicy'`, `value`, `onChange`, `includeAll?: boolean` (chỉ bật cho bộ lọc), `variant?: 'dropdown' | 'segmented'`, `label?`, `error?`. Bọc `SelectDropdown` / `SegmentedControl` sẵn có, không viết control mới.
   - `GenderLabel` (hoặc hook `useGenderLabel`) cho chỗ hiển thị read-only, trả nhãn đã dịch; value lạ/null thì không render.
3. **Một namespace i18n chung** (ví dụ `common.json` → `gender.person.*`, `gender.roomPolicy.*`, `gender.all`). Chốt nhãn:
   - Option "tất cả" trong bộ lọc: **"Tất cả giới tính"**.
   - `GenderPolicy.ANY` trong form phòng: **"Không giới hạn"**.
   - Label ô: người → **"Giới tính"**; phòng → **"Đối tượng thuê"** (thống nhất form, chi tiết, bộ lọc).
   Xóa các key cũ không còn dùng và chạy `i18n:sync`.
4. Thay toàn bộ 12 chỗ ở bảng trên bằng component/hằng số chung. Hai bộ lọc phòng (#5, #6) dùng cùng option và cùng nhãn.
5. Không đổi giá trị gửi lên API / query string (`gender`, `genderPolicy`) — chỉ refactor FE. Không cần sửa BE hay api-docs.

## Điều kiện chấp nhận

- [ ] Form hồ sơ ở ghép chỉ có Nam / Nữ / Khác (+ placeholder "Chọn giới tính"), **không** còn "Tất cả giới tính".
- [ ] Bộ lọc phòng ở dashboard tenant chỉ có **một** option "tất cả".
- [ ] `grep -rn "GENDER_POLICY_OPTIONS\|ROOMMATE_GENDER_OPTIONS\|getGenderLabelKey" fe/src/features` không còn kết quả (đã chuyển hết sang module chung).
- [ ] Không còn union `'male' | 'female' | 'other'` rải rác; dùng enum.
- [ ] Nhãn giới tính giống nhau ở mọi màn (vi + en), kể cả chip bộ lọc đang áp dụng.
- [ ] Tạo/sửa phòng, tìm phòng (công khai + dashboard tenant), tìm & lưu hồ sơ ở ghép vẫn gửi đúng giá trị như trước (kiểm qua Network).
- [ ] `npm run build`, `npm run lint`, `npm run i18n:check` đạt; PR có ảnh chụp trước/sau cho #1 và #6.
