# Đối chiếu với `awesome-system-design-resources`

> Trả lời: nội dung hiện tại đã bao phủ hết repo [ashishps1/awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources) chưa. Bảng dưới được **sinh từ chính cây `content/`** (không gõ tay) nên id luôn tồn tại.

## 1. Kết luận

**Bao phủ ở mức chủ đề và ở mức kế hoạch bài: đủ. Bao phủ ở mức nội dung đã soạn: chưa** (mới 1/315 bài có nội dung). Cụ thể:

| Thành phần của repo | Số mục | Kết quả |
|---------------------|--------|---------|
| Khái niệm (Core, Networking, API, Database, Caching, Async, Distributed, Architecture, Tradeoffs) | 68 | **68/68** có trong kho khái niệm của một module. Và **68/68** đã được gán cho một *bài* cụ thể (sau đợt chia bài cho toàn bộ module) |
| Bài toán thiết kế (Easy/Medium/Hard) | 45 | **37** có bài riêng; **8** ánh xạ vào bài gần đúng cùng "họ" (Instagram/Facebook/Twitter → news feed; Netflix/YouTube/TikTok → video streaming; Shopify → e-commerce; Flight Booking → ticket booking) |
| Papers (10), bài báo kỹ thuật (6), kênh YouTube (7), sách, bản tin, khoá học | 27 | đã đưa vào `reading-list.md`, gắn theo module (chưa ai đọc lại để kiểm chứng) |
| Mục "How to Answer a System Design Interview Problem" | 1 | module `interview/hld-interview`; có bảng so sánh các biến thể khung (4/7/8/10 bước) |
| Thư mục `implementations/` (consistent hashing, 5 thuật toán load balancing, 5 thuật toán rate limiting; Java và Python) | 3 nhóm | có khái niệm tương ứng (xem mục 4); **chỉ tham khảo, không sao chép code** vì repo dùng **GPL-3.0** |
| Thư mục `diagrams/` (2 hình) | 2 | `interview-template.png` = khung 7 bước, đã đối chiếu (mục 3); `system-design-github.png` chỉ là hình minh hoạ chung, không có nội dung riêng |

## 2. Lỗ hổng tìm thấy và đã xử lý trong đợt đối chiếu này

| # | Lỗ hổng | Xử lý |
|---|---------|-------|
| 1 | Repo coi **cặp đánh đổi** (SQL vs NoSQL, strong vs eventual, sync vs async…) là chủ đề hạng nhất (12 mục + bài "Top 15 Tradeoffs"). Cây có đủ cả hai vế của từng cặp nhưng **không có bài so sánh và chọn** | Thêm module `hld/foundations/tradeoffs` (18 cặp, 4 bài). Danh sách 15 cặp lấy từ bài "Top 15 Tradeoffs" (đã đọc, đủ 15 tiêu đề) + 3 cặp từ README |
| 2 | **9 bài toán** của repo chưa có bài: UPI, Spotify, Tinder, Reddit, Google Search, Airbnb, Google Maps, Food Delivery, Online Code Editor | Thêm 9 bài vào `hld-cases` (đã có thêm Load Balancer, CDN, Authentication, Zoom, Code Deployment, S3, Distributed Lock ở đợt trước) |
| 3 | Khung phỏng vấn của repo có **thứ tự khác** khung của cây (Database trước hay sau API, HLD trước hay sau API) | Thêm khái niệm "Answer Framework Variants Compared", "Calibrating Clarifying Questions", "Stating Assumptions Explicitly" vào `interview/hld-interview`; bảng biến thể trong `source.md` của module |
| 4 | `implementations/` có code cho consistent hashing, LB algorithms, rate limiting — cây chỉ nhắc *khái niệm* | Thêm 3 khái niệm "…Implementation" vào `lld/runtime-and-performance/data-structures-algorithms` để bài thực hành có chỗ dạy phần cài đặt (viết code **của chúng ta**) |
| 5 | Khoá học "System Design Fundamentals / Interviews" của AlgoMaster chưa ghi nhận | Ghi vào `reading-list.md` |

## 3. Khung phỏng vấn: hình `interview-template.png` so với cây

Hình (đã xem trực tiếp) gồm 7 bước: Clarify Requirements → Capacity Estimation → High-Level Design → Database Design → API Design → Dive into Key Components → Address Key Issues (Scalability, Reliability). So với `intro/design-process` (8 bước: requirement, capacity, API, database, HLD, detailed design, scaling & reliability, trade-off) nội dung **trùng**, khác thứ tự (hình đặt HLD trước, rồi Database, rồi API; trang "answering framework" của cùng tác giả lại đặt API trước HLD). Kết luận cho giáo trình: **không có thứ tự "chuẩn"**; dạy nguyên tắc chung và cho phép chọn biến thể. Chi tiết và độ tin cậy của từng nguồn: `content/50-interview/01-hld-interview/source.md`.

## 4. Bảng khái niệm: README → cây

"Bài phụ trách" là bài được gán khái niệm đó (trạng thái trong ngoặc). Bài mới chỉ ở mức `planned`: chưa có brief hay nội dung.

### Core Concepts

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| Scalability | Scalability | `hld/foundations/fundamentals` | `performance-metrics` (planned) |
| Availability | Availability | `hld/foundations/fundamentals` | `dependability` (planned) |
| Reliability | Reliability | `hld/foundations/fundamentals` | `dependability` (planned) |
| SPOF | Single Point of Failure (SPOF) | `hld/foundations/fundamentals` | `dependability` (planned) |
| Latency vs Throughput vs Bandwidth | Latency vs Throughput | `hld/foundations/tradeoffs` | `tradeoff-thinking` (planned) |
| Consistent Hashing | Consistent Hashing | `hld/distributed-systems/membership-and-partitioning` | `partitioning` (planned) |
| CAP Theorem | CAP Theorem | `hld/distributed-systems/consistency-and-cap` | `cap-theorem` (planned) |
| Failover | Failover | `hld/operations/reliability` | `failover-and-regions` (planned) |
| Fault Tolerance | Fault Tolerance | `hld/operations/reliability` | `availability-math` (planned) |

### Networking Fundamentals

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| OSI Model | OSI Model, TCP/IP Model | `hld/foundations/networking` | `network-stack` (planned) |
| IP Addresses | IP, Port, Socket | `hld/foundations/networking` | `network-stack` (planned) |
| DNS | DNS | `hld/foundations/networking` | `dns-proxy` (planned) |
| Proxy vs Reverse Proxy | Reverse Proxy | `hld/foundations/networking` | `dns-proxy` (planned) |
| HTTP/HTTPS | HTTPS, SSL/TLS | `hld/foundations/networking` | `http-tls` (planned) |
| TCP vs UDP | TCP vs UDP | `hld/foundations/networking` | `transport` (planned) |
| Load Balancing | Layer 4 Load Balancer | `hld/scale-and-performance/load-balancing` | `lb-layers` (planned) |
| Checksums | Checksums & Error Detection | `hld/foundations/networking` | `network-stack` (planned) |

### API Fundamentals

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| APIs / REST | REST API | `hld/foundations/api-design` | `api-styles` (planned) |
| API Gateway | API Gateway | `hld/foundations/api-design` | `gateway-bff` (planned) |
| REST vs GraphQL | GraphQL | `hld/foundations/api-design` | `api-styles` (planned) |
| WebSockets | WebSocket | `hld/foundations/api-design` | `realtime-push` (planned) |
| Webhooks | Webhook | `hld/foundations/api-design` | `realtime-push` (planned) |
| Idempotency | Idempotency | `hld/foundations/api-design` | `reliable-calls` (planned) |
| Rate limiting | Token Bucket | `hld/scale-and-performance/rate-limiting` | `limit-algorithms` (planned) |
| API Design | API Versioning | `hld/foundations/api-design` | `api-contract` (planned) |

### Database Fundamentals

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| Databases Types | Key-Value Database | `hld/data/nosql-databases` | `nosql-models` (planned) |
| ACID Transactions | ACID | `hld/data/relational-databases` | `transactions` (planned) |
| SQL vs NoSQL | SQL vs NoSQL | `hld/foundations/tradeoffs` | `data-tradeoffs` (planned) |
| Database Scaling | Database Sharding | `hld/data/database-scaling` | `sharding-strategies` (planned) |
| Database Indexes | Database Indexing | `hld/data/relational-databases` | `indexing` (planned) |
| Database Partitioning | Database Partitioning | `hld/data/database-scaling` | `partitioning` (planned) |
| Database Sharding | Database Sharding | `hld/data/database-scaling` | `sharding-strategies` (planned) |
| Database Replication | Database Replication | `hld/data/database-scaling` | `replication` (planned) |
| Bloom Filters | Bloom Filter | `hld/data/probabilistic-data-structures` | `bloom-filter` (planned) |

### Caching Fundamentals

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| Caching 101 | Cache Hit/Miss | `hld/scale-and-performance/caching` | `caching-fundamentals` (planned) |
| Caching Strategies | Cache Aside | `hld/scale-and-performance/caching` | `cache-patterns` (drafted) |
| Cache Eviction Policies | Cache Eviction | `hld/scale-and-performance/caching` | `eviction-and-invalidation` (planned) |
| Distributed Caching | Distributed Cache | `hld/scale-and-performance/caching` | `caching-fundamentals` (planned) |
| CDN | CDN Cache | `hld/scale-and-performance/caching` | `caching-fundamentals` (planned) |

### Asynchronous Communication

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| Pub/Sub | Publish/Subscribe | `hld/architecture-and-integration/messaging` | `messaging-basics` (planned) |
| Message Queues | Message Queue | `hld/architecture-and-integration/messaging` | `messaging-basics` (planned) |
| Message Brokers | Message Broker | `hld/architecture-and-integration/messaging` | `messaging-basics` (planned) |
| Change Data Capture | Change Data Capture (CDC) | `hld/data/data-processing` | `stream-and-cdc` (planned) |

### Distributed Systems & Microservices

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| HeartBeats | Failure Detection (heartbeats, phi accrual) | `hld/distributed-systems/membership-and-partitioning` | `membership` (planned) |
| Service Discovery | Service Discovery | `hld/architecture-and-integration/distributed-patterns` | `service-connectivity` (planned) |
| Consensus Algorithms | Distributed Consensus | `hld/distributed-systems/consensus-and-coordination` | `consensus-raft` (planned) |
| Distributed Locking | Distributed Lock | `hld/distributed-systems/consensus-and-coordination` | `locks-and-leases` (planned) |
| Gossip Protocol | Gossip Protocol | `hld/distributed-systems/membership-and-partitioning` | `membership` (planned) |
| Circuit Breaker | Circuit Breaker | `hld/architecture-and-integration/distributed-patterns` | `resilience` (planned) |
| Disaster Recovery | Disaster Recovery (DR) | `hld/operations/reliability` | `disaster-recovery` (planned) |
| Distributed Tracing | Distributed Tracing | `hld/operations/observability` | `logs-and-traces` (planned) |

### Architectural Patterns

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| Client-Server | Client-Server Architecture | `hld/foundations/fundamentals` | `requirements` (planned) |
| Microservices | Microservices Architecture | `hld/architecture-and-integration/architecture-styles` | `monolith-vs-services` (planned) |
| Serverless | Serverless Architecture | `hld/architecture-and-integration/architecture-styles` | `runtime-models` (planned) |
| Event-Driven | Event-Driven Architecture (EDA) | `hld/architecture-and-integration/architecture-styles` | `runtime-models` (planned) |
| Peer-to-Peer | Peer-to-Peer Architecture | `hld/architecture-and-integration/architecture-styles` | `runtime-models` (planned) |

### System Design Tradeoffs

| Mục trong README | Khái niệm trong cây | Module | Bài phụ trách |
|---|---|---|---|
| Top 15 Tradeoffs (module) | Scalability vs Performance | `hld/foundations/tradeoffs` | `tradeoff-thinking` (planned) |
| Vertical vs Horizontal | Vertical vs Horizontal Scaling | `hld/foundations/tradeoffs` | `architecture-and-scaling-tradeoffs` (planned) |
| Concurrency vs Parallelism | Concurrency vs Parallelism | `hld/foundations/tradeoffs` | `communication-tradeoffs` (planned) |
| Long Polling vs WebSockets | Long Polling vs WebSockets | `hld/foundations/tradeoffs` | `communication-tradeoffs` (planned) |
| Batch vs Stream | Batch vs Stream Processing | `hld/foundations/tradeoffs` | `data-tradeoffs` (planned) |
| Stateful vs Stateless | Stateful vs Stateless Architecture | `hld/foundations/tradeoffs` | `architecture-and-scaling-tradeoffs` (planned) |
| Strong vs Eventual | Strong vs Eventual Consistency | `hld/foundations/tradeoffs` | `tradeoff-thinking` (planned) |
| Read-Through vs Write-Through | Read-Through vs Write-Through Cache | `hld/foundations/tradeoffs` | `data-tradeoffs` (planned) |
| Push vs Pull | Push vs Pull Architecture | `hld/foundations/tradeoffs` | `architecture-and-scaling-tradeoffs` (planned) |
| REST vs RPC | REST vs RPC | `hld/foundations/tradeoffs` | `communication-tradeoffs` (planned) |
| Sync vs Async | Synchronous vs Asynchronous Processing | `hld/foundations/tradeoffs` | `architecture-and-scaling-tradeoffs` (planned) |
| Latency vs Throughput | Latency vs Throughput | `hld/foundations/tradeoffs` | `tradeoff-thinking` (planned) |

**Khái niệm cài đặt (từ `implementations/`)** nằm ở `lld/runtime-and-performance/data-structures-algorithms`: Consistent Hashing Implementation · Load Balancing Algorithms Implementation (round robin, weighted, least connections, IP hash) · Rate Limiting Algorithms Implementation. Các thuật toán *khái niệm* nằm ở `hld/scale-and-performance/load-balancing` và `…/rate-limiting`.

## 5. Bảng bài toán: README → cây

### Easy

| Bài trong README | Bài trong cây | Ghi chú |
|---|---|---|
| URL Shortener | `hld-cases/core-building-blocks/url-shortener` | có bài riêng |
| Autocomplete | `hld-cases/data-storage-and-ingestion/search-autocomplete` | có bài riêng |
| Load Balancer | `hld-cases/core-building-blocks/load-balancer` | mới |
| CDN | `hld-cases/core-building-blocks/cdn` | mới |
| Parking Garage | `lld-cases/oop-warm-ups/parking-lot` | có bài riêng |
| Vending Machine | `lld-cases/state-machines/vending-machine` | có bài riêng |
| Distributed Key-Value Store | `hld-cases/core-building-blocks/key-value-store` | có bài riêng |
| Distributed Cache | `hld-cases/core-building-blocks/distributed-cache` | có bài riêng |
| Authentication System | `hld-cases/platform-and-enterprise/authentication-system` | mới |
| UPI | `hld-cases/commerce-and-finance/upi-instant-payments` | mới |

### Medium

| Bài trong README | Bài trong cây | Ghi chú |
|---|---|---|
| WhatsApp | `hld-cases/realtime-and-social/chat-system` | có bài riêng |
| Spotify | `hld-cases/data-storage-and-ingestion/spotify-music-streaming` | mới |
| Instagram | `hld-cases/realtime-and-social/news-feed-system` | gần đúng: họ bài *feed* |
| Notification Service | `hld-cases/core-building-blocks/notification-system` | có bài riêng |
| Distributed Job Scheduler | `hld-cases/platform-and-enterprise/distributed-job-scheduler` | có bài riêng |
| Tinder | `hld-cases/realtime-and-social/tinder-matching` | mới |
| Facebook | `hld-cases/realtime-and-social/news-feed-system` | gần đúng: họ bài *feed* |
| Twitter | `hld-cases/realtime-and-social/news-feed-system` | gần đúng: họ bài *feed* |
| Reddit | `hld-cases/realtime-and-social/reddit-forum` | mới |
| Netflix | `hld-cases/data-storage-and-ingestion/video-streaming-system` | gần đúng: họ bài *video* |
| YouTube | `hld-cases/data-storage-and-ingestion/video-streaming-system` | gần đúng: họ bài *video* |
| Google Search | `hld-cases/data-storage-and-ingestion/google-search-engine` | mới |
| E-commerce (Amazon) | `hld-cases/commerce-and-finance/e-commerce-system` | có bài riêng |
| TikTok | `hld-cases/data-storage-and-ingestion/video-streaming-system` | gần đúng: video + `hld-cases/ai-systems/recommendation-system` |
| Shopify | `hld-cases/commerce-and-finance/e-commerce-system` | gần đúng: e-commerce + `multi-tenant-saas` |
| Airbnb | `hld-cases/commerce-and-finance/airbnb-marketplace` | mới |
| Rate Limiter | `hld-cases/core-building-blocks/rate-limiter` | có bài riêng |
| Distributed Message Queue (Kafka) | `hld-cases/platform-and-enterprise/distributed-message-broker` | có bài riêng |
| Flight Booking | `hld-cases/commerce-and-finance/ticket-booking-system` | gần đúng: họ bài *đặt chỗ* |
| Online Code Editor | `hld-cases/platform-and-enterprise/online-code-editor` | mới |
| Analytics Platform (Metrics & Logging) | `hld-cases/data-storage-and-ingestion/logging-monitoring-system` | có bài riêng |
| Payment System | `hld-cases/commerce-and-finance/payment-system` | có bài riêng |
| Digital Wallet | `hld-cases/commerce-and-finance/digital-wallet` | có bài riêng |

### Hard

| Bài trong README | Bài trong cây | Ghi chú |
|---|---|---|
| Location Based Service (Yelp) | `hld-cases/realtime-and-social/proximity-service` | có bài riêng |
| Uber | `hld-cases/realtime-and-social/ride-hailing-system` | có bài riêng |
| Food Delivery (DoorDash) | `hld-cases/realtime-and-social/food-delivery` | mới |
| Google Docs | `hld-cases/realtime-and-social/collaborative-editor` | có bài riêng |
| Google Maps | `hld-cases/data-storage-and-ingestion/google-maps` | mới |
| Zoom | `hld-cases/realtime-and-social/video-conferencing` | có bài riêng |
| File Sharing (Dropbox) | `hld-cases/data-storage-and-ingestion/file-storage-system` | có bài riêng |
| Ticket Booking (BookMyShow) | `hld-cases/commerce-and-finance/ticket-booking-system` | có bài riêng |
| Distributed Web Crawler | `hld-cases/data-storage-and-ingestion/web-crawler` | có bài riêng |
| Code Deployment System | `hld-cases/platform-and-enterprise/code-deployment-system` | có bài riêng |
| Distributed Cloud Storage (S3) | `hld-cases/data-storage-and-ingestion/object-storage-s3` | có bài riêng |
| Distributed Locking Service | `hld-cases/platform-and-enterprise/distributed-locking-service` | có bài riêng |

## 6. Giới hạn của lần đối chiếu này

- Đã đọc: toàn bộ README, cây thư mục (gồm `implementations/` và `diagrams/`, **chỉ liệt kê tên file, chưa đọc code**), hai hình, và 3 bài được README dẫn tới ("Top 15 Tradeoffs" đọc đủ; "30 Concepts" và "answering framework" **bị cắt giữa chừng**, phần sau chỉ là bản tóm tắt tự động).
- **Chưa đọc** khoảng 65 bài khái niệm khác mà README chỉ dẫn link (mỗi mục khái niệm trỏ tới một bài trên algomaster.io). Việc đối chiếu khái niệm dựa trên **tên mục**, không phải nội dung bài; một bài có thể dạy sâu hơn mức khái niệm trong cây.
- Việc khớp tên khái niệm dùng so khớp thủ công (có thể lệch cách gọi, ví dụ "IP Addresses" ↔ "IP, Port, Socket"). Không đánh giá **độ sâu** hay chất lượng.
- README có thể đã thay đổi so với lúc đọc; ghi nhận ngày đọc 2026-12-04.
- Danh sách bài toán "gần đúng" là quyết định có chủ ý: mỗi họ bài (feed, video, đặt chỗ) giữ **một** bài đại diện thay vì tám biến thể gần giống nhau. Nếu muốn có bài riêng cho Instagram/TikTok/Shopify… thì thêm bằng `new-lesson`.
