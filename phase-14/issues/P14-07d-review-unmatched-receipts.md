# P14-07d — Tra soát và gắn giao dịch chưa khớp

**Epic:** P14-07  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-06b, P14-03e, P14-03g, P14-05a  
**Bị chặn bởi:** P14-06b, P14-03e, P14-03g, P14-05a chưa hoàn thành
**Repo:** Payment-Service, api-docs  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `GET /payments/receipts/review` và `POST /payments/receipts/{receiptId}/allocations`.

## Bối cảnh

Giao dịch đã vào bank nhưng sai mã hoặc thiếu mã cần chủ tài khoản xử lý mà không được tự cộng trước.

## Mục tiêu

Landlord xem needs_review của mình và gắn một receipt vào invoice issued của mình kèm lý do.

## Cách triển khai

Tách review query và allocate command; kiểm quyền theo connection, lock receipt, ghi audit/ledger, không cho phân bổ lại receipt đã allocated.

### Trình tự triển khai cho người nhận task

1. GET review chỉ lấy receipt needs_review thuộc connection của landlord đăng nhập; locked landlord được đọc, không hiện quarantine chưa xác định chủ. Sắp xếp occurredAt DESC, id DESC với cursor opaque, limit 20 mặc định/tối đa 50.
2. POST allocation nhận receiptId, invoiceId và reason; chỉ landlord active sở hữu cả connection nhận tiền và invoice issued được gắn. Kiểm receipt chưa phân bổ, connection còn thuộc landlord, invoice không void_pending.
3. Trong transaction, khóa receipt và invoice-payment, ghi một allocation bằng toàn bộ amount thực nhận kèm actor/reason/audit. Hai thao tác gắn đồng thời chỉ một thành công; không cho chuyển receipt đã phân bổ sang invoice khác.
4. Sau commit, summary/history thay đổi theo P14-03g và event khoản thu thuộc P14-08b. Dữ liệu sai mã/account vẫn được lưu nguyên gốc để đối soát; API public chỉ trả nội dung đã làm sạch.
5. Kiểm phân trang, landlord B không thấy/gắn receipt A, invoice void, receipt đã allocated, concurrent POST và account chưa xác định chủ.

## Điều kiện chấp nhận

- [ ] Landlord B không thấy hoặc không gắn receipt của landlord A.
- [ ] Invoice void hoặc invoice landlord khác bị từ chối.
- [ ] Hai thao tác đồng thời chỉ một allocation được commit.

## Kiểm chứng

Integration test phân quyền, invoice void và concurrent allocate.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

