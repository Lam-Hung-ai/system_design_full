---
type: module
id: lld/application-design/application-architecture
title: "Application Architecture – Kiến trúc bên trong ứng dụng"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/foundations/solid"
  - "lld/application-design/enterprise-patterns"
technologies: []
sources:
  - "System-Design_roadmap.md#L1124-L1157"
concepts:
  - "MVC – Model View Controller"
  - "MVP – Model View Presenter"
  - "MVVM – Model View ViewModel"
  - "Layered Architecture"
  - "N-Tier Architecture"
  - "Clean Architecture"
  - "Onion Architecture"
  - "Hexagonal Architecture"
  - "Ports and Adapters"
  - "Vertical Slice Architecture"
  - "Modular Architecture"
  - "Feature-based Architecture"
  - "Package by Layer"
  - "Package by Feature"
  - "Dependency Rule"
  - "Composition Root"
  - "Architecture Tests (enforcing the dependency rule)"
  - "Use Case / Interactor"
added_concepts:
  - "Architecture Tests (enforcing the dependency rule)"
  - "Use Case / Interactor"
out_of_scope: []
---

# Application Architecture – Kiến trúc bên trong ứng dụng

## Vai trò trong khoá học

Module trả lời câu hỏi: nên chia ứng dụng thành các phần nào và hướng phụ thuộc giữa chúng ra sao để dễ đổi và dễ test. Học sau SOLID và Enterprise Patterns (module tiên quyết) vì các kiến trúc này sắp xếp các mẫu Repository, Service Layer, DI thành cấu trúc tổng thể. Học xong, học viên chọn và áp dụng được một kiến trúc cho ứng dụng, đồng thời có cơ sở để so với microservices ở tầng HLD.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [MVC, MVP, MVVM: tách giao diện khỏi logic thế nào](01-presentation-patterns/README.md) | `planned` | 30 | 3 |
| 02 | [Tổ chức code: theo layer hay theo feature](02-code-organization/README.md) | `planned` | 40 | 7 |
| 03 | [Dependency Rule: Clean, Onion, Hexagonal giữ domain độc lập thế nào](03-dependency-rule/README.md) | `planned` | 45 | 6 |
| 04 | [Giữ kiến trúc không bị xói mòn: Composition Root và Architecture Tests](04-enforce-wiring/README.md) | `planned` | 25 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **18/18** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| MVC – Model View Controller | [presentation-patterns](01-presentation-patterns/README.md) |
| MVP – Model View Presenter | [presentation-patterns](01-presentation-patterns/README.md) |
| MVVM – Model View ViewModel | [presentation-patterns](01-presentation-patterns/README.md) |
| Layered Architecture | [code-organization](02-code-organization/README.md) |
| N-Tier Architecture | [code-organization](02-code-organization/README.md) |
| Clean Architecture | [dependency-rule](03-dependency-rule/README.md) |
| Onion Architecture | [dependency-rule](03-dependency-rule/README.md) |
| Hexagonal Architecture | [dependency-rule](03-dependency-rule/README.md) |
| Ports and Adapters | [dependency-rule](03-dependency-rule/README.md) |
| Vertical Slice Architecture | [code-organization](02-code-organization/README.md) |
| Modular Architecture | [code-organization](02-code-organization/README.md) |
| Feature-based Architecture | [code-organization](02-code-organization/README.md) |
| Package by Layer | [code-organization](02-code-organization/README.md) |
| Package by Feature | [code-organization](02-code-organization/README.md) |
| Dependency Rule | [dependency-rule](03-dependency-rule/README.md) |
| Composition Root | [enforce-wiring](04-enforce-wiring/README.md) |
| + Architecture Tests (enforcing the dependency rule) | [enforce-wiring](04-enforce-wiring/README.md) |
| + Use Case / Interactor | [dependency-rule](03-dependency-rule/README.md) |
<!-- sd:end coverage -->
