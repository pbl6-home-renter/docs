# P14-07b — Điều chỉnh có dấu cho khoản thu tay

**Epic:** P14-07  
**Trạng thái:** 🔵 In progress — code xếp chồng trên nhánh P14-07a (chưa merge); chờ review
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-07a  
**Bị chặn bởi:** P14-07a cần merge trước (nhánh `feature/p14-07b-manual-adjustments` tách từ `feature/p14-07a-manual-receipts`)
**Repo:** Payment-Service, api-docs  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `POST /payments/manual-receipts/{receiptId}/adjustments`.

## Bối cảnh

Sai sót nhập tay cần sửa bằng bút toán mới; không sửa receipt gốc hoặc điều chỉnh giao dịch SePay.

## Mục tiêu

API thêm manual adjustment có dấu, lý do và idempotency.

## Cách triển khai

Tách command và validation; khóa receipt khi cộng số hiệu lực; kiểm không âm và không làm phần đã hoàn vượt tiền thừa.

### Trình tự triển khai cho người nhận task

1. POST nhận receiptId, delta nguyên VND có dấu khác 0, reason và UUID Idempotency-Key; chỉ landlord active sở hữu receipt nhập tay đã phân bổ được gọi. Receipt SePay và receipt của landlord khác bị từ chối.
2. Khóa receipt và tổng bút toán hiệu lực trong transaction; kiểm amount hiệu lực sau điều chỉnh không âm. Nếu đã ghi refund, kiểm điều chỉnh không làm số đã hoàn vượt phần dư sau thay đổi.
3. Thêm bút toán adjustment mới kèm actor, occurredAt, reason; không sửa receipt nguồn hoặc entry cũ. Lưu idempotency result trong cùng transaction, cùng key/payload trả kết quả cũ.
4. Cập nhật summary/history qua projection P14-03g; event điều chỉnh thuộc P14-08f và chỉ được phát khi bút toán commit.
5. Kiểm delta dương/âm, giảm về 0, giảm dưới 0, race hai adjustment, refund đã tồn tại, retry cùng/khác payload và receipt SePay.

## Điều kiện chấp nhận

- [ ] Giảm một receipt tay về 0 được, giảm dưới 0 bị chặn.
- [ ] Receipt SePay không điều chỉnh qua API này.
- [ ] Lịch sử vẫn giữ receipt gốc và từng adjustment với actor/lý do.

## Kiểm chứng

Test số âm, concurrent adjustment, idempotency và lịch sử.

- Unit: `test/unit/invoice-collection/application/manual-adjustment-record.command-handler.spec.ts` (`npm test -- test/unit`).
- Integration PostgreSQL: block `P14-07b manual adjustments` trong `test/integration/manual-receipt-record.spec.ts` (race hai điều chỉnh, replay key, receipt SePay, refund đã có, lịch sử). Chạy: `P14_MANUAL_RECEIPT_TEST_DATABASE_URL=postgres://.../p14_manual_receipts_test npm test -- --runInBand --roots test/integration`.
- Contract: thêm lỗi 409 `ADJUSTMENT_CONFLICTS_REFUND` (giảm làm phần đã hoàn vượt tiền thừa còn lại), `reason` tối đa 500 ký tự; mã `ADJUSTMENT_EXCEEDS_RECEIPT` đổi sang 409, `RECEIPT_NOT_MANUAL` theo contract.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

