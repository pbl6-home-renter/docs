# P14-04b — Tạo API xác minh và đổi tài khoản nhận

**Epic:** P14-04  
**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `leminhkhai345` (Lê Minh Khai)
**Người review:** BE Lead / FE Lead theo repo  
**Ước lượng:** Chưa ước lượng  
**Phụ thuộc:** P14-03b, P14-04a  
**Bị chặn bởi:** P14-03b, P14-04a chưa hoàn thành
**Repo:** Payment-Service, api-docs  
**Quyết định:** P14-D110, P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `GET /payments/receiving-account` và `PUT /payments/receiving-account`.

## Bối cảnh

Chủ trọ nhập account thử; Payment là nguồn dữ liệu duy nhất và chỉ account được xác minh mới bật QR.

## Mục tiêu

GET/PUT receiving-account có quyền landlord, lưu một connection hiện hành và lịch sử theo dõi account cũ.

## Cách triển khai

Tách controller, DTO, use case và repository; xử lý đổi tài khoản theo cửa sổ đã chốt tại D111, khóa cạnh tranh khi hai request cấu hình đồng thời.

### Trình tự triển khai cho người nhận task

1. GET lấy landlordId từ auth, đọc connection active của chính chủ và trả DTO hoặc data:null; locked landlord vẫn được đọc. PUT chỉ nhận bankCode/accountNumber từ body, actor phải là landlord active.
2. PUT gọi adapter P14-04a để đối chiếu account thật trong sandbox và điều kiện không cần VA; kiểm provider account chưa được gán cho landlord khác. Nếu SePay lỗi/sai dữ liệu, trả mã lỗi contract và giữ nguyên connection cũ.
3. Trong một transaction, khóa cấu hình theo landlord, đổi connection active cũ sang monitored, lưu connection mới đã xác minh và hạn theo dõi của account cũ. Hai PUT đồng thời không được tạo hai active; cùng account đang active có hành vi lặp an toàn.
4. Đảm bảo QR sau đổi chỉ lấy active mới; account monitored vẫn có thể nhận webhook đến khi đủ điều kiện đóng theo P14-D111. Không đồng bộ Identity payoutAccount.
5. Đối chiếu response/error với P14-02; test hai landlord cùng chọn một account, timeout giữa xác minh và commit, locked actor, GET không lộ account người khác.

## Điều kiện chấp nhận

- [ ] Account sai, VA-only hoặc đã gán landlord khác bị từ chối; dữ liệu cũ không bị thay khi SePay lỗi.
- [ ] Đổi account làm QR sau này dùng account mới; account cũ theo dõi đến khi đủ điều kiện hoặc hết 30 ngày.
- [ ] Locked landlord không đổi account; GET chỉ thấy account của chính mình.

## Kiểm chứng

Integration test hai landlord/hai account và concurrent PUT; đối chiếu OpenAPI.


## Bàn giao

PR chỉ chứa phạm vi task này; ghi link test/biên bản, cập nhật OpenAPI nếu đổi contract và đánh dấu trạng thái sau review.

