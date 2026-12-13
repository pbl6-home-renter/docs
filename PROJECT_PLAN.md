# PBL6 — Project Plan (13–14 weeks)

> **Bổ sung Phase 14 (P14-D110, 28/11/2026):** Triển khai luồng thanh toán SePay Test Mode trên Web. Kiểm chứng QR và webhook bằng hai chủ trọ/hai ngân hàng trước; tiếp theo là sổ khoản thu, số dư hóa đơn, thu ngoài SePay, tra soát và thông báo. PM sẽ giao owner và lịch riêng; chưa làm giao dịch thật hoặc Mobile.
> **Điều chỉnh P14-D111:** Payment giữ cấu hình tài khoản nhận tiền riêng; bổ sung bút toán điều chỉnh, khai báo hoàn tiền thừa và cơ chế giữ quyền khi hủy hóa đơn. Không triển khai lệnh chuyển tiền hoàn tự động.
> **Điều chỉnh P14-D112:** Gỡ hoàn toàn `payoutAccount` khỏi Identity, schema, OpenAPI và Web; không giữ tương thích legacy. Tenancy triển khai API ngữ cảnh hóa đơn, phối hợp hủy và truy vấn trạng thái theo các task mới của Phase 14.

> **Phase 10 amendments (P10-D88, P10-D89):** Implement the basic roommate profile API (P10-25) and direct match requests with notifications (P10-26) in Tenancy Service. AI scoring and Web UI (P10-27) remain deferred; scope and delivery details are in `phase-10/decisions.md`.

> **Bổ sung nghiên cứu Phase 12 (P12-D99):** P12-09 nghiên cứu phương án kiểm thử hiệu năng đầu tiên cho Rentify. Phạm vi hiện tại chỉ gồm nghiên cứu; việc triển khai, chạy benchmark và chốt ngưỡng mục tiêu cần quyết định sau.

> **Phase 10 amendment (P10-D86):** Implement IssueReport in Community Service with private photos, localized notifications, and Web flows under P10-28/29. The `@issue` chat command remains out of scope.

> **Phase 6 scope amendment:** P6-D78 replaces OCR with manual meter entry and optional image evidence. P6-D64 makes invoice generation landlord initiated; P6-D61 defers payment and deposit settlement. Earlier roadmap text below is historical where it conflicts with these decisions.

> Canonical plan owned by the PM. Update this file whenever scope, schedule, or ownership changes.
> Tooling: Linear (tasks) · GitHub (code) · Notion (wiki/decisions) · Google Drive (official submissions).
> Note: tools/repos are provisioned **after** boss approves resources (targeted for Phase 1). Until then, Phase 0 runs docs-only.

## 1. Vision & scope

A two-sided long-term rental-management platform (landlord ops + tenant portal) with AI-assisted roommate matching. **Community Service (Phase 7):** generic direct/group chat with optional domain context, persistent messages, Socket realtime, Android FCM, business notification inbox, and landlord-triggered bot reminder templates. No built-in social feed, `@issue`, `@mention`, or Issue panel. Tenant portal is optional/passive under D29 resilience — the system must run end-to-end with zero tenant logins (landlord operates solo via QR/cash).

- **Web (React)** — Primary: landlord ops console (room/building, e-contracts+signing, OCR utility closing, invoice/payment tracking, statistics). Secondary: tenant responsive portal (D13).
- **Mobile (Kotlin/Android)** — Primary: tenant portal (map search, invoices, payment, roommate, issue reporting). Secondary: landlord lite — FCM push, duyệt sự cố, dashboard/hóa đơn (D13).
- **AI (Python/FastAPI, provider-agnostic adapter — OpenAI/Gemini via env, D3)** — (1) Auto-Description (MVP), (2) Matchmaking score + advice (Stretch, D28).

**MVP cut:** full utility-closing (OCR) + contract (template_upload wet-sign signing — no OTP/PIN) + invoice/payment (incl. dynamic-QR reconciliation) flow end-to-end; 2 AI features — Auto-Description (MVP), Matchmaking (Stretch, D28). Anything beyond `feature-list.md` MVP is stretch.

## 2. Team & ownership

| Member | Role | Repo | Main deliverables |
|--------|------|------|-------------------|
| (PM)   | Project manager | `PBL6` (docs hub) | Requirements, plan, tracking, diagrams, reports |
| FE     | Frontend | `pbl6-web` | Web UI (landlord/admin) |
| Mobile | Android | `pbl6-mobile` | Tenant app |
| BE     | Backend | `pbl6-backend` | NestJS API, DB, Swagger/Apidog |
| AI     | AI engineer | `pbl6-ai` | FastAPI service, prompts, OpenAI integration |

## 3. Tooling & conventions (summary)

| Concern | Tool | Role |
|---------|------|------|
| Tasks | **Linear** | Single source of truth for backlog/sprint/issues |
| PR & CI state | **GitHub Projects** | Per-repo board mirroring PR ↔ issue |
| Wiki, notes, decisions | **Notion** | Meeting notes, decision log, research |
| Official submissions | **Google Drive** | Teacher-facing reports, PPT, final docs |
| API contract | **Swagger (OpenAPI) + Apidog** | Canonical spec lives in `pbl6-backend`; sync to Apidog |
| Code hosting | **GitHub** | 4 repos (see table above) |

**Git flow (light GitFlow):** `main` (deployable) → `develop` (integration) → `feature/<linear-id>-<slug>`, plus `fix/`, `hotfix/`. Merge via squash PR, ≥1 reviewer, never push directly to `main`/`develop`.

**Language:** English for code, commits, PRs, API, and docs. Vietnamese allowed in teacher-facing reports only.

**Testing:** minimal by design (demo-grade). No mandatory CI gates.

## 4. Required process steps (per course requirement)

1. Analyze requirements → freeze business rules
2. Structure-level UI design (sitemap/wireframes)
3. Database design (ERD)
4. Process diagrams (use case, sequence, activity)
5. Code

## 5. Roadmap (odd weeks = on-campus checkpoints)

### Phase 0 — Market & customer discovery

**Dates: Tue 18/08 → Thu 27/08 (presentation deadline)**
- Core sprint: Tue 18/08 → Tue 25/08 (6 working days)
- Feature draft polish: Wed 26/08 → Thu 27/08
- **Presentation: Thu 27/08 (hard deadline)**

Goal: by **Thu 27/08**, deliver **market analysis + feature draft + P0-03 discovery** (vision, constraints, risks — pulled forward) for presentation. Customer discussion + exit criteria deferred to P0-07 (Phase 1).

**Key constraint:** 27/08 is a hard deadline for teacher presentation. Output scope = market analysis + feature draft + P0-03 discovery docs (vision.md, assumptions-risks.md, decisions.md); P0-07 customer meeting/exit deferred to Phase 1.

See `issues/README.md` for the issue list and coverage map.

| Date | PM | FE | Mobile | BE | AI | EOD sync |
|------|----|----|--------|----|----|----------|
| **Wed 19/08 (D1)** | P0-01: start competitor research (long-term rental + roommate apps) | P0-02: UX review — walk landlord web apps | P0-02: UX review — walk tenant mobile apps | — (deferred to Phase 1) | — (deferred to Phase 1) | 15-min sync |
| **Thu 20/08 (D2)** | P0-01: extract pain points, personas, extend `market-analysis.md` | P0-02: finish → `ux-web.md` | P0-02: finish → `discovery-ux-mobile.md` | — | — | 15-min sync; FE + Mobile hand deliverables to PM |
| **Fri 21/08 (D3)** | P0-01: finalize `market-analysis.md` + draft `feature-list.md` | Review feature draft | Review feature draft | — | — | Feature draft v0.1 team review (15 min) |
| **Sat 22/08 (D4)** | Polish feature-list.md (1-2 people) | — | — | — | — | — |
| **Sun 23/08 (D5)** | Polish feature-list.md (1-2 people) | — | — | — | — | — |
| **Mon 24/08 (D6)** | Team review feature draft → finalize `feature-list.md` + `product-sketch.md` | Sign off | Sign off | — | — | **Feature Draft Ready ✓** |
| **Tue 25/08** | Phase 0 exit checklist (formal) | — | — | — | — | Phase 0 done ✓ |
| **Wed 26/08** | Prepare presentation materials | — | — | — | — | — |
| **Thu 27/08** | **PRESENTATION** | — | — | — | — | — |

**Task tracking:** Markdown issues in `pm/phase-0/issues/` until Linear or GitHub Projects is chosen (target Phase 1). Key deliverables: `market-analysis.md` + `feature-list.md` + `product-sketch.md` + P0-03 discovery docs (`discovery/vision.md`, `discovery/assumptions-risks.md`, `discovery/decisions.md` — D1–D29).

**Task assignment (focused for 27/08 presentation):**
- **PM (owner):** P0-01 competitive analysis + market research, P0-06 simplified → feature draft.
- **FE:** P0-02 UX review — web (landlord side).
- **Mobile:** P0-02 UX review — mobile (tenant side).
- **BE:** Deferred to Phase 1 (P0-04 technical feasibility).
- **AI:** Deferred to Phase 1 (P0-05 AI feasibility).

**Deferred to Phase 1 (post-presentation):**
- P0-04: Technical feasibility (BE)
- P0-05: AI feature feasibility (AI)
- P0-07: Product sketch + customer discussion + exit criteria

**Done / pulled forward in Phase 0:**
- P0-03: Product vision, constraints & risks — delivered as `discovery/vision.md` + `discovery/assumptions-risks.md` + `discovery/decisions.md` (D1–D29).

**DoD for 27/08:** `market-analysis.md` updated with long-term rental + roommate competitors; `feature-list.md` complete with priorities/rationale/complexity; `product-sketch.md` updated; presentation ready.

### Phase 1 — Setup + requirements freeze (W3–4)

- **Setup (resources approved):** create 4 repos + this docs hub; seed each with `README.md` + `AGENTS.md` + branch protection; set up Linear board, Notion wiki, Drive structure; invite members.
- Backlog into Linear with priorities; user stories + use cases.
- **User flow per-role** (tenant / landlord / admin / shared) → `pm/phase-1/discovery/user_flow/` (verified via P1-19) — SoT cho navigation/UI, input cho UI design (P1-05).
- Freeze business rules: room/contract/invoice/payment/roommate/issue/AI flows.
- **Checkpoint W5 (M1):** present requirement + business rules; collect teacher feedback; update `requirement.md`.

### Phase 2 — Design (W5–6)
- Sitemap + wireframes (FE + Mobile) — structure-level, not pixel-perfect.
- API draft (OpenAPI/Swagger) — BE.
- ERD v1 — BE, reviewed by PM.
- Process diagrams: use case, sequence, activity — PM with team.
- **Checkpoint W7 (M2):** design frozen; specs committed to docs hub & backend repo.

### Phase 3 — Scaffolding & first vertical slice (W7–8)
- Backend: NestJS scaffold, DB schema + migrations, auth module.
- Web/Mobile: scaffold + navigation + login screens.
- AI: FastAPI service, secure OpenAI key handling, `/health`.
- End-to-end slice: login → list rooms (BE + Web + Mobile + AI minimal).
- Deploy backend + web (Railway/Fly.io + Vercel).
- **Checkpoint W9 (M3):** demo skeleton slice.

### Phase 4 — Core features (W9–12)
- **BE:** room, contract, utility closing, invoice, payment modules.
- **Web:** landlord dashboard, room map, contract, invoice, statistics.
- **Mobile:** map search + filters, invoice view, roommate profile, issue report, payment (VNPay/Momo).
- **AI:** auto-description v1, matchmaking v1 integrated via BE.
- Sync API spec in Apidog; run end-to-end contract tests.
- **Checkpoint W11 (M4):** feature-complete demo on staging.

> **Re-plan 2026-10-26 (W11):** M4 "feature-complete" was not reached — Identity is done and Building/Room are in progress (`phase-5/`). The MVP schedule continues in [`phase-6/README.md`](phase-6/README.md). Community Service is scheduled separately as a parallel track in [`phase-7/README.md`](phase-7/README.md):
> - **MVP core:** Building/Room → Contract → manual meter reading with image evidence → landlord-initiated invoice generation/issue → Checkout, delivered across It5–It6 (02/11–15/11). See Phase 6 decisions D61–D78.
> - **Hardening and demo:** It7 (16/11–22/11).
> - **Stretch:** cash/mock Payment, deposit settlement, Issue, Roommate matching and VietQR reconciliation (P6-D61). Community Chat/Notification is moved to the Phase 7 track; `@issue`, Issue panel, and mention remain out of scope.
> - **AI:** meter OCR is deferred by P6-D78; P6-D67's AI-service design is historical. Auto-Description and Matchmaking remain pending PM verification; this does not approve them for implementation.
> - **Ownership:** leminhkhai345 — Contract/members/checkout; huynhtiennhat0403 — Billing/readings/invoices; ThaiBao11125 — landlord Web; baoduong17 — API alignment, internal media/ownership, AI OCR, staging/demo.
> - **Mobile:** planned separately.
> - **It6 backlog:** Contract e1–e3 = 8 pts; Invoice g1–g4 = 11 pts + readings h = 3 pts; FE a–d = 12 pts (d may move to It7). Lead prerequisites P6-09/P6-10a/P6-11/P6-12 are planned before It6; delivery remains dependent on these integrations.

> **Phase 7 parallel track (approved 2026-11-01):** Community Service starts in It5 (02/11–08/11) without moving Phase 6 tasks. `baoduong17` owns Community backend; `ThaiBao11125` owns Web; `tphuongin` owns Android. It5 foundations are P7-01–06; conversation APIs follow in It6. See the detailed issue tracker in `phase-7/issues/README.md`. Domain event publishers remain later integration work.

> **Phase 8 (dự kiến triển khai trong ba tuần):** Hoàn thiện CRUD Web, vòng đời invoice Tenancy (cập nhật OpenAPI cùng PR implementation), context event/notification qua RabbitMQ, smoke test end-to-end và bộ báo cáo cuối kỳ. Phạm vi chỉ gồm Web; chat P7 đã xong. Xem [`phase-8/README.md`](phase-8/README.md) và [`phase-8/issues/README.md`](phase-8/issues/README.md). Payment/settlement, overdue/reminder/reconciliation và tự liên kết tenant bằng số điện thoại tiếp tục nằm ngoài scope theo P6-D61/D64/D72/D74.

### Phase 9 — Transactional event integration

**Mục tiêu:** Hoàn thiện các luồng event end-to-end từ producer đến consumer: reconcile tenant chưa có account, đồng bộ Building/Contract chat context, phát các thông báo được nêu trong user workflow, và xử lý landlord lock bằng Saga choreography. Mỗi service dùng local transactional outbox/inbox; RabbitMQ giữ queue-per-consumer. Không triển khai distributed transaction.

- **Ownership:** `leminhkhai345` — Tenant/ContractMember linking và lock lifecycle; `huynhtiennhat0403` — Building/Contract context và notification flows. PM là reviewer cho mọi issue/PR.
- **Event topology:** `tenancy.identity-lifecycle` nhận `user.registered`, `user.email_verified`, `user.updated`, `user.locked`, `user.unlocked`; `community.building-context` nhận `building.created`; `community.contract-context` nhận `contract.activated` và `contract_member.*`; queue `community.notification` hiện có nhận `notification.requested`.
- **Notifications:** Building approval/rejection, user account restriction/restoration, contract suspend/restore/termination và invoice issued. System notices dùng category `system`; invoice giữ category `invoice`. Issue notification vẫn deferred cùng Issue feature theo P6-D61.
- **Landlord lock:** Choreography qua `user.locked` → Tenancy suspend hợp đồng/lưu grace deadline → event/notification; unlock trước hạn cho landlord chọn restore/cancel; timer local Tenancy xử lý hết hạn. Không có payment/refund flow trong phase này.
- **Scope boundary:** Không tạo Payment service, IssueReport module, auto-refund, hoặc event consumer mới ngoài các luồng liệt kê trong [Phase 9 tracker](phase-9/issues/README.md).
- **Schedule:** PM chốt iteration/date riêng khi giao issue; chưa gán ngày trong plan này.

### Phase 5 — Hardening, demo & submission (W12–14)
- Bug-fix pass, seed realistic demo data, final deploy.
- Demo script + rehearsal; record demo video.
- Final report + PPT (Vietnamese, in Google Drive); update all docs.
- **W14:** buffer / final submission & defense.

### Phase 10 amendment — mobile backend fixes (2026-11-18)

The user approved implementing the audited mobile backend fixes and the P10-24 favorite backend/API slice (P10-D90). Work covers P10-31, address/contact P10-33–35, photo contract P10-36, favorite P10-24 and mobile/backend acceptance P10-37. The user subsequently removed P10-32 and its maintenance/bootstrap scripts and Identity snapshot API (P10-D91); the existing RabbitMQ consumer is preserved. This amends the earlier favorite deferral only for this slice; no new deadline or owner allocation is committed. Local code/test completion is tracked separately from merge, deployment, migration and Android acceptance. See [tracker](phase-10/issues/README.md) and [evidence](phase-10/discovery/mobile-backend-implementation.md).

### Phase 15 — Hoàn thiện trước bảo vệ (đề xuất 04/12/2026)

Bổ sung các feature có trong `requirement.md` mà code chưa có, và nghiệm thu toàn hệ thống bằng manual E2E test. Payment (Phase 14) và thông báo (Phase 12) được coi là đã làm. Phạm vi chờ PM chốt tại [P15-D114/D115](phase-15/decisions.md).

- **Feature:** thống kê doanh thu/công nợ (P15-01/02), AI Auto-Description (P15-03/04, theo D115), mobile `develop → main` + APK staging (P15-05), tìm phòng theo bản đồ (P15-06/07).
- **Cắt:** AI Matchmaking, thanh toán mobile, khiếu nại/báo cáo trên mobile, "chi phí" trong thống kê, test hiệu năng.
- **Nghiệm thu:** bộ manual E2E v2 (P15-08). Tiêu chí: 100% case P1 đã chạy, không còn bug Critical đang mở.
- **Lịch:** PM điền mốc nộp/bảo vệ: `__/__/2026`.

Xem [README](phase-15/README.md) và [tracker](phase-15/issues/README.md).

## 6. Risks

| Risk | Mitigation |
|------|-----------|
| Resource/tool approval delayed | Full list in `product-sketch.md` §7. Phase 0 docs-only/tool-free; hầu hết free-tier tự lo được, nhưng **LLM API key/ngân sách** (#10) và **VNPay sandbox** (#11) cần tài khoản pháp nhân → ưu tiên xin thầy bảo trợ; fallback: key cá nhân + mock payment (R1) |
| Payment gateway (VNPay/Momo) approval slow | Use sandbox; mock payment as fallback |
| OpenAI API cost/limits | Cache prompts, limit calls, use cheap model |
| 3rd-party API drift | Apidog snapshot + contract tests |
| Scope creep by AI/UX features | PM enforces MVP cut; backlog-only for rest |
| Bi-weekly class cadence | Milestones aligned to odd-week checkpoints (W3,5,7,9,11) |
