---
type: module
id: lld/design-patterns/creational-patterns
title: "Creational Patterns – Mẫu khởi tạo"
track: lld
level: 2
lesson_plan: ready
prerequisites:
  - "lld/foundations/solid"
technologies: []
sources:
  - "System-Design_roadmap.md#L995-L1005"
concepts:
  - "Singleton"
  - "Factory Method"
  - "Abstract Factory"
  - "Builder"
  - "Prototype"
  - "Object Pool"
  - "Lazy Initialization"
added_concepts:
  - "Object Pool"
  - "Lazy Initialization"
out_of_scope: []
---

# Creational Patterns – Mẫu khởi tạo

## Vai trò trong khoá học

Các mẫu quyết định *ai* tạo đối tượng và *tạo thế nào* để code không dính chặt vào lớp cụ thể. Học sau SOLID (đặc biệt Dependency Inversion); mỗi mẫu là một bài, ưu tiên Factory Method và Builder.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Factory Method & Abstract Factory: ủy quyền việc tạo đối tượng](01-factory-patterns/README.md) | `planned` | 30 | 2 |
| 02 | [Builder: dựng đối tượng phức tạp từng bước](02-builder/README.md) | `planned` | 30 | 1 |
| 03 | [Singleton & Lazy Initialization: một instance và cái giá của nó](03-singleton/README.md) | `planned` | 30 | 2 |
| 04 | [Prototype & Object Pool: sao chép và tái sử dụng đối tượng](04-prototype-and-object-pool/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **7/7** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Singleton | [singleton](03-singleton/README.md) |
| Factory Method | [factory-patterns](01-factory-patterns/README.md) |
| Abstract Factory | [factory-patterns](01-factory-patterns/README.md) |
| Builder | [builder](02-builder/README.md) |
| Prototype | [prototype-and-object-pool](04-prototype-and-object-pool/README.md) |
| + Object Pool | [prototype-and-object-pool](04-prototype-and-object-pool/README.md) |
| + Lazy Initialization | [singleton](03-singleton/README.md) |
<!-- sd:end coverage -->
