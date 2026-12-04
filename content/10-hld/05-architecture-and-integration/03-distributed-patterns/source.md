# Nguồn tham chiếu — Distributed Design Patterns – Mẫu thiết kế hệ thống

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Module này nhận **một phần** khái niệm của mục roadmap bên dưới (xem `concepts` trong README); các khái niệm còn lại thuộc module anh em trong cùng area. Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 651–672

````markdown
## 13. Distributed Design Patterns – Mẫu thiết kế hệ thống

| Design Pattern | Mục đích |
|--------|--------|
| API Gateway | Điểm truy cập tập trung |
| Service Discovery | Tìm kiếm service |
| Circuit Breaker | Ngăn lỗi lan truyền |
| Retry Pattern | Xử lý lại lỗi tạm thời |
| Timeout Pattern | Giới hạn thời gian chờ |
| Bulkhead Pattern | Cô lập tài nguyên và lỗi |
| Saga Pattern | Điều phối giao dịch phân tán |
| CQRS | Tách mô hình đọc và ghi |
| Event Sourcing | Lưu trạng thái thông qua chuỗi sự kiện |
| Transactional Outbox | Đảm bảo ghi dữ liệu và sự kiện nhất quán |
| Inbox Pattern | Quản lý việc tiếp nhận và xử lý message |
| Sidecar Pattern | Tách chức năng hỗ trợ khỏi ứng dụng |
| Strangler Fig | Chuyển đổi dần hệ thống cũ |
| Fan-out Pattern | Phân phối sự kiện đến nhiều đích |
| Scatter-Gather | Phân tán và tổng hợp kết quả |
| Leader-Follower | Điều phối node chính và node phụ |
| Ambassador Pattern | Trung gian giao tiếp mạng |
| Rate Limiting | Giới hạn lưu lượng |
````

## System-Design_roadmap.md · dòng 575–597

````markdown
## 10. Distributed Systems – Hệ thống phân tán

- CAP Theorem
- PACELC Theorem
- Strong Consistency
- Eventual Consistency
- Causal Consistency
- Read-after-write Consistency
- Quorum
- Consistent Hashing
- Distributed Lock
- Distributed Transaction
- Distributed Consensus
- Leader Election
- Raft
- Paxos
- Gossip Protocol
- Logical Clock
- Lamport Timestamp
- Vector Clock
- Split Brain
- Network Partition
- Clock Synchronization
````
