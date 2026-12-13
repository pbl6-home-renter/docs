# P14-05g — API trạng thái và phục hồi yêu cầu hủy hóa đơn

**Epic:** P14-05
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead, API owner
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-05d, P14-05e
**Bị chặn bởi:** P14-05d, P14-05e chưa hoàn thành
**Repo:** Tenancy-Service
**Quyết định:** P14-D111, P14-D112

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `GET /invoices/{invoiceId}/cancel-requests/{requestId}`; retry `POST /invoices/{invoiceId}/cancel-invoice` dùng lại cùng `Idempotency-Key`.

## Bối cảnh

Kết quả gọi Payment và commit Tenancy có thể không rõ khi timeout hoặc mất response. Mã thử nghiệm trước đó đã được undo; trạng thái pending cần có API và tác vụ phục hồi thực sự.

## Mục tiêu

Web truy vấn được kết quả cuối của requestId; reservation ở Payment không bị mở khóa sai hoặc giữ vô hạn khi kết quả hủy chưa rõ.

## Cách triển khai

1. Triển khai GET /invoices/{invoiceId}/cancel-requests/{requestId} theo P14-02, chỉ landlord sở hữu invoice đọc được; trả pending|succeeded|failed, invoiceStatus và failureCode khi có. Request không tồn tại trả 404.
2. Lưu operation bền vững với cùng UUID Idempotency-Key từ POST. Retry POST cùng key đọc trạng thái đã lưu; không tự tạo cancellationId mới hoặc lặp lại hiệu ứng đã commit.
3. Worker chọn operation pending, đọc trạng thái Invoice đã commit và đối chiếu Payment reservation bằng cùng requestId. Chỉ gửi completion=true khi Invoice thực sự void; completion=false khi chắc chắn vẫn issued; trường hợp còn mơ hồ giữ pending và thử lại có giới hạn.
4. Khi hai service thống nhất, chốt operation succeeded/failed và cho GET trả kết quả cuối. Không suy ra kết quả từ timeout đơn thuần; log correlation ID để tra sự cố.
5. Kiểm mất response trước/sau commit, Payment tạm ngừng rồi chạy lại, worker chạy lặp/đồng thời, actor không có quyền và Web poll nhiều lần.

> **Lưu ý từ P14-05d:** Payment chỉ tự hoàn tất reservation khi invoice đã `void`, không bao giờ tự mở khóa invoice còn `issued`. Worker Tenancy **bắt buộc** gửi `void-completion` với `succeeded=false` khi operation `failed`; nếu không, invoice bị giữ `void_pending` và không phân bổ được tiền mới. Cancellation đã release không reserve lại được; yêu cầu hủy mới phải dùng `cancellationId` mới.

## Điều kiện chấp nhận

- [ ] GET trả trạng thái thật theo requestId, không báo succeeded khi Payment/Tenancy còn mơ hồ.
- [ ] Retry POST/worker cùng requestId không tạo reservation hoặc void lần hai.
- [ ] Reservation pending được kết thúc sau khi hai service xác nhận cùng kết quả; lỗi tạm thời còn khả năng retry.

## Kiểm chứng

Integration test các điểm lỗi liên service và quyền GET; chạy kịch bản Payment tắt rồi bật lại, kiểm operation đi từ pending về trạng thái cuối.

## Bàn giao

PR riêng cho status/recovery, kèm biên bản các ca timeout và đối chiếu P14-02; không chỉ mock response 202.
