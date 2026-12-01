# P14-03a — Nền Payment Service và deploy (đã triển khai)

**Epic:** P14-03
**Trạng thái:** ✅ Done theo xác nhận của PM; không giao triển khai lại
**Người phụ trách:** Đã triển khai trước khi chia lại task
**Người review:** BE Lead kiểm tra khi tích hợp domain đầu tiên
**Phụ thuộc:** —
**Repo:** Payment-Service, infra

## Kết quả đã có

Payment Service đã được dựng và cấu hình deploy. Đây là mốc hiện trạng, không phải task tạo module Payment, bảng nghiệp vụ hay migration hạ tầng độc lập. Việc khởi động và kết nối database của từng domain được kiểm khi triển khai domain đó.

## Kiểm tra khi tích hợp

- [ ] Domain đầu tiên khởi động được trong môi trường nội bộ và kết nối PostgreSQL theo cấu hình hiện có.
- [ ] Build, health và deploy vẫn hoạt động sau khi thêm module nghiệp vụ.
- [ ] Không đưa credential SePay vào repo.

Nếu kiểm tra phát hiện lỗi ở phần nền, tạo task sửa riêng với lỗi cụ thể; không mở lại task dựng service/deploy.
