# P16-02 — Giảm độ trễ các API chậm nhất (theo performance test 12/12)

**Loại:** Bug (hiệu năng)
**Trạng thái:** 🔵 In review
**Người phụ trách:** PM/leader
**Repo:** community-service, Tenancy-Service
**PR:** [community-service#49](https://github.com/pbl6-home-renter/community-service/pull/49), [Tenancy-Service#88](https://github.com/pbl6-home-renter/Tenancy-Service/pull/88)

## Bối cảnh

Dashboard performance test ngày 12/12 (`s6-mixed`): các API dưới đây có p50 trên 1s lúc load (54 VU), trong khi `/health` chỉ ~213ms. CPU container thấp (community tối đa 16.8%), nên độ trễ chủ yếu do số lần đi về DB và do giữ kết nối của pool.

| API | p50 load | p95 stress | Nguyên nhân | Cách sửa |
|---|---|---|---|---|
| `GET /messages` | 1.84s | 7.6s | 5 query nối tiếp, có `EXISTS` thừa | 1 query kiểm tra quyền, bỏ `EXISTS`, lookup song song (5 → 3 lần đi về) |
| `POST /issues/{id}/cancel` | 1.94s | 4.4s | Gọi HTTP sang Tenancy trong transaction, giữ khóa dòng; `save()` có `SELECT` thừa | Lookup trước transaction; `save()` → `upsert` |
| `POST /issues` | 1.66s | 4.4s | `save()` có `SELECT` thừa | `upsert` |
| `GET /conversations` | 1.34s | 4.4s | Thiếu index `conversation_members(user_id)` | Migration thêm partial index |
| `GET /roommate-profiles` | 1.78s | 5.1s | Điều kiện `DISCOVERABLE` chạy 3 lần; gọi Identity nối tiếp | Chạy 1 lần, cắt trang trong bộ nhớ; gọi Identity song song |

## Điều kiện chấp nhận

- [ ] Hai PR được review và merge; staging đã `migration:run` cho community-service.
- [ ] Chạy lại `s6-mixed` baseline và stress: `/messages` p50 baseline < 1s, p95 stress < 4s; các API còn lại giảm rõ so với 12/12.
- [ ] `npm run test:postgres` của Tenancy đạt.
