# P15-02 — Web: biểu đồ doanh thu và bảng công nợ trên dashboard chủ trọ

**Trạng thái:** ⚪ Blocked, chờ contract của P15-01
**Người phụ trách:** PM giao (FE)
**Người review:** PM/leader
**Ước lượng:** 2 points
**Phụ thuộc:** P15-01 (chỉ cần contract đã merge vào api-docs là bắt đầu được)
**Repo:** fe
**Quyết định:** P15-D114

## Bối cảnh

`fe/src/features/dashboard/pages/landlord-dashboard-page.tsx` và hook `use-landlord-dashboard.ts` hiện chỉ hiển thị tòa, hợp đồng, 5 hóa đơn gần nhất và sự cố. Chưa có phần doanh thu hay công nợ. Dashboard admin đã có chart (`components/admin/admin-room-distribution-chart.tsx`), có thể dùng lại thư viện chart và style của nó.

## Mục tiêu

Trên dashboard chủ trọ có thêm một khu "Doanh thu & công nợ", gồm:
- bộ chọn khoảng kỳ (mặc định 6 tháng gần nhất) và bộ lọc tòa;
- biểu đồ cột theo kỳ: đã phát hành và đã thu;
- ô số tổng: doanh thu, công nợ, số hóa đơn thu thiếu;
- bảng phòng đang nợ của kỳ được chọn. Bấm vào một dòng thì mở chi tiết hóa đơn.

## Yêu cầu

- Dùng TanStack Query và đặt trong feature `dashboard`, theo pattern của các hook hiện có.
- `collectionUnavailable: true` thì hiện cảnh báo "Chưa lấy được số liệu thu tiền, thử lại sau"; vẫn vẽ phần đã phát hành.
- Chưa có hóa đơn nào thì hiện empty state, không vẽ chart rỗng.
- Thêm i18n cho `vi` và `en`, chạy `npm run i18n:check`.
- Landlord bị khóa (chế độ chỉ đọc) vẫn xem được thống kê.

## Điều kiện chấp nhận

- [ ] Số liệu trên màn hình khớp với response API và với bảng ví dụ trong P15-01.
- [ ] Đổi tòa hoặc khoảng kỳ thì dữ liệu tải lại đúng.
- [ ] `npm run build` và `npm run lint` đạt.
- [ ] Đã chạy các case E2E nhóm DASH trong bộ test v2 (P15-08) và đính ảnh chụp vào PR.
