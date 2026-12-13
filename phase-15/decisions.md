# Phase 15 — Quyết định

## D114 — Phạm vi chặng cuối: feature bắt buộc và mục cắt

**Ngày:** 04/12/2026. **Trạng thái:** 🟡 Đề xuất, chờ PM/leader chốt.

### Làm

- **Thống kê doanh thu và công nợ của chủ trọ** trên Web (P15-01, P15-02).
  - *Doanh thu* của một kỳ = tổng số tiền **đã thu hiệu lực** (đã phân bổ, trừ phần hoàn tiền thừa) của các hóa đơn `issued` thuộc kỳ đó.
  - *Công nợ* = tổng **còn thiếu** của các hóa đơn `issued`.
  - Hóa đơn `pending` và `void` không được tính.
  - Các số liệu này dùng đúng bộ tính của Payment (`invoice-collection.calculator`), không tính lại theo cách khác.
- **Merge mobile `develop → main` và nghiệm thu APK** (P15-05). Đây là điều kiện bắt buộc cho đầu ra "1 App".
- **Tìm phòng theo bản đồ** (P15-06, P15-07). Dùng tọa độ của tòa (phòng lấy vị trí theo tòa); không thêm tọa độ riêng cho từng phòng.
- **Manual E2E test** toàn hệ thống (P15-08) là cổng nghiệm thu cuối: 100% case P1 đã chạy và không còn bug Critical đang mở.

### Cắt (ghi lại để trả lời khi giảng viên hỏi)

| Hạng mục | Lý do |
|---|---|
| AI Matchmaking (D28, Stretch) | Requirement ghi rõ là Stretch. Roommate cơ bản (P10-25/26) đã đủ luồng nghiệp vụ. |
| Thanh toán trên mobile | P14-D110 chỉ triển khai trên Web |
| Khiếu nại/báo cáo trên mobile (P13-19) | Đã có trên Web; mobile đang bị chặn từ trước |
| "Chi phí" trong thống kê | Hệ thống chưa có nguồn dữ liệu chi phí. Thêm vào sẽ thành một feature nhập liệu mới. |
| Test hiệu năng (P12-09 nghiên cứu) | Không thuộc tiêu chí nghiệm thu; dồn thời gian cho E2E |

## D115 — AI Auto-Description

**Ngày:** 04/12/2026. **Trạng thái:** 🟡 Đề xuất, chờ PM/leader chọn phương án.

Requirement §2 ghi Auto-Description là AI ở mức **MVP**, môn học cũng khuyến khích có AI, nhưng hiện chưa có dòng code nào. Có hai phương án:

- **A — Làm bản nhỏ (đề xuất):**
  - Chủ trọ nhập vài từ khóa; Tenancy gọi LLM qua một port/adapter, provider và key cấu hình bằng env, để sinh đoạn mô tả phòng.
  - LLM lỗi hoặc không có key thì dùng mẫu câu rule-based.
  - Kết quả **chỉ là gợi ý điền vào form**: chủ trọ sửa rồi mới lưu, hệ thống không tự lưu.
  - Không dựng service AI riêng.
  - Task tương ứng: P15-03, P15-04.
- **B — Cắt:** ghi vào D114 rằng Auto-Description không làm, và chuẩn bị câu trả lời khi bị hỏi về AI.

Ràng buộc khi chọn A:
- Không gửi dữ liệu cá nhân (tên, SĐT, email) cho LLM.
- Đặt timeout và giới hạn số lần gọi theo chủ trọ.
- Key nằm trong secret của deploy, không commit.
