---
type: module
id: hld/architecture-and-integration/architecture-styles
title: "Software Architecture – Mô hình kiến trúc"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/scale-and-performance/scalability"
  - "hld/foundations/api-design"
technologies: []
sources:
  - "System-Design_roadmap.md#L625-L649"
  - "System-Design_roadmap.md#L145-L172"
concepts:
  - "Monolithic Architecture"
  - "Modular Monolith"
  - "Layered Architecture"
  - "Microservices Architecture"
  - "Service-Oriented Architecture (SOA)"
  - "Event-Driven Architecture (EDA)"
  - "Serverless Architecture"
  - "Hexagonal Architecture"
  - "Clean Architecture"
  - "Domain-Driven Design (DDD)"
  - "Multi-tenant Architecture"
  - "Service Mesh"
  - "Cell-Based Architecture"
  - "Database per Service"
  - "Distributed Monolith (anti-pattern)"
  - "Conway's Law"
  - "Architecture Decision Records (ADR)"
  - "C4 Model & System Context Diagram"
  - "Peer-to-Peer Architecture"
  - "Push vs Pull Architecture"
added_concepts:
  - "Database per Service"
  - "Distributed Monolith (anti-pattern)"
  - "Conway's Law"
  - "Architecture Decision Records (ADR)"
  - "C4 Model & System Context Diagram"
  - "Peer-to-Peer Architecture"
  - "Push vs Pull Architecture"
out_of_scope: []
---

# Software Architecture – Mô hình kiến trúc

## Vai trò trong khoá học

Trả lời câu hỏi: hệ thống nên được cắt thành các khối nào, các khối giao tiếp và chạy theo mô hình nào, và làm sao ghi lại quyết định đó. Học sau Scalability và API Design vì chọn kiến trúc là chọn cách đạt khả năng mở rộng và cách các thành phần gọi nhau qua API. Học xong là có bộ từ vựng kiến trúc để đọc Messaging, Distributed Patterns và các bài case study.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Monolith đến Microservices: cắt ranh giới ở đâu, khi nào đáng cắt](01-monolith-vs-services/README.md) | `planned` | 45 | 7 |
| 02 | [Cấu trúc bên trong một service: layered, hexagonal, clean và DDD](02-code-structure/README.md) | `planned` | 35 | 4 |
| 03 | [Mô hình giao tiếp và thực thi: event-driven, serverless, P2P, push/pull](03-runtime-models/README.md) | `planned` | 35 | 4 |
| 04 | [Vận hành ở quy mô lớn: service mesh, multi-tenant, cell-based](04-platform-isolation/README.md) | `planned` | 35 | 3 |
| 05 | [Mô tả và ghi lại kiến trúc: C4 và ADR](05-documenting/README.md) | `planned` | 25 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **20/20** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Monolithic Architecture | [monolith-vs-services](01-monolith-vs-services/README.md) |
| Modular Monolith | [monolith-vs-services](01-monolith-vs-services/README.md) |
| Layered Architecture | [code-structure](02-code-structure/README.md) |
| Microservices Architecture | [monolith-vs-services](01-monolith-vs-services/README.md) |
| Service-Oriented Architecture (SOA) | [monolith-vs-services](01-monolith-vs-services/README.md) |
| Event-Driven Architecture (EDA) | [runtime-models](03-runtime-models/README.md) |
| Serverless Architecture | [runtime-models](03-runtime-models/README.md) |
| Hexagonal Architecture | [code-structure](02-code-structure/README.md) |
| Clean Architecture | [code-structure](02-code-structure/README.md) |
| Domain-Driven Design (DDD) | [code-structure](02-code-structure/README.md) |
| Multi-tenant Architecture | [platform-isolation](04-platform-isolation/README.md) |
| Service Mesh | [platform-isolation](04-platform-isolation/README.md) |
| Cell-Based Architecture | [platform-isolation](04-platform-isolation/README.md) |
| + Database per Service | [monolith-vs-services](01-monolith-vs-services/README.md) |
| + Distributed Monolith (anti-pattern) | [monolith-vs-services](01-monolith-vs-services/README.md) |
| + Conway's Law | [monolith-vs-services](01-monolith-vs-services/README.md) |
| + Architecture Decision Records (ADR) | [documenting](05-documenting/README.md) |
| + C4 Model & System Context Diagram | [documenting](05-documenting/README.md) |
| + Peer-to-Peer Architecture | [runtime-models](03-runtime-models/README.md) |
| + Push vs Pull Architecture | [runtime-models](03-runtime-models/README.md) |
<!-- sd:end coverage -->
