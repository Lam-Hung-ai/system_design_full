---
type: module
id: hld/distributed-systems/time-and-ordering
title: "Time & Ordering – Thời gian và thứ tự sự kiện"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/distributed-systems/consistency-and-cap"
technologies: []
sources:
  - "System-Design_roadmap.md#L575-L597"
concepts:
  - "Logical Clock"
  - "Lamport Timestamp"
  - "Vector Clock"
  - "Clock Synchronization"
  - "Physical Clocks & Clock Drift"
  - "Happens-before Relation"
  - "Hybrid Logical Clocks"
  - "Bounded Clock Uncertainty (TrueTime)"
added_concepts:
  - "Physical Clocks & Clock Drift"
  - "Happens-before Relation"
  - "Hybrid Logical Clocks"
  - "Bounded Clock Uncertainty (TrueTime)"
out_of_scope: []
---

# Time & Ordering – Thời gian và thứ tự sự kiện

## Vai trò trong khoá học

Trả lời câu hỏi: trong hệ thống không có đồng hồ chung, làm sao biết sự kiện nào xảy ra trước. Học sau Consistency & CAP vì các mô hình nhất quán (causal, strong) đều dựa vào một khái niệm thứ tự. Học xong, học viên hiểu nền tảng để học Consensus & Coordination và các cơ chế phát hiện xung đột như vector clock.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Đồng hồ vật lý: vì sao không thể tin timestamp của máy](01-physical-clocks/README.md) | `planned` | 30 | 2 |
| 02 | [Đồng hồ logic: sắp thứ tự sự kiện không cần giờ thật](02-logical-clocks/README.md) | `planned` | 40 | 4 |
| 03 | [Đồng hồ lai: Hybrid Logical Clock và TrueTime](03-hybrid-clocks/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **8/8** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Logical Clock | [logical-clocks](02-logical-clocks/README.md) |
| Lamport Timestamp | [logical-clocks](02-logical-clocks/README.md) |
| Vector Clock | [logical-clocks](02-logical-clocks/README.md) |
| Clock Synchronization | [physical-clocks](01-physical-clocks/README.md) |
| + Physical Clocks & Clock Drift | [physical-clocks](01-physical-clocks/README.md) |
| + Happens-before Relation | [logical-clocks](02-logical-clocks/README.md) |
| + Hybrid Logical Clocks | [hybrid-clocks](03-hybrid-clocks/README.md) |
| + Bounded Clock Uncertainty (TrueTime) | [hybrid-clocks](03-hybrid-clocks/README.md) |
<!-- sd:end coverage -->
