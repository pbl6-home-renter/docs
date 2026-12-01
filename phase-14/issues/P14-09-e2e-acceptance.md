# P14-09 — Nghiệm thu Web và SePay Test Mode đầu cuối

**Trạng thái:** ⚪ Blocked — chờ task phụ thuộc
**Người phụ trách:** `baoduong17` (Bảo Dương)
**Người review:** PM, BE Lead, FE Lead
**Ước lượng:** Chưa ước lượng
**Phụ thuộc:** P14-01, P14-04b, P14-04e, P14-04g, P14-05c, P14-05f, P14-06c, P14-07e, P14-07f, P14-07g, P14-08a, P14-08c, P14-08d
**Bị chặn bởi:** P14-01, P14-04b, P14-04e, P14-04g, P14-05c, P14-05f, P14-06c, P14-07e, P14-07f, P14-07g, P14-08a, P14-08c, P14-08d chưa hoàn thành
**Repo:** các repo tham gia Phase 14
**Quyết định:** P14-D110, P14-D111, P14-D112

## Bối cảnh

Từng API chạy riêng chưa chứng minh được tiền giả lập từ đúng tài khoản SePay đã vào đúng hóa đơn và hiển thị nhất quán cho hai vai trò. Phase 14 chỉ hoàn thành khi luồng thật trên Test Mode chạy xuyên Gateway, Payment, Tenancy, Identity, Community và Web.

## Mục tiêu

Có demo và biên bản nghiệm thu tái hiện được, không dùng tiền thật, với hai chủ trọ ở hai ngân hàng thử khác nhau.

## Các bước nghiệm thu

1. Chủ trọ A/B nhập tài khoản SePay Test Mode hợp lệ bằng API Payment; tài khoản sai hoặc đã gán bị từ chối. Phát hành hóa đơn vẫn thành công khi chưa cấu hình tài khoản.
2. Người thuê hoặc chủ trọ mở hóa đơn 3 triệu: QR đúng người hưởng, mã riêng và 3 triệu. Mô phỏng trả 1 triệu; Web của hai bên hiện đã thu 1 triệu/còn 2 triệu. Cấp lại QR giữ mã, đổi số thành 2 triệu; mô phỏng trả 2 triệu → thu đủ.
3. Mô phỏng thêm 100 nghìn bằng QR cũ → thu dư 100 nghìn. Gửi lại webhook nhiều lần không đổi tổng; sai mã, sai tài khoản và hóa đơn `void` vào hàng chờ tra soát.
4. Chủ trọ nhập khoản tiền mặt và phân bổ giao dịch chờ tra soát của chính mình. Chủ trọ khác bị từ chối. Hóa đơn đã có khoản thu không hủy được.
5. Đổi tài khoản nhận; QR mới dùng tài khoản mới, tài khoản cũ được theo dõi đúng giới hạn. Khóa tài khoản không cấp QR mới nhưng tiền qua QR cũ vẫn ghi.
6. Ngắt webhook/broker, phục hồi bằng API v2 và outbox; kiểm tổng tiền, số thông báo, lỗi hiển thị và trạng thái chờ.
7. Ghi khoản thu tay, điều chỉnh giảm về 0 và thử hủy hóa đơn; ghi hoàn tiền thừa ngoài Rentify, kiểm lịch sử và thông báo cho hai bên. Mô phỏng webhook đến trong lúc chờ hủy, cả hai kết quả hủy thành công và thất bại.
8. Kiểm Identity không còn nhận/trả/lưu `payoutAccount`; Web chỉ cấu hình account qua Payment. Gửi yêu cầu hủy với cùng Idempotency-Key, mô phỏng kết quả pending và kiểm GET trạng thái/worker phục hồi.

## Điều kiện chấp nhận

- [ ] Toàn bộ ca trên có kết quả mong đợi và ảnh/log đã che số tài khoản, token, secret.
- [ ] Không có khoản thu của A xuất hiện ở hóa đơn hoặc hàng chờ của B.
- [ ] Web không hướng dẫn dùng app ngân hàng thật cho QR sandbox; trạng thái được cập nhật từ Payment, không cần tenant tự xác nhận.
- [ ] PM, BE Lead và FE Lead ký nhận biên bản; các lỗi còn mở có issue riêng.

## Definition of Done

- [ ] Biên bản demo ghi phiên bản service, dữ liệu thử, bước chạy và kết quả.
- [ ] OpenAPI endpoint đã nghiệm thu được chuyển sang `released` theo quy trình API owner.
