---
type: module
id: hld/data/database-scaling
title: "Database Scaling – Mở rộng cơ sở dữ liệu"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/data/relational-databases"
  - "hld/scale-and-performance/scalability"
technologies: []
sources:
  - "System-Design_roadmap.md#L519-L548"
concepts:
  - "Database Replication"
  - "Leader-Follower Replication"
  - "Multi-Leader Replication"
  - "Leaderless Replication"
  - "Synchronous Replication"
  - "Asynchronous Replication"
  - "Read Replica"
  - "Replication Lag"
  - "Database Partitioning"
  - "Horizontal Partitioning"
  - "Vertical Partitioning"
  - "Database Sharding"
  - "Range-based Sharding"
  - "Hash-based Sharding"
  - "Directory-based Sharding"
  - "Resharding"
  - "Database Failover"
  - "Hot Partition"
  - "Cross-shard Queries & Transactions"
  - "Secondary Indexes in Partitioned Databases"
  - "Read-your-writes with Replica Lag"
  - "Hinted Handoff & Read Repair"
  - "Federation (functional partitioning)"
added_concepts:
  - "Cross-shard Queries & Transactions"
  - "Secondary Indexes in Partitioned Databases"
  - "Read-your-writes with Replica Lag"
  - "Hinted Handoff & Read Repair"
  - "Federation (functional partitioning)"
out_of_scope: []
---

# Database Scaling – Mở rộng cơ sở dữ liệu

## Vai trò trong khoá học

Trả lời câu hỏi: khi một database không còn chịu nổi tải đọc, tải ghi hoặc dung lượng thì ta nhân bản và cắt dữ liệu thế nào, và phải trả giá gì. Học sau Relational Databases và Scalability vì cần hiểu transaction, index và các hướng scale trước khi thấy replication/sharding phá vỡ chúng ra sao. Mở khoá Distributed Systems (consistency, consensus) và các bài case study quy mô lớn.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Nhân bản dữ liệu: leader-follower, multi-leader, leaderless, sync hay async](01-replication/README.md) | `planned` | 45 | 7 |
| 02 | [Khi replica chậm hoặc chết: replication lag, read-your-writes, failover và repair](02-replication-problems/README.md) | `planned` | 40 | 4 |
| 03 | [Cắt dữ liệu: partitioning ngang, dọc và federation](03-partitioning/README.md) | `planned` | 30 | 4 |
| 04 | [Sharding: chọn shard key bằng range, hash hay directory](04-sharding-strategies/README.md) | `planned` | 40 | 4 |
| 05 | [Cái giá của sharding: hot partition, resharding, truy vấn và giao dịch xuyên shard](05-sharding-costs/README.md) | `planned` | 45 | 4 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **23/23** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Database Replication | [replication](01-replication/README.md) |
| Leader-Follower Replication | [replication](01-replication/README.md) |
| Multi-Leader Replication | [replication](01-replication/README.md) |
| Leaderless Replication | [replication](01-replication/README.md) |
| Synchronous Replication | [replication](01-replication/README.md) |
| Asynchronous Replication | [replication](01-replication/README.md) |
| Read Replica | [replication](01-replication/README.md) |
| Replication Lag | [replication-problems](02-replication-problems/README.md) |
| Database Partitioning | [partitioning](03-partitioning/README.md) |
| Horizontal Partitioning | [partitioning](03-partitioning/README.md) |
| Vertical Partitioning | [partitioning](03-partitioning/README.md) |
| Database Sharding | [sharding-strategies](04-sharding-strategies/README.md) |
| Range-based Sharding | [sharding-strategies](04-sharding-strategies/README.md) |
| Hash-based Sharding | [sharding-strategies](04-sharding-strategies/README.md) |
| Directory-based Sharding | [sharding-strategies](04-sharding-strategies/README.md) |
| Resharding | [sharding-costs](05-sharding-costs/README.md) |
| Database Failover | [replication-problems](02-replication-problems/README.md) |
| Hot Partition | [sharding-costs](05-sharding-costs/README.md) |
| + Cross-shard Queries & Transactions | [sharding-costs](05-sharding-costs/README.md) |
| + Secondary Indexes in Partitioned Databases | [sharding-costs](05-sharding-costs/README.md) |
| + Read-your-writes with Replica Lag | [replication-problems](02-replication-problems/README.md) |
| + Hinted Handoff & Read Repair | [replication-problems](02-replication-problems/README.md) |
| + Federation (functional partitioning) | [partitioning](03-partitioning/README.md) |
<!-- sd:end coverage -->
