# P14-03 — Chia domain dữ liệu và sổ thu Payment

**Trạng thái:** 🔵 In progress — 03b–03f dựng song song; 03g chờ 03d/03e/03f merge
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** API owner, BE Lead
**Phụ thuộc:** P14-02
**Bị chặn bởi:** —
**Repo:** Payment-Service
**Quyết định:** P14-D110, P14-D111

## Bối cảnh

Payment Service và cấu hình deploy đã được dựng. Module nghiệp vụ Payment chưa có. Không tạo một migration tổng cho toàn bộ Payment: mô hình dữ liệu và migration được xây, review, chạy và revert trong task của domain sở hữu nó. P14-03a lưu trạng thái phần nền đã hoàn thành và không còn là gate triển khai.

## Ranh giới domain và task

| Domain | Entity/persistence | API hoặc use case | Event |
|---|---|---|---|
| Kết nối tài khoản nhận | P14-03b | P14-04a, P14-04b | Không phát event mới trong phạm vi đã chốt |
| Mã chuyển khoản và lịch sử QR | P14-03c | P14-05b | Không phát event mới |
| Chứng từ tiền vào | P14-03d | P14-06b, P14-07a | P14-08b khi đã phân bổ |
| Bút toán phân bổ và điều chỉnh | P14-03e | P14-03g, P14-06c, P14-07b, P14-07d | P14-08f cho điều chỉnh; P14-08b cho phân bổ |
| Hoàn tiền thừa đã thực hiện ngoài Rentify | P14-03f | P14-07c | P14-08e |
| Số dư suy ra của hóa đơn | Dùng bút toán và refund hiện có | P14-03g | Không có event riêng |

Mỗi task entity chỉ thêm bảng/ràng buộc của domain đó. Task API dùng model đã được review. Event/outbox thuộc task phát event; nếu cần schema hạ tầng, tạo migration cùng task đó. Không giao một task độc lập để dựng toàn bộ database.

## Điều kiện chấp nhận

- [ ] Mỗi domain có model, ràng buộc và migration riêng được kiểm tra trên PostgreSQL; không có FK sang Tenancy.
- [ ] Receipt nguồn chưa phân bổ không tăng số đã thu; hai giao dịch khác nhau cùng số tiền vẫn được giữ riêng.
- [ ] Một receipt chỉ tạo tối đa một phân bổ đầu tiên; webhook/job lặp không cộng tiền lần hai.
- [ ] Hóa đơn 3 triệu nhận 1 + 2 triệu thì đủ, thêm 100 nghìn thì dư 100 nghìn.

## Điểm kiểm tra

Review model và migration từng domain trước khi giao task kế tiếp phụ thuộc vào nó. Sau P14-03e/P14-03g kiểm toán ca trả thiếu, đủ, dư và thao tác đồng thời. Sau P14-08b/P14-08e/P14-08f kiểm outbox và thông báo không lặp.

## Bàn giao

Mỗi task con có PR hoặc thay đổi độc lập dễ review, kèm kết quả migration up/down và kiểm tra nghiệp vụ tương ứng. Không suy luận P14-03 hoàn tất từ việc service chạy được.
