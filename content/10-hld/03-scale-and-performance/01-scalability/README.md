---
type: module
id: hld/scale-and-performance/scalability
title: "Scalability – Khả năng mở rộng"
track: hld
level: 2
lesson_plan: ready
prerequisites:
  - "hld/foundations/fundamentals"
technologies: []
sources:
  - "System-Design_roadmap.md#L465-L476"
  - "System-Design_roadmap.md#L62-L78"
  - "System Design Course.txt#L345-L455 (transcript, xấp xỉ)"
concepts:
  - "Vertical Scaling (Scale Up)"
  - "Horizontal Scaling (Scale Out)"
  - "Auto Scaling"
  - "Database Scaling"
  - "Application Scaling"
  - "Read Scaling"
  - "Write Scaling"
  - "Shared Nothing Architecture"
  - "Bottleneck Identification"
  - "Resource Optimization"
  - "Scale Cube (X/Y/Z axis)"
  - "Stateless Services & Session Externalization"
  - "Queue-based Load Leveling"
  - "Diminishing Returns of Scaling"
added_concepts:
  - "Scale Cube (X/Y/Z axis)"
  - "Stateless Services & Session Externalization"
  - "Queue-based Load Leveling"
  - "Diminishing Returns of Scaling"
out_of_scope: []
---

# Scalability – Khả năng mở rộng

## Vai trò trong khoá học

Trả lời câu hỏi: khi tải tăng thì mở rộng hệ thống theo hướng nào, ở tầng nào, và khi nào việc thêm tài nguyên không còn hiệu quả. Học sau Fundamentals vì cần các khái niệm throughput, latency và availability làm thước đo. Học xong, học viên có bộ khung để đọc các module Load Balancing, Caching, Database Scaling và Rate Limiting như những cách giải cụ thể.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Scale up hay scale out: hai hướng mở rộng cơ bản](01-scale-up-vs-out/README.md) | `reviewed` | 40 | 4 |
| 02 | [Mở rộng tầng ứng dụng: stateless, auto scaling và queue](02-scaling-the-app/README.md) | `reviewed` | 40 | 4 |
| 03 | [Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào](03-scaling-the-data/README.md) | `reviewed` | 35 | 3 |
| 04 | [Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng](04-bottlenecks/README.md) | `reviewed` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **14/14** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Vertical Scaling (Scale Up) | [scale-up-vs-out](01-scale-up-vs-out/README.md) |
| Horizontal Scaling (Scale Out) | [scale-up-vs-out](01-scale-up-vs-out/README.md) |
| Auto Scaling | [scaling-the-app](02-scaling-the-app/README.md) |
| Database Scaling | [scaling-the-data](03-scaling-the-data/README.md) |
| Application Scaling | [scaling-the-app](02-scaling-the-app/README.md) |
| Read Scaling | [scaling-the-data](03-scaling-the-data/README.md) |
| Write Scaling | [scaling-the-data](03-scaling-the-data/README.md) |
| Shared Nothing Architecture | [scale-up-vs-out](01-scale-up-vs-out/README.md) |
| Bottleneck Identification | [bottlenecks](04-bottlenecks/README.md) |
| Resource Optimization | [bottlenecks](04-bottlenecks/README.md) |
| + Scale Cube (X/Y/Z axis) | [scale-up-vs-out](01-scale-up-vs-out/README.md) |
| + Stateless Services & Session Externalization | [scaling-the-app](02-scaling-the-app/README.md) |
| + Queue-based Load Leveling | [scaling-the-app](02-scaling-the-app/README.md) |
| + Diminishing Returns of Scaling | [bottlenecks](04-bottlenecks/README.md) |
<!-- sd:end coverage -->
