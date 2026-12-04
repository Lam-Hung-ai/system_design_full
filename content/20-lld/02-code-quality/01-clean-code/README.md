---
type: module
id: lld/code-quality/clean-code
title: "Clean Code – Kỹ thuật viết code sạch"
track: lld
level: 1
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
technologies: []
sources:
  - "System-Design_roadmap.md#L1065-L1087"
concepts:
  - "Naming Convention"
  - "Meaningful Names"
  - "Function Design"
  - "Class Design"
  - "Interface Design"
  - "Method Signature Design"
  - "Guard Clauses"
  - "Early Return"
  - "Code Readability"
  - "Code Duplication"
  - "Magic Numbers"
  - "Null Handling"
  - "Error Handling"
  - "Immutable Objects"
  - "Side Effects"
  - "Pure Functions"
  - "Code Comments"
  - "Code Complexity"
  - "Code Smells"
  - "Code Review Practices"
  - "Static Analysis & Linters"
added_concepts:
  - "Code Review Practices"
  - "Static Analysis & Linters"
out_of_scope: []
---

# Clean Code – Kỹ thuật viết code sạch

## Vai trò trong khoá học

Module trả lời câu hỏi: code thế nào thì người khác (và chính mình sau 6 tháng) đọc, sửa, kiểm tra được dễ dàng. Học sau OOP vì các chủ đề class, interface, immutability đều xoay quanh đối tượng. Học xong, học viên có chuẩn mực để viết và review code, và là nền để nhận ra code smell ở module refactoring.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Đặt tên và dễ đọc: code nói lên ý định của nó](01-naming-readability/README.md) | `planned` | 35 | 5 |
| 02 | [Thiết kế hàm: nhỏ, rõ, ít phức tạp, không lặp](02-functions/README.md) | `planned` | 35 | 4 |
| 03 | [Code phòng thủ: kiểm tra đầu vào, null và lỗi một cách gọn gàng](03-defensive-code/README.md) | `planned` | 35 | 4 |
| 04 | [Class, interface và trạng thái: bất biến, thuần khiết, ít tác dụng phụ](04-class-and-state/README.md) | `planned` | 40 | 5 |
| 05 | [Giữ chất lượng bền vững: smell, review và công cụ tự động](05-smells-and-review/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **21/21** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Naming Convention | [naming-readability](01-naming-readability/README.md) |
| Meaningful Names | [naming-readability](01-naming-readability/README.md) |
| Function Design | [functions](02-functions/README.md) |
| Class Design | [class-and-state](04-class-and-state/README.md) |
| Interface Design | [class-and-state](04-class-and-state/README.md) |
| Method Signature Design | [functions](02-functions/README.md) |
| Guard Clauses | [defensive-code](03-defensive-code/README.md) |
| Early Return | [defensive-code](03-defensive-code/README.md) |
| Code Readability | [naming-readability](01-naming-readability/README.md) |
| Code Duplication | [functions](02-functions/README.md) |
| Magic Numbers | [naming-readability](01-naming-readability/README.md) |
| Null Handling | [defensive-code](03-defensive-code/README.md) |
| Error Handling | [defensive-code](03-defensive-code/README.md) |
| Immutable Objects | [class-and-state](04-class-and-state/README.md) |
| Side Effects | [class-and-state](04-class-and-state/README.md) |
| Pure Functions | [class-and-state](04-class-and-state/README.md) |
| Code Comments | [naming-readability](01-naming-readability/README.md) |
| Code Complexity | [functions](02-functions/README.md) |
| Code Smells | [smells-and-review](05-smells-and-review/README.md) |
| + Code Review Practices | [smells-and-review](05-smells-and-review/README.md) |
| + Static Analysis & Linters | [smells-and-review](05-smells-and-review/README.md) |
<!-- sd:end coverage -->
