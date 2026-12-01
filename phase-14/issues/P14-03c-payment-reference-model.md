# P14-03c — Domain mã chuyển khoản: model và persistence

**Epic:** P14-03
**Trạng thái:** 🔵 In progress — đang dựng entity/persistence theo [payment-data-model](../discovery/payment-data-model.md)
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** BE Lead, API owner
**Phụ thuộc:** P14-03b, P14-02
**Bị chặn bởi:** —
**Repo:** Payment-Service
**Quyết định:** P14-D111

## Bối cảnh

Mã chuyển khoản của invoice được tạo khi mở QR lần đầu và giữ nguyên. Mỗi lần cấp QR phải lưu cặp mã–connection đã hiển thị để khớp giao dịch về tài khoản cũ.

## Mục tiêu

Có model và persistence cho payment reference và lịch sử QR/account theo invoice; task cấp QR và API nằm ở P14-05b.

## Cách triển khai

Định nghĩa ràng buộc một mã duy nhất cho một invoice, không tái sử dụng giữa invoice, và lưu snapshot connection/amount/thời điểm của QR đã cấp. Tạo migration riêng sau khi model được review. Dùng invoiceId UUID, không tạo FK sang Tenancy.

### Trình tự triển khai cho người nhận task

1. Xác định payment reference theo invoiceId và mã chuyển khoản duy nhất; tách nó khỏi các lần hiển thị QR. Mã được tạo một lần, không thay khi đổi account hoặc số còn thiếu.
2. Mỗi lần cấp QR ghi một bản lịch sử gồm reference, connection đã dùng, số tiền QR, thời điểm cấp và thông tin đủ để chứng minh cặp mã–account đã từng hiển thị. Không dùng lịch sử này như chứng từ tiền vào.
3. Cung cấp thao tác tạo hoặc lấy mã theo invoice và truy vấn các connection từng gắn với mã để matcher dùng về sau. Ràng buộc unique theo invoice/mã và giải quyết hai GET QR đồng thời bằng transaction hoặc unique conflict có kiểm soát.
4. Review model rồi tạo migration của riêng reference/lịch sử QR; kiểm run/revert và ca đổi account, QR cũ, mã trùng trên PostgreSQL.

## Điều kiện chấp nhận

- [ ] Hai lần khởi tạo đồng thời cho một invoice chỉ giữ một mã; hai invoice không trùng mã.
- [ ] Đổi account vẫn giữ mã nhưng lưu được cả cặp cũ và cặp mới.
- [ ] Migration up/down và unique constraint được kiểm trên PostgreSQL.

## Kiểm chứng

Test concurrent create và truy vấn lịch sử theo invoice/account. Chưa gọi SePay hoặc sinh QR trong task này.

## Bàn giao

PR chỉ chứa model, persistence và migration của payment reference; ghi kết quả kiểm chứng.
