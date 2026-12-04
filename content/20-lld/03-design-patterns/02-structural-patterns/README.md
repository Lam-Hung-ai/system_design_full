---
type: module
id: lld/design-patterns/structural-patterns
title: "Structural Patterns – Mẫu cấu trúc"
track: lld
level: 2
lesson_plan: ready
prerequisites:
  - "lld/foundations/solid"
technologies: []
sources:
  - "System-Design_roadmap.md#L1007-L1019"
concepts:
  - "Adapter"
  - "Bridge"
  - "Composite"
  - "Decorator"
  - "Facade"
  - "Flyweight"
  - "Proxy"
added_concepts: []
out_of_scope: []
---

# Structural Patterns – Mẫu cấu trúc

## Vai trò trong khoá học

Các mẫu ghép đối tượng thành cấu trúc lớn hơn mà vẫn linh hoạt: nối interface (Adapter), đơn giản hoá (Facade), thêm hành vi (Decorator), kiểm soát truy cập (Proxy). Ưu tiên Adapter, Facade, Decorator.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Adapter & Facade: nối và đơn giản hoá interface](01-adapter-and-facade/README.md) | `planned` | 30 | 2 |
| 02 | [Decorator & Proxy: bọc đối tượng để thêm hành vi hoặc kiểm soát truy cập](02-decorator-and-proxy/README.md) | `planned` | 30 | 2 |
| 03 | [Composite & Bridge: cấu trúc cây và tách abstraction khỏi implementation](03-composite-and-bridge/README.md) | `planned` | 30 | 2 |
| 04 | [Flyweight: chia sẻ trạng thái để tiết kiệm bộ nhớ](04-flyweight/README.md) | `planned` | 25 | 1 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **7/7** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Adapter | [adapter-and-facade](01-adapter-and-facade/README.md) |
| Bridge | [composite-and-bridge](03-composite-and-bridge/README.md) |
| Composite | [composite-and-bridge](03-composite-and-bridge/README.md) |
| Decorator | [decorator-and-proxy](02-decorator-and-proxy/README.md) |
| Facade | [adapter-and-facade](01-adapter-and-facade/README.md) |
| Flyweight | [flyweight](04-flyweight/README.md) |
| Proxy | [decorator-and-proxy](02-decorator-and-proxy/README.md) |
<!-- sd:end coverage -->
