---
type: module
id: hld/foundations/api-design
title: "API Design & Communication – Giao tiếp hệ thống"
track: hld
level: 1
lesson_plan: ready
prerequisites:
  - "hld/foundations/networking"
technologies: []
sources:
  - "System-Design_roadmap.md#L447-L463"
  - "System Design Course.txt#L820-L1255 (transcript, xấp xỉ)"
  - "System Design Course.txt#L1665-L2250 (transcript, xấp xỉ)"
concepts:
  - "REST API"
  - "GraphQL"
  - "RPC"
  - "gRPC"
  - "WebSocket"
  - "Webhook"
  - "Server-Sent Events (SSE)"
  - "Polling"
  - "Long Polling"
  - "API Versioning"
  - "API Pagination"
  - "API Gateway"
  - "API Composition"
  - "Backend for Frontend (BFF)"
  - "Idempotency"
  - "Serialization Formats (JSON, Protocol Buffers, Avro)"
  - "Cursor-based Pagination"
  - "Schema Evolution & Backward Compatibility"
  - "Async Request-Reply (202 Accepted)"
  - "Batch APIs"
added_concepts:
  - "Serialization Formats (JSON, Protocol Buffers, Avro)"
  - "Cursor-based Pagination"
  - "Schema Evolution & Backward Compatibility"
  - "Async Request-Reply (202 Accepted)"
  - "Batch APIs"
out_of_scope: []
---

# API Design & Communication – Giao tiếp hệ thống

## Vai trò trong khoá học

Trả lời câu hỏi: các thành phần nói chuyện với nhau bằng hợp đồng (API) như thế nào để vừa dùng được, vừa tiến hoá được mà không phá client cũ. Học sau Networking vì REST, gRPC, WebSocket, SSE đều là cách dùng HTTP/TCP đã học. Mở khoá hầu hết các bài case study (mọi hệ thống đều phải công bố một API) và module Message Queue, Rate Limiting.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Kiểu API: REST, GraphQL hay RPC/gRPC, và dữ liệu đi qua dây dạng gì](01-api-styles/README.md) | `planned` | 45 | 5 |
| 02 | [Hợp đồng API qua thời gian: versioning, schema evolution và pagination](02-api-contract/README.md) | `planned` | 40 | 4 |
| 03 | [Server báo cho client: polling, long polling, SSE, WebSocket hay webhook](03-realtime-push/README.md) | `planned` | 40 | 5 |
| 04 | [Gọi API khi mạng lỗi và việc chạy lâu: idempotency, async request-reply, batch](04-reliable-calls/README.md) | `planned` | 35 | 3 |
| 05 | [Cổng vào cho nhiều client: API Gateway, API Composition và BFF](05-gateway-bff/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **20/20** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| REST API | [api-styles](01-api-styles/README.md) |
| GraphQL | [api-styles](01-api-styles/README.md) |
| RPC | [api-styles](01-api-styles/README.md) |
| gRPC | [api-styles](01-api-styles/README.md) |
| WebSocket | [realtime-push](03-realtime-push/README.md) |
| Webhook | [realtime-push](03-realtime-push/README.md) |
| Server-Sent Events (SSE) | [realtime-push](03-realtime-push/README.md) |
| Polling | [realtime-push](03-realtime-push/README.md) |
| Long Polling | [realtime-push](03-realtime-push/README.md) |
| API Versioning | [api-contract](02-api-contract/README.md) |
| API Pagination | [api-contract](02-api-contract/README.md) |
| API Gateway | [gateway-bff](05-gateway-bff/README.md) |
| API Composition | [gateway-bff](05-gateway-bff/README.md) |
| Backend for Frontend (BFF) | [gateway-bff](05-gateway-bff/README.md) |
| Idempotency | [reliable-calls](04-reliable-calls/README.md) |
| + Serialization Formats (JSON, Protocol Buffers, Avro) | [api-styles](01-api-styles/README.md) |
| + Cursor-based Pagination | [api-contract](02-api-contract/README.md) |
| + Schema Evolution & Backward Compatibility | [api-contract](02-api-contract/README.md) |
| + Async Request-Reply (202 Accepted) | [reliable-calls](04-reliable-calls/README.md) |
| + Batch APIs | [reliable-calls](04-reliable-calls/README.md) |
<!-- sd:end coverage -->
