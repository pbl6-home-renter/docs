# P16-03 — Xóa tòa nhà đang có hợp đồng không bị chặn

**Loại:** Bug
**Trạng thái:** 🟡 Open
**Người phụ trách:** _(chưa gán)_ — làm cả BE (Tenancy-Service) và FE
**Người review:** PM/leader
**Ước lượng:** 2 points
**Repo:** Tenancy-Service, fe, api-docs
**Phát hiện:** 12/12/2026, E2E case **BLD-08** (tester `ThaiBao11125`), kết quả **Fail**

## Mô tả

Landlord xóa được tòa nhà dù tòa còn hợp đồng. Có 2 trường hợp:

1. **Hợp đồng ACTIVE:** `DELETE /api/v1/buildings/{id}` trả **204**, tòa bị xóa mềm. Theo contract (api-docs) phải trả **409 `BUILDING_HAS_ACTIVE_CONTRACT`**.
2. **Hợp đồng DRAFT:** xóa tòa thành công, nhưng màn "Hợp đồng" vẫn còn hợp đồng nháp đó và landlord vẫn **kích hoạt (activate) thành công** dù tòa đã bị xóa.

Nguyên nhân: `BuildingDeleteCommandHandler` không kiểm tra hợp đồng của các phòng trong tòa. Spec còn ghi "hiện chưa kiểm tra hợp đồng hiệu lực khi module Contract chưa có", nhưng module Contract đã nằm trong Tenancy-Service.

## Tái hiện

Dữ liệu dựng riêng, **không dùng tòa chính của LL1**: LL2 có tòa approved "E2E BLD08", phòng "P801" có hợp đồng active với T6.

1. Đăng nhập LL2, mở chi tiết tòa "E2E BLD08".
2. Bấm xóa → "Xác nhận xóa".
3. Hiện tại: xóa thành công, tòa biến khỏi `/buildings`.

Case 2: làm tương tự với một tòa có phòng chỉ có hợp đồng **DRAFT**, sau khi xóa tòa vào "Hợp đồng" → kích hoạt hợp đồng nháp đó → thành công.

## Kết quả mong muốn

- **Case 1:** API trả `409 BUILDING_HAS_ACTIVE_CONTRACT`. FE hiện toast "Không thể xóa tòa nhà đang có hợp đồng thuê hoạt động.", hộp thoại đóng, tòa vẫn còn. T6 vẫn thấy hợp đồng. DB: `buildings.is_deleted = false`, không sinh outbox `building.deleted` mới.
- **Case 2:** Hợp đồng thuộc phòng/tòa đã xóa **không kích hoạt được** (API trả lỗi 4xx, FE hiện toast lỗi tương ứng).

## Gợi ý sửa

**BE — Tenancy-Service**

- Làm theo đúng mẫu `room-delete.command.handler.ts`: phòng đã có check `activeContractChecker.hasActiveContract(...)` + `RoomHasActiveContractException` (409).
- Trong `building-delete.command.handler.ts`, sau khi lock tòa (`findByIdForUpdate`) và check owner: kiểm tra tòa có phòng nào còn hợp đồng chặn (cùng tiêu chí với `existsBlockingByRoom` — ACTIVE/SIGNED) → ném exception mới `BuildingHasActiveContractException` (409, `BUILDING_HAS_ACTIVE_CONTRACT`), mỗi class một file trong `building/domain/exceptions/`.
- Truy vấn theo building cần qua port (ví dụ thêm `hasActiveContractInBuilding(buildingId, context)`), không import infrastructure vào application.
- `contract-activate.command.handler.ts`: hiện chỉ `roomRepository.findByIdForUpdate`. Thêm check phòng **và tòa** chưa bị xóa; nếu đã xóa → từ chối (tái dùng `RoomNotFoundException` / `BuildingNotFoundException`, hoặc exception riêng nếu cần mã khác — nếu thêm mã mới thì cập nhật api-docs).
- Viết unit test trong `test/unit/building/application/` và `test/unit/contract/application/` cho 2 nhánh mới.

**api-docs**

- `src/paths/buildings/buildings-buildingId.yaml` (dòng ~308): bỏ câu "hiện chưa kiểm tra hợp đồng hiệu lực…", mô tả đúng hành vi mới. Nếu activate có mã lỗi mới thì thêm vào spec contract-activate. Chạy `npm run lint` + `npm run bundle`.

**FE**

- i18n đã có key `BUILDING_HAS_ACTIVE_CONTRACT` (`fe/src/i18n/locales/{vi,en}/buildings.json`). Kiểm tra `use-delete-building-mutation.ts` + dialog xóa: khi lỗi 409 phải hiện toast đúng mã, **đóng hộp thoại**, không điều hướng/không xóa tòa khỏi cache.
- Màn kích hoạt hợp đồng: hiện toast đúng khi BE từ chối hợp đồng của phòng/tòa đã xóa.

## Điều kiện chấp nhận

- [ ] Xóa tòa có hợp đồng ACTIVE → 409 `BUILDING_HAS_ACTIVE_CONTRACT`; `is_deleted` vẫn `false`; không có outbox `building.deleted` mới.
- [ ] Xóa tòa không còn hợp đồng chặn → vẫn 204 như cũ.
- [ ] Hợp đồng DRAFT của phòng/tòa đã xóa không kích hoạt được.
- [ ] FE: toast "Không thể xóa tòa nhà đang có hợp đồng thuê hoạt động.", hộp thoại đóng, tòa vẫn trong `/buildings`.
- [ ] Unit test mới pass; `npm run lint`, `npm run build`, `npm test` (Tenancy) và `npm run build`, `npm run lint`, `npm run i18n:check` (fe) đạt.
- [ ] api-docs cập nhật + re-bundle `reference/rentify.json`.
- [ ] Sau khi merge & deploy staging: chạy lại case **BLD-08** (cả 2 trường hợp) và **cập nhật kết quả trên sheet E2E** (cột kết quả → Pass, ghi chú ngày test lại + link PR). Rồi cập nhật trạng thái trong tracker này.
