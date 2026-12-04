---
type: module
id: hld/distributed-systems/consistency-and-cap
title: "Consistency & CAP – Tính nhất quán và định lý CAP"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/data/database-scaling"
technologies: []
sources:
  - "System-Design_roadmap.md#L575-L597"
concepts:
  - "CAP Theorem"
  - "PACELC Theorem"
  - "Strong Consistency"
  - "Eventual Consistency"
  - "Causal Consistency"
  - "Read-after-write Consistency"
  - "Quorum"
  - "Split Brain"
  - "Network Partition"
  - "Linearizability"
  - "Sequential Consistency"
  - "Monotonic Reads"
  - "Tunable Consistency (N/R/W)"
  - "CP vs AP Systems in Practice"
  - "CRDTs & Conflict Resolution (LWW)"
  - "Common CAP Misconceptions"
added_concepts:
  - "Linearizability"
  - "Sequential Consistency"
  - "Monotonic Reads"
  - "Tunable Consistency (N/R/W)"
  - "CP vs AP Systems in Practice"
  - "CRDTs & Conflict Resolution (LWW)"
  - "Common CAP Misconceptions"
out_of_scope: []
---

# Consistency & CAP – Tính nhất quán và định lý CAP

## Vai trò trong khoá học

Dạy cách suy luận về dữ liệu được nhân bản: CAP, PACELC, các mô hình nhất quán từ mạnh đến yếu, quorum và tunable consistency. Học sau Database Scaling (đã thấy replication); là nền để hiểu lựa chọn của mọi database phân tán và các mẫu như Saga.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Định lý CAP: nói đúng và hiểu đúng](01-cap-theorem/README.md) | `planned` | 35 | 5 |
| 02 | [Các mô hình nhất quán: từ linearizable đến eventual](02-consistency-models/README.md) | `planned` | 35 | 7 |
| 03 | [PACELC, quorum và tunable consistency](03-pacelc-quorum-tunable/README.md) | `planned` | 35 | 4 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **16/16** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| CAP Theorem | [cap-theorem](01-cap-theorem/README.md) |
| PACELC Theorem | [pacelc-quorum-tunable](03-pacelc-quorum-tunable/README.md) |
| Strong Consistency | [consistency-models](02-consistency-models/README.md) |
| Eventual Consistency | [consistency-models](02-consistency-models/README.md) |
| Causal Consistency | [consistency-models](02-consistency-models/README.md) |
| Read-after-write Consistency | [consistency-models](02-consistency-models/README.md) |
| Quorum | [pacelc-quorum-tunable](03-pacelc-quorum-tunable/README.md) |
| Split Brain | [cap-theorem](01-cap-theorem/README.md) |
| Network Partition | [cap-theorem](01-cap-theorem/README.md) |
| + Linearizability | [consistency-models](02-consistency-models/README.md) |
| + Sequential Consistency | [consistency-models](02-consistency-models/README.md) |
| + Monotonic Reads | [consistency-models](02-consistency-models/README.md) |
| + Tunable Consistency (N/R/W) | [pacelc-quorum-tunable](03-pacelc-quorum-tunable/README.md) |
| + CP vs AP Systems in Practice | [cap-theorem](01-cap-theorem/README.md) |
| + CRDTs & Conflict Resolution (LWW) | [pacelc-quorum-tunable](03-pacelc-quorum-tunable/README.md) |
| + Common CAP Misconceptions | [cap-theorem](01-cap-theorem/README.md) |
<!-- sd:end coverage -->
