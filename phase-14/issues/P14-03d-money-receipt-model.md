# P14-03d — Domain chứng từ tiền vào: model và persistence

**Epic:** P14-03
**Trạng thái:** 🔵 In progress — đang dựng entity/persistence theo [payment-data-model](../discovery/payment-data-model.md)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-03b, P14-02, P14-01
**Bị chặn bởi:** —
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Chứng từ nguồn tiền vào khác bút toán phân bổ. SePay webhook, API v2 và khoản chủ trọ nhập ngoài SePay có thể tạo nguồn; nguồn chưa khớp vẫn phải được giữ mà không tăng số đã thu.

## Mục tiêu

Có model và persistence cho money receipt, nguồn, định danh giao dịch, account nhận, số tiền nguyên VND, thời điểm, trạng thái tra soát và dữ liệu audit tối thiểu.

## Cách triển khai

Chốt khóa chống trùng từ P14-01 cho giao dịch SePay; hỗ trợ idempotency key cho khoản nhập tay. Tạo ràng buộc DB và migration riêng sau khi model được review. Không tự gán invoice hoặc ghi ledger trong task này.

### Trình tự triển khai cho người nhận task

1. Tách nguồn receipt SePay và nguồn nhập tay trong model. Ghi amount nguyên VND dương, occurredAt, source, provider transaction identity hoặc idempotency key, landlord/connection khi xác định được, trạng thái và dữ liệu audit tối thiểu. Không gắn receipt vào invoice chỉ vì nội dung chuyển khoản có mã.
2. Chốt khóa nguồn chung giữa webhook và API v2 bằng kết quả P14-01; unique constraint phải chống cả replay lẫn ingest đồng thời. Nếu thiếu khóa đáng tin hoặc account chưa rõ chủ, lưu trạng thái quarantine/needs_review mà không tự cộng tiền.
3. Định nghĩa thao tác insert-once, đọc theo source key, liệt kê receipt chờ tra soát và chuyển trạng thái sau khi đã phân bổ. Dữ liệu nhạy cảm/raw provider payload chỉ ở nơi nội bộ cần thiết, không nằm trong response public.
4. Review model rồi tạo migration của riêng receipt và idempotency record liên quan. Kiểm run/revert, hai giao dịch cùng amount khác ID, hai request cùng ID và receipt tay được nhập lại cùng key.

## Điều kiện chấp nhận

- [ ] Cùng giao dịch nguồn từ webhook và API v2 không tạo hai receipt; hai giao dịch khác nhau cùng số tiền tạo hai receipt.
- [ ] Receipt chưa phân bổ được giữ để tra soát nhưng không tăng tổng đã thu.
- [ ] Migration up/down và kiểm thử insert trùng/đồng thời đạt trên PostgreSQL.

## Kiểm chứng

Test unique source key, unknown account, và receipt nhập tay; xử lý webhook/API thuộc P14-06b và P14-07a.

## Bàn giao

PR chỉ chứa model, persistence và migration của receipt; ghi kết quả kiểm chứng.
