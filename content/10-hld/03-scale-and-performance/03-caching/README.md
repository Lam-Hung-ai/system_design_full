---
type: module
id: hld/scale-and-performance/caching
title: "Caching – Bộ nhớ đệm"
track: hld
level: 2
lesson_plan: ready
prerequisites:
  - "hld/data/relational-databases"
  - "hld/scale-and-performance/scalability"
technologies:
  - "Redis"
  - "Memcached"
sources:
  - "System-Design_roadmap.md#L550-L573"
  - "System-Design_roadmap.md#L105-L124"
concepts:
  - "Client-side Cache"
  - "Server-side Cache"
  - "Distributed Cache"
  - "Database Cache"
  - "CDN Cache"
  - "Cache Aside"
  - "Read Through"
  - "Write Through"
  - "Write Around"
  - "Write Behind"
  - "Cache Invalidation"
  - "Cache Eviction"
  - "TTL"
  - "LRU, LFU, FIFO"
  - "Cache Hit/Miss"
  - "Cache Hit Ratio"
  - "Cache Stampede"
  - "Cache Penetration"
  - "Cache Avalanche"
  - "Cache Consistency"
  - "HTTP Caching (Cache-Control, ETag)"
  - "Multi-level Cache (L1/L2)"
  - "Hot Key Problem"
  - "Cache Warming"
  - "Request Coalescing (Single-flight)"
  - "Negative Caching"
  - "Refresh-ahead"
added_concepts:
  - "HTTP Caching (Cache-Control, ETag)"
  - "Multi-level Cache (L1/L2)"
  - "Hot Key Problem"
  - "Cache Warming"
  - "Request Coalescing (Single-flight)"
  - "Negative Caching"
  - "Refresh-ahead"
out_of_scope: []
---

# Caching – Bộ nhớ đệm

## Vai trò trong khoá học

Trả lời câu hỏi: đặt bản sao dữ liệu ở đâu, ai giữ nó đồng bộ, và chuyện gì xảy ra khi nó sai hoặc chết. Học sau Database Design và Scalability vì cache chỉ có ý nghĩa khi đã thấy database là nút cổ chai; mở khoá Rate Limiting và các bài toán URL Shortener, News Feed.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Caching cơ bản: cache ở đâu, đo hiệu quả thế nào](01-caching-fundamentals/README.md) | `reviewed` | 35 | 10 |
| 02 | [Cache patterns: ai nạp và ai ghi cache?](02-cache-patterns/README.md) | `reviewed` | 40 | 5 |
| 03 | [Loại bỏ và làm mới cache: eviction, invalidation, consistency](03-eviction-and-invalidation/README.md) | `reviewed` | 40 | 5 |
| 04 | [Khi cache gây sự cố: stampede, penetration, avalanche](04-cache-failure-modes/README.md) | `reviewed` | 40 | 7 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **27/27** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Client-side Cache | [caching-fundamentals](01-caching-fundamentals/README.md) |
| Server-side Cache | [caching-fundamentals](01-caching-fundamentals/README.md) |
| Distributed Cache | [caching-fundamentals](01-caching-fundamentals/README.md) |
| Database Cache | [caching-fundamentals](01-caching-fundamentals/README.md) |
| CDN Cache | [caching-fundamentals](01-caching-fundamentals/README.md) |
| Cache Aside | [cache-patterns](02-cache-patterns/README.md) |
| Read Through | [cache-patterns](02-cache-patterns/README.md) |
| Write Through | [cache-patterns](02-cache-patterns/README.md) |
| Write Around | [cache-patterns](02-cache-patterns/README.md) |
| Write Behind | [cache-patterns](02-cache-patterns/README.md) |
| Cache Invalidation | [eviction-and-invalidation](03-eviction-and-invalidation/README.md) |
| Cache Eviction | [eviction-and-invalidation](03-eviction-and-invalidation/README.md) |
| TTL | [caching-fundamentals](01-caching-fundamentals/README.md) |
| LRU, LFU, FIFO | [eviction-and-invalidation](03-eviction-and-invalidation/README.md) |
| Cache Hit/Miss | [caching-fundamentals](01-caching-fundamentals/README.md) |
| Cache Hit Ratio | [caching-fundamentals](01-caching-fundamentals/README.md) |
| Cache Stampede | [cache-failure-modes](04-cache-failure-modes/README.md) |
| Cache Penetration | [cache-failure-modes](04-cache-failure-modes/README.md) |
| Cache Avalanche | [cache-failure-modes](04-cache-failure-modes/README.md) |
| Cache Consistency | [eviction-and-invalidation](03-eviction-and-invalidation/README.md) |
| + HTTP Caching (Cache-Control, ETag) | [caching-fundamentals](01-caching-fundamentals/README.md) |
| + Multi-level Cache (L1/L2) | [caching-fundamentals](01-caching-fundamentals/README.md) |
| + Hot Key Problem | [cache-failure-modes](04-cache-failure-modes/README.md) |
| + Cache Warming | [cache-failure-modes](04-cache-failure-modes/README.md) |
| + Request Coalescing (Single-flight) | [cache-failure-modes](04-cache-failure-modes/README.md) |
| + Negative Caching | [cache-failure-modes](04-cache-failure-modes/README.md) |
| + Refresh-ahead | [eviction-and-invalidation](03-eviction-and-invalidation/README.md) |
<!-- sd:end coverage -->
