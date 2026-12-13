# Phase 15 — Hoàn thiện trước bảo vệ: feature còn thiếu và E2E test

**Trạng thái:** Đề xuất ngày 04/12/2026, chờ PM chốt [D114 và D115](decisions.md). Payment (Phase 14) và thông báo (Phase 12) được coi là đã làm nên không nằm trong phase này. Dữ liệu demo đã seed sẵn trên staging.

## Mục tiêu

1. Bổ sung các feature có trong [`requirement.md`](../requirement.md) mà code chưa có, chỉ lấy những feature ảnh hưởng trực tiếp tới nghiệm thu và demo.
2. Nghiệm thu toàn hệ thống bằng **bộ manual E2E test**. Cả nhóm chia nhau chạy chéo: không ai tự test module mình code.

## Feature còn thiếu (đã đối chiếu code ngày 04/12)

| # | Feature (nguồn) | Bằng chứng còn thiếu | Task |
|---|---|---|---|
| 1 | Thống kê doanh thu/công nợ cho chủ trọ (requirement §2 Web) | `fe/src/features/dashboard/hooks/use-landlord-dashboard.ts` chỉ đọc tòa, hợp đồng, hóa đơn, sự cố. Không có số đã thu/còn thiếu. Chỉ admin có chart. | [P15-01](issues/P15-01-landlord-revenue-statistics-api.md), [P15-02](issues/P15-02-landlord-revenue-dashboard-web.md) |
| 2 | AI Auto-Description, ghi *MVP* trong requirement §2 | Không repo nào có code AI hay gọi LLM | [P15-03](issues/P15-03-room-ai-description-api.md), [P15-04](issues/P15-04-room-ai-description-web.md) |
| 3 | Đầu ra "1 App" | `mobile/main` chỉ có skeleton (17 file `.kt`); code thật ở `origin/develop` (315 file, cập nhật lần cuối 19/11); P10-37 chưa nghiệm thu | [P15-05](issues/P15-05-mobile-release-acceptance.md) |
| 4 | Tìm phòng theo bản đồ trên mobile (requirement §2 Mobile) | Tòa đã có lat/lng nhưng `RoomPublicSearchResult` không trả tọa độ và không lọc theo vùng. Mobile chưa có màn bản đồ. | [P15-06](issues/P15-06-room-map-search-api.md), [P15-07](issues/P15-07-mobile-map-search.md) |

Thứ tự ưu tiên: **P15-05 → P15-01/02 → P15-03/04 → P15-06/07**. P15-08 (E2E) chạy song song và là cổng nghiệm thu cuối.

**Đề xuất cắt** (chi tiết ở [D114](decisions.md)):
- AI Matchmaking;
- thanh toán trên mobile;
- khiếu nại/báo cáo trên mobile (P13-19);
- phần "chi phí" trong thống kê;
- test hiệu năng.

## E2E test

- Bộ test: [`testing/Rentify_E2E_TestPlan_v2.xlsx`](testing/), phát triển từ [bộ v1 của Phase 6](../phase-6/testing/Rentify_ManualTest_RabbitMQ.xlsx).
- Tiến độ soạn case và phần còn dang dở: [`testing/E2E_OUTLINE.md`](testing/E2E_OUTLINE.md).
- Task: [P15-08](issues/P15-08-manual-e2e-test-run.md).

Xem [tracker](issues/README.md) và [quyết định](decisions.md).
