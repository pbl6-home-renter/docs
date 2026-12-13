# Phase 15 — Tracker

Nguồn: [D114, D115](../decisions.md) (đang chờ chốt). Owner "PM giao" nghĩa là chưa có người nhận. Ước lượng do người nhận task chốt lại.

| ID | Issue | Repo | Owner | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|
| P15-01 | [BE: API thống kê doanh thu và công nợ](P15-01-landlord-revenue-statistics-api.md) | Tenancy, Payment, api-docs | PM giao | D114 | 🟡 Open |
| P15-02 | [Web: biểu đồ doanh thu, bảng công nợ](P15-02-landlord-revenue-dashboard-web.md) | fe | PM giao (FE) | P15-01 | ⚪ Blocked |
| P15-03 | [BE: gợi ý mô tả phòng bằng AI](P15-03-room-ai-description-api.md) | Tenancy, api-docs, infra | PM giao | D115 | ⚪ Blocked |
| P15-04 | [Web: nút "Gợi ý mô tả"](P15-04-room-ai-description-web.md) | fe | PM giao (FE) | P15-03 | ⚪ Blocked |
| P15-05 | [Mobile: `develop` lên `main`, APK staging, nghiệm thu](P15-05-mobile-release-acceptance.md) | mobile | `tphuongin` | — | 🟡 Open |
| P15-06 | [BE: tìm phòng theo vùng bản đồ](P15-06-room-map-search-api.md) | Tenancy, api-docs | PM giao | D114 | 🟡 Open |
| P15-07 | [Mobile: màn tìm phòng trên bản đồ](P15-07-mobile-map-search.md) | mobile | `tphuongin` | P15-05, P15-06 | ⚪ Blocked |
| P15-08 | [Chạy bộ manual E2E test v2](P15-08-manual-e2e-test-run.md) | pm | PM/leader | P15-05 (nhóm MOB) | 🔵 In progress |
