# P15-01 — BE: API thống kê doanh thu và công nợ của chủ trọ

**Trạng thái:** 🟡 Open
**Người phụ trách:** PM giao
**Người review:** API owner, BE Lead
**Ước lượng:** 3 points
**Phụ thuộc:** D114 được chốt; Payment summary (P14-03g, đã merge)
**Repo:** Tenancy-Service, payment-service, api-docs
**Quyết định:** P15-D114

## Bối cảnh

Requirement §2 yêu cầu dashboard chủ trọ có "biểu đồ doanh thu/công nợ" và "thống kê doanh thu". Hiện tại:

- **Tenancy** sở hữu hóa đơn: kỳ, tòa, phòng, tổng tiền, trạng thái.
- **Payment** chỉ biết số tiền đã thu và đã hoàn **theo từng hóa đơn**. Xem `payment-service/src/modules/invoice-collection/infrastructure/persistence/sql/invoice-collection-totals.sql.ts`: truy vấn này chỉ nhận một `invoice_id`.
- Chưa có API nào gộp số liệu theo kỳ hoặc theo tòa.

## Mục tiêu

Chủ trọ gọi một API để lấy, cho mỗi kỳ trong khoảng thời gian chọn (lọc được theo tòa):
- tổng tiền đã phát hành;
- doanh thu (đã thu hiệu lực);
- công nợ (còn thiếu);
- số hóa đơn thu đủ / thu thiếu / thu dư;

kèm danh sách phòng đang nợ của kỳ được chọn.

## Hướng triển khai đề xuất (owner chốt trong PR contract)

1. **Payment:** thêm API nội bộ `GET internal/invoice-collections?invoiceIds=…` (chỉ GET, gắn `@InternalOnly()`). API trả `collected`, `refunded`, `collectionStatus` cho nhiều hóa đơn trong một lần gọi. Dùng lại `invoice-collection.calculator` và SQL hiện có, chuyển sang `invoice_id = ANY($1)`. Giới hạn số id cho mỗi lần gọi.
2. **Tenancy:** thêm query `GET /api/v1/<tenancy>/statistics/revenue?from=YYYY-MM&to=YYYY-MM&buildingId=`, chỉ cho landlord:
   - Lấy các hóa đơn `issued` của landlord trong khoảng kỳ.
   - Gọi Payment qua `INTERNAL_HTTP_DI_TOKEN.CLIENT` để lấy số đã thu theo lô.
   - Gộp số liệu theo kỳ.
   - Kiểu dữ liệu response của Payment khai báo lại trong Tenancy, không import từ repo khác.
3. **Payment không trả lời được** (lỗi hoặc timeout): API vẫn trả tổng đã phát hành, còn các trường thu/nợ để `null` kèm cờ `collectionUnavailable: true`. Không trả 500.
4. **api-docs:** thêm path, schema và ví dụ, sau đó chạy `npm run lint` và `npm run bundle`.

## Ví dụ số

| Hóa đơn kỳ 2026-11 | Tổng | Đã thu | Đã hoàn | Thu hiệu lực |
|---|---|---|---|---|
| HĐ A | 3.000.000 | 3.000.000 | 0 | 3.000.000 (đủ) |
| HĐ B | 2.500.000 | 1.000.000 | 0 | 1.000.000 (thiếu 1.500.000) |
| HĐ C | 2.000.000 | 2.300.000 | 300.000 | 2.000.000 (đủ, đã hoàn phần dư) |

Kết quả kỳ 2026-11: `issuedTotal = 7.500.000`, `collected = 6.000.000`, `outstanding = 1.500.000`, `paidCount = 2`, `partialCount = 1`.

Cách tính thu hiệu lực ở dòng C cần đối chiếu với `invoice-collection.calculator` trước khi chốt. Nếu calculator tính khác thì làm theo calculator và sửa lại ví dụ này.

## Điều kiện chấp nhận

- [ ] Kết quả đúng như bảng ví dụ, kiểm bằng dữ liệu staging hoặc dữ liệu seed.
- [ ] Không lấy được dữ liệu của landlord khác. Tenant hoặc admin gọi API thì nhận `403`.
- [ ] Hóa đơn `pending`/`void` không được cộng vào.
- [ ] Payment tắt: API vẫn trả `200`, có `collectionUnavailable: true`.
- [ ] Unit test cho phần gộp số liệu. Build và lint đạt ở cả hai service. `reference/rentify.json` đã bundle lại.
- [ ] Gateway route được endpoint mới (kiểm theo `api-gateway/docs/02-routing.md`).

## Ngoài phạm vi

Chi phí, lợi nhuận, xuất Excel, thống kê cho admin.
