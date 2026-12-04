---
type: module
id: lld/application-design/ddd
title: "Domain-Driven Design (DDD)"
track: lld
level: 4
lesson_plan: ready
prerequisites:
  - "lld/application-design/application-architecture"
  - "lld/foundations/uml"
technologies: []
sources:
  - "System-Design_roadmap.md#L1159-L1188"
concepts:
  - "Domain, Subdomain, Core Domain"
  - "Bounded Context"
  - "Ubiquitous Language"
  - "Context Mapping"
  - "Entity"
  - "Value Object"
  - "Aggregate"
  - "Aggregate Root"
  - "Domain Service"
  - "Application Service"
  - "Domain Event"
  - "Repository"
  - "Factory"
  - "Specification"
  - "Anti-Corruption Layer"
  - "Domain Invariants"
  - "Event Storming"
  - "Context Map Patterns (Shared Kernel, Customer-Supplier)"
  - "Domain Event vs Integration Event"
added_concepts:
  - "Event Storming"
  - "Context Map Patterns (Shared Kernel, Customer-Supplier)"
  - "Domain Event vs Integration Event"
out_of_scope: []
---

# Domain-Driven Design (DDD)

## Vai trò trong khoá học

Module trả lời câu hỏi: với nghiệp vụ phức tạp (ERP, CRM, kế toán, vận tải), làm sao chia miền bài toán thành các bounded context rõ ràng rồi mô hình hoá bên trong từng context bằng các khối xây dựng như Entity, Aggregate, Repository. Học sau application-architecture (đã biết tách tầng, use case) và UML (để vẽ context map, mô hình miền). Học xong có ngôn ngữ chung để thiết kế domain model, làm nền cho data-modeling (aggregate quyết định ranh giới lưu trữ) và business-logic-workflow.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Strategic Design: chia miền nghiệp vụ thành các Bounded Context](01-strategic-design/README.md) | `planned` | 40 | 4 |
| 02 | [Context Mapping: các context phối hợp và bảo vệ nhau thế nào](02-context-mapping/README.md) | `planned` | 35 | 3 |
| 03 | [Entity, Value Object và Aggregate: ranh giới nhất quán của miền](03-entities-aggregates/README.md) | `planned` | 45 | 5 |
| 04 | [Domain Service, Repository, Factory, Specification: các khối hỗ trợ domain model](04-services-repositories/README.md) | `planned` | 40 | 5 |
| 05 | [Domain Event: ghi nhận điều đã xảy ra và truyền sang context khác](05-domain-events/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **19/19** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Domain, Subdomain, Core Domain | [strategic-design](01-strategic-design/README.md) |
| Bounded Context | [strategic-design](01-strategic-design/README.md) |
| Ubiquitous Language | [strategic-design](01-strategic-design/README.md) |
| Context Mapping | [context-mapping](02-context-mapping/README.md) |
| Entity | [entities-aggregates](03-entities-aggregates/README.md) |
| Value Object | [entities-aggregates](03-entities-aggregates/README.md) |
| Aggregate | [entities-aggregates](03-entities-aggregates/README.md) |
| Aggregate Root | [entities-aggregates](03-entities-aggregates/README.md) |
| Domain Service | [services-repositories](04-services-repositories/README.md) |
| Application Service | [services-repositories](04-services-repositories/README.md) |
| Domain Event | [domain-events](05-domain-events/README.md) |
| Repository | [services-repositories](04-services-repositories/README.md) |
| Factory | [services-repositories](04-services-repositories/README.md) |
| Specification | [services-repositories](04-services-repositories/README.md) |
| Anti-Corruption Layer | [context-mapping](02-context-mapping/README.md) |
| Domain Invariants | [entities-aggregates](03-entities-aggregates/README.md) |
| + Event Storming | [strategic-design](01-strategic-design/README.md) |
| + Context Map Patterns (Shared Kernel, Customer-Supplier) | [context-mapping](02-context-mapping/README.md) |
| + Domain Event vs Integration Event | [domain-events](05-domain-events/README.md) |
<!-- sd:end coverage -->
