# Báo cáo độ phủ nội dung (coverage audit)

> Trả lời ba câu hỏi: (1) nội dung đã bao phủ hết System Design chưa; (2) Napkin Math và CAP đã đủ chưa; (3) cấu trúc có chỗ nào chia sai tương tự lỗi "design pattern bị tách thành ba module ngang hàng" không.
> Báo cáo này là **đề xuất đã áp dụng vào cây `content/`**, cần người review nội dung; xem mục 8 về giới hạn.

## 1. Kết luận ngắn

| Câu hỏi | Kết luận |
|---------|----------|
| Phủ hết System Design chưa? | **Chưa.** Roadmap gốc (661 khái niệm) phủ tốt *danh mục* khái niệm cốt lõi, nhưng thiếu nhiều thứ mà các giáo trình chuẩn đều có. Đã bổ sung **307 khái niệm** (+46%, gồm 111 khái niệm cho mảng AI và phỏng vấn mới) và **34 bài toán** thực hành, đánh dấu rõ là "ngoài roadmap gốc". Còn một số mảng chưa đưa vào (mục 7). |
| Napkin Math đủ chưa? | **Chưa đủ ban đầu.** Roadmap chỉ có 13 khái niệm kiểu "tính từ DAU ra QPS". Thiếu hẳn bảng con số (latency/throughput/đơn vị), phương pháp ước lượng và chi phí. Đã thêm 15 khái niệm và kế hoạch 5 bài. |
| CAP đủ chưa? | **Chưa đủ ban đầu.** Có CAP/PACELC/vài mô hình nhất quán nhưng thiếu linearizability, tunable consistency, CP vs AP thực tế, CRDT, hiểu lầm về CAP… Đã tách thành module riêng với 16 khái niệm và kế hoạch 3 bài. |
| AI/LLM và phỏng vấn? | **Roadmap gốc không có.** Đã thêm area `hld/ai-systems` (4 module), 5 bài toán AI, và track `50-interview` (4 module). Xem mục 6b. |
| Chia sai kiểu design pattern? | **Có, và không chỉ một chỗ.** Gốc rễ: cây chỉ có ba cấp cố định nên không có "thư mục lớn". Đã thêm cấp `area`; 40 module phẳng được gom thành 13 area (mục 5). |

## 2. Phương pháp và nguồn đối chiếu

Đối chiếu danh sách khái niệm trong roadmap với:

| Nguồn | Cách lấy | Độ tin cậy của đối chiếu |
|-------|----------|--------------------------|
| System Design Primer (donnemartin) — mục lục | tải trang, lấy mục lục | phần đầu nguyên văn, phần sau là tóm tắt tự động |
| ByteByteGo `system-design-101` — mục lục | tải trang, lấy mục lục | phần đầu nguyên văn, phần sau là tóm tắt tự động |
| `sirupsen/napkin-math` — README | tải trang, lấy danh sách đại lượng và phương pháp | bảng số nguyên văn; một phần của `BENCHMARKING.md` là tóm tắt |
| *Designing Data-Intensive Applications*, hai tập *System Design Interview* (Alex Xu), SRE Book, AWS Well-Architected | **từ kiến thức nền, chưa mở lại tài liệu** | thấp hơn — cần kiểm lại khi soạn từng bài |

Quy tắc xét một khái niệm có "thiếu" không: xuất hiện ở ít nhất hai nguồn chuẩn, hoặc là điều kiện để hiểu một khái niệm đã có trong roadmap, hoặc là thành phần của một bài toán thực hành trong roadmap mà roadmap không dạy.

## 3. Napkin Math

**Roadmap gốc có (13):** DAU, MAU, Concurrent Users, QPS, RPS, TPS, Peak Traffic, Read/Write Ratio, Storage / Bandwidth / Memory / Server Capacity Estimation, Back-of-the-envelope Calculation.

**Thiếu so với `napkin-math` và System Design Primer (phụ lục "Powers of two", "Latency numbers every programmer should know"):**

| Mảng | Thiếu | Đã thêm |
|------|-------|---------|
| Con số cần thuộc | bảng latency và throughput (RAM, SSD, mạng cùng zone, cross-region…), luỹ thừa 2 và đơn vị dữ liệu, quy đổi thời gian, "số 9" availability, chi phí một round-trip (TCP/TLS) | Latency Numbers; Throughput Numbers; Powers of Two & Data Units; Time Conversions; Availability Nines & Downtime; Round-trip Costs |
| Phương pháp | tính theo số mũ `c × 10^e` (đúng bậc độ lớn quan trọng hơn chữ số), phân rã Fermi, đơn vị làm "checksum", quy tắc "quá 6 giả định thì đang làm quá phức tạp" | Exponent Arithmetic; Fermi Decomposition; Units as Checksum & Sanity Check; Little's Law |
| Tài nguyên | overhead nhân bản, headroom/mức sử dụng mục tiêu, kích thước cache (80/20), tỷ lệ nén, **chi phí tiền** (compute, storage, egress, request) | Replication Factor & Storage Overhead; Headroom & Target Utilization; Cache Sizing; Compression Ratios; Cost Estimation |

**Kế hoạch bài** (`hld/foundations/capacity-estimation`, 5 bài, mọi khái niệm đều có chủ):
1. `numbers-to-know` — những con số cần thuộc
2. `napkin-math-method` — phương pháp
3. `estimating-traffic` — từ DAU đến QPS/peak
4. `estimating-resources` — storage, bandwidth, memory, số server, chi phí
5. `worked-examples` — ba ví dụ làm từ đầu đến cuối

**Lưu ý nội dung:** `napkin-math` ghi rõ các con số là **một lần đo trên VM 48 vCPU, thời điểm đo cụ thể**, tin được bậc độ lớn hơn chữ số. Nội dung bài phải ghi nguồn và ngày của từng con số trong `research.md`, dùng làm ví dụ bậc độ lớn, và **không chép nguyên bảng** của tác giả.

## 4. CAP và hệ phân tán

**Roadmap gốc (mục "Distributed Systems", 21 khái niệm)** trộn bốn câu hỏi khác nhau vào một danh sách. Đã tách thành bốn module trong area `hld/distributed-systems`:

| Module | Câu hỏi trung tâm | Khái niệm từ roadmap | Đã thêm |
|--------|-------------------|----------------------|---------|
| `consistency-and-cap` | Dữ liệu nhân bản nhất quán đến mức nào? | CAP, PACELC, Strong/Eventual/Causal/Read-after-write, Quorum, Split Brain, Network Partition | Linearizability, Sequential Consistency, Monotonic Reads, Tunable Consistency (N/R/W), CP vs AP in Practice, CRDTs & LWW, Common CAP Misconceptions |
| `time-and-ordering` | Thứ tự sự kiện xác định thế nào khi không có đồng hồ chung? | Logical Clock, Lamport, Vector Clock, Clock Synchronization | Physical Clocks & Drift, Happens-before, Hybrid Logical Clocks, Bounded Clock Uncertainty (TrueTime) |
| `consensus-and-coordination` | Các node đồng ý một giá trị bằng cách nào? | Consensus, Leader Election, Raft, Paxos, Distributed Lock | Fencing Tokens & Leases, ZooKeeper/etcd, Replicated State Machine, Distributed ID Generation, Byzantine (overview) |
| `membership-and-partitioning` | Cụm biết ai còn sống và dữ liệu nằm ở đâu? | Consistent Hashing, Gossip | Failure Detection, Virtual Nodes, Rendezvous Hashing, Anti-entropy & Merkle Trees |

`Distributed Transaction` được chuyển sang `distributed-patterns` cùng **Two-Phase Commit** (có trong §2.7 tổng quan của roadmap nhưng không có trong danh sách HLD chi tiết).

**Kế hoạch bài cho CAP** (`consistency-and-cap`, 3 bài): `cap-theorem` (nói đúng và hiểu đúng, CP vs AP thực tế, hiểu lầm) → `consistency-models` (từ linearizable đến eventual) → `pacelc-quorum-tunable`.

Ba mục ByteByteGo gần chủ đề này (CAP "một trong những thuật ngữ bị hiểu sai nhiều nhất", eventual consistency patterns, delivery semantics) khớp với hướng bổ sung. Ghi chú: index ByteByteGo **không có** mục nào về Raft/Paxos hay logical clock, nên phần đó dựa vào kiến thức nền (DDIA) và cần kiểm lại khi soạn.

## 5. Cấu trúc: vì sao design pattern "chia sai" và đã sửa thế nào

**Lỗi gốc.** Cây chỉ có ba cấp cố định (track → module → lesson). Khi roadmap có thứ cần *một thư mục lớn chứa nhiều module* (Design Patterns = Creational + Structural + Behavioral), công cụ chỉ cho phép đặt cả ba ngang hàng với OOP, SOLID, UML… Hệ quả: người xem cây không thấy "Design Patterns" là một chủ đề, và danh sách 20 module phẳng trộn các đơn vị rất khác cỡ.

**Sửa.** Thêm loại node **`area`** (thư mục lớn chỉ chứa module hoặc area khác), độ sâu linh hoạt:

```
track  >  area  >  module  >  lesson            (module là nơi duy nhất chứa bài học)
lld/design-patterns/                              ← area
  creational-patterns/  structural-patterns/  behavioral-patterns/   ← module
    factory-patterns/  builder/  singleton/ …                         ← lesson (mỗi pattern hoặc cụm pattern một bài)
```

Đã lập kế hoạch bài cho cả ba module pattern: Creational 4 bài, Structural 4 bài, Behavioral 7 bài (23 pattern GoF + Object Pool, Lazy Initialization, Null Object, Event Bus).

**Các chỗ tương tự đã tìm và sửa:**

| # | Vấn đề tương tự | Cách xử lý |
|---|-----------------|-----------|
| 1 | 20 module HLD phẳng, trộn "Networking" (nền tảng) với "Consensus" (nâng cao) | Gom vào 7 area: foundations, data, scale-and-performance, distributed-systems, architecture-and-integration, security, operations |
| 2 | 20 module LLD phẳng | Gom vào 5 area: foundations, code-quality, design-patterns, application-design, runtime-and-performance |
| 3 | Module quá lớn hoặc trộn nhiều câu hỏi: distributed-systems (21), security (23), infrastructure (19), database-design (20), observability (20), search & data processing (17) | Tách thành 4 / 2 / 3 / 2 / 2 / 3 module lá theo câu hỏi trung tâm |
| 4 | Khái niệm trùng giữa các module cùng track (14 chỗ) | Quy tắc "chủ sở hữu": dạy ở module giải đúng vấn đề đó; module còn lại ghi vào `out_of_scope`. Bảng bên dưới |
| 5 | Khái niệm trùng giữa HLD và LLD (RBAC, CQRS, Clean/Hexagonal Architecture…) | **Giữ cả hai**: khác tầng trừu tượng (khái niệm vs cài đặt). Khi soạn, bài HLD nói "cái gì và vì sao", bài LLD nói "viết thế nào"; hai bài tham chiếu nhau |
| 6 | Bài toán thực hành thiếu các bài kinh điển | +7 HLD, +6 LLD (mục 6) |
| 7 | Module trỏ prerequisite bằng tên cũ sau khi tách | Đã sinh lại mọi `prerequisites` theo id mới; `validate` kiểm tra |

**Khái niệm trùng cùng track — chủ sở hữu:**

| Khái niệm | Dạy ở (chủ) | `out_of_scope` ở |
|-----------|-------------|------------------|
| Connection Pooling | `hld/data/relational-databases` | `hld/foundations/networking` |
| Consistent Hashing | `hld/distributed-systems/membership-and-partitioning` | `hld/scale-and-performance/load-balancing` |
| API Gateway | `hld/foundations/api-design` | `hld/architecture-and-integration/distributed-patterns` |
| Service Discovery | `hld/architecture-and-integration/distributed-patterns` | `hld/operations/compute-and-containers` |
| Backpressure | `hld/architecture-and-integration/messaging` | `hld/scale-and-performance/rate-limiting` |
| Fault Tolerance | `hld/operations/reliability` | `hld/foundations/fundamentals` (chỉ giới thiệu từ vựng) |
| Health Check | `hld/scale-and-performance/load-balancing` | `hld/operations/observability` |
| Chain of Responsibility | `lld/design-patterns/behavioral-patterns` | `lld/application-design/business-logic-workflow` |
| Domain Invariants | `lld/application-design/ddd` | `lld/application-design/business-logic-workflow` |
| Fail Fast | `lld/foundations/design-principles` | `lld/code-quality/error-handling` |
| Input Validation | `lld/code-quality/security-implementation` | `lld/application-design/api-interface-design` |
| Sorting | `lld/runtime-and-performance/data-structures-algorithms` | `lld/application-design/api-interface-design` |
| Lazy Loading | `lld/application-design/enterprise-patterns` | `lld/application-design/data-modeling` |
| Object Pool | `lld/design-patterns/creational-patterns` | `lld/runtime-and-performance/data-structures-algorithms` |

"Ngoài phạm vi" ở đây nghĩa là **không có bài riêng**; bài ở module đó vẫn được nhắc tới khái niệm khi cần.

## 6. Bài toán thực hành bổ sung

Đối chiếu bài toán roadmap với danh mục System Design Primer, ByteByteGo và hai tập của Alex Xu:

| Track | Bài thêm | Lý do |
|-------|----------|-------|
| `hld-cases` | Key-Value Store, Unique ID Generator, Web Crawler, Ad Click Aggregation, Proximity Service (Nearby Friends), Real-time Leaderboard, Collaborative Editor (Google Docs) | Xuất hiện ở ≥ 2 nguồn chuẩn và là chỗ vận dụng trực tiếp các khái niệm mới thêm (partitioning, ID generation, probabilistic structures, clocks, CRDT) |
| `lld-cases` | Chess Game, Text Editor with Undo/Redo, Pub/Sub System, Rate Limiter, In-memory File System, Meeting Room Scheduler | Bài LLD kinh điển cho Command/Memento, Observer/Mediator, Composite, Token Bucket |

Các bài này có `roadmap_no: null` trong frontmatter.

## 6b. Mảng mới: AI/LLM và phỏng vấn

**Nguồn và độ tin cậy.** Repo `awesome-system-design-resources` được đọc đầy đủ: nó **không có mục AI/LLM/RAG/ML nào**, và chỉ có **một mục** về phỏng vấn ("How to Answer a System Design Interview Problem", không có nội dung con) — nên không dùng được làm nguồn cho hai mảng này. Chỉ lấy từ repo đó: danh mục bài toán, papers, bài báo (xem `reading-list.md`) và vài khái niệm còn thiếu (Checksums, Peer-to-Peer, Push vs Pull). Nguồn thực sự dùng: ByteByteGo (mục AI, chỉ tiêu đề), bài blog vLLM về PagedAttention (đã đọc, số liệu dùng được trong `research.md`), System Design Primer (khung 4 bước), và **kiến thức nền** của người soạn.

**`hld/ai-systems` (area, 4 module, 64 khái niệm, 13 bài):**

| Module | Câu hỏi trung tâm | Bài |
|--------|-------------------|-----|
| `ml-systems` | Đưa mô hình học máy vào production thế nào? | ml-in-production · model-lifecycle · retrieval-and-ranking |
| `llm-serving` | Phục vụ LLM nhanh, rẻ, ổn định thế nào? | llm-inference-basics · serving-throughput · llm-capacity-and-cost · llm-api-layer |
| `rag-and-vector-search` | Cho mô hình trả lời dựa trên dữ liệu riêng thế nào? | embeddings-and-vector-indexes · rag-pipeline · rag-in-production |
| `llm-applications` | Xây ứng dụng/agent đáng tin cậy trên LLM thế nào? | agents-and-tools · llm-safety-and-reliability · llm-evals-and-ops |

Ghi chú nội dung (cần đưa vào `research.md` khi soạn): bài vLLM nêu hệ thống phục vụ cũ lãng phí **60–80%** bộ nhớ KV cache vì phân mảnh và đặt trước, PagedAttention giảm lãng phí còn **dưới 4%**, đạt tới **24×** throughput so với HuggingFace Transformers và **3.5×** so với TGI trên cấu hình đo của họ (LLaMA-7B trên A10G, LLaMA-13B trên A100 40GB, dữ liệu ShareGPT). Đây là số của **một bài đo năm 2023 trên phần cứng cụ thể** — dùng như ví dụ bậc độ lớn, ghi rõ điều kiện, không phát biểu như hằng số. Bài vLLM **không** định nghĩa continuous batching, prefill/decode, nên các khái niệm đó cần nguồn khác.

**Bài toán AI** (`hld-cases/ai-systems`, 5 bài): LLM Chat Service, Enterprise RAG Assistant, Recommendation System, ML Model Serving Platform, Real-time Fraud Detection.

**Bài toán bổ sung nhờ repo awesome** (7 bài HLD, thêm vào các nhóm sẵn có): Load Balancer, CDN, Authentication System, Video Conferencing (Zoom), Code Deployment System, Distributed Object Storage (S3-like), Distributed Locking Service. Tổng bài bổ sung ngoài roadmap: 13 (đợt 1) + 5 (AI) + 7 + 9 (hai đợt đối chiếu repo awesome) = 34. Đối chiếu chi tiết với repo awesome: `awesome-coverage.md`.

**`50-interview` (track, 4 module, 47 khái niệm, 13 bài):**

| Module | Nội dung |
|--------|----------|
| `hld-interview` | rubric, khung trả lời, giao tiếp và thời gian, lỗi thường gặp, một phiên mẫu |
| `lld-interview` | khung làm bài LLD, pattern/edge case/code trong phỏng vấn, câu hỏi mở rộng |
| `ai-system-design-interview` | khung ML system design và LLM/RAG system design |
| `preparation-and-practice` | kế hoạch ôn, mock interview, kể về dự án của mình |

**Cảnh báo nguồn:** các khái niệm về rubric, mức kỳ vọng theo level (mid/senior/staff), red/green flags là **kinh nghiệm phổ biến, chưa có nguồn chính thức** trong repo. Khi soạn bài phải tìm nguồn (hoặc ghi rõ đó là quan điểm của người giảng).

**Khác `intro/design-process`:** quy trình thiết kế là *phương pháp*; track phỏng vấn là *cách trình diễn* phương pháp trong 45 phút có người đối thoại.

## 7. Chưa thêm vào cây (cần quyết định)

| Mảng | Gợi ý | Ghi chú |
|------|-------|---------|
| **Kiến trúc hệ thống thực tế** (Netflix, Uber, Discord, Twitter/X…) | track "Case study kiến trúc thực" | ByteByteGo có cả mục; cần nguồn tin cậy cho từng công ty. Mới có 6 bài báo gợi ý trong `reading-list.md` |
| **Papers kinh điển** | đã có danh sách trong `reading-list.md`, gắn theo module | Chưa gắn vào `research.md` của bài nào; chưa ai đọc lại |
| **System design phía client/mobile** (offline-first, đồng bộ, push) | area nhỏ | Không có trong roadmap lẫn repo awesome |
| **Ngoài web:** game thời gian thực, IoT, blockchain | tuỳ đối tượng khoá học | Cân nhắc theo mục tiêu |
| **Quyền riêng tư, tuân thủ sâu** (GDPR, PCI DSS) | mới có 1 khái niệm trong `data-and-network-protection` | Mở rộng nếu nhắm tới fintech/y tế |
| Họ bài *Instagram/TikTok/Shopify* không có bài riêng | thêm khi cần | Xem `awesome-coverage.md` mục 5 |
| **MLOps/AI chuyên sâu** (huấn luyện phân tán, fine-tuning, RLHF, đánh giá mô hình nền) | mở rộng `hld/ai-systems` | Mảng AI hiện thiên về *phục vụ* và *ứng dụng*, ít về *huấn luyện* |

## 8. Giới hạn của báo cáo này

- Việc "thêm khái niệm" là **đề xuất của người soạn** dựa trên đối chiếu; chưa ai review nội dung. Mỗi khái niệm thêm có dấu `+` trong README module và nằm trong `added_concepts` để dễ gỡ nếu không đồng ý.
- Mục lục System Design Primer và ByteByteGo được tải qua công cụ trích xuất: **phần sau của cả hai là tóm tắt tự động**, có thể thiếu hoặc gộp tiêu đề. DDIA, Alex Xu, SRE Book, AWS Well-Architected chỉ đối chiếu từ trí nhớ, chưa mở lại.
- Chưa đánh giá **độ sâu** của từng khái niệm (một khái niệm có thể cần một đoạn hay cả một bài) — việc đó nằm ở giai đoạn lập kế hoạch bài của từng module.
- Các kế hoạch bài mới (capacity-estimation, consistency-and-cap, design patterns, AI, phỏng vấn) chỉ ở trạng thái `planned`, chưa có nội dung. Chỉ bài mẫu `cache-patterns` đã có nội dung.

## 9. Chi tiết: khái niệm đã bổ sung theo module

Tổng **196** khái niệm cho HLD/LLD hiện có (không tính 64 khái niệm của area AI và 47 của track phỏng vấn, xem mục 6b). Sinh từ trường `added_concepts` trong README mỗi module.

| Module | Số | Khái niệm thêm |
|--------|----|----------------|
| `hld/foundations/fundamentals` | 2 | Requirements Clarification (scope, scale, constraints); Amdahl's Law |
| `hld/foundations/networking` | 6 | TCP Handshake & Congestion Control; TLS Handshake; Head-of-line Blocking; Event-driven I/O & the C10K Problem; Checksums & Error Detection; WebRTC (peer-to-peer real-time media) |
| `hld/foundations/capacity-estimation` | 15 | Latency Numbers (memory, SSD, network, cross-region); Throughput Numbers (memory, SSD, network, per-component QPS); Powers of Two & Data Units (KB to PB); Time Conversions (about 10^5 seconds per day); Availability Nines & Downtime; Round-trip Costs (TCP/TLS handshake, +1 RTT); Compression Ratios; Exponent Arithmetic (c × 10^e); Fermi Decomposition; Units as Checksum & Sanity Check; Little's Law; Replication Factor & Storage Overhead; Headroom & Target Utilization; Cache Sizing (80/20 rule); Cost Estimation (compute, storage, egress, requests) |
| `hld/foundations/api-design` | 5 | Serialization Formats (JSON, Protocol Buffers, Avro); Cursor-based Pagination; Schema Evolution & Backward Compatibility; Async Request-Reply (202 Accepted); Batch APIs |
| `hld/foundations/tradeoffs` | 18 | Scalability vs Performance; Vertical vs Horizontal Scaling; Latency vs Throughput; SQL vs NoSQL; Consistency vs Availability (CAP); Strong vs Eventual Consistency; Read-Through vs Write-Through Cache; Batch vs Stream Processing; Synchronous vs Asynchronous Processing; Stateful vs Stateless Architecture; Long Polling vs WebSockets; Normalization vs Denormalization; Monolithic vs Microservices; REST vs GraphQL; REST vs RPC; TCP vs UDP; Concurrency vs Parallelism; Push vs Pull Architecture |
| `hld/data/relational-databases` | 3 | Write-Ahead Log (WAL); Composite & Covering Index; Serializable Isolation & Write Skew |
| `hld/data/nosql-databases` | 5 | NewSQL (Spanner, CockroachDB); Vector Database; Polyglot Persistence; Choosing a Database (decision framework); Access-pattern-driven Data Modeling |
| `hld/data/database-scaling` | 5 | Cross-shard Queries & Transactions; Secondary Indexes in Partitioned Databases; Read-your-writes with Replica Lag; Hinted Handoff & Read Repair; Federation (functional partitioning) |
| `hld/data/storage-systems` | 3 | Erasure Coding & RAID; CDN Push vs Pull & Edge Invalidation; Consistency of Object Stores |
| `hld/data/search-and-geospatial` | 2 | Search Relevance (TF-IDF, BM25); Vector Search & Embeddings (ANN) |
| `hld/data/data-processing` | 3 | Stream Windows & Watermarks; MapReduce; Data Pipeline Orchestration |
| `hld/data/probabilistic-data-structures` | 3 | HyperLogLog (cardinality estimation); Count-Min Sketch (frequency estimation); Top-K (Heavy Hitters) |
| `hld/scale-and-performance/scalability` | 4 | Scale Cube (X/Y/Z axis); Stateless Services & Session Externalization; Queue-based Load Leveling; Diminishing Returns of Scaling |
| `hld/scale-and-performance/load-balancing` | 4 | DNS-based Load Balancing & Anycast; TLS Termination; Connection Draining; Load Balancer High Availability (no SPOF) |
| `hld/scale-and-performance/caching` | 7 | HTTP Caching (Cache-Control, ETag); Multi-level Cache (L1/L2); Hot Key Problem; Cache Warming; Request Coalescing (Single-flight); Negative Caching; Refresh-ahead |
| `hld/scale-and-performance/rate-limiting` | 4 | Rate Limiter Placement (client, gateway, service); Rate Limit Responses (429, Retry-After); Per-tenant Quotas & Fair Usage; Retry Storm & Thundering Herd |
| `hld/distributed-systems/consistency-and-cap` | 7 | Linearizability; Sequential Consistency; Monotonic Reads; Tunable Consistency (N/R/W); CP vs AP Systems in Practice; CRDTs & Conflict Resolution (LWW); Common CAP Misconceptions |
| `hld/distributed-systems/time-and-ordering` | 4 | Physical Clocks & Clock Drift; Happens-before Relation; Hybrid Logical Clocks; Bounded Clock Uncertainty (TrueTime) |
| `hld/distributed-systems/consensus-and-coordination` | 5 | Fencing Tokens & Leases; Coordination Services (ZooKeeper, etcd); Replicated State Machine; Distributed ID Generation (Snowflake, UUID, ULID); Byzantine Fault Tolerance (overview) |
| `hld/distributed-systems/membership-and-partitioning` | 4 | Failure Detection (heartbeats, phi accrual); Virtual Nodes; Rendezvous Hashing; Anti-entropy & Merkle Trees |
| `hld/architecture-and-integration/architecture-styles` | 7 | Database per Service; Distributed Monolith (anti-pattern); Conway's Law; Architecture Decision Records (ADR); C4 Model & System Context Diagram; Peer-to-Peer Architecture; Push vs Pull Architecture |
| `hld/architecture-and-integration/messaging` | 5 | Queue vs Log vs Pub/Sub (choosing); Kafka Internals (segments, replication, ISR); Competing Consumers; Delayed & Scheduled Messages; Poison Message |
| `hld/architecture-and-integration/distributed-patterns` | 5 | Two-Phase Commit (2PC); Choreography vs Orchestration; Compensating Transaction; Claim Check; Hedged Requests |
| `hld/security/identity-and-access` | 1 | Session Management & Token Revocation |
| `hld/security/data-and-network-protection` | 4 | OWASP Top 10 (overview); Threat Modeling (STRIDE); Data Privacy & Compliance (GDPR, PCI DSS); CORS & Content Security Policy |
| `hld/operations/reliability` | 4 | Availability Math (series vs parallel); MTBF & MTTR; Backup Strategies (3-2-1); Geo-Replication & Data Residency |
| `hld/operations/compute-and-containers` | 2 | Serverless (FaaS); Edge Computing |
| `hld/operations/cloud-networking` | 1 | Multi-cloud & Vendor Lock-in |
| `hld/operations/delivery-and-deployment` | 3 | GitOps; Database Schema Migrations in Deployments; Twelve-Factor App & Configuration Management |
| `hld/operations/observability` | 4 | Golden Signals; Alert Design & Alert Fatigue; On-call & Incident Response; Postmortems |
| `hld/operations/performance-engineering` | 2 | Queueing Basics (utilization vs latency); Benchmarking Methodology |
| `lld/foundations/oop` | 2 | Generics (parametric polymorphism); Value vs Reference Semantics |
| `lld/foundations/design-principles` | 2 | Rule of Three; Postel's Law (Robustness Principle) |
| `lld/foundations/uml` | 2 | Deployment Diagram; Sequence Diagram Fragments (alt, loop, opt) |
| `lld/code-quality/clean-code` | 2 | Code Review Practices; Static Analysis & Linters |
| `lld/code-quality/refactoring` | 3 | Characterization Tests (legacy code); Branch by Abstraction; Mikado Method |
| `lld/code-quality/error-handling` | 2 | Compensating Actions & Cleanup on Failure; Timeout & Cancellation Propagation |
| `lld/code-quality/testing` | 2 | Testing Concurrent & Async Code; Flaky Tests |
| `lld/code-quality/security-implementation` | 3 | OWASP Top 10 in Code; Dependency & Supply-chain Security (SCA); CORS & Security Headers |
| `lld/design-patterns/creational-patterns` | 2 | Object Pool; Lazy Initialization |
| `lld/design-patterns/behavioral-patterns` | 2 | Null Object; Event Bus (Observer variants) |
| `lld/application-design/enterprise-patterns` | 2 | Service Locator (and why to avoid it); Money Pattern |
| `lld/application-design/application-architecture` | 2 | Architecture Tests (enforcing the dependency rule); Use Case / Interactor |
| `lld/application-design/ddd` | 3 | Event Storming; Context Map Patterns (Shared Kernel, Customer-Supplier); Domain Event vs Integration Event |
| `lld/application-design/data-modeling` | 3 | Indexing Strategy from Query Patterns; Multi-tenancy Data Models; Temporal Data & History Tables |
| `lld/application-design/api-interface-design` | 2 | Webhook Design (signing, retries); Problem Details Error Format (RFC 9457) |
| `lld/application-design/business-logic-workflow` | 2 | Saga Orchestrator Implementation; Idempotent Command Handling |
| `lld/runtime-and-performance/concurrency` | 6 | Actor Model; Event Loop / Reactor Pattern; Lock-free Programming & CAS; Immutable Data & Copy-on-write; Structured Concurrency; Blocking vs Non-blocking Queues |
| `lld/runtime-and-performance/data-structures-algorithms` | 7 | LRU Cache Implementation (HashMap + Doubly Linked List); Skip List; Bloom Filter Implementation; Token Bucket Implementation; Consistent Hashing Implementation (ring, virtual nodes); Load Balancing Algorithms Implementation (round robin, weighted, least connections, IP hash); Rate Limiting Algorithms Implementation (fixed/sliding window, leaky bucket) |
