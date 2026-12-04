---
type: module
id: hld/foundations/tradeoffs
title: "Trade-offs – Các cặp đánh đổi kinh điển"
track: hld
level: 1
lesson_plan: ready
prerequisites:
  - "hld/foundations/fundamentals"
technologies: []
sources: []
concepts:
  - "Scalability vs Performance"
  - "Vertical vs Horizontal Scaling"
  - "Latency vs Throughput"
  - "SQL vs NoSQL"
  - "Consistency vs Availability (CAP)"
  - "Strong vs Eventual Consistency"
  - "Read-Through vs Write-Through Cache"
  - "Batch vs Stream Processing"
  - "Synchronous vs Asynchronous Processing"
  - "Stateful vs Stateless Architecture"
  - "Long Polling vs WebSockets"
  - "Normalization vs Denormalization"
  - "Monolithic vs Microservices"
  - "REST vs GraphQL"
  - "REST vs RPC"
  - "TCP vs UDP"
  - "Concurrency vs Parallelism"
  - "Push vs Pull Architecture"
added_concepts:
  - "Scalability vs Performance"
  - "Vertical vs Horizontal Scaling"
  - "Latency vs Throughput"
  - "SQL vs NoSQL"
  - "Consistency vs Availability (CAP)"
  - "Strong vs Eventual Consistency"
  - "Read-Through vs Write-Through Cache"
  - "Batch vs Stream Processing"
  - "Synchronous vs Asynchronous Processing"
  - "Stateful vs Stateless Architecture"
  - "Long Polling vs WebSockets"
  - "Normalization vs Denormalization"
  - "Monolithic vs Microservices"
  - "REST vs GraphQL"
  - "REST vs RPC"
  - "TCP vs UDP"
  - "Concurrency vs Parallelism"
  - "Push vs Pull Architecture"
out_of_scope: []
---

# Trade-offs – Các cặp đánh đổi kinh điển

## Vai trò trong khoá học

Gom các cặp đánh đổi mà mọi bài thiết kế và phỏng vấn đều chạm tới (SQL vs NoSQL, strong vs eventual, sync vs async…) thành bài *so sánh và chọn*, thay vì để học viên tự ghép từ các module riêng lẻ. Mỗi cặp trả lời: khi nào chọn vế nào, đổi lại mất gì. Học sau Fundamentals; là chỗ ôn tập xuyên suốt cho cả khoá.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Tư duy đánh đổi: khung so sánh và cách nói trong thiết kế](01-tradeoff-thinking/README.md) | `planned` | 30 | 4 |
| 02 | [Đánh đổi về dữ liệu: SQL/NoSQL, chuẩn hoá, cache, batch/stream](02-data-tradeoffs/README.md) | `planned` | 35 | 4 |
| 03 | [Đánh đổi về kiến trúc và mở rộng](03-architecture-and-scaling-tradeoffs/README.md) | `planned` | 35 | 5 |
| 04 | [Đánh đổi về giao tiếp và đồng thời](04-communication-tradeoffs/README.md) | `planned` | 35 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **18/18** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| + Scalability vs Performance | [tradeoff-thinking](01-tradeoff-thinking/README.md) |
| + Vertical vs Horizontal Scaling | [architecture-and-scaling-tradeoffs](03-architecture-and-scaling-tradeoffs/README.md) |
| + Latency vs Throughput | [tradeoff-thinking](01-tradeoff-thinking/README.md) |
| + SQL vs NoSQL | [data-tradeoffs](02-data-tradeoffs/README.md) |
| + Consistency vs Availability (CAP) | [tradeoff-thinking](01-tradeoff-thinking/README.md) |
| + Strong vs Eventual Consistency | [tradeoff-thinking](01-tradeoff-thinking/README.md) |
| + Read-Through vs Write-Through Cache | [data-tradeoffs](02-data-tradeoffs/README.md) |
| + Batch vs Stream Processing | [data-tradeoffs](02-data-tradeoffs/README.md) |
| + Synchronous vs Asynchronous Processing | [architecture-and-scaling-tradeoffs](03-architecture-and-scaling-tradeoffs/README.md) |
| + Stateful vs Stateless Architecture | [architecture-and-scaling-tradeoffs](03-architecture-and-scaling-tradeoffs/README.md) |
| + Long Polling vs WebSockets | [communication-tradeoffs](04-communication-tradeoffs/README.md) |
| + Normalization vs Denormalization | [data-tradeoffs](02-data-tradeoffs/README.md) |
| + Monolithic vs Microservices | [architecture-and-scaling-tradeoffs](03-architecture-and-scaling-tradeoffs/README.md) |
| + REST vs GraphQL | [communication-tradeoffs](04-communication-tradeoffs/README.md) |
| + REST vs RPC | [communication-tradeoffs](04-communication-tradeoffs/README.md) |
| + TCP vs UDP | [communication-tradeoffs](04-communication-tradeoffs/README.md) |
| + Concurrency vs Parallelism | [communication-tradeoffs](04-communication-tradeoffs/README.md) |
| + Push vs Pull Architecture | [architecture-and-scaling-tradeoffs](03-architecture-and-scaling-tradeoffs/README.md) |
<!-- sd:end coverage -->
