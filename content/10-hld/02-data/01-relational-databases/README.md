---
type: module
id: hld/data/relational-databases
title: "Relational Databases – Cơ sở dữ liệu quan hệ"
track: hld
level: 1
lesson_plan: ready
prerequisites:
  - "hld/foundations/fundamentals"
technologies:
  - "PostgreSQL"
  - "MySQL"
sources:
  - "System-Design_roadmap.md#L494-L517"
concepts:
  - "Relational Database (SQL)"
  - "Database Indexing"
  - "B-Tree, LSM-Tree"
  - "Normalization"
  - "Denormalization"
  - "ACID"
  - "Database Transaction"
  - "Isolation Levels"
  - "Optimistic Locking"
  - "Pessimistic Locking"
  - "MVCC"
  - "Connection Pooling"
  - "Query Optimization"
  - "Write-Ahead Log (WAL)"
  - "Composite & Covering Index"
  - "Serializable Isolation & Write Skew"
added_concepts:
  - "Write-Ahead Log (WAL)"
  - "Composite & Covering Index"
  - "Serializable Isolation & Write Skew"
out_of_scope: []
---

# Relational Databases – Cơ sở dữ liệu quan hệ

## Vai trò trong khoá học

Trả lời câu hỏi: vì sao database quan hệ vẫn là lựa chọn mặc định, nó nhanh nhờ index ra sao và giữ dữ liệu đúng khi nhiều người ghi cùng lúc bằng cách nào. Học sau Fundamentals vì cần các khái niệm latency, durability, trade-off. Mở khoá NoSQL (so sánh với những gì SQL đảm bảo), Database Scaling, Storage Systems, Caching và các bài case study có dữ liệu.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Mô hình quan hệ: thiết kế schema, normalization và khi nào denormalize](01-schema-design/README.md) | `planned` | 30 | 3 |
| 02 | [Truy vấn nhanh: index, cấu trúc B-Tree/LSM-Tree, tối ưu query và connection pool](02-indexing/README.md) | `planned` | 45 | 5 |
| 03 | [Giao dịch: ACID và write-ahead log giữ dữ liệu sống sót qua sự cố](03-transactions/README.md) | `planned` | 35 | 3 |
| 04 | [Nhiều người ghi cùng lúc: isolation levels, MVCC, khoá lạc quan/bi quan và write skew](04-concurrency-control/README.md) | `planned` | 45 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **16/16** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Relational Database (SQL) | [schema-design](01-schema-design/README.md) |
| Database Indexing | [indexing](02-indexing/README.md) |
| B-Tree, LSM-Tree | [indexing](02-indexing/README.md) |
| Normalization | [schema-design](01-schema-design/README.md) |
| Denormalization | [schema-design](01-schema-design/README.md) |
| ACID | [transactions](03-transactions/README.md) |
| Database Transaction | [transactions](03-transactions/README.md) |
| Isolation Levels | [concurrency-control](04-concurrency-control/README.md) |
| Optimistic Locking | [concurrency-control](04-concurrency-control/README.md) |
| Pessimistic Locking | [concurrency-control](04-concurrency-control/README.md) |
| MVCC | [concurrency-control](04-concurrency-control/README.md) |
| Connection Pooling | [indexing](02-indexing/README.md) |
| Query Optimization | [indexing](02-indexing/README.md) |
| + Write-Ahead Log (WAL) | [transactions](03-transactions/README.md) |
| + Composite & Covering Index | [indexing](02-indexing/README.md) |
| + Serializable Isolation & Write Skew | [concurrency-control](04-concurrency-control/README.md) |
<!-- sd:end coverage -->
