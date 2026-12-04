---
type: module
id: lld/foundations/oop
title: "Object-Oriented Programming (OOP)"
track: lld
level: 1
lesson_plan: ready
prerequisites: []
technologies: []
sources:
  - "System-Design_roadmap.md#L929-L950"
concepts:
  - "Class và Object"
  - "Constructor"
  - "Encapsulation – Tính đóng gói"
  - "Abstraction – Tính trừu tượng"
  - "Inheritance – Tính kế thừa"
  - "Polymorphism – Tính đa hình"
  - "Interface"
  - "Abstract Class"
  - "Access Modifiers"
  - "Method Overloading"
  - "Method Overriding"
  - "Static vs Instance"
  - "Association"
  - "Aggregation"
  - "Composition"
  - "Dependency"
  - "Composition over Inheritance"
  - "Coupling và Cohesion"
  - "Generics (parametric polymorphism)"
  - "Value vs Reference Semantics"
added_concepts:
  - "Generics (parametric polymorphism)"
  - "Value vs Reference Semantics"
out_of_scope: []
---

# Object-Oriented Programming (OOP)

## Vai trò trong khoá học

Module trả lời câu hỏi: lập trình hướng đối tượng cho ta những công cụ gì để mô hình hoá bài toán thành các lớp, và các đối tượng quan hệ với nhau ra sao. Đây là module nền của track LLD, không có tiên quyết, nên mọi module sau (design-principles, SOLID, UML, clean code, design patterns) đều dựa vào từ vựng ở đây. Học xong, học viên đọc và vẽ được quan hệ giữa các lớp, phân biệt kế thừa với composition, và có ngôn ngữ chung để nói về coupling và cohesion.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Class và Object: đóng gói dữ liệu và hành vi thành đối tượng](01-class-and-object/README.md) | `planned` | 30 | 4 |
| 02 | [Encapsulation & Abstraction: giấu chi tiết, lộ hợp đồng](02-encapsulation/README.md) | `planned` | 35 | 4 |
| 03 | [Inheritance & Polymorphism: tái sử dụng và thay thế linh hoạt](03-inheritance-polymorphism/README.md) | `planned` | 45 | 6 |
| 04 | [Quan hệ giữa các lớp: Composition hay Inheritance, coupling nhiều hay ít](04-object-relationships/README.md) | `planned` | 40 | 6 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **20/20** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Class và Object | [class-and-object](01-class-and-object/README.md) |
| Constructor | [class-and-object](01-class-and-object/README.md) |
| Encapsulation – Tính đóng gói | [encapsulation](02-encapsulation/README.md) |
| Abstraction – Tính trừu tượng | [encapsulation](02-encapsulation/README.md) |
| Inheritance – Tính kế thừa | [inheritance-polymorphism](03-inheritance-polymorphism/README.md) |
| Polymorphism – Tính đa hình | [inheritance-polymorphism](03-inheritance-polymorphism/README.md) |
| Interface | [encapsulation](02-encapsulation/README.md) |
| Abstract Class | [inheritance-polymorphism](03-inheritance-polymorphism/README.md) |
| Access Modifiers | [encapsulation](02-encapsulation/README.md) |
| Method Overloading | [inheritance-polymorphism](03-inheritance-polymorphism/README.md) |
| Method Overriding | [inheritance-polymorphism](03-inheritance-polymorphism/README.md) |
| Static vs Instance | [class-and-object](01-class-and-object/README.md) |
| Association | [object-relationships](04-object-relationships/README.md) |
| Aggregation | [object-relationships](04-object-relationships/README.md) |
| Composition | [object-relationships](04-object-relationships/README.md) |
| Dependency | [object-relationships](04-object-relationships/README.md) |
| Composition over Inheritance | [object-relationships](04-object-relationships/README.md) |
| Coupling và Cohesion | [object-relationships](04-object-relationships/README.md) |
| + Generics (parametric polymorphism) | [inheritance-polymorphism](03-inheritance-polymorphism/README.md) |
| + Value vs Reference Semantics | [class-and-object](01-class-and-object/README.md) |
<!-- sd:end coverage -->
