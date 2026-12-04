---
type: module
id: lld/code-quality/testing
title: "Software Testing & Testable Design"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/foundations/solid"
technologies:
  - "xUnit"
  - "NUnit"
  - "Moq"
  - "JUnit"
  - "Mockito"
  - "pytest"
  - "Jest"
sources:
  - "System-Design_roadmap.md#L1356-L1382"
concepts:
  - "Unit Testing"
  - "Integration Testing"
  - "End-to-End Testing"
  - "Contract Testing"
  - "TDD"
  - "BDD"
  - "Test Doubles"
  - "Test Structure"
  - "Test Coverage"
  - "Test Data"
  - "Testability"
  - "Advanced Testing"
  - "Regression Testing"
  - "Testing Concurrent & Async Code"
  - "Flaky Tests"
added_concepts:
  - "Testing Concurrent & Async Code"
  - "Flaky Tests"
out_of_scope: []
---

# Software Testing & Testable Design

## Vai trò trong khoá học

Module trả lời câu hỏi: làm sao biết code đúng và còn đúng sau mỗi lần sửa, với chi phí kiểm thử hợp lý. Học sau SOLID (module tiên quyết) vì code dễ test chính là code tách biệt trách nhiệm và đảo ngược phụ thuộc. Học xong, học viên viết được test ở nhiều tầng, chọn test double, và nhận diện test mong manh hay chập chờn.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Unit test: viết test nhỏ, nhanh, dễ đọc cho một đơn vị code](01-unit-testing/README.md) | `planned` | 40 | 5 |
| 02 | [Các tầng test: unit, integration, E2E, contract nên chia thế nào](02-test-levels/README.md) | `planned` | 40 | 4 |
| 03 | [TDD, BDD và độ phủ: dẫn dắt thiết kế bằng test, đo bao nhiêu là đủ](03-tdd-bdd/README.md) | `planned` | 35 | 3 |
| 04 | [Test khó: property-based, đồng thời/bất đồng bộ và flaky test](04-hard-tests/README.md) | `planned` | 40 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **15/15** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Unit Testing | [unit-testing](01-unit-testing/README.md) |
| Integration Testing | [test-levels](02-test-levels/README.md) |
| End-to-End Testing | [test-levels](02-test-levels/README.md) |
| Contract Testing | [test-levels](02-test-levels/README.md) |
| TDD | [tdd-bdd](03-tdd-bdd/README.md) |
| BDD | [tdd-bdd](03-tdd-bdd/README.md) |
| Test Doubles | [unit-testing](01-unit-testing/README.md) |
| Test Structure | [unit-testing](01-unit-testing/README.md) |
| Test Coverage | [tdd-bdd](03-tdd-bdd/README.md) |
| Test Data | [unit-testing](01-unit-testing/README.md) |
| Testability | [unit-testing](01-unit-testing/README.md) |
| Advanced Testing | [hard-tests](04-hard-tests/README.md) |
| Regression Testing | [test-levels](02-test-levels/README.md) |
| + Testing Concurrent & Async Code | [hard-tests](04-hard-tests/README.md) |
| + Flaky Tests | [hard-tests](04-hard-tests/README.md) |
<!-- sd:end coverage -->
