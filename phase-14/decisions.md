# Phase 14 — Quyết định

## D110 — Thu tiền hóa đơn bằng SePay Test Mode

**Ngày:** 28/11/2026 (UTC). **Trạng thái:** Đã chốt qua phiên trao đổi nghiệp vụ.

### Phạm vi và nguồn dữ liệu

- Chỉ triển khai trên Web và SePay Test Mode, nghiệm thu với ít nhất hai chủ trọ và hai tài khoản thử thuộc hai ngân hàng khác nhau. Chưa làm giao dịch thật, VA, mobile, hoàn tiền, cọc, phạt hoặc bù trừ hóa đơn.
- Payment giữ **mỗi khoản thực nhận** thành một bản ghi: chuyển khoản SePay hoặc khoản chủ trọ thu ngoài SePay. Tổng khoản đã phân bổ hợp lệ quyết định `đã thu`, `còn thiếu`, `thu đủ` và `thu dư`. Invoice chỉ giữ `pending | issued | void`; không có trạng thái `paid` độc lập.
- Chủ trọ được nhập từng khoản tiền mặt hoặc chuyển khoản ngoài kết nối SePay, gồm phương thức, số thực nhận, thời điểm và ghi chú. Giao dịch vào tài khoản đang kết nối SePay phải đi qua webhook hoặc đối soát, không nhập tay như khoản thu ngoài SePay.

### QR và khớp giao dịch

- Mỗi hóa đơn có một mã thanh toán riêng, duy nhất và giữ nguyên khi cấp lại QR. QR mới lấy số còn thiếu mới nhất. Payment dùng tài khoản thử đã xác thực và URL tạo ảnh VietQR theo tài liệu SePay.
- Chỉ tự phân bổ giao dịch khi **mã thanh toán và tài khoản nhận** cùng khớp. Không bắt buộc tên người chuyển trùng người thuê hoặc số chuyển bằng số trên QR. Ghi toàn bộ số thực nhận, kể cả trả thiếu hoặc thu dư.
- Sai/thiếu mã, sai người hưởng, mơ hồ hoặc chuyển vào hóa đơn đã `void`: lưu giao dịch chờ tra soát, chưa cộng vào số đã thu. Chủ trọ sở hữu tài khoản nhận được gán giao dịch chờ tra soát vào hóa đơn `issued` của mình, phải ghi lý do và lưu audit. Chưa có chức năng chuyển một khoản **đã phân bổ** sang hóa đơn khác.
- Hóa đơn đã có ít nhất một khoản thu hợp lệ thì không được hủy.

### Cấu hình tài khoản và vòng đời kết nối

- Chủ trọ **tự nhập** tài khoản thử trong form hồ sơ hiện có (`PATCH /me`); Web không hiện danh sách để chọn. Identity lưu hồ sơ, Payment lưu **bản cấu hình riêng** gồm chủ trọ, ngân hàng, số tài khoản, định danh SePay, môi trường và trạng thái.
- Payment so với danh sách tài khoản SePay Test Mode, kiểm tra chưa gán cho chủ trọ khác và ngân hàng không bắt buộc VA. Sai hoặc không hỗ trợ thì báo lỗi; chỉ bật QR sau khi hai service đồng bộ thành công.
- Khi đổi tài khoản, QR mới dùng tài khoản mới. Payment tiếp tục theo dõi tài khoản cũ đến khi mọi hóa đơn liên quan thu đủ **hoặc** hết 30 ngày từ lúc đổi, điều nào đến trước. Trong thời gian theo dõi không gán tài khoản cũ cho chủ trọ khác.

### Webhook và trải nghiệm

- Payment xác thực HMAC trên raw body và timestamp; lưu bền vững giao dịch nguồn trước khi phản hồi thành công cho SePay. Webhook gửi lặp và job đối soát API v2 không được cộng tiền hai lần.
- Người thuê không phải bấm “Tôi đã chuyển tiền”. Mỗi khoản hợp lệ thông báo cho chủ trọ và người thuê có tài khoản; chủ trọ có thể chia sẻ QR ngoài app cho người thuê chưa có tài khoản.
- Khi SePay tạm lỗi, QR vẫn hiện và Web báo việc xác nhận có thể chậm. Tài khoản bị khóa không được cấp QR mới; khoản tiền về qua QR đã cấp vẫn được ghi nhận.

**Quan hệ với quyết định cũ:** Mở lại phạm vi Payment được hoãn tại P6-D61/P11-D93 cho riêng sandbox này. P13-D104 và task P13-07 phải đổi từ “đánh dấu paid” sang “ghi khoản thu ngoài SePay”. Giữ nguyên nguyên tắc tổng Payment của P1-D39.

## Điều kiện mở triển khai

[P14-01](issues/P14-01-sepay-test-mode-gate.md) phải xác minh quyền Test Mode, hai tài khoản thử phù hợp, QR mô phỏng, webhook HMAC qua Gateway và cách đối chiếu định danh giao dịch giữa webhook với API v2. Không dùng tài khoản hay tiền thật.

## D111 — Tách domain Payment và chốt sổ thu

**Ngày:** 28/11/2026 (UTC). **Trạng thái:** Đã chốt qua phiên trao đổi nghiệp vụ. Quyết định này thay các phần tương ứng của P14-D110 về nơi lưu tài khoản nhận tiền, thời điểm tạo mã QR, hủy hóa đơn và hoàn tiền.

- Payment là chủ sở hữu duy nhất của cấu hình tài khoản nhận tiền. Chủ trọ nhập tài khoản thử trên Web qua API Payment; Payment xác minh với SePay Test Mode. Mỗi chủ trọ có một tài khoản hiện hành; không hiển thị danh sách tài khoản SePay để chọn. Không chuyển dữ liệu `payoutAccount` cũ từ Identity. Web ngừng ghi tài khoản nhận qua `PATCH /me`; Identity ngừng cung cấp trường này cho luồng thanh toán mới.
- Mã chuyển khoản riêng của hóa đơn được tạo khi mở QR lần đầu, không tạo intent theo mỗi lần xem. Khi đổi tài khoản, QR mở lại trỏ tới tài khoản mới và số còn thiếu mới nhất, còn mã giữ nguyên. Payment lưu lịch sử cặp mã–tài khoản đã xuất hiện trên QR. Tài khoản cũ được theo dõi đến khi toàn bộ hóa đơn liên quan thu đủ hoặc hết 30 ngày kể từ lúc đổi, tùy điều kiện nào tới trước; không tái gán tài khoản thử cho chủ trọ khác.
- Payment tách bản ghi nguồn tiền vào (`money_receipts`) khỏi bút toán phân bổ (`receipt_ledger_entries`). Webhook và khoản thu ngoài SePay đều có bản ghi nguồn; mỗi nguồn chỉ gắn tối đa một hóa đơn trong phase này. Bút toán điều chỉnh có dấu chỉ áp dụng cho nguồn thu nhập tay; không sửa bản ghi nguồn hay bút toán cũ. Điều chỉnh không làm số hiệu lực của một khoản thu âm. Khoản thu SePay đã phân bổ không được chuyển sang hóa đơn khác ở bản đầu.
- Chủ trọ có thể khai báo đã hoàn **tiền thừa** ngoài Rentify; Payment lưu bản ghi hoàn riêng, tối đa phần vượt tổng hóa đơn, với người thực hiện, thời điểm và lý do/chứng từ. Rentify không thực hiện lệnh chuyển tiền. Khoản tiền vào SePay giữ nguyên để đối soát; hoàn tiền không làm phần đã thu để trả hóa đơn giảm xuống. Cả chủ trọ và người thuê liên kết với hóa đơn được thông báo.
- Tổng hóa đơn `issued` chỉ đọc từ Tenancy và không đổi. Payment cung cấp tóm tắt số đã thu/còn thiếu/thừa; `paid` chỉ là trạng thái suy ra. Web gọi Tenancy và Payment riêng cho trang hóa đơn. Payment dùng UUID hóa đơn xuyên service, không có khóa ngoại xuyên database.
- Hủy hóa đơn `issued` phải giữ quyền xử lý bên Payment trước khi Tenancy ghi `void`. Payment từ chối giữ quyền nếu số thu hiệu lực lớn hơn 0. Webhook đến trong lúc giữ quyền được lưu nhưng chưa phân bổ. Nếu hủy thất bại, hóa đơn vẫn `issued` và giao dịch khớp, Payment tự phân bổ lại. Quyết định cạnh tranh theo thứ tự commit của hệ thống, không theo thời gian giao dịch ngân hàng. Payment không khả dụng thì Tenancy không hủy. Nếu kết quả hủy chưa xác định, Web hiển thị đang xử lý và truy vấn trạng thái yêu cầu hủy; tác vụ phục hồi đối chiếu hai service trước khi kết thúc.
- Không có nút người thuê xác nhận đã chuyển khoản. Tài khoản bị khóa không được cấp QR mới, nhưng tiền qua QR cũ vẫn được ghi nhận. Khi SePay tạm lỗi, QR còn hiển thị với cảnh báo xác nhận có thể chậm; job đối soát khôi phục webhook bị lỡ.

## D112 — Gỡ hoàn toàn tài khoản nhận tiền khỏi Identity

**Ngày:** 29/11/2026. **Trạng thái:** PM chốt. Quyết định này thay phần P14-D111 cho phép giữ `payoutAccount` cũ trong Identity.

- Payment là nơi duy nhất tạo, xác minh, lưu và trả tài khoản nhận tiền. Identity xóa `payoutAccount` khỏi request/response hồ sơ và admin, command/query, landlord profile domain, persistence, validation và event `landlord.payout_account_updated`; không giữ trường deprecated/legacy.
- Xóa schema lưu tài khoản nhận của Identity bằng migration mới, không sửa migration lịch sử và không chuyển dữ liệu cũ sang Payment. Migration down chỉ khôi phục cấu trúc nếu cần rollback, không khôi phục dữ liệu tài khoản đã xóa; việc triển khai phải ghi rõ tác động dữ liệu này.
- OpenAPI và Web xóa hoàn toàn các trường, type, form và màn hiển thị account của Identity. Form tài khoản nhận của Payment tiếp tục dùng API Payment. Trường `refundPayoutAccount` trong nghiệp vụ quyết toán cọc là dữ liệu của luồng khác, không thuộc phạm vi xóa này.
- Mã Tenancy đã thử trước đó được undo. P14-05a/P14-05e/P14-05g là các task triển khai mới theo P14-02, không coi code chưa commit là đầu vào đã hoàn thành.

## D113 — Không phát hành hóa đơn 0đ; summary tính như nhau cho mọi trạng thái

**Ngày:** 03/12/2026 (UTC). **Trạng thái:** PM chốt trong phiên lập kế hoạch P14-03g.

- Tenancy vẫn **sinh** được hóa đơn `pending` có tổng 0đ để chủ trọ thấy và sửa cấu hình, nhưng **chặn phát hành** khi `totalAmount = 0`. Hóa đơn không có dòng giảm giá, nên 0đ chỉ xảy ra khi tiền phòng 0 và không phát sinh dịch vụ, tức là cấu hình sai. Lý do chính: VietQR số tiền 0 thường cho người chuyển tự nhập số tiền, nên hóa đơn 0đ không được tới bước cấp QR. Triển khai ở [P14-11](issues/P14-11-tenancy-block-zero-invoice.md).
- Payment vẫn tính an toàn cho hóa đơn 0đ đã lỡ phát hành: xét `collected >= total` trước, nên 0đ được coi là `paid`. P14-05b không cấp QR khi `remaining = 0`.
- Summary/history của Payment tính **như nhau cho mọi trạng thái Tenancy** (`pending`, `issued`, `void`, `paid` cũ), không trả lỗi theo trạng thái. Số liệu luôn đúng với sổ Payment. Web dựa vào `invoiceStatus` để hiển thị: `pending` và `void` ẩn khối thu tiền, `void` hiện "Đã hủy". `paid` cũ (mark-paid P13) không có bút toán nên Payment báo `unpaid`; trạng thái này biến mất sau P14-10.
