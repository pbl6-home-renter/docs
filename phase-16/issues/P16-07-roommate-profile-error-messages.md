# P16-07 — Lưu hồ sơ ở ghép lỗi chỉ báo chung chung, không biết sai ô nào

**Loại:** Bug (BE + FE + contract)
**Trạng thái:** 🟡 Open
**Người phụ trách:**
- BE: `huynhtiennhat0403` (Huỳnh Tiến Nhật), tác giả module `roommate-profile`
- FE: `ThaiBao11125` (Võ Hoàng Thái Bảo)

**Người review:** PM/leader
**Ước lượng:** 3 point (BE 1.5 · FE 1.5)
**Repo:** Tenancy-Service, fe, api-docs
**Phát hiện:** 13/12/2026, staging, màn `Ghép bạn → Hồ sơ của tôi`

## Mô tả

Nhập ngân sách tối thiểu `100.000.000` và tối đa `10.000.000`, bấm Lưu. Kết quả:
- FE không chặn trước, request vẫn được gửi đi.
- BE trả `422 { statusCode: 422, code: "VALIDATION_FAILED" }`.
- FE hiện toast "Vui lòng kiểm tra lại các thông tin đã nhập.", không nói ô nào sai và không tô đỏ ô nào.

Người dùng không biết phải sửa gì. Lỗi nằm ở cả hai phía.

## Hiện trạng xử lý lỗi (đã rà soát)

### BE (chung cho mọi service, `src/shared/`)

- Response lỗi **chỉ có** `{ statusCode, code }`, không có `message` hay danh sách field (`shared/presentation/http/filters/error-handling-exception.filter.ts`). Đây là quy ước chung của contract, **giữ nguyên**: FE dịch theo `code`.
- **Lỗi DTO** (`shared/presentation/http/pipes/app-validation.pipe.ts`): pipe lấy constraint đầu tiên bị vi phạm. Nếu `message` của decorator là mã viết HOA (`/^[A-Z][A-Z0-9_]*$/`) thì trả mã đó, không thì trả `VALIDATION_FAILED`. Ví dụ đúng: `@IsDefined({ message: 'CONTRACT_ID_REQUIRED' })`.
- **Lỗi domain:** `new ValidationException('mô tả tiếng Anh')` **luôn** ra `code: VALIDATION_FAILED`; câu mô tả chỉ vào log. Muốn có mã riêng thì phải tạo exception class riêng (như `InvalidRoomException`) hoặc truyền code.

### BE: module `roommate-profile` (Tenancy-Service)

- `domain/value-objects/roommate-profile-details.vo.ts:27-56`: cả 5 lỗi nghiệp vụ đều là `ValidationException('...')` → đều ra `VALIDATION_FAILED`:
  - `isVisible is required`
  - `Visible profiles require a nonempty bio`
  - **`budgetMin cannot exceed budgetMax`** ← lỗi trong ảnh
  - `Budget must be a nonnegative integer`
  - `moveInOn must be a calendar date`
- `presentation/http/roommate-profile.request.ts`: không decorator nào có `message` mã lỗi, nên sai `birthYear` (ngoài 1900–2100), `bio` > 1000 ký tự, `occupation` > 100 ký tự… đều ra `VALIDATION_FAILED`.
- **Lệch contract:** `api-docs/src/paths/matching/me-roommate-profile.yaml` (PUT, 422) đã khai báo `BUDGET_RANGE_INVALID`, nhưng BE chưa bao giờ trả mã này.

### FE

- `fe/src/lib/api/client.ts:66-74`: interceptor tự toast mọi lỗi bằng `getErrorMessage()` → dịch `code` qua `<ns>:apiErrors.<CODE>`.
- `fe/src/lib/api/api-messages.ts:8-23`: `API_CODE_NAMESPACES` **không có `roommates`**, nên dù BE có trả mã riêng thì FE cũng không tìm thấy bản dịch. `roommates.json` cũng chưa có mục `apiErrors`.
- Cũng file đó: `auth` đứng đầu danh sách, nên `VALIDATION_FAILED` ở **mọi màn** đều lấy câu của `auth.json` ("Vui lòng kiểm tra lại các thông tin đã nhập.") thay vì câu chung của `common.json`.
- `fe/src/features/roommates/forms/roommate-profile.schema.ts`: không có rule `budgetMin ≤ budgetMax`, không có rule "hiển thị hồ sơ thì phải có bio"; `birthYear` 1950–năm nay, lệch BE (1900–2100).
- `fe/src/features/roommates/components/profile/roommate-profile-form.tsx`: chỉ `occupation` và `bio` có truyền `error`. Các ô `birthYear`, `budgetMin`, `budgetMax`, `moveInOn`, `gender` không hiện lỗi dù zod có báo, và message zod đang là tiếng Anh mặc định (không phải key i18n `errors.*` như `getFieldError` mong đợi).
- Không có chỗ nào map lỗi API về đúng field (`form.setError`) cho form này. Mẫu đã có ở `fe/src/features/contracts/hooks/use-leave-member-modal.ts:70-75`.

## Cách sửa

### Phần BE — `huynhtiennhat0403` (Tenancy-Service + api-docs)

1. **Thêm mã lỗi riêng cho lỗi domain.** Tạo exception trong `modules/roommate-profile/domain/exceptions/`, mỗi class một file, `statusCode = 422`:

   | Exception | Code | Thay cho |
   |---|---|---|
   | `RoommateBudgetRangeInvalidException` | `BUDGET_RANGE_INVALID` (đã có trong contract) | `budgetMin cannot exceed budgetMax` |
   | `RoommateBudgetInvalidException` | `ROOMMATE_BUDGET_INVALID` | `Budget must be a nonnegative integer` |
   | `RoommateBioRequiredException` | `ROOMMATE_BIO_REQUIRED` | `Visible profiles require a nonempty bio` |
   | `RoommateMoveInDateInvalidException` | `ROOMMATE_MOVE_IN_DATE_INVALID` | `moveInOn must be a calendar date` |

   `isVisible is required` đã được DTO chặn (`@IsBoolean`), giữ `ValidationException` cũng được.

   **Lưu ý thứ tự kiểm tra:** check từng ngân sách hợp lệ **trước**, rồi mới so sánh min/max. Hiện code đang so sánh trước.

2. **Gắn mã cho lỗi DTO** trong `roommate-profile.request.ts` bằng `message`:
   - `birthYear`: `@IsInt/@Min/@Max({ message: 'ROOMMATE_BIRTH_YEAR_INVALID' })`
   - `budgetMin`, `budgetMax`: `{ message: 'ROOMMATE_BUDGET_INVALID' }`
   - `moveInOn`: `@Matches(..., { message: 'ROOMMATE_MOVE_IN_DATE_INVALID' })`
   - `bio` `@MaxLength(1000)`: `ROOMMATE_BIO_TOO_LONG`; `occupation` `@MaxLength(100)`: `ROOMMATE_OCCUPATION_TOO_LONG`
   - `gender` `@IsIn`: để `VALIDATION_FAILED` (FE chỉ gửi giá trị từ dropdown).

3. **Unit test** trong `test/unit/roommate-profile/domain/`: mỗi nhánh của `RoommateProfileDetails.create` ném đúng exception / code.

4. **api-docs:** cập nhật enum + mô tả + example của response 422 ở `src/paths/matching/me-roommate-profile.yaml` với đủ các mã trên, sửa câu `description` của PUT, rồi `npm run lint` + `npm run bundle`.

### Phần FE — `ThaiBao11125` (fe)

1. **Chặn ngay tại form** (`roommate-profile.schema.ts`), message là key i18n `errors.*`:
   - `.superRefine`: nếu có cả hai và `budgetMin > budgetMax` → lỗi ở `budgetMax`, key `errors.budgetRange`.
   - `isVisible === true` mà `bio` rỗng sau trim → lỗi ở `bio`, key `errors.bioRequired`.
   - `birthYear`: khớp khoảng với BE, key `errors.birthYearInvalid` (khoảng năm chốt cùng P16-06).
   - `bio` max 1000, `occupation` max 100: key `errors.*TooLong`.
2. **Hiện lỗi đúng ô** (`roommate-profile-form.tsx`): truyền `error={getFieldError(errors.<field>, t)}` cho **mọi** ô, gồm `birthYear`, `budgetMin`, `budgetMax`, `moveInOn`, `gender`, `occupation`, `bio`. Khi submit lỗi, cuộn/focus tới ô lỗi đầu tiên (`shouldFocusError` mặc định của RHF đủ nếu ô nhận `ref`).
3. **Map lỗi API về field** (phòng khi BE chặn mà FE chưa chặn): trong `use-roommate-profile-form.ts`, ở `onError` của mutation, dùng `getApiErrorCode(error)` rồi `form.setError()` theo bảng:

   | Code | Field |
   |---|---|
   | `BUDGET_RANGE_INVALID` | `budgetMax` |
   | `ROOMMATE_BUDGET_INVALID` | `budgetMin` |
   | `ROOMMATE_BIO_REQUIRED`, `ROOMMATE_BIO_TOO_LONG` | `bio` |
   | `ROOMMATE_BIRTH_YEAR_INVALID` | `birthYear` |
   | `ROOMMATE_MOVE_IN_DATE_INVALID` | `moveInOn` |
   | `ROOMMATE_OCCUPATION_TOO_LONG` | `occupation` |

   Để bảng này trong `features/roommates/constants/`, không viết `if` lồng nhau.
4. **Toast có nội dung cụ thể:** thêm `'roommates'` vào `API_CODE_NAMESPACES` (`lib/api/api-messages.ts`) và thêm mục `apiErrors` vào `i18n/locales/{vi,en}/roommates.json` cho đủ các mã trên. Ví dụ: `BUDGET_RANGE_INVALID`: "Ngân sách tối thiểu không được lớn hơn ngân sách tối đa."
5. **Sửa thứ tự namespace:** chuyển `auth` xuống sau các feature namespace (hoặc xóa `apiErrors.VALIDATION_FAILED` khỏi `auth.json` nếu không màn auth nào cần câu riêng), để `VALIDATION_FAILED` ở màn khác rơi về câu chung của `common.json`. Kiểm lại màn đăng ký/đăng nhập vẫn hiện đúng câu.
6. Chạy `npm run i18n:sync`, `npm run i18n:check`.

### Thứ tự làm

BE làm bước 1–2 và chốt danh sách mã trong api-docs **trước** (FE dựa vào đó). FE làm bước 1–2 song song được ngay vì không phụ thuộc BE.

## Ngoài phạm vi (ghi nhận để làm sau)

Lỗi "chỉ trả `VALIDATION_FAILED`" là vấn đề chung: hiện có khoảng **140** chỗ `new ValidationException('...')` không mã riêng trong Tenancy (nhiều nhất ở `contract`, `invoice`, `billing-setting`, `rate-policy`), **68** ở community, **30** ở payment. Issue này chỉ sửa `roommate-profile` và dùng nó làm mẫu; các module khác sẽ tách issue riêng khi E2E gặp màn tương ứng.

## Điều kiện chấp nhận

- [ ] Ngân sách min > max: FE báo lỗi đỏ ngay dưới ô "Ngân sách tối đa", **không gửi request**.
- [ ] Gọi thẳng API (Apidog/curl) với `budgetMin > budgetMax` → `422 BUDGET_RANGE_INVALID`. Các trường hợp sai còn lại trả đúng mã trong bảng.
- [ ] Nếu BE vẫn trả lỗi (giả lập bằng cách tắt rule FE), toast hiện câu cụ thể **và** ô tương ứng được tô đỏ.
- [ ] Bật "hiển thị hồ sơ" mà bio rỗng → báo lỗi ở ô bio (FE), BE trả `ROOMMATE_BIO_REQUIRED`.
- [ ] Màn đăng nhập/đăng ký vẫn hiện đúng câu lỗi như trước.
- [ ] api-docs đã cập nhật và bundle; mã trong spec khớp với mã BE trả về.
- [ ] BE: `npm run lint`, `npm test` đạt; có unit test cho từng mã. FE: `npm run build`, `npm run lint`, `npm run i18n:check` đạt; PR có ảnh chụp trước/sau.
