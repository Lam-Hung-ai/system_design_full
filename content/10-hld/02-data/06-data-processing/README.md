---
type: module
id: hld/data/data-processing
title: "Data Processing – Xử lý dữ liệu batch và stream"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/architecture-and-integration/messaging"
  - "hld/data/database-scaling"
technologies:
  - "Apache Spark"
  - "Apache Flink"
  - "Debezium"
  - "ClickHouse"
sources:
  - "System-Design_roadmap.md#L711-L731"
concepts:
  - "Batch Processing"
  - "Stream Processing"
  - "ETL, ELT"
  - "Change Data Capture (CDC)"
  - "OLTP vs OLAP"
  - "Materialized View"
  - "Lambda Architecture"
  - "Kappa Architecture"
  - "Stream Windows & Watermarks"
  - "MapReduce"
  - "Data Pipeline Orchestration"
added_concepts:
  - "Stream Windows & Watermarks"
  - "MapReduce"
  - "Data Pipeline Orchestration"
out_of_scope: []
---

# Data Processing – Xử lý dữ liệu batch và stream

## Vai trò trong khoá học

Trả lời câu hỏi: dữ liệu được chuyển, biến đổi và phân tích như thế nào sau khi đã được ghi vào hệ thống giao dịch, theo lô hay theo luồng. Học sau Messaging (nguồn của stream) và Database Scaling (nơi dữ liệu OLTP nằm). Học xong, học viên có thể chọn giữa batch, stream, CDC hay kiến trúc kết hợp cho một pipeline dữ liệu.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Batch processing: từ OLTP sang OLAP bằng ETL/ELT](01-batch-and-warehouse/README.md) | `planned` | 40 | 4 |
| 02 | [Stream processing: xử lý sự kiện liên tục, windows và CDC](02-stream-and-cdc/README.md) | `planned` | 45 | 4 |
| 03 | [Kiến trúc pipeline: Lambda, Kappa và điều phối](03-lambda-kappa/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **11/11** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Batch Processing | [batch-and-warehouse](01-batch-and-warehouse/README.md) |
| Stream Processing | [stream-and-cdc](02-stream-and-cdc/README.md) |
| ETL, ELT | [batch-and-warehouse](01-batch-and-warehouse/README.md) |
| Change Data Capture (CDC) | [stream-and-cdc](02-stream-and-cdc/README.md) |
| OLTP vs OLAP | [batch-and-warehouse](01-batch-and-warehouse/README.md) |
| Materialized View | [stream-and-cdc](02-stream-and-cdc/README.md) |
| Lambda Architecture | [lambda-kappa](03-lambda-kappa/README.md) |
| Kappa Architecture | [lambda-kappa](03-lambda-kappa/README.md) |
| + Stream Windows & Watermarks | [stream-and-cdc](02-stream-and-cdc/README.md) |
| + MapReduce | [batch-and-warehouse](01-batch-and-warehouse/README.md) |
| + Data Pipeline Orchestration | [lambda-kappa](03-lambda-kappa/README.md) |
<!-- sd:end coverage -->
