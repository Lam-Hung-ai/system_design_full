---
type: module
id: hld/data/search-and-geospatial
title: "Search & Geospatial Indexing – Tìm kiếm và dữ liệu không gian"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/data/database-scaling"
technologies:
  - "Elasticsearch"
  - "OpenSearch"
sources:
  - "System-Design_roadmap.md#L711-L731"
concepts:
  - "Full-text Search"
  - "Inverted Index"
  - "Search Indexing"
  - "Search Ranking"
  - "Autocomplete"
  - "Geospatial Indexing"
  - "Geohash"
  - "Quadtree"
  - "Search Relevance (TF-IDF, BM25)"
  - "Vector Search & Embeddings (ANN)"
added_concepts:
  - "Search Relevance (TF-IDF, BM25)"
  - "Vector Search & Embeddings (ANN)"
out_of_scope: []
---

# Search & Geospatial Indexing – Tìm kiếm và dữ liệu không gian

## Vai trò trong khoá học

Trả lời câu hỏi: tìm nhanh trong lượng dữ liệu lớn bằng cách nào, kết quả được xếp hạng ra sao, và truy vấn theo vị trí địa lý cần cấu trúc chỉ mục gì. Học sau Database Scaling vì index của database thông thường (B-Tree, shard) không đủ cho tìm kiếm văn bản và truy vấn gần nhau, nên cần chỉ mục chuyên dụng. Học xong, học viên có công cụ để thiết kế các bài toán có tìm kiếm, gợi ý nhập liệu hoặc tìm theo khoảng cách.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Full-text search: inverted index và autocomplete](01-inverted-index/README.md) | `planned` | 40 | 4 |
| 02 | [Xếp hạng kết quả: relevance, ranking và vector search](02-ranking-and-vectors/README.md) | `planned` | 40 | 3 |
| 03 | [Dữ liệu không gian: tìm điểm gần nhau bằng Geohash và Quadtree](03-geospatial-index/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **10/10** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Full-text Search | [inverted-index](01-inverted-index/README.md) |
| Inverted Index | [inverted-index](01-inverted-index/README.md) |
| Search Indexing | [inverted-index](01-inverted-index/README.md) |
| Search Ranking | [ranking-and-vectors](02-ranking-and-vectors/README.md) |
| Autocomplete | [inverted-index](01-inverted-index/README.md) |
| Geospatial Indexing | [geospatial-index](03-geospatial-index/README.md) |
| Geohash | [geospatial-index](03-geospatial-index/README.md) |
| Quadtree | [geospatial-index](03-geospatial-index/README.md) |
| + Search Relevance (TF-IDF, BM25) | [ranking-and-vectors](02-ranking-and-vectors/README.md) |
| + Vector Search & Embeddings (ANN) | [ranking-and-vectors](02-ranking-and-vectors/README.md) |
<!-- sd:end coverage -->
