# P14-03b — Domain kết nối tài khoản nhận: model và persistence

**Epic:** P14-03
**Trạng thái:** 🔵 In progress — đang dựng entity/persistence theo [payment-data-model](../discovery/payment-data-model.md)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-02
**Bị chặn bởi:** —
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Payment giữ bản cấu hình riêng của tài khoản nhận đã xác minh. Chủ trọ chỉ có một kết nối hiện hành; tài khoản cũ cần tiếp tục theo dõi theo thời hạn đã chốt.

## Mục tiêu

Có model và persistence cho receiving connection, chủ sở hữu, ngân hàng, định danh SePay, môi trường, trạng thái và thời hạn theo dõi. Không đưa logic gọi SePay hay API công khai vào task này.

## Cách triển khai

Định nghĩa quy tắc chuyển trạng thái active sang monitored/closed và ràng buộc chống gán chéo tài khoản. Thiết kế repository và migration của riêng domain kết nối sau khi model được review. Dùng landlordId dạng UUID; không tạo FK sang Identity.

### Trình tự triển khai cho người nhận task

1. Chốt các thuộc tính của connection: landlordId, môi trường sandbox, providerAccountId, bankCode, accountNumber, accountName, trạng thái, thời điểm xác minh, thời điểm đổi và hạn theo dõi. Chỉ lưu dữ liệu đủ cho QR, webhook và audit; API cấu hình chỉ trả account cho landlord sở hữu, còn QR trả thông tin nhận tiền cho actor có quyền xem invoice.
2. Mô tả rõ vòng đời: account mới chỉ thành active sau xác minh; account active cũ chuyển monitored khi đổi; monitored chuyển closed khi mọi hóa đơn liên quan đã đủ hoặc đủ 30 ngày, điều kiện nào đến trước. Closed không được dùng cấp QR hay tự khớp tiền.
3. Định nghĩa các thao tác persistence cần cho P14-04b/P14-06c: đọc active theo landlord, tìm connection theo provider account và môi trường, đổi active trong một transaction, liệt kê account còn theo dõi. Dùng ràng buộc DB để chống hai landlord giữ cùng một account và hai active của một landlord.
4. Review model/ràng buộc trước khi tạo migration của connection. Kiểm migration up/down trên PostgreSQL và hai lệnh đổi account đồng thời; không tạo bảng của reference, receipt hoặc ledger trong task này.

## Điều kiện chấp nhận

- [ ] Một landlord có tối đa một connection active; một provider account không thuộc đồng thời hai landlord.
- [ ] Connection cũ giữ lịch sử và không thể tái gán khi còn theo dõi.
- [ ] Migration up/down và ràng buộc được kiểm bằng hai landlord, hai account trên PostgreSQL.

## Kiểm chứng

Kiểm unique/race khi tạo hoặc đổi connection, migration run/revert và truy vấn theo landlord. API xác minh/đổi account được giao tại P14-04b.

## Bàn giao

PR chỉ chứa model, persistence và migration của connection; ghi kết quả review model và kiểm chứng.
