# P14-05d — Hoàn thiện ranh giới hủy hóa đơn với Payment

**Epic:** P14-05  
**Trạng thái:** 🔵 In progress — chờ review: [payment-service#18](https://github.com/pbl6-home-renter/payment-service/pull/18), [api-doc#102](https://github.com/pbl6-home-renter/api-doc/pull/102)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03e, P14-06c  
**Bị chặn bởi:** — (P14-03e, P14-06c đã merge vào `main` của Payment-Service)
**Repo:** Payment-Service  
**Quyết định:** P14-D110, P14-D111

**API nội bộ đã thiết kế (P14-02):** `POST /internal/payments/invoices/{invoiceId}/void-reservation` và `POST /internal/payments/invoices/{invoiceId}/void-completion` do Payment phục vụ.

## Bối cảnh

Tenancy hiện có mã gọi giữ quyền hủy, nhưng Payment endpoint đã được gỡ cùng module; ca webhook đến trong lúc hủy chưa được nghiệm thu.

## Mục tiêu

Payment cung cấp reserve/finalize/recovery để quyết định cạnh tranh giữa hủy invoice và tiền về.

## Cách triển khai

Viết use case giữ quyền trên payment reference, giữ webhook đến trong lúc pending, finalize theo kết quả Tenancy và job phục hồi khi timeout.

### Trình tự triển khai cho người nhận task

1. Thiết kế reserve theo invoiceId, landlordId và cancellationId; xác thực service token và idempotency. Dùng cùng khóa transaction với phân bổ để đọc collectedAmount hiệu lực: >0 trả INVOICE_HAS_RECEIPTS, bằng 0 ghi trạng thái void_pending.
2. Khi void_pending, webhook vẫn được lưu thành receipt nguồn nhưng chưa tạo ledger entry. Replay cùng cancellationId trả lại reservation; request khác đang chờ nhận INVOICE_PAYMENT_CLOSING.
3. Completion với succeeded=true đóng quyền thu của invoice và chuyển receipt đang chờ sang needs_review; succeeded=false chỉ mở khóa sau khi xác nhận invoice vẫn issued và xử lý lại receipt khớp. Completion lặp cùng kết quả không tạo hiệu ứng mới; kết quả khác bị từ chối.
4. Nếu Tenancy timeout sau reserve hoặc completion, giữ trạng thái pending và cho worker đối chiếu trạng thái/requestId từ Tenancy trước khi quyết định hoàn tất hay mở khóa. Không dùng thời gian giao dịch ngân hàng để quyết định race.
5. Kiểm reserve cạnh tranh với allocation, webhook đến giữa reserve/completion, completion mất response, hai cancellationId và invoice đã có/đã điều chỉnh về 0.

### Ghi chú triển khai (07/12/2026)

- Reserve và completion idempotent theo `(invoiceId, cancellationId)` trên chính hàng `invoice_collection_locks`, không thêm bảng idempotency.
  - Cancellation đã release (`succeeded=false`) không reserve lại được (`IDEMPOTENCY_KEY_REUSED`); Tenancy phải dùng `cancellationId` mới.
  - `landlordId` khác chủ lock thì trả `404 INVOICE_NOT_FOUND`.
- Completion: `CANCELLATION_NOT_RESERVED` khi `cancellationId` không giữ invoice; `VOID_OUTCOME_CONFLICT` khi đã chốt kết quả ngược lại hoặc Tenancy báo invoice không còn `issued` lúc nhận `succeeded=false`.
- Worker phục hồi chạy mỗi 60 giây, xét reservation `void_pending` quá 10 phút và **chỉ đọc trạng thái invoice** từ Tenancy (PM chốt 07/12/2026):
  - Invoice `void` thì worker tự gửi completion `succeeded=true`.
  - Invoice còn `issued` thì worker chỉ log cảnh báo, không mở khóa, vì Tenancy có thể vẫn đang retry.
  - Việc mở khóa thuộc Tenancy: P14-05e/05g phải gửi `succeeded=false`.

## Điều kiện chấp nhận

- [ ] Đã thu >0 thì Payment từ chối reserve.
- [ ] Webhook đến khi giữ quyền được lưu chờ; hủy thất bại thì phân bổ, hủy thành công thì chờ tra soát.
- [ ] Timeout được đối chiếu với Tenancy trước khi mở khóa; request lặp an toàn.

## Kiểm chứng

Chạy test cạnh tranh reserve/webhook/void và ca mất kết nối sau commit.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

