# Kế hoạch giao task Payment Service — Phase 14

## Trạng thái tại lúc chia task

- Payment-Service và cấu hình deploy đã được dựng; **chưa có module nghiệp vụ Payment**. Không coi service đã xử lý thanh toán. Migration sẽ đi cùng từng domain sau khi model của domain đó được review.
- Web đã có mã UI Payment; mã thử nghiệm Tenancy/Identity đã được undo. API docs và infra cần được đối chiếu với từng task; không coi mã sẵn có là bằng chứng nghiệm thu.
- Web đang gọi Payment routes chưa tồn tại; Tenancy hiện chưa gọi Payment khi hủy invoice `issued` sau khi undo mã thử nghiệm. Deploy scaffold không làm hai luồng này hoạt động; cần hoàn tất task backend tương ứng trước khi mở cho người dùng.
- P14-01 chưa có credential/biên bản Test Mode, nên các task phụ thuộc vẫn chờ gate này.

## Ranh giới nghiệp vụ

Áp dụng [P14-D110 đến D112](../decisions.md): Payment sở hữu connection, reference, receipt, ledger và refund; Tenancy sở hữu Invoice; Identity gỡ hoàn toàn account nhận cũ; Web chỉ hiển thị và gửi thao tác. Chỉ SePay Test Mode và Web trong phase này. Không làm giao dịch thật, VA, auto-refund, bù trừ invoice hoặc Mobile.

## Thứ tự và điểm kiểm tra

1. **Gate tích hợp:** P14-01 chứng minh payload/account/QR/HMAC và khóa tương quan webhook–API v2; P14-02 khóa contract.
2. **Domain dữ liệu:** P14-03a là mốc service/deploy đã xong. P14-03b connection → 03c reference; 03d receipt bắt đầu sau 03b và P14-01; 03e ledger → 03f refund. Mỗi domain tự review model, tạo migration và kiểm run/revert/constraint trên PostgreSQL thử; không có migration Payment tổng.
3. **Luồng đầu tiên:** P14-05a cung cấp ngữ cảnh invoice; P14-03g tính sổ và API đọc; P14-04a/b xác minh account; P14-05b cấp QR. Sau đó kiểm QR 3 triệu, trả thiếu 1 triệu, QR mới 2 triệu cùng mã.
4. **Tiền về:** P14-06a → 06b → 06c. Kiểm chữ ký sai, replay đồng thời, hai landlord và giao dịch sai mã trước khi mở P14-05d/e về hủy invoice.
5. **Thao tác bổ sung:** P14-04d/e/f/g gỡ hoàn toàn payoutAccount khỏi Identity/OpenAPI/Web; P14-05a/e/g triển khai mới API nội bộ, phối hợp hủy và phục hồi trạng thái Tenancy. P14-07a/b/c/d và các task Web 04c, 05c, 05f, 07e/f/g theo API tương ứng. Không gộp nhiều thao tác vào một component hoặc một application service lớn.
6. **Event và vận hành:** P14-08b phát event khoản thu, P14-08f phát event điều chỉnh, P14-08e phát event hoàn tiền. P14-08a/c/d kiểm mất webhook, broker tắt, retry và backfill. P14-09 nghiệm thu xuyên Gateway/Payment/Tenancy/Community/Web với hai chủ trọ và hai ngân hàng sandbox.

Danh sách issue, người nhận và phụ thuộc cụ thể nằm tại [tracker](../issues/README.md). Mỗi task con có tối đa một kết quả nghiệp vụ chính và cần PR riêng hoặc một nhánh thay đổi dễ review; nếu vượt khoảng 3 points, người nhận tách tiếp trước khi code.

## Rủi ro cần khóa trước khi giao implementation

| Rủi ro | Cách xử lý |
|---|---|
| Chưa có sandbox credential | P14-01 ghi biên bản PoC, che dữ liệu nhạy cảm; không suy đoán cấu trúc payload. |
| ID webhook và API v2 khác nhau | Chốt khóa tương quan bằng giao dịch thật trên Test Mode trước P14-08a. |
| Migration viết trước model | Mỗi migration thuộc đúng domain đã review, run/revert trên PostgreSQL thử; không giao migration hạ tầng tổng. |
| Web có mã chưa nghiệm thu; Tenancy chưa có luồng Payment sau undo | Web cần review trên contract đã khóa; Tenancy triển khai mới theo P14-05a/e/g. Không đánh dấu Done chỉ vì build qua. |
| Hủy invoice cạnh tranh với webhook | P14-05d/e và P14-06c dùng cùng rule commit order, có test race. |

## Câu hỏi còn mở

- PM cần cấp quyền Test Mode cho owner P14-01; P14-02 đã có owner và tiếp tục hoàn thiện contract.
- Sau PoC cần quyết định khóa tương quan webhook–API v2 và chính sách backfill khi outage dài; nếu không xác minh được, ghi giao dịch mơ hồ vào hàng tra soát.
