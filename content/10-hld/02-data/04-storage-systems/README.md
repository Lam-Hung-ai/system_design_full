---
type: module
id: hld/data/storage-systems
title: "Storage Systems – Hệ thống lưu trữ"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/data/relational-databases"
technologies:
  - "Amazon S3"
  - "MinIO"
  - "HDFS"
  - "Cloudflare"
sources:
  - "System-Design_roadmap.md#L690-L709"
concepts:
  - "File Storage"
  - "Block Storage"
  - "Object Storage"
  - "Distributed File System"
  - "Data Lake"
  - "Data Warehouse"
  - "Data Lakehouse"
  - "Content Delivery Network (CDN)"
  - "Data Compression"
  - "Data Deduplication"
  - "Data Lifecycle Management"
  - "Hot, Warm, Cold Storage"
  - "Data Archiving"
  - "Chunking"
  - "Multipart Upload"
  - "Pre-signed URL"
  - "Erasure Coding & RAID"
  - "CDN Push vs Pull & Edge Invalidation"
  - "Consistency of Object Stores"
added_concepts:
  - "Erasure Coding & RAID"
  - "CDN Push vs Pull & Edge Invalidation"
  - "Consistency of Object Stores"
out_of_scope: []
---

# Storage Systems – Hệ thống lưu trữ

## Vai trò trong khoá học

Trả lời câu hỏi: dữ liệu không phải bản ghi (file, ảnh, video, log, dữ liệu phân tích) nên nằm ở đâu, được phân phối và giữ lâu dài ra sao với chi phí hợp lý. Học sau Relational Databases vì cần phân biệt kho dữ liệu giao dịch với kho dữ liệu lớn. Mở khoá các bài case study có media hoặc phân tích dữ liệu và module Caching (CDN cache).

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Ba loại lưu trữ: file, block, object và hệ thống file phân tán](01-storage-types/README.md) | `planned` | 35 | 4 |
| 02 | [Object storage bên trong: chunking, multipart upload, pre-signed URL, erasure coding](02-object-storage/README.md) | `planned` | 45 | 5 |
| 03 | [Đưa dữ liệu đến gần người dùng: CDN, push vs pull và invalidation](03-cdn/README.md) | `planned` | 30 | 2 |
| 04 | [Giữ dữ liệu lâu mà không tốn kém: nén, dedup, lifecycle và tầng hot/warm/cold](04-data-lifecycle/README.md) | `planned` | 40 | 5 |
| 05 | [Kho dữ liệu phân tích: data lake, data warehouse và lakehouse](05-analytics-storage/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **19/19** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| File Storage | [storage-types](01-storage-types/README.md) |
| Block Storage | [storage-types](01-storage-types/README.md) |
| Object Storage | [storage-types](01-storage-types/README.md) |
| Distributed File System | [storage-types](01-storage-types/README.md) |
| Data Lake | [analytics-storage](05-analytics-storage/README.md) |
| Data Warehouse | [analytics-storage](05-analytics-storage/README.md) |
| Data Lakehouse | [analytics-storage](05-analytics-storage/README.md) |
| Content Delivery Network (CDN) | [cdn](03-cdn/README.md) |
| Data Compression | [data-lifecycle](04-data-lifecycle/README.md) |
| Data Deduplication | [data-lifecycle](04-data-lifecycle/README.md) |
| Data Lifecycle Management | [data-lifecycle](04-data-lifecycle/README.md) |
| Hot, Warm, Cold Storage | [data-lifecycle](04-data-lifecycle/README.md) |
| Data Archiving | [data-lifecycle](04-data-lifecycle/README.md) |
| Chunking | [object-storage](02-object-storage/README.md) |
| Multipart Upload | [object-storage](02-object-storage/README.md) |
| Pre-signed URL | [object-storage](02-object-storage/README.md) |
| + Erasure Coding & RAID | [object-storage](02-object-storage/README.md) |
| + CDN Push vs Pull & Edge Invalidation | [cdn](03-cdn/README.md) |
| + Consistency of Object Stores | [object-storage](02-object-storage/README.md) |
<!-- sd:end coverage -->
