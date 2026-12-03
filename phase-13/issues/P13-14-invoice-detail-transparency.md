# P13-14 — Hóa đơn hiển thị minh bạch: giá thuê gốc, chỉ số cũ/mới, ảnh công tơ

**Trạng thái:** 🔵 In progress — BE (`baoduong17`); Web làm sau khi contract merge
**Người phụ trách (đề xuất):** `baoduong17` (BE) + `ThaiBao11125` (Web)
**Người review:** `leminhkhai345`, PM/leader
**Ước lượng:** 3,5 points (3 ban đầu + 0,5 cho quyền xem ảnh theo hóa đơn, chốt 03/12)
**Phụ thuộc:** P13-12 ✅ (Tenancy #79)
**Repo / branch:** `Tenancy-Service`, `api-docs`, `fe` · `feature/p13-14-invoice-detail-transparency`

> **Đọc trước khi code:** P6-D78 (ảnh công tơ là bằng chứng chỉ số), `AGENTS.md` và skill của từng repo.

## Mục tiêu

Khi xem hóa đơn, landlord và tenant biết được tiền phòng tính bao nhiêu ngày và chỉ số điện nước lấy từ đâu, để tự đối chiếu mà không phải hỏi lại.

## Hiện trạng (kiểm lại 03/12/2026)

- `GET /invoices/:id` (`invoice-detail.response.dto.ts`) và bản dành cho tenant (`invoice-tenant-detail.response.dto.ts`) chỉ trả `rentAmount`, tức số tiền đã nhân tỉ lệ ngày ở.
- Mỗi dòng `breakdown[]` chỉ có `quantity` (số tiêu thụ). Đầu vào của bộ tính tiền chỉ mang `consumption`, không có chỉ số cũ/mới.
- Sửa chỉ số (`PATCH /meter-readings/:id`) khi hóa đơn kỳ đó còn nháp: bấm "Sinh hóa đơn" lại thì hóa đơn nháp **được tính lại** (`invoice-generation.service.ts`, kết quả `RECALCULATED`). Chỉ thiếu lời nhắc trên UI.
- Meter reading đã lưu chỉ số cũ/mới, nhiều ảnh (`evidenceMediaIds`) và chỉ số đầu kỳ cho kỳ đầu tiên (Tenancy `2a83778`). Nguồn dữ liệu đã đủ, chỉ cần chép vào hóa đơn lúc sinh.
- **Quyền xem ảnh công tơ lệch với quyền xem hóa đơn.** Identity Media hỏi Tenancy `GET /internal/ownership/meter_reading/{id}`; Tenancy trả người thuê của **hợp đồng đang active của phòng**. Trong khi đó quyền xem hóa đơn dựa trên **danh sách người thuê chụp lúc phát hành** (P14-05a). Hệ quả: người thuê đã chuyển đi xem được hóa đơn cũ nhưng không mở được ảnh; người thuê mới của phòng mở được ảnh các kỳ của người thuê trước.

## Phạm vi

### BE (snapshot lúc sinh hóa đơn)

Hóa đơn là bản chụp tại thời điểm sinh, nên các giá trị dưới đây lưu cùng hóa đơn, không tra lại khi đọc.

| Field | Vị trí | Ý nghĩa |
|---|---|---|
| `rentUnitPrice` | cấp hóa đơn | Giá thuê gốc của hợp đồng tại thời điểm sinh |
| `rentProrateRatio` | cấp hóa đơn | Tỉ lệ ngày ở (cùng định dạng `prorateRatio` của breakdown, ví dụ `0.500000`) |
| `previousReading`, `currentReading` | dòng breakdown điện/nước đồng hồ | Chỉ số cũ / mới; kỳ đầu thì `previousReading` là chỉ số đầu kỳ; `null` với dòng `per_head` và phí khác |
| `evidenceMediaIds` | dòng breakdown điện/nước đồng hồ | Ảnh công tơ của lần chốt số; mảng rỗng nếu không có |

- `rentUnitPrice`, `rentProrateRatio` là cột mới của `invoices` (migration mới, nullable). Ba field của dòng breakdown nằm trong cột jsonb sẵn có, không cần migration.
- Hóa đơn cũ chưa có dữ liệu → trả `null` / mảng rỗng. Không viết migration lấp dữ liệu cũ.
- api-docs: thêm field vào schema chi tiết hóa đơn (landlord và tenant) và schema dòng breakdown, bundle.

### BE: quyền xem ảnh công tơ theo hóa đơn

Chỉ sửa câu truy vấn `meter_reading` trong `media/infrastructure/queries/typeorm-media-ownership.query.ts` của Tenancy. Không thêm loại chủ sở hữu media, không đổi API nội bộ, không sửa Identity. `participantUserIds` là hợp của:

1. Người thuê của hợp đồng active của phòng, **chỉ với các kỳ từ tháng bắt đầu hợp đồng trở đi** (giữ quyền chụp/xem chỉ số kỳ hiện tại, chặn xem kỳ của người thuê trước).
2. Người thuê trong `issued_tenant_ids` của các hóa đơn đã phát hành có cùng phòng (`contracts.room_id`) và cùng `period` với lần chốt số.

### FE (Web)

- Chi tiết hóa đơn: dòng tiền phòng hiển thị dạng "3.000.000đ × 15/30 ngày = 1.500.000đ" khi tỉ lệ khác 1.
- Dòng điện/nước: "Chỉ số 1200 → 1380 (180 kWh)" kèm nút xem ảnh công tơ; kỳ đầu ghi "Chỉ số đầu kỳ 1200 → 1380".
- Sau khi sửa chỉ số thành công, nếu kỳ đó có hóa đơn nháp: hiện nhắc "Hóa đơn nháp kỳ này cần sinh lại để cập nhật".

## Phối hợp

- P14-10 (gỡ `paid`, có migration) và P14-11 (chặn hóa đơn 0đ) cùng sửa module `invoice` của Tenancy. Chốt thứ tự merge migration với `leminhkhai345`. Câu truy vấn quyền ảnh dùng `status IN ('issued', 'paid')`; sau P14-10 chỉ còn `issued`.
- Phần Web sửa cùng trang chi tiết hóa đơn với P14-05c (cùng `ThaiBao11125`): làm chung một đợt để tránh xung đột.

## Acceptance

- [ ] Hợp đồng vào ở 15/30 ngày → chi tiết hóa đơn có `rentUnitPrice = 3000000`, `rentProrateRatio = 0.500000`, `rentAmount = 1500000`.
- [ ] Dòng điện có `previousReading`, `currentReading`, `quantity = current − previous`, `evidenceMediaIds` đúng ảnh của lần chốt.
- [ ] Hóa đơn sinh trước khi deploy vẫn mở được, các field mới là `null` / rỗng.
- [ ] Tenant có trong danh sách phát hành mở được ảnh công tơ của hóa đơn, kể cả sau khi đã chuyển đi.
- [ ] Tenant mới của phòng không mở được ảnh các kỳ trước tháng bắt đầu hợp đồng của mình; vẫn chụp/xem được kỳ hiện tại.
- [ ] Người ngoài phòng không mở được ảnh.
- [ ] Sửa chỉ số khi hóa đơn còn nháp → Web hiện nhắc sinh lại.

## Definition of Done

- [ ] BE: unit test bộ tính tiền và mapper; truy vấn quyền ảnh kiểm trên PostgreSQL thử; `npm test`, `npm run build`, `npm run lint` pass; migration chạy và revert được.
- [ ] fe: `npm run build`, `npm run lint`, `npm run i18n:check` pass; không viết file test.
- [ ] api-docs bundle; mỗi repo một PR, ghi chung issue này.

## Ngoài phạm vi

- Tự động tính lại hóa đơn nháp khi sửa chỉ số (đã có cách sinh lại thủ công).
- Mobile hiển thị các field mới (làm khi mobile có màn chi tiết hóa đơn).
