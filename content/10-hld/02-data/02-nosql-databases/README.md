---
type: module
id: hld/data/nosql-databases
title: "NoSQL & Polyglot Persistence – CSDL phi quan hệ"
track: hld
level: 2
lesson_plan: ready
prerequisites:
  - "hld/data/relational-databases"
technologies:
  - "MongoDB"
  - "Cassandra"
  - "Redis"
  - "Neo4j"
  - "TimescaleDB"
sources:
  - "System-Design_roadmap.md#L494-L517"
concepts:
  - "Non-relational Database (NoSQL)"
  - "Key-Value Database"
  - "Document Database"
  - "Wide-Column Database"
  - "Graph Database"
  - "Time-Series Database"
  - "BASE"
  - "NewSQL (Spanner, CockroachDB)"
  - "Vector Database"
  - "Polyglot Persistence"
  - "Choosing a Database (decision framework)"
  - "Access-pattern-driven Data Modeling"
added_concepts:
  - "NewSQL (Spanner, CockroachDB)"
  - "Vector Database"
  - "Polyglot Persistence"
  - "Choosing a Database (decision framework)"
  - "Access-pattern-driven Data Modeling"
out_of_scope: []
---

# NoSQL & Polyglot Persistence – CSDL phi quan hệ

## Vai trò trong khoá học

Trả lời câu hỏi: khi nào mô hình quan hệ không còn là lựa chọn tốt nhất và ta đổi cái gì để lấy cái gì. Học sau Relational Databases vì mọi loại NoSQL đều được hiểu qua việc nó bỏ bớt hoặc thay đổi điều gì so với ACID và schema quan hệ. Mở khoá Database Scaling, Caching (Redis như key-value) và các bài case study cần chọn kho dữ liệu.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [NoSQL: các mô hình key-value, document, wide-column và đánh đổi BASE](01-nosql-models/README.md) | `planned` | 40 | 5 |
| 02 | [Database chuyên dụng: graph, time-series, vector và NewSQL](02-specialized-stores/README.md) | `planned` | 40 | 4 |
| 03 | [Chọn database: access pattern, polyglot persistence và khung quyết định](03-choosing-database/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **12/12** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Non-relational Database (NoSQL) | [nosql-models](01-nosql-models/README.md) |
| Key-Value Database | [nosql-models](01-nosql-models/README.md) |
| Document Database | [nosql-models](01-nosql-models/README.md) |
| Wide-Column Database | [nosql-models](01-nosql-models/README.md) |
| Graph Database | [specialized-stores](02-specialized-stores/README.md) |
| Time-Series Database | [specialized-stores](02-specialized-stores/README.md) |
| BASE | [nosql-models](01-nosql-models/README.md) |
| + NewSQL (Spanner, CockroachDB) | [specialized-stores](02-specialized-stores/README.md) |
| + Vector Database | [specialized-stores](02-specialized-stores/README.md) |
| + Polyglot Persistence | [choosing-database](03-choosing-database/README.md) |
| + Choosing a Database (decision framework) | [choosing-database](03-choosing-database/README.md) |
| + Access-pattern-driven Data Modeling | [choosing-database](03-choosing-database/README.md) |
<!-- sd:end coverage -->
