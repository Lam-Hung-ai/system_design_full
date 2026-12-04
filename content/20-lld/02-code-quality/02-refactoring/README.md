---
type: module
id: lld/code-quality/refactoring
title: "Refactoring – Tái cấu trúc code"
track: lld
level: 2
lesson_plan: ready
prerequisites:
  - "lld/code-quality/clean-code"
  - "lld/foundations/solid"
technologies: []
sources:
  - "System-Design_roadmap.md#L1089-L1122"
concepts:
  - "God Class"
  - "Long Method"
  - "Large Class"
  - "Long Parameter List"
  - "Feature Envy"
  - "Shotgun Surgery"
  - "Primitive Obsession"
  - "Data Clumps"
  - "Circular Dependency"
  - "Dead Code"
  - "Duplicated Code"
  - "Tight Coupling"
  - "Anemic Domain Model trong mô hình nghiệp vụ cần hành vi phong phú"
  - "Extract Method"
  - "Extract Class"
  - "Extract Interface"
  - "Inline Method"
  - "Move Method"
  - "Move Field"
  - "Rename Method"
  - "Replace Conditional with Polymorphism"
  - "Replace Magic Number"
  - "Introduce Parameter Object"
  - "Encapsulate Field"
  - "Decompose Conditional"
  - "Characterization Tests (legacy code)"
  - "Branch by Abstraction"
  - "Mikado Method"
added_concepts:
  - "Characterization Tests (legacy code)"
  - "Branch by Abstraction"
  - "Mikado Method"
out_of_scope: []
---

# Refactoring – Tái cấu trúc code

## Vai trò trong khoá học

Module trả lời câu hỏi: khi code đã có mùi xấu, nhận ra nó bằng dấu hiệu nào và biến đổi thế nào để giữ nguyên hành vi mà thiết kế tốt hơn. Học sau clean-code (tiêu chuẩn code tốt, khái niệm code smell) và SOLID (đích đến của nhiều phép refactor như Extract Interface, Replace Conditional with Polymorphism). Học xong, học viên có danh mục smell, các phép biến đổi cơ bản và chiến lược an toàn cho code legacy chưa có test.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Smell trong từng đơn vị code: dài, phình, lặp và thừa](01-smells-in-code/README.md) | `planned` | 45 | 8 |
| 02 | [Smell trong thiết kế: coupling, phụ thuộc vòng và trách nhiệm đặt sai chỗ](02-smells-in-design/README.md) | `planned` | 40 | 5 |
| 03 | [Refactor trong phạm vi method: làm code gọn và dễ đọc hơn](03-method-refactorings/README.md) | `planned` | 40 | 6 |
| 04 | [Refactor ở mức class: chuyển trách nhiệm, tách lớp, thay điều kiện bằng đa hình](04-class-refactorings/README.md) | `planned` | 45 | 6 |
| 05 | [Refactor code legacy an toàn: bắt hành vi hiện có, đổi từng bước nhỏ](05-legacy-strategies/README.md) | `planned` | 40 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **28/28** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| God Class | [smells-in-code](01-smells-in-code/README.md) |
| Long Method | [smells-in-code](01-smells-in-code/README.md) |
| Large Class | [smells-in-code](01-smells-in-code/README.md) |
| Long Parameter List | [smells-in-code](01-smells-in-code/README.md) |
| Feature Envy | [smells-in-design](02-smells-in-design/README.md) |
| Shotgun Surgery | [smells-in-design](02-smells-in-design/README.md) |
| Primitive Obsession | [smells-in-code](01-smells-in-code/README.md) |
| Data Clumps | [smells-in-code](01-smells-in-code/README.md) |
| Circular Dependency | [smells-in-design](02-smells-in-design/README.md) |
| Dead Code | [smells-in-code](01-smells-in-code/README.md) |
| Duplicated Code | [smells-in-code](01-smells-in-code/README.md) |
| Tight Coupling | [smells-in-design](02-smells-in-design/README.md) |
| Anemic Domain Model trong mô hình nghiệp vụ cần hành vi phong phú | [smells-in-design](02-smells-in-design/README.md) |
| Extract Method | [method-refactorings](03-method-refactorings/README.md) |
| Extract Class | [class-refactorings](04-class-refactorings/README.md) |
| Extract Interface | [class-refactorings](04-class-refactorings/README.md) |
| Inline Method | [method-refactorings](03-method-refactorings/README.md) |
| Move Method | [class-refactorings](04-class-refactorings/README.md) |
| Move Field | [class-refactorings](04-class-refactorings/README.md) |
| Rename Method | [method-refactorings](03-method-refactorings/README.md) |
| Replace Conditional with Polymorphism | [class-refactorings](04-class-refactorings/README.md) |
| Replace Magic Number | [method-refactorings](03-method-refactorings/README.md) |
| Introduce Parameter Object | [method-refactorings](03-method-refactorings/README.md) |
| Encapsulate Field | [class-refactorings](04-class-refactorings/README.md) |
| Decompose Conditional | [method-refactorings](03-method-refactorings/README.md) |
| + Characterization Tests (legacy code) | [legacy-strategies](05-legacy-strategies/README.md) |
| + Branch by Abstraction | [legacy-strategies](05-legacy-strategies/README.md) |
| + Mikado Method | [legacy-strategies](05-legacy-strategies/README.md) |
<!-- sd:end coverage -->
