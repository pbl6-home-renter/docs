# PM Workspace — Doc Index (organized by phase)

PM owns this folder. Docs are grouped by phase (mirrors `PROJECT_PLAN.md`). Create the next phase folder when that phase starts. **Global source-of-truth docs (`requirement.md`, `PROJECT_PLAN.md`) live here at the `pm/` root**; phase folders hold phase-scoped docs.

| Phase | Folder | Focus | Docs |
|-------|--------|-------|------|
| 0 | `phase-0/` | Market & customer discovery (1-week sprint) | `market-analysis.md`, `product-sketch.md`, `issues/` (7 P0 issues), `discovery/` ([index](phase-0/discovery/README.md)) |
| 1 | `phase-1/` | Setup + requirements freeze (28/08–09/09) | `business-rules.md`, `issues/` (11 P1 issues), `discovery/` incl. `user_flow/` (per-role SoT cho navigation/UI) |
| 2 | `phase-2/` | Design (W5–6: screen list, wireframe, ERD, API, diagrams) | `issues/` (7 P2 issues), `discovery/` incl. `wire_frame/`, `diagrams/`, [`assets/`](phase-2/discovery/assets/) |
| 3 | `phase-3/` | Scaffolding + first vertical slice (W7–8) | `issues/` ([P3-01](phase-3/issues/P3-01-mobile-apidog-e2e-research.md) Apidog mock research · [P3-02](phase-3/issues/P3-02-microservices-architecture-research.md) SOA architecture · [P3-03](phase-3/issues/P3-03-database-per-service-design.md) database-per-service · [P3-04](phase-3/issues/P3-04-free-tier-db-storage-poc.md) free-tier DB/storage) |
| 4 | `phase-4/` | Identity, FE foundation, infra (closed 21/10) | [README](phase-4/README.md), `issues/` |
| 5 | `phase-5/` | FE Auth foundation + Tenancy Building/Room (It4) | [README](phase-5/README.md), [`issues/`](phase-5/issues/README.md) |
| 6 | `phase-6/` | MVP core: Contract, Billing, Payment, landlord Web screens, demo (It5–It7) | [README](phase-6/README.md), [`issues/`](phase-6/issues/README.md) (template: [`_TEMPLATE.md`](phase-6/issues/_TEMPLATE.md)) |
| 7 | `phase-7/` | Community Service: generic Chat + Notification (starts It5, parallel track) | [README](phase-7/README.md), [`issues/`](phase-7/issues/README.md), [`discovery/decisions.md`](phase-7/discovery/decisions.md) |
| 8 | `phase-8/` | Hoàn thiện CRUD Web, tích hợp RabbitMQ và báo cáo cuối kỳ | [README](phase-8/README.md), [`issues/`](phase-8/issues/README.md) |
| 9 | `phase-9/` | Event integration end-to-end: Tenant linking, chat context, system/account notices, invoice notifications, landlord lock choreography | [README](phase-9/README.md), [`issues/`](phase-9/issues/README.md), [`decisions.md`](phase-9/decisions.md) |
| 10 | `phase-10/` | Hoàn thiện tính đúng đắn dữ liệu vận hành, backend cho mobile, favorite/roommate/issue report | [README](phase-10/README.md), [`issues/`](phase-10/issues/README.md), [`decisions.md`](phase-10/decisions.md) |
| 11 | `phase-11/` | Admin dashboard, audit log thao tác admin, màn Web còn thiếu (khách thuê, yêu thích, khóa landlord, room-hub), spike VietQR sandbox (không gồm mobile) | [README](phase-11/README.md), [`issues/`](phase-11/issues/README.md), [`decisions.md`](phase-11/decisions.md) |
| 12 | `phase-12/` | Thông báo nghiệp vụ end-to-end; nghiên cứu kiểm thử hiệu năng xuyên hệ thống (P12-09) | [README](phase-12/README.md), [`issues/`](phase-12/issues/README.md), [`decisions.md`](phase-12/decisions.md) |
| 13 | `phase-13/` | Chuẩn hóa nghiệp vụ khóa tài khoản: gỡ saga tạm ngưng hợp đồng, ẩn tòa/QR của landlord bị khóa, nhãn khóa trong chat, hóa đơn "Đã thu" | [README](phase-13/README.md), [`issues/`](phase-13/issues/README.md), [`decisions.md`](phase-13/decisions.md) |
| 14 | `phase-14/` | Thanh toán hóa đơn qua SePay Test Mode: QR, webhook, sổ khoản thu và đối soát | [README](phase-14/README.md), [`issues/`](phase-14/issues/README.md), [`decisions.md`](phase-14/decisions.md) |
| 15 | `phase-15/` | Hoàn thiện trước bảo vệ: thống kê doanh thu/công nợ, AI Auto-Description, mobile lên `main`, tìm phòng theo bản đồ, manual E2E test toàn hệ thống | [README](phase-15/README.md), [`issues/`](phase-15/issues/README.md), [`decisions.md`](phase-15/decisions.md), [`testing/`](phase-15/testing/E2E_OUTLINE.md) |
| 16 | `phase-16/` | Sửa bug phát hiện sau E2E và review staging | [README](phase-16/README.md), [`issues/`](phase-16/issues/README.md) |

**Source of truth (SoT):** `requirement.md` (scope) and `PROJECT_PLAN.md` (schedule), both at the `pm/` root. Never change scope without PM approval; record changes in Notion decision log.

**Task tracking:** until Linear or GitHub Projects is chosen (target Phase 1), tasks are tracked as markdown issues in `phase-0/issues/` (P0-01…P0-07). Migrate them 1:1 when the tracker is decided.

Teacher-facing reports may be written in Vietnamese; everything else in English.

## Phase 2 discovery assets

| Asset | Preview |
|-------|---------|
| [Home header](phase-2/discovery/assets/header-home.svg) | <img src="phase-2/discovery/assets/header-home.svg" alt="Home header illustration" width="195"> |
| [Login header](phase-2/discovery/assets/header-login.svg) | <img src="phase-2/discovery/assets/header-login.svg" alt="Login header illustration" width="135"> |
| [Landlord logo](phase-2/discovery/assets/landlord-logo.png) | <img src="phase-2/discovery/assets/landlord-logo.png" alt="Landlord logo" width="72"> |
| [Tenant logo](phase-2/discovery/assets/tenant-logo.png) | <img src="phase-2/discovery/assets/tenant-logo.png" alt="Tenant logo" width="72"> |
