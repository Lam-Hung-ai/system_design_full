# Kế hoạch bài học (lesson plan) — tổng quan và các điểm cần review

> Đợt chia bài cho **toàn bộ 74 module** (`lesson_plan: ready` ở mọi nơi). Mọi khái niệm trong `concepts` đều có một bài phụ trách hoặc nằm trong `out_of_scope`; `validate` kiểm tra điều đó. Các bài mới chỉ ở trạng thái `planned`: **chưa có brief, storyline hay nội dung** (riêng `cache-patterns` đã có nội dung đầy đủ).
> Phần lớn kế hoạch do 8 agent soạn song song theo cùng một brief, rồi kiểm tra tự động; **chưa có người review nội dung sư phạm**. Danh sách bên dưới là những chỗ nên xem lại trước.

## 1. Quy mô

| Track / area | Module | Bài | Giờ giảng (ước) |
|--------------|--------|-----|-----------------|
| `intro` | 3 | 3 | 1,6 |
| `hld` | 35 | 129 | 78,9 |
| ↳ foundations | 5 | 22 | 13,3 |
| ↳ data | 7 | 25 | 16,0 |
| ↳ scale-and-performance | 4 | 15 | 8,8 |
| ↳ distributed-systems | 4 | 11 | 6,6 |
| ↳ architecture-and-integration | 3 | 15 | 9,2 |
| ↳ security | 2 | 8 | 4,9 |
| ↳ operations | 6 | 20 | 11,9 |
| ↳ ai-systems | 4 | 13 | 8,2 |
| `lld` | 20 | 91 | 56,5 |
| ↳ foundations | 4 | 12 | 7,7 |
| ↳ code-quality | 5 | 22 | 14,4 |
| ↳ design-patterns | 3 | 15 | 7,4 |
| ↳ application-design | 6 | 28 | 18,0 |
| ↳ runtime-and-performance | 2 | 14 | 9,0 |
| `hld-cases` | 6 | 48 | 36,0 |
| `lld-cases` | 6 | 31 | 20,7 |
| `interview` | 4 | 13 | 7,5 |
| **Tổng** | **74** | **315** | **≈ 201 giờ** |

"Giờ giảng" = tổng `duration_min` của các bài (30–45 phút/bài), **chưa gồm** thực hành và chữa bài tập. Với 315 bài thì cần chọn lộ trình theo `level` và đối tượng, không ai học hết một mạch (xem `docs/structure.md`, mục Level).

## 2. Nguyên tắc đã áp dụng khi chia bài

- Một bài = **một câu hỏi trung tâm**; gom khái niệm cùng giải một vấn đề; tối đa ~8 khái niệm/bài.
- Số bài theo số khái niệm: ≤ 6 → 1–2 bài; 7–14 → 2–3; 15–24 → 3–5; ≥ 25 → 4–7.
- Thứ tự từ nền tảng đến chi tiết; `prerequisites` của bài chỉ trỏ tới bài đứng trước trong cùng module (module tiên quyết được kế thừa từ module).
- Khái niệm trùng giữa hai module cùng track chỉ dạy ở module chủ (`out_of_scope` ở module kia); trùng giữa HLD và LLD giữ cả hai (khác tầng).
- Phần "Vai trò trong khoá học" của mọi module đã được điền.

## 3. Ghi chú của người soạn kế hoạch và hướng xử lý

| Module | Ghi chú | Xử lý / việc cần làm khi soạn bài |
|--------|---------|-----------------------------------|
| `hld/data/database-scaling` | Leaderless Replication, Hinted Handoff & Read Repair cần khái niệm **quorum (R+W>N)**, nhưng quorum thuộc `consistency-and-cap`, mà module đó lại học **sau** `database-scaling` (là tiên quyết của nó) | **Phụ thuộc vòng về mặt sư phạm.** Cách xử lý đề xuất: bài `replication` giới thiệu quorum ở mức trực giác (một công thức, một ví dụ), bài `pacelc-quorum-tunable` đi sâu; ghi rõ ở brief hai bài. Không đổi cấu trúc |
| `hld/foundations/networking` | Roadmap không có khái niệm load balancer L4/L7 riêng | Đã có ở `load-balancing/lb-layers`; bài `network-stack` chỉ nhắc |
| `hld/scale-and-performance/scalability` | "Database Scaling" là tổng quan; trùng chủ đề với `hld/data/database-scaling` | Bài `scaling-the-data` chỉ nêu bức tranh và trỏ sang module data; **không** đi vào replication/sharding |
| `hld/security/data-and-network-protection` | API Security thực chất xoay quanh authn/authz; Tenant Isolation liên quan Multi-tenant Architecture | Giữ nguyên (theo roadmap). Bài `api-and-web` và `audit-and-compliance` phải nhắc chéo `identity-and-access` và `architecture-styles/platform-isolation` |
| `hld/operations/compute-and-containers`, `…/observability` | Service Discovery, Health Check là `out_of_scope` | Bài probes vẫn dạy Liveness/Readiness; Health Check dạy ở `load-balancing/lb-reliability` |
| `lld/code-quality/refactoring` | Giao với clean-code, DRY, Low Coupling; Characterization Tests liên quan `testing` | Giữ (khác góc nhìn: nhận diện smell và cách sửa). **Thứ tự cần xem lại:** `legacy-strategies` (Characterization Tests, bước nhỏ) đang đứng cuối nhưng về sư phạm nên đứng trước các bài refactor |
| `lld/code-quality/error-handling` | Retry, Timeout, Circuit Breaker trùng chủ đề HLD resilience | Giữ: bài LLD dạy **cài đặt trong code**, bài HLD dạy **mẫu thiết kế**; phải nhắc chéo |
| `lld/application-design/data-modeling` | Repository Abstraction cũng có ở `ddd` và `enterprise-patterns` | Giữ ở đây theo góc nhìn persistence; Lazy Loading chỉ nhắc khi so với Eager |
| `lld/application-design/api-interface-design` | Input Validation là `out_of_scope` (dạy ở `security-implementation`) | Bài models-dto chỉ có Output Validation; nhắc chéo |
| `lld/application-design/business-logic-workflow` | Chain of Responsibility, Domain Invariants là `out_of_scope` | Bài validation-processing chỉ nhắc lại |

## 4. Bài cần xem lại (nặng, gượng, hoặc sai thứ tự)

| Bài | Vấn đề |
|-----|--------|
| `lld/foundations/oop/inheritance-polymorphism` | 6 khái niệm nặng, 45 phút; Abstract Class đặt ở đây vì cần hiểu kế thừa |
| `lld/code-quality/refactoring/smells-in-code` | 8 khái niệm, mức tối đa |
| `lld/runtime-and-performance/data-structures-algorithms/lookup-structures` | 8 khái niệm (HashMap, HashSet, Tree, BST, Heap, Priority Queue, Trie, Graph); có thể tách Heap/Priority Queue/Graph |
| `lld/code-quality/security-implementation` | 25 khái niệm chỉ chia 4 bài; `authorization` và `input-attacks` mỗi bài 7 khái niệm, có thể tách |
| `hld/architecture-and-integration/messaging/event-streaming` | 7 khái niệm, 45 phút; Kafka Internals có thể tách riêng |
| `hld/architecture-and-integration/distributed-patterns/fan-out-gather` | Leader-Follower xếp vào đây vì không có nhóm nào hợp hơn — hơi gượng |
| `hld/architecture-and-integration/messaging/flow-and-schema` | Câu hỏi trung tâm rộng (Backpressure, Consumer Lag, Schema Registry) |
| `lld/application-design/data-modeling/evolving-data` | Gần với "túi khái niệm" (xoá, audit, lịch sử, migration, multi-tenancy) |
| `hld/operations/delivery-and-deployment/release-strategies` | 5 khái niệm, 45 phút, có Database Schema Migrations xếp chung |
| `lld/runtime-and-performance/concurrency` | `Thread-safe Singleton` xếp vào bài `locks`, `Actor Model` vào `lock-free-design` — gán theo ngữ cảnh gần nhất |
| `lld/foundations/uml/structure-diagrams` | gom 5 loại sơ đồ; có thể tách Component/Deployment |
| `hld/scale-and-performance/scalability` | 4 bài cho 14 khái niệm (checker gợi ý 2–3); đã giữ 4 vì gộp thì loãng |
| Bài chỉ có 1–2 khái niệm | `distributed-ids` (1, 25 phút), `bloom-filter` (1), `api-and-web` (2), `domain-events` (2), `versioning` (2), `cdn` (2)… ngắn nhưng có câu hỏi trung tâm riêng |

## 5. Việc tiếp theo gợi ý

1. Người review đọc mục 3–4, quyết định tách/gộp; sửa bằng cách đổi `covers` trong README bài hoặc `new-lesson` (rồi `sync` + `validate`).
2. Chọn **một module làm thử đủ quy trình** (brief → storyline → content → research → exercises) ngoài `caching`, ưu tiên module có nguồn kiểm chứng dễ (vd `hld/foundations/capacity-estimation` hoặc `hld/distributed-systems/consistency-and-cap`) để chỉnh quy trình trước khi nhân lên 315 bài.
3. Quyết định lộ trình theo đối tượng (tập con module) trước khi soạn hàng loạt, vì 201 giờ giảng là quá nhiều cho một khoá đơn.
