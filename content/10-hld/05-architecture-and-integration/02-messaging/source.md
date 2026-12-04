# Nguồn tham chiếu — Message Queue & Event Streaming

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 599–623

````markdown
## 11. Message Queue &amp; Event Streaming

- Message Broker
- Message Queue
- Producer, Consumer
- Publish/Subscribe
- Point-to-Point Messaging
- Event Streaming
- Topic, Partition, Offset
- Consumer Group
- Message Ordering
- Message Acknowledgement
- At-most-once Delivery
- At-least-once Delivery
- Exactly-once Semantics
- Dead Letter Queue (DLQ)
- Retry Mechanism
- Message Deduplication
- Idempotent Consumer
- Backpressure
- Consumer Lag
- Event Replay
- Schema Registry

Công nghệ: Kafka, RabbitMQ, Redis Streams, Amazon SQS, Apache Pulsar.
````

## System-Design_roadmap.md · dòng 126–143

````markdown
## 2.5. Message Queue – Xử lý bất đồng bộ

Sử dụng khi không cần xử lý tất cả công việc ngay trong một request.

Ví dụ: Khi người dùng đặt hàng thành công, hệ thống có thể đẩy sự kiện vào Message Queue để gửi email, thông báo và thực hiện các tác vụ hậu xử lý.

Các nội dung cần học\:

| Kiến thức | Công nghệ / Khái niệm |
|--------|--------|
| Message Broker | RabbitMQ |
| Event Streaming | Apache Kafka |
| Pub/Sub | Publish – Subscribe |
| Producer / Consumer | Gửi và nhận message |
| Retry | Xử lý lại khi lỗi |
| Dead Letter Queue | Lưu message xử lý thất bại |
| Idempotency | Tránh tác dụng phụ khi xử lý trùng |
| Delivery Guarantee | At-most-once, At-least-once, Exactly-once |
````
