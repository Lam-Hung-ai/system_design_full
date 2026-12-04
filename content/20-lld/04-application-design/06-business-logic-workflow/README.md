---
type: module
id: lld/application-design/business-logic-workflow
title: "Business Logic & Workflow Design"
track: lld
level: 4
lesson_plan: ready
prerequisites:
  - "lld/design-patterns/behavioral-patterns"
  - "lld/application-design/application-architecture"
technologies: []
sources:
  - "System-Design_roadmap.md#L1280-L1305"
concepts:
  - "Business Rule Design"
  - "Business Rule Engine"
  - "State Machine"
  - "Workflow Engine"
  - "Approval Workflow"
  - "Validation Pipeline"
  - "Processing Pipeline"
  - "Chain of Responsibility"
  - "Policy-based Design"
  - "Specification-based Validation"
  - "Calculation Strategy"
  - "Domain Invariants"
  - "Event-driven Business Logic"
  - "Command and Handler"
  - "Query and Handler"
  - "CQRS"
  - "Mediator Pattern"
  - "Compensation Logic"
  - "Saga Orchestrator Implementation"
  - "Idempotent Command Handling"
added_concepts:
  - "Saga Orchestrator Implementation"
  - "Idempotent Command Handling"
out_of_scope:
  - "Chain of Responsibility"
  - "Domain Invariants"
---

# Business Logic & Workflow Design

## Vai trò trong khoá học

Module trả lời câu hỏi: logic nghiệp vụ phức tạp nên được tổ chức thế nào để không biến thành một class khổng lồ hay chuỗi if-else khó bảo trì. Học sau behavioral-patterns (Strategy, State, Command, Mediator) và application-architecture (use case, tầng ứng dụng), vận dụng chúng vào rule, pipeline, state machine, command/query và saga. Học xong có bộ công cụ để cài đặt luồng nghiệp vụ như duyệt đơn, xử lý đơn hàng, kể cả khi trải qua nhiều bước hoặc nhiều service.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Business rule: tách quy tắc khỏi code điều khiển](01-business-rules/README.md) | `planned` | 35 | 4 |
| 02 | [Pipeline xử lý: validate và xử lý theo từng bước](02-validation-processing/README.md) | `planned` | 35 | 3 |
| 03 | [State machine và workflow: vòng đời đơn hàng, quy trình duyệt](03-state-workflow/README.md) | `planned` | 40 | 3 |
| 04 | [Command, Query và CQRS: tách ghi khỏi đọc, điều phối bằng handler](04-commands-queries/README.md) | `planned` | 40 | 4 |
| 05 | [Nghiệp vụ nhiều bước: event-driven, compensation và saga](05-saga-compensation/README.md) | `planned` | 45 | 4 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **20/20** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Business Rule Design | [business-rules](01-business-rules/README.md) |
| Business Rule Engine | [business-rules](01-business-rules/README.md) |
| State Machine | [state-workflow](03-state-workflow/README.md) |
| Workflow Engine | [state-workflow](03-state-workflow/README.md) |
| Approval Workflow | [state-workflow](03-state-workflow/README.md) |
| Validation Pipeline | [validation-processing](02-validation-processing/README.md) |
| Processing Pipeline | [validation-processing](02-validation-processing/README.md) |
| Chain of Responsibility | _ngoài phạm vi_ |
| Policy-based Design | [business-rules](01-business-rules/README.md) |
| Specification-based Validation | [validation-processing](02-validation-processing/README.md) |
| Calculation Strategy | [business-rules](01-business-rules/README.md) |
| Domain Invariants | _ngoài phạm vi_ |
| Event-driven Business Logic | [saga-compensation](05-saga-compensation/README.md) |
| Command and Handler | [commands-queries](04-commands-queries/README.md) |
| Query and Handler | [commands-queries](04-commands-queries/README.md) |
| CQRS | [commands-queries](04-commands-queries/README.md) |
| Mediator Pattern | [commands-queries](04-commands-queries/README.md) |
| Compensation Logic | [saga-compensation](05-saga-compensation/README.md) |
| + Saga Orchestrator Implementation | [saga-compensation](05-saga-compensation/README.md) |
| + Idempotent Command Handling | [saga-compensation](05-saga-compensation/README.md) |
<!-- sd:end coverage -->
