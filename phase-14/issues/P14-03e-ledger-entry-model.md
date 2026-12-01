# P14-03e — Domain phân bổ và điều chỉnh: model và persistence

**Epic:** P14-03
**Trạng thái:** 🔵 In progress — đang dựng entity/persistence theo [payment-data-model](../discovery/payment-data-model.md)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-03c, P14-03d
**Bị chặn bởi:** —
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Receipt nguồn có thể chờ tra soát. Chỉ bút toán phân bổ hợp lệ mới cộng vào hóa đơn; điều chỉnh khoản thu tay phải thêm bút toán có dấu thay vì sửa lịch sử.

## Mục tiêu

Có model và persistence cho allocation/ledger entry, trạng thái giữ quyền hủy invoice, bút toán điều chỉnh và audit liên quan. Không triển khai API phân bổ hay hủy hóa đơn trong task này.

## Cách triển khai

Thiết kế ràng buộc một receipt chỉ gắn tối đa một invoice, khóa transaction khi phân bổ và không cho hiệu lực của receipt tay âm. Tạo migration riêng sau khi model được review. Tham chiếu invoice bằng UUID, không FK sang Tenancy.

### Trình tự triển khai cho người nhận task

1. Xác định bút toán phân bổ đầu tiên của receipt vào đúng một invoice, tách khỏi receipt nguồn. Lưu invoiceId, receiptId, amount hiệu lực, actor/source, thời điểm và lý do nếu phân bổ thủ công; không sửa bút toán đã ghi.
2. Xác định bút toán điều chỉnh có dấu cho receipt nhập tay, liên kết với receipt và invoice đã phân bổ. Tổng hiệu lực của một receipt không được âm; receipt SePay không có adjustment ở Phase 14.
3. Định nghĩa trạng thái/khóa giữ quyền hủy theo invoice để P14-05d có thể chặn allocation mới, đồng thời vẫn lưu receipt webhook. Cùng một ranh giới transaction phải quyết định thứ tự giữa reserve hủy và ghi bút toán.
4. Thiết kế truy vấn tổng các bút toán hiệu lực theo invoice cho P14-03g; unique/lock ở DB phải chặn hai allocation đầu tiên hoặc hai adjustment vượt giới hạn khi chạy đồng thời. Review model rồi tạo migration riêng cho ledger/adjustment và kiểm run/revert.

## Điều kiện chấp nhận

- [ ] Receipt chưa phân bổ không có bút toán làm tăng số đã thu.
- [ ] Hai lệnh phân bổ đồng thời của cùng receipt chỉ có một kết quả hợp lệ.
- [ ] Điều chỉnh âm vượt số hiệu lực bị từ chối; lịch sử bút toán cũ bất biến.
- [ ] Migration up/down và kiểm constraint/race đạt trên PostgreSQL.

## Kiểm chứng

Test phân bổ lặp, hai invoice cạnh tranh, điều chỉnh âm và quyền hủy đang giữ. API/use case được giao tại P14-06c, P14-07b, P14-07d và P14-05d.

## Bàn giao

PR chỉ chứa model, persistence và migration của ledger/adjustment; ghi kết quả kiểm chứng.
