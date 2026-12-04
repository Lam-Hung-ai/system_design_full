---
type: module
id: lld/design-patterns/behavioral-patterns
title: "Behavioral Patterns – Mẫu hành vi"
track: lld
level: 2
lesson_plan: ready
prerequisites:
  - "lld/foundations/solid"
technologies: []
sources:
  - "System-Design_roadmap.md#L1021-L1041"
concepts:
  - "Strategy"
  - "Observer"
  - "Command"
  - "State"
  - "Template Method"
  - "Chain of Responsibility"
  - "Mediator"
  - "Iterator"
  - "Memento"
  - "Visitor"
  - "Interpreter"
  - "Null Object"
  - "Event Bus (Observer variants)"
added_concepts:
  - "Null Object"
  - "Event Bus (Observer variants)"
out_of_scope: []
---

# Behavioral Patterns – Mẫu hành vi

## Vai trò trong khoá học

Các mẫu phân chia trách nhiệm và luồng tương tác giữa đối tượng: Strategy, Observer, State, Command, Chain of Responsibility là nhóm ưu tiên. Là nền để làm các bài LLD về state machine, workflow và notification.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Strategy & Template Method: thay đổi thuật toán](01-strategy-and-template-method/README.md) | `planned` | 30 | 2 |
| 02 | [Observer, Mediator & Event Bus: thông báo và điều phối](02-observer-mediator-event-bus/README.md) | `planned` | 35 | 3 |
| 03 | [State: hành vi thay đổi theo trạng thái](03-state/README.md) | `planned` | 30 | 1 |
| 04 | [Command & Memento: đóng gói yêu cầu, undo/redo](04-command-and-memento/README.md) | `planned` | 30 | 2 |
| 05 | [Chain of Responsibility: xử lý qua chuỗi handler](05-chain-of-responsibility/README.md) | `planned` | 30 | 1 |
| 06 | [Iterator & Visitor: duyệt và thao tác trên cấu trúc](06-iterator-and-visitor/README.md) | `planned` | 30 | 2 |
| 07 | [Interpreter & Null Object: biểu thức và đối tượng rỗng](07-interpreter-and-null-object/README.md) | `planned` | 25 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **13/13** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Strategy | [strategy-and-template-method](01-strategy-and-template-method/README.md) |
| Observer | [observer-mediator-event-bus](02-observer-mediator-event-bus/README.md) |
| Command | [command-and-memento](04-command-and-memento/README.md) |
| State | [state](03-state/README.md) |
| Template Method | [strategy-and-template-method](01-strategy-and-template-method/README.md) |
| Chain of Responsibility | [chain-of-responsibility](05-chain-of-responsibility/README.md) |
| Mediator | [observer-mediator-event-bus](02-observer-mediator-event-bus/README.md) |
| Iterator | [iterator-and-visitor](06-iterator-and-visitor/README.md) |
| Memento | [command-and-memento](04-command-and-memento/README.md) |
| Visitor | [iterator-and-visitor](06-iterator-and-visitor/README.md) |
| Interpreter | [interpreter-and-null-object](07-interpreter-and-null-object/README.md) |
| + Null Object | [interpreter-and-null-object](07-interpreter-and-null-object/README.md) |
| + Event Bus (Observer variants) | [observer-mediator-event-bus](02-observer-mediator-event-bus/README.md) |
<!-- sd:end coverage -->
