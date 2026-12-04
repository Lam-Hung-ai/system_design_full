---
type: module
id: lld/application-design/enterprise-patterns
title: "Enterprise Application Patterns"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/foundations/solid"
technologies: []
sources:
  - "System-Design_roadmap.md#L1043-L1063"
concepts:
  - "Repository Pattern"
  - "Unit of Work"
  - "Data Mapper"
  - "Active Record"
  - "DAO"
  - "DTO"
  - "Service Layer"
  - "Domain Model"
  - "Transaction Script"
  - "Table Data Gateway"
  - "Identity Map"
  - "Specification Pattern"
  - "Dependency Injection"
  - "Inversion of Control"
  - "Lazy Loading"
  - "Service Locator (and why to avoid it)"
  - "Money Pattern"
added_concepts:
  - "Service Locator (and why to avoid it)"
  - "Money Pattern"
out_of_scope: []
---

# Enterprise Application Patterns

## Vai trò trong khoá học

Module trả lời câu hỏi: logic nghiệp vụ và truy cập dữ liệu nên được tổ chức thành các lớp, mẫu nào để code ứng dụng doanh nghiệp không rối. Học sau SOLID (module tiên quyết) vì các mẫu này là ứng dụng của tách trách nhiệm và đảo ngược phụ thuộc. Học xong, học viên có từ vựng mẫu để học Application Architecture, nơi các mẫu được xếp thành kiến trúc tổng thể.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Tổ chức logic nghiệp vụ: Transaction Script hay Domain Model, đặt Service Layer ở đâu](01-domain-logic/README.md) | `planned` | 40 | 5 |
| 02 | [Truy cập dữ liệu: Active Record, Gateway, DAO, Data Mapper và Repository](02-data-access/README.md) | `planned` | 45 | 6 |
| 03 | [Phiên làm việc với dữ liệu: Unit of Work, Identity Map, Lazy Loading](03-persistence-session/README.md) | `planned` | 35 | 3 |
| 04 | [Nối phụ thuộc: Dependency Injection, IoC và vì sao tránh Service Locator](04-wiring-deps/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **17/17** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Repository Pattern | [data-access](02-data-access/README.md) |
| Unit of Work | [persistence-session](03-persistence-session/README.md) |
| Data Mapper | [data-access](02-data-access/README.md) |
| Active Record | [data-access](02-data-access/README.md) |
| DAO | [data-access](02-data-access/README.md) |
| DTO | [domain-logic](01-domain-logic/README.md) |
| Service Layer | [domain-logic](01-domain-logic/README.md) |
| Domain Model | [domain-logic](01-domain-logic/README.md) |
| Transaction Script | [domain-logic](01-domain-logic/README.md) |
| Table Data Gateway | [data-access](02-data-access/README.md) |
| Identity Map | [persistence-session](03-persistence-session/README.md) |
| Specification Pattern | [data-access](02-data-access/README.md) |
| Dependency Injection | [wiring-deps](04-wiring-deps/README.md) |
| Inversion of Control | [wiring-deps](04-wiring-deps/README.md) |
| Lazy Loading | [persistence-session](03-persistence-session/README.md) |
| + Service Locator (and why to avoid it) | [wiring-deps](04-wiring-deps/README.md) |
| + Money Pattern | [domain-logic](01-domain-logic/README.md) |
<!-- sd:end coverage -->
