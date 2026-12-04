---
type: module
id: lld/application-design/data-modeling
title: "Data Modeling & Persistence Design"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
technologies:
  - "Entity Framework Core"
  - "Hibernate"
  - "JPA"
  - "SQLAlchemy"
  - "TypeORM"
sources:
  - "System-Design_roadmap.md#L1190-L1218"
concepts:
  - "Entity Relationship Diagram (ERD)"
  - "Entity Design"
  - "Database Schema Design"
  - "Primary Key, Foreign Key"
  - "One-to-One Relationship"
  - "One-to-Many Relationship"
  - "Many-to-Many Relationship"
  - "Database Constraints"
  - "Normalization"
  - "Object-Relational Mapping (ORM)"
  - "Entity Mapping"
  - "Entity Lifecycle"
  - "Change Tracking"
  - "Eager Loading"
  - "Lazy Loading"
  - "N+1 Query Problem"
  - "Transaction Management"
  - "Optimistic Concurrency Control"
  - "Pessimistic Concurrency Control"
  - "Soft Delete vs Hard Delete"
  - "Database Migration"
  - "Audit Fields"
  - "Repository Abstraction"
  - "Indexing Strategy from Query Patterns"
  - "Multi-tenancy Data Models"
  - "Temporal Data & History Tables"
added_concepts:
  - "Indexing Strategy from Query Patterns"
  - "Multi-tenancy Data Models"
  - "Temporal Data & History Tables"
out_of_scope:
  - "Lazy Loading"
---

# Data Modeling & Persistence Design

## Vai trò trong khoá học

Module trả lời câu hỏi: mô hình miền được lưu xuống database thế nào cho đúng, truy vấn nhanh và an toàn khi nhiều người cùng ghi, và code truy cập dữ liệu (ORM, repository) nên tổ chức ra sao. Học sau oop (Entity, quan hệ giữa đối tượng) và liền kề ddd, nơi Aggregate quyết định ranh giới cần lưu. Học xong có thể thiết kế schema, chọn cách ánh xạ ORM, kiểm soát transaction và tiến hoá schema theo thời gian.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [ERD và schema: từ thực thể đến bảng và quan hệ](01-erd-schema/README.md) | `planned` | 45 | 7 |
| 02 | [Toàn vẹn và hiệu năng schema: constraint, normalization, index](02-integrity-indexing/README.md) | `planned` | 40 | 3 |
| 03 | [ORM: ánh xạ entity, vòng đời và truy vấn không lãng phí](03-orm-mapping/README.md) | `planned` | 45 | 7 |
| 04 | [Transaction và concurrency: nhiều người ghi cùng lúc thì sao](04-transactions-concurrency/README.md) | `planned` | 40 | 3 |
| 05 | [Dữ liệu sống lâu: xoá, lịch sử, migration và multi-tenancy](05-evolving-data/README.md) | `planned` | 45 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **26/26** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Entity Relationship Diagram (ERD) | [erd-schema](01-erd-schema/README.md) |
| Entity Design | [erd-schema](01-erd-schema/README.md) |
| Database Schema Design | [erd-schema](01-erd-schema/README.md) |
| Primary Key, Foreign Key | [erd-schema](01-erd-schema/README.md) |
| One-to-One Relationship | [erd-schema](01-erd-schema/README.md) |
| One-to-Many Relationship | [erd-schema](01-erd-schema/README.md) |
| Many-to-Many Relationship | [erd-schema](01-erd-schema/README.md) |
| Database Constraints | [integrity-indexing](02-integrity-indexing/README.md) |
| Normalization | [integrity-indexing](02-integrity-indexing/README.md) |
| Object-Relational Mapping (ORM) | [orm-mapping](03-orm-mapping/README.md) |
| Entity Mapping | [orm-mapping](03-orm-mapping/README.md) |
| Entity Lifecycle | [orm-mapping](03-orm-mapping/README.md) |
| Change Tracking | [orm-mapping](03-orm-mapping/README.md) |
| Eager Loading | [orm-mapping](03-orm-mapping/README.md) |
| Lazy Loading | _ngoài phạm vi_ |
| N+1 Query Problem | [orm-mapping](03-orm-mapping/README.md) |
| Transaction Management | [transactions-concurrency](04-transactions-concurrency/README.md) |
| Optimistic Concurrency Control | [transactions-concurrency](04-transactions-concurrency/README.md) |
| Pessimistic Concurrency Control | [transactions-concurrency](04-transactions-concurrency/README.md) |
| Soft Delete vs Hard Delete | [evolving-data](05-evolving-data/README.md) |
| Database Migration | [evolving-data](05-evolving-data/README.md) |
| Audit Fields | [evolving-data](05-evolving-data/README.md) |
| Repository Abstraction | [orm-mapping](03-orm-mapping/README.md) |
| + Indexing Strategy from Query Patterns | [integrity-indexing](02-integrity-indexing/README.md) |
| + Multi-tenancy Data Models | [evolving-data](05-evolving-data/README.md) |
| + Temporal Data & History Tables | [evolving-data](05-evolving-data/README.md) |
<!-- sd:end coverage -->
