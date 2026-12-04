---
type: module
id: hld/architecture-and-integration/distributed-patterns
title: "Distributed Design Patterns – Mẫu thiết kế hệ thống"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/distributed-systems/consensus-and-coordination"
  - "hld/architecture-and-integration/messaging"
  - "hld/architecture-and-integration/architecture-styles"
technologies: []
sources:
  - "System-Design_roadmap.md#L651-L672"
  - "System-Design_roadmap.md#L575-L597"
concepts:
  - "API Gateway"
  - "Service Discovery"
  - "Circuit Breaker"
  - "Retry Pattern"
  - "Timeout Pattern"
  - "Bulkhead Pattern"
  - "Saga Pattern"
  - "CQRS"
  - "Event Sourcing"
  - "Transactional Outbox"
  - "Inbox Pattern"
  - "Sidecar Pattern"
  - "Strangler Fig"
  - "Fan-out Pattern"
  - "Scatter-Gather"
  - "Leader-Follower"
  - "Ambassador Pattern"
  - "Rate Limiting"
  - "Distributed Transaction"
  - "Two-Phase Commit (2PC)"
  - "Choreography vs Orchestration"
  - "Compensating Transaction"
  - "Claim Check"
  - "Hedged Requests"
added_concepts:
  - "Two-Phase Commit (2PC)"
  - "Choreography vs Orchestration"
  - "Compensating Transaction"
  - "Claim Check"
  - "Hedged Requests"
out_of_scope:
  - "API Gateway"
---

# Distributed Design Patterns – Mẫu thiết kế hệ thống

## Vai trò trong khoá học

Trả lời câu hỏi: các mẫu thiết kế nào giúp nhiều service phối hợp mà vẫn chịu lỗi và nhất quán. Học sau Consensus & Coordination, Messaging và Architecture Styles vì nhiều mẫu (Saga, Outbox, Inbox, CQRS) là ghép giữa kiến trúc microservices, message broker và các nguyên lý phối hợp. Khái niệm API Gateway do module API Design phụ trách nên không lặp lại ở đây.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Kết nối service: discovery, sidecar, ambassador và strangler fig](01-service-connectivity/README.md) | `planned` | 30 | 4 |
| 02 | [Chịu lỗi khi gọi dependency: timeout, retry, circuit breaker, bulkhead](02-resilience/README.md) | `planned` | 45 | 6 |
| 03 | [Phân phối và tổng hợp: fan-out, scatter-gather, leader-follower, claim check](03-fan-out-gather/README.md) | `planned` | 35 | 4 |
| 04 | [Giao dịch phân tán: 2PC hay Saga, choreography hay orchestration](04-distributed-transactions/README.md) | `planned` | 40 | 5 |
| 05 | [Ghi dữ liệu và phát sự kiện nhất quán: outbox, inbox, CQRS, event sourcing](05-outbox-and-cqrs/README.md) | `planned` | 40 | 4 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **24/24** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| API Gateway | _ngoài phạm vi_ |
| Service Discovery | [service-connectivity](01-service-connectivity/README.md) |
| Circuit Breaker | [resilience](02-resilience/README.md) |
| Retry Pattern | [resilience](02-resilience/README.md) |
| Timeout Pattern | [resilience](02-resilience/README.md) |
| Bulkhead Pattern | [resilience](02-resilience/README.md) |
| Saga Pattern | [distributed-transactions](04-distributed-transactions/README.md) |
| CQRS | [outbox-and-cqrs](05-outbox-and-cqrs/README.md) |
| Event Sourcing | [outbox-and-cqrs](05-outbox-and-cqrs/README.md) |
| Transactional Outbox | [outbox-and-cqrs](05-outbox-and-cqrs/README.md) |
| Inbox Pattern | [outbox-and-cqrs](05-outbox-and-cqrs/README.md) |
| Sidecar Pattern | [service-connectivity](01-service-connectivity/README.md) |
| Strangler Fig | [service-connectivity](01-service-connectivity/README.md) |
| Fan-out Pattern | [fan-out-gather](03-fan-out-gather/README.md) |
| Scatter-Gather | [fan-out-gather](03-fan-out-gather/README.md) |
| Leader-Follower | [fan-out-gather](03-fan-out-gather/README.md) |
| Ambassador Pattern | [service-connectivity](01-service-connectivity/README.md) |
| Rate Limiting | [resilience](02-resilience/README.md) |
| Distributed Transaction | [distributed-transactions](04-distributed-transactions/README.md) |
| + Two-Phase Commit (2PC) | [distributed-transactions](04-distributed-transactions/README.md) |
| + Choreography vs Orchestration | [distributed-transactions](04-distributed-transactions/README.md) |
| + Compensating Transaction | [distributed-transactions](04-distributed-transactions/README.md) |
| + Claim Check | [fan-out-gather](03-fan-out-gather/README.md) |
| + Hedged Requests | [resilience](02-resilience/README.md) |
<!-- sd:end coverage -->
