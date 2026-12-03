# P14-03g — Tính số dư và API đọc thu tiền hóa đơn

**Epic:** P14-03
**Trạng thái:** 🔵 In progress — phụ thuộc đã xong; áp dụng P14-D113 (0đ là `paid`, tính như nhau mọi trạng thái)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, API owner, FE Lead
**Phụ thuộc:** P14-03d, P14-03e, P14-03f, P14-05a
**Bị chặn bởi:** —
**Repo:** Payment-Service, api-docs
**Quyết định:** P14-D111

**API đã thiết kế (P14-02, qua Gateway `/api/v1`):** `GET /payments/invoices/{invoiceId}/summary` và `GET /payments/invoices/{invoiceId}/history`.

## Bối cảnh

Tenancy giữ tổng tiền và trạng thái invoice; Payment tính số đã phân bổ, còn thiếu, dư chưa hoàn và lịch sử. Web cần API đọc mà không thêm trạng thái paid độc lập ở Invoice.

## Mục tiêu

Có calculator và GET summary/history theo contract P14-02, phân trang cursor ổn định và kiểm quyền qua Tenancy.

## Cách triển khai

Tính collected từ ledger hiệu lực, refunded từ refund, remaining=max(total-collected,0), excess=max(collected-total-refunded,0). Trả collectionStatus unpaid/partial/paid theo collected so với total. History sắp xếp mới nhất trước, không lộ raw webhook.

### Trình tự triển khai cho người nhận task

1. Nhận invoice context đáng tin từ P14-05a; chỉ dùng totalAmount/status/landlordId của Tenancy, không dùng giá trị từ client. Kiểm quyền đọc landlord/tenant; tài khoản bị khóa vẫn đọc được, người ngoài nhận 404.
2. Tính collected từ bút toán phân bổ và adjustment hiệu lực; receipt needs_review không tham gia. Tính remaining, excess, refunded và collectionStatus theo P14-02, dùng số nguyên VND trong tính toán và chuỗi ở response.
3. Triển khai GET summary với envelope/error code đã chốt. Không ghi ngược paid vào Tenancy. Nếu Tenancy không khả dụng, trả DEPENDENCY_UNAVAILABLE thay vì tính từ snapshot không chắc chắn.
4. Triển khai GET history gồm receipt, adjustment và refund; sắp xếp occurredAt DESC, id DESC, cursor opaque, limit mặc định 20/tối đa 50. Trả items/nextCursor, không lộ raw webhook hoặc token.
5. Kiểm calculator và API bằng invoice 3 triệu thu 1+2 triệu, thu dư 100 nghìn, refund 100 nghìn, adjustment âm, cursor nhiều bản ghi cùng thời điểm và actor không có quyền.

## Điều kiện chấp nhận

- [ ] Invoice 3 triệu thu 1 rồi 2 triệu trả partial rồi paid; thêm 100 nghìn hiện dư 100 nghìn.
- [ ] Refund 100 nghìn đưa dư chưa hoàn về 0 nhưng vẫn paid; receipt chưa phân bổ không tăng collected.
- [ ] Landlord/tenant hợp lệ xem được; người ngoài nhận 404; cursor không lặp hoặc bỏ sót khi phân trang.

## Kiểm chứng

Unit test calculator và integration test GET summary/history với nhiều bút toán cùng thời điểm, refund và invoice thuộc landlord khác.

## Bàn giao

PR giới hạn ở query/API đọc; đối chiếu response với P14-02 và ghi kết quả kiểm chứng.
