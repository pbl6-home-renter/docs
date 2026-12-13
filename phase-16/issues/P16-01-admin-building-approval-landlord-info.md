# P16-01 — Admin duyệt tòa: thiếu thông tin chủ nhà, sai nhãn menu

**Loại:** Bug
**Trạng thái:** 🟡 Open
**Người phụ trách:** `ThaiBao11125` (Võ Hoàng Thái Bảo)
**Người review:** PM/leader
**Ước lượng:** 1 point
**Repo:** fe
**Phát hiện:** 12/12/2026, staging, màn `/admin/buildings/:id`

## Mô tả

Màn chi tiết phê duyệt tòa nhà của admin có 2 lỗi:

1. **Thiếu thông tin chủ nhà.** API `GET` chi tiết tòa (code `BUILDING_ADMIN_FETCHED`) đã trả object `landlord` (`id`, `name`, `phone`, `email`, `cccdNumber`), nhưng UI không hiển thị. Admin không biết ai gửi hồ sơ, không có cách liên hệ để đối chiếu trước khi duyệt/từ chối.
2. **Sai nhãn.** Menu admin và tiêu đề trang ghi "Phê duyệt chủ nhà", trong khi hàng đợi này duyệt **tòa nhà / bất động sản** (nút trên màn là "Phê duyệt bất động sản").

## Tái hiện

1. Đăng nhập admin trên staging.
2. Vào menu "Phê duyệt chủ nhà", mở một tòa đang "Chờ duyệt".
3. Mở DevTools → Network: response có `data.landlord` đầy đủ, nhưng trang chỉ có card "Thông tin cơ bản bất động sản" và "Giấy tờ pháp lý".

## Kết quả mong muốn

- Thêm card **"Thông tin chủ nhà"** trên màn chi tiết: họ tên, số điện thoại, email, số CCCD. Trường `null` hiện "Chưa cung cấp", không để trống.
- Đổi nhãn menu và tiêu đề trang thành **"Phê duyệt tòa nhà"** (en: "Building Approvals").

## Gợi ý sửa

- DTO đã có sẵn: `BuildingAdminDetailDto.landlord` trong `fe/src/features/buildings/types/building.dto.ts`. Không cần sửa BE hay api-docs.
- Tạo component mới, ví dụ `fe/src/features/buildings/components/admin/approval-landlord-card.tsx`, theo style của `approval-specs-card.tsx`, rồi gắn vào trang chi tiết admin.
- Nhãn: `fe/src/i18n/locales/{vi,en}/common.json`, các key `nav.admin.approvals` (dòng ~128) và `approvalsTitle` (dòng ~244).
- Tiện thể: `approval-specs-card.tsx` đang hardcode chữ `tầng`, chuyển sang i18n.

## Điều kiện chấp nhận

- [ ] Màn chi tiết duyệt tòa hiển thị đủ tên, SĐT, email, CCCD của chủ nhà, khớp với response API.
- [ ] Trường thiếu (`null`) hiện "Chưa cung cấp".
- [ ] Menu và tiêu đề trang ghi "Phê duyệt tòa nhà" (vi) / "Building Approvals" (en).
- [ ] Hiển thị đúng ở 360px và desktop.
- [ ] `npm run build`, `npm run lint`, `npm run i18n:check` đạt; PR có ảnh chụp trước/sau.
