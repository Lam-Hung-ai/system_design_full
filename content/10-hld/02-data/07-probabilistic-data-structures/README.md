---
type: module
id: hld/data/probabilistic-data-structures
title: "Probabilistic Data Structures – Cấu trúc dữ liệu xác suất"
track: hld
level: 4
lesson_plan: ready
prerequisites: []
technologies:
  - "Elasticsearch"
  - "OpenSearch"
  - "Apache Spark"
  - "Apache Flink"
  - "Debezium"
  - "ClickHouse"
sources:
  - "System-Design_roadmap.md#L711-L731"
concepts:
  - "Bloom Filter"
  - "HyperLogLog (cardinality estimation)"
  - "Count-Min Sketch (frequency estimation)"
  - "Top-K (Heavy Hitters)"
added_concepts:
  - "HyperLogLog (cardinality estimation)"
  - "Count-Min Sketch (frequency estimation)"
  - "Top-K (Heavy Hitters)"
out_of_scope: []
---

# Probabilistic Data Structures – Cấu trúc dữ liệu xác suất

## Vai trò trong khoá học

Trả lời câu hỏi: khi dữ liệu quá lớn để lưu hoặc đếm chính xác thì đổi một chút độ chính xác lấy bộ nhớ nhỏ như thế nào. Module không có tiên quyết vì chỉ cần kiến thức cấu trúc dữ liệu cơ bản, nhưng thường được dùng cùng caching, search và stream processing. Học xong, học viên chọn được cấu trúc phù hợp cho kiểm tra tồn tại, đếm phần tử duy nhất và tìm phần tử xuất hiện nhiều nhất.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Bloom Filter: phần tử này có chắc chưa từng xuất hiện không?](01-bloom-filter/README.md) | `planned` | 30 | 1 |
| 02 | [Sketch: đếm duy nhất, đếm tần suất và tìm Top-K](02-sketches/README.md) | `planned` | 40 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **4/4** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Bloom Filter | [bloom-filter](01-bloom-filter/README.md) |
| + HyperLogLog (cardinality estimation) | [sketches](02-sketches/README.md) |
| + Count-Min Sketch (frequency estimation) | [sketches](02-sketches/README.md) |
| + Top-K (Heavy Hitters) | [sketches](02-sketches/README.md) |
<!-- sd:end coverage -->
