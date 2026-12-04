---
type: module
id: lld/foundations/solid
title: "SOLID Principles"
track: lld
level: 1
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
  - "lld/foundations/design-principles"
technologies: []
sources:
  - "System-Design_roadmap.md#L969-L971"
concepts:
  - "Single Responsibility Principle (SRP)"
  - "Open/Closed Principle (OCP)"
  - "Liskov Substitution Principle (LSP)"
  - "Interface Segregation Principle (ISP)"
  - "Dependency Inversion Principle (DIP)"
added_concepts: []
out_of_scope: []
---

# SOLID Principles

## Vai trò trong khoá học

Module trả lời câu hỏi: năm nguyên tắc nào giúp thiết kế hướng đối tượng chịu được thay đổi mà không vỡ. Học sau OOP và design-principles vì SOLID cụ thể hoá các ý về cohesion, coupling và abstraction đã học. Học xong, học viên nhận ra vi phạm SOLID trong code thực tế, và sẵn sàng học design patterns (module Creational, Structural, Behavioral đều lấy SOLID làm tiên quyết).

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [SRP & OCP: tách lý do thay đổi, mở rộng mà không sửa code cũ](01-srp-ocp/README.md) | `planned` | 40 | 2 |
| 02 | [LSP, ISP & DIP: abstraction đáng tin, gọn và hướng chiều phụ thuộc](02-lsp-isp-dip/README.md) | `planned` | 45 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **5/5** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Single Responsibility Principle (SRP) | [srp-ocp](01-srp-ocp/README.md) |
| Open/Closed Principle (OCP) | [srp-ocp](01-srp-ocp/README.md) |
| Liskov Substitution Principle (LSP) | [lsp-isp-dip](02-lsp-isp-dip/README.md) |
| Interface Segregation Principle (ISP) | [lsp-isp-dip](02-lsp-isp-dip/README.md) |
| Dependency Inversion Principle (DIP) | [lsp-isp-dip](02-lsp-isp-dip/README.md) |
<!-- sd:end coverage -->
