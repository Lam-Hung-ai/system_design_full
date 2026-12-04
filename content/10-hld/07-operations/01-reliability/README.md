---
type: module
id: hld/operations/reliability
title: "Reliability & High Availability – Độ tin cậy"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/scale-and-performance/load-balancing"
  - "hld/data/database-scaling"
  - "hld/distributed-systems/consistency-and-cap"
technologies: []
sources:
  - "System-Design_roadmap.md#L759-L785"
concepts:
  - "High Availability (HA)"
  - "Fault Tolerance"
  - "Redundancy"
  - "Failover"
  - "Active-Active"
  - "Active-Passive"
  - "Graceful Degradation"
  - "Disaster Recovery (DR)"
  - "Backup & Restore"
  - "Recovery Point Objective (RPO)"
  - "Recovery Time Objective (RTO)"
  - "Service Level Agreement (SLA)"
  - "Service Level Objective (SLO)"
  - "Service Level Indicator (SLI)"
  - "Error Budget"
  - "Multi-AZ Architecture"
  - "Multi-Region Architecture"
  - "Chaos Engineering"
  - "Capacity Planning"
  - "Availability Math (series vs parallel)"
  - "MTBF & MTTR"
  - "Backup Strategies (3-2-1)"
  - "Geo-Replication & Data Residency"
added_concepts:
  - "Availability Math (series vs parallel)"
  - "MTBF & MTTR"
  - "Backup Strategies (3-2-1)"
  - "Geo-Replication & Data Residency"
out_of_scope: []
---

# Reliability & High Availability – Độ tin cậy

## Vai trò trong khoá học

Trả lời câu hỏi: hệ thống phải có bao nhiêu phần trăm thời gian hoạt động, làm sao đạt được con số đó và khôi phục thế nào khi sự cố vượt quá khả năng chịu lỗi. Học sau Load Balancing, Database Scaling và Consistency & CAP vì các kỹ thuật redundancy, failover và replication đều dựa trên những khối đó và trade-off CAP quyết định bạn đánh đổi gì khi chuyển vùng. Mở khoá các module vận hành phía sau (triển khai, quan sát) và cách nói về SLO/RPO/RTO trong mọi bài toán thiết kế.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Availability cơ bản: đo và tính độ sẵn sàng thế nào](01-availability-math/README.md) | `planned` | 35 | 5 |
| 02 | [Failover và vùng triển khai: chuyển sang bản dự phòng thế nào](02-failover-and-regions/README.md) | `planned` | 40 | 6 |
| 03 | [Disaster Recovery: mất bao nhiêu dữ liệu, bao lâu thì khôi phục](03-disaster-recovery/README.md) | `planned` | 40 | 6 |
| 04 | [SLA, SLO, SLI và Error Budget: cam kết độ tin cậy thế nào](04-slo-and-error-budget/README.md) | `planned` | 35 | 4 |
| 05 | [Chủ động giữ độ tin cậy: capacity planning và chaos engineering](05-proactive-reliability/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **23/23** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| High Availability (HA) | [availability-math](01-availability-math/README.md) |
| Fault Tolerance | [availability-math](01-availability-math/README.md) |
| Redundancy | [availability-math](01-availability-math/README.md) |
| Failover | [failover-and-regions](02-failover-and-regions/README.md) |
| Active-Active | [failover-and-regions](02-failover-and-regions/README.md) |
| Active-Passive | [failover-and-regions](02-failover-and-regions/README.md) |
| Graceful Degradation | [failover-and-regions](02-failover-and-regions/README.md) |
| Disaster Recovery (DR) | [disaster-recovery](03-disaster-recovery/README.md) |
| Backup & Restore | [disaster-recovery](03-disaster-recovery/README.md) |
| Recovery Point Objective (RPO) | [disaster-recovery](03-disaster-recovery/README.md) |
| Recovery Time Objective (RTO) | [disaster-recovery](03-disaster-recovery/README.md) |
| Service Level Agreement (SLA) | [slo-and-error-budget](04-slo-and-error-budget/README.md) |
| Service Level Objective (SLO) | [slo-and-error-budget](04-slo-and-error-budget/README.md) |
| Service Level Indicator (SLI) | [slo-and-error-budget](04-slo-and-error-budget/README.md) |
| Error Budget | [slo-and-error-budget](04-slo-and-error-budget/README.md) |
| Multi-AZ Architecture | [failover-and-regions](02-failover-and-regions/README.md) |
| Multi-Region Architecture | [failover-and-regions](02-failover-and-regions/README.md) |
| Chaos Engineering | [proactive-reliability](05-proactive-reliability/README.md) |
| Capacity Planning | [proactive-reliability](05-proactive-reliability/README.md) |
| + Availability Math (series vs parallel) | [availability-math](01-availability-math/README.md) |
| + MTBF & MTTR | [availability-math](01-availability-math/README.md) |
| + Backup Strategies (3-2-1) | [disaster-recovery](03-disaster-recovery/README.md) |
| + Geo-Replication & Data Residency | [disaster-recovery](03-disaster-recovery/README.md) |
<!-- sd:end coverage -->
