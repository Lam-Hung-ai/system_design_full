# Danh sách đọc thêm (papers, bài báo kỹ thuật, kênh học)

> Tiêu đề lấy từ repo [awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources) (đã đọc mục lục), **trừ các dòng đánh dấu "đề xuất"** là do người soạn thêm. Việc gắn vào module là nhận định của người soạn.
> **Chưa ai đọc lại các tài liệu này để kiểm chứng.** Khi dùng vào nội dung bài: mở tài liệu, ghi vào `research.md` của bài, đặt trạng thái `verified`/`unverified`.

## Papers

| Paper | Gắn vào module | Ghi chú |
|-------|----------------|---------|
| Paxos: The Part-Time Parliament | `hld/distributed-systems/consensus-and-coordination` | |
| In Search of an Understandable Consensus Algorithm (Raft) | `hld/distributed-systems/consensus-and-coordination` | đề xuất (không có trong repo awesome) |
| The Chubby lock service for loosely-coupled distributed systems | `hld/distributed-systems/consensus-and-coordination` | khoá phân tán |
| ZooKeeper: Wait-free coordination for Internet-scale systems | `hld/distributed-systems/consensus-and-coordination` | |
| Dynamo: Amazon's Highly Available Key-value Store | `hld/distributed-systems/consistency-and-cap`, `…/membership-and-partitioning`, `hld/data/nosql-databases` | quorum, consistent hashing, hinted handoff |
| Spanner: Google's Globally-Distributed Database | `hld/distributed-systems/time-and-ordering`, `hld/data/nosql-databases` | TrueTime, NewSQL |
| Bigtable: A Distributed Storage System for Structured Data | `hld/data/nosql-databases` | wide-column |
| The Log-Structured Merge-Tree (LSM-Tree) | `hld/data/relational-databases` ("B-Tree, LSM-Tree") | |
| The Google File System | `hld/data/storage-systems` | |
| MapReduce: Simplified Data Processing on Large Clusters | `hld/data/data-processing` | |
| Kafka: a Distributed Messaging System for Log Processing | `hld/architecture-and-integration/messaging` | |
| Scaling Memcache at Facebook (NSDI '13) | `hld/scale-and-performance/caching` | đề xuất; đã dùng làm nguồn trong bài `cache-patterns` |
| Efficient Memory Management for LLM Serving with PagedAttention (arXiv 2309.06180) | `hld/ai-systems/llm-serving` | đề xuất; được dẫn trong bài blog vLLM đã đọc |

## Bài báo kỹ thuật (engineering articles)

| Bài | Gắn vào bài toán / module |
|-----|---------------------------|
| How Discord stores trillions of messages | `hld/data/nosql-databases`, `hld-cases/realtime-and-social/chat-system` |
| Real time messaging at Slack | `hld-cases/realtime-and-social/chat-system` |
| How Airbnb avoids double payments in a Distributed Payments System | `hld-cases/commerce-and-finance/payment-system` (idempotency) |
| Stripe's payments APIs - The first 10 years | `hld-cases/commerce-and-finance/payment-system`, `hld/foundations/api-design` |
| How Canva scaled Media uploads from Zero to 50 Million per Day | `hld-cases/data-storage-and-ingestion/file-storage-system` |
| Building In-Video Search at Netflix | `hld/data/search-and-geospatial` |

## Kênh học và khoá học (tên theo repo awesome)

Kênh YouTube: ByteByteGo, Gaurav Sen, Tech Dummies (Narendra L), codeKarle, System Design Interview, sudoCODE, Success in Tech. Sách: *Designing Data-Intensive Applications*. Bản tin: AlgoMaster. Khoá học (theo repo awesome): "System Design Fundamentals" và "System Design Interviews" (cả hai của AlgoMaster). Dùng làm tài liệu **học viên đọc thêm**, không dùng làm nguồn sao chép nội dung.

## Đối chiếu bài toán thực hành

Danh sách "System Design Interview Problems" của repo awesome (45 bài, chia Easy/Medium/Hard) so với `hld-cases` + `lld-cases`:

- **Đã có** (cùng hoặc gần cùng bài): URL Shortener, Autocomplete, Load Balancer, CDN, Parking Garage, Vending Machine, Key-Value Store, Distributed Cache, Authentication System, UPI/Payment/Digital Wallet, WhatsApp (chat), Notification, Job Scheduler, Twitter/Facebook/Instagram/Reddit (news feed), Netflix/YouTube (video streaming), E-commerce, Rate Limiter, Message Queue, Flight/Ticket Booking, Analytics Platform (logging & monitoring), Yelp (proximity), Uber, Google Docs, Dropbox, Web Crawler, Code Deployment, Distributed Cloud Storage (S3), Distributed Locking.
- **Đã thêm sau đợt đối chiếu thứ hai:** Google Search, Google Maps, Spotify, Tinder, Food Delivery, Online Code Editor, Airbnb, Reddit, UPI. Bảng đối chiếu đầy đủ: `awesome-coverage.md`.
