# Phase 14 — Thanh toán hóa đơn qua SePay Test Mode

**Trạng thái:** Nghiệp vụ chốt tại [P14-D110 đến D112](decisions.md). Payment Service và cấu hình deploy đã được dựng; module nghiệp vụ chưa được triển khai. Model và migration được giao theo từng domain con ở P14-03. Mã thử nghiệm Tenancy/Identity đã được undo; Tenancy cần triển khai mới và Identity cần gỡ hoàn toàn `payoutAccount` theo các task con.

## Mục tiêu

Người thuê xem mã VietQR theo hóa đơn trên Web; SePay Test Mode mô phỏng chuyển khoản và gửi webhook để Rentify tự ghi số tiền thực nhận. Chủ trọ xem khoản đã thu, nhập tiền thu ngoài SePay và xử lý giao dịch chưa khớp. Nghiệm thu với ít nhất hai chủ trọ dùng hai tài khoản thử thuộc hai ngân hàng khác nhau.

## Phạm vi

- Payment Service sở hữu sổ khoản thu, cấu hình tài khoản nhận tiền, giao dịch nguồn và trạng thái tra soát. Tenancy sở hữu vòng đời, tổng tiền và quyền truy cập hóa đơn. Web cấu hình tài khoản qua API Payment; `PATCH /me` không còn là luồng cấu hình thanh toán.
- Chỉ dùng tài khoản ngân hàng giả lập trong SePay Test Mode. Chỉ hỗ trợ ngân hàng tạo QR bằng tài khoản chính, chưa dùng VA.
- Web là kênh triển khai đầu tiên. Mobile, giao dịch tiền thật, chuyển tiền hoàn tự động, bù trừ hóa đơn, quyết toán cọc, quá hạn và phạt nằm ngoài phase này. Chủ trọ được khai báo khoản đã hoàn tiền thừa ngoài Rentify.
- Hóa đơn vẫn phát hành được khi chưa có tài khoản SePay hợp lệ; khi đó không có QR tự động.

## Thứ tự thực hiện

1. [P14-01](issues/P14-01-sepay-test-mode-gate.md): kiểm chứng hai tài khoản thử, QR, HMAC webhook và API đối soát trên workspace của nhóm.
2. [P14-02](issues/P14-02-payment-contracts.md): chốt [hợp đồng Payment v1](discovery/payment-contract-v1.md), API và thay đổi P13-D104/P13-07.
3. [P14-03 đến P14-06](issues/README.md): dựng từng domain dữ liệu cùng migration của domain đó, sau đó triển khai API tài khoản, QR và webhook theo phụ thuộc.
4. [P14-07 đến P14-09](issues/README.md): nhập khoản thu ngoài SePay, tra soát, thông báo và nghiệm thu đầu cuối.

Xem [quyết định](decisions.md), [kế hoạch giao task](discovery/payment-implementation-plan.md), [tracker](issues/README.md) và [ghi chú nghiên cứu](discovery/payment-domain-questions.md).
