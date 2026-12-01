# P14-07a — Ghi khoản thu ngoài SePay

**Epic:** P14-07  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03d, P14-03e, P14-03g, P14-05a  
**Bị chặn bởi:** P14-03d, P14-03e, P14-03g, P14-05a chưa hoàn thành
**Repo:** Payment-Service, api-docs  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `POST /payments/invoices/{invoiceId}/manual-receipts`.

## Bối cảnh

Chủ trọ có thể thu tiền mặt hoặc chuyển khoản vào tài khoản không kết nối SePay; đây là khoản thực nhận, không phải lệnh đánh dấu paid.

## Mục tiêu

API tạo từng receipt ngoài SePay và allocation tương ứng theo số thực nhận.

## Cách triển khai

Tách DTO/controller/use case; kiểm landlord, invoice issued, số VND dương, phương thức, thời điểm, ghi chú và idempotency key. Với external_transfer, yêu cầu xác nhận khoản này ở ngoài account SePay đang kết nối.

### Trình tự triển khai cho người nhận task

1. POST nhận invoiceId, amount nguyên VND dương, method=cash|external_transfer, occurredAt, note và UUID Idempotency-Key. Lấy landlordId từ auth và Tenancy context; chỉ landlord active của invoice issued được ghi.
2. Với external_transfer, bắt buộc acknowledgedOutsideSepay=true. Không yêu cầu bankCode/accountNumber và không tự kết luận khoản này khác webhook chỉ dựa vào amount/thời gian; UI phải cho landlord xác nhận giao dịch nằm ngoài account SePay đang kết nối.
3. Trong một transaction, lưu receipt nguồn tay, ledger allocation vào invoice và kết quả idempotency. Cùng key + cùng payload trả kết quả cũ; cùng key + payload khác trả IDEMPOTENCY_KEY_REUSED. Không sửa InvoiceStatus bên Tenancy.
4. Chặn ghi khi invoice void, chưa issued, void_pending hoặc actor locked; lỗi Tenancy không tạo receipt nửa chừng. Nếu webhook về sau phản ánh cùng tiền mà landlord khai nhầm, sửa bằng P14-07b có audit, không tự xóa receipt.
5. Kiểm 1 triệu cash + 2 triệu external_transfer, thiếu acknowledgement, hai request đồng thời cùng key, landlord khác và GET summary/history sau commit.

## Điều kiện chấp nhận

- [ ] Ghi 1 triệu cash và 2 triệu external_transfer cho invoice 3 triệu tạo hai dòng, tổng đủ.
- [ ] Retry cùng key không cộng lại; key cũ với payload khác bị từ chối.
- [ ] Landlord khác, invoice void hoặc external_transfer thiếu xác nhận ngoài SePay bị từ chối; API không tự nhận diện giao dịch trùng webhook chỉ bằng số tiền/thời gian.

## Kiểm chứng

Integration test quyền, idempotency và GET summary/history sau hai lần ghi.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

