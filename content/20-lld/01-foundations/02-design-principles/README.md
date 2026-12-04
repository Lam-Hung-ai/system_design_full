---
type: module
id: lld/foundations/design-principles
title: "Software Design Principles – Nguyên lý thiết kế"
track: lld
level: 1
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
technologies: []
sources:
  - "System-Design_roadmap.md#L952-L967"
concepts:
  - "DRY"
  - "KISS"
  - "YAGNI"
  - "SoC"
  - "High Cohesion"
  - "Low Coupling"
  - "Law of Demeter"
  - "Fail Fast"
  - "Information Hiding"
  - "Principle of Least Astonishment"
  - "Tell, Don't Ask"
  - "Design by Contract"
  - "Rule of Three"
  - "Postel's Law (Robustness Principle)"
added_concepts:
  - "Rule of Three"
  - "Postel's Law (Robustness Principle)"
out_of_scope: []
---

# Software Design Principles – Nguyên lý thiết kế

## Vai trò trong khoá học

Module trả lời câu hỏi: những nguyên tắc thiết kế nhẹ nhàng nào giúp code dễ hiểu, dễ đổi và ít bất ngờ, trước khi đi vào bộ SOLID. Học sau OOP vì các nguyên tắc như Low Coupling, Information Hiding hay Tell, Don't Ask dùng thẳng khái niệm đóng gói, coupling và cohesion. Học xong, học viên có bộ tiêu chí để nhận xét một thiết kế và là nền để hiểu SOLID.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [DRY, KISS, YAGNI: giữ thiết kế đơn giản, đừng làm thừa](01-keep-it-simple/README.md) | `planned` | 35 | 5 |
| 02 | [Chia module: cohesion cao, coupling thấp, giấu chi tiết](02-modularity/README.md) | `planned` | 40 | 6 |
| 03 | [Hợp đồng giữa các thành phần: ai kiểm tra gì, hỏng thì báo thế nào](03-contracts-and-failure/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **14/14** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| DRY | [keep-it-simple](01-keep-it-simple/README.md) |
| KISS | [keep-it-simple](01-keep-it-simple/README.md) |
| YAGNI | [keep-it-simple](01-keep-it-simple/README.md) |
| SoC | [modularity](02-modularity/README.md) |
| High Cohesion | [modularity](02-modularity/README.md) |
| Low Coupling | [modularity](02-modularity/README.md) |
| Law of Demeter | [modularity](02-modularity/README.md) |
| Fail Fast | [contracts-and-failure](03-contracts-and-failure/README.md) |
| Information Hiding | [modularity](02-modularity/README.md) |
| Principle of Least Astonishment | [keep-it-simple](01-keep-it-simple/README.md) |
| Tell, Don't Ask | [modularity](02-modularity/README.md) |
| Design by Contract | [contracts-and-failure](03-contracts-and-failure/README.md) |
| + Rule of Three | [keep-it-simple](01-keep-it-simple/README.md) |
| + Postel's Law (Robustness Principle) | [contracts-and-failure](03-contracts-and-failure/README.md) |
<!-- sd:end coverage -->
