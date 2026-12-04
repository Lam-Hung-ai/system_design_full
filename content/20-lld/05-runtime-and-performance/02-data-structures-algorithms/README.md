---
type: module
id: lld/runtime-and-performance/data-structures-algorithms
title: "Data Structures, Algorithms & Code Performance"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
technologies: []
sources:
  - "System-Design_roadmap.md#L1384-L1417"
concepts:
  - "Array"
  - "Linked List"
  - "Stack"
  - "Queue"
  - "Deque"
  - "HashMap"
  - "HashSet"
  - "Tree"
  - "Binary Search Tree"
  - "Heap"
  - "Priority Queue"
  - "Trie"
  - "Graph"
  - "Sorting"
  - "Searching"
  - "Time Complexity"
  - "Space Complexity"
  - "Big O Notation"
  - "Memory Management"
  - "Garbage Collection"
  - "Object Pool"
  - "Connection Pool"
  - "Batch Processing"
  - "Lazy Evaluation"
  - "Memory Leak"
  - "CPU Profiling"
  - "Memory Profiling"
  - "Benchmarking"
  - "LRU Cache Implementation (HashMap + Doubly Linked List)"
  - "Skip List"
  - "Bloom Filter Implementation"
  - "Token Bucket Implementation"
  - "Consistent Hashing Implementation (ring, virtual nodes)"
  - "Load Balancing Algorithms Implementation (round robin, weighted, least connections, IP hash)"
  - "Rate Limiting Algorithms Implementation (fixed/sliding window, leaky bucket)"
added_concepts:
  - "LRU Cache Implementation (HashMap + Doubly Linked List)"
  - "Skip List"
  - "Bloom Filter Implementation"
  - "Token Bucket Implementation"
  - "Consistent Hashing Implementation (ring, virtual nodes)"
  - "Load Balancing Algorithms Implementation (round robin, weighted, least connections, IP hash)"
  - "Rate Limiting Algorithms Implementation (fixed/sliding window, leaky bucket)"
out_of_scope:
  - "Object Pool"
---

# Data Structures, Algorithms & Code Performance

## Vai trò trong khoá học

Trả lời câu hỏi: khi cài đặt một thành phần, chọn cấu trúc dữ liệu và thuật toán nào, và kiểm soát chi phí thời gian, bộ nhớ ra sao. Học sau OOP vì các cấu trúc dữ liệu được trình bày như những lớp có hợp đồng rõ ràng, và đây là module nền ở mức Trung cấp cho cả area runtime và các bài LLD có engine. Học xong, học viên chọn được cấu trúc phù hợp, đo trước khi tối ưu, và tự cài được các thành phần quen thuộc như LRU cache, token bucket hay consistent hashing.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Độ phức tạp: đo chi phí của thuật toán bằng Big O thế nào](01-complexity-analysis/README.md) | `planned` | 35 | 5 |
| 02 | [Cấu trúc tuyến tính: array, linked list, stack, queue và deque](02-linear-structures/README.md) | `planned` | 35 | 5 |
| 03 | [Hash, cây, heap và graph: chọn cấu trúc nào cho tra cứu, thứ tự, ưu tiên và quan hệ](03-lookup-structures/README.md) | `planned` | 45 | 8 |
| 04 | [Bộ nhớ và GC: bộ nhớ được cấp, thu hồi và rò rỉ như thế nào](04-memory-gc/README.md) | `planned` | 35 | 4 |
| 05 | [Đo rồi mới tối ưu: profiling, benchmarking và các kỹ thuật giảm chi phí](05-measure-optimize/README.md) | `planned` | 40 | 5 |
| 06 | [Cấu trúc thực dụng: LRU cache, skip list và Bloom filter](06-practical-structures/README.md) | `planned` | 40 | 3 |
| 07 | [Thuật toán trong hệ thống: token bucket, consistent hashing, load balancing, rate limiting](07-algorithms-in-systems/README.md) | `planned` | 45 | 4 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **35/35** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Array | [linear-structures](02-linear-structures/README.md) |
| Linked List | [linear-structures](02-linear-structures/README.md) |
| Stack | [linear-structures](02-linear-structures/README.md) |
| Queue | [linear-structures](02-linear-structures/README.md) |
| Deque | [linear-structures](02-linear-structures/README.md) |
| HashMap | [lookup-structures](03-lookup-structures/README.md) |
| HashSet | [lookup-structures](03-lookup-structures/README.md) |
| Tree | [lookup-structures](03-lookup-structures/README.md) |
| Binary Search Tree | [lookup-structures](03-lookup-structures/README.md) |
| Heap | [lookup-structures](03-lookup-structures/README.md) |
| Priority Queue | [lookup-structures](03-lookup-structures/README.md) |
| Trie | [lookup-structures](03-lookup-structures/README.md) |
| Graph | [lookup-structures](03-lookup-structures/README.md) |
| Sorting | [complexity-analysis](01-complexity-analysis/README.md) |
| Searching | [complexity-analysis](01-complexity-analysis/README.md) |
| Time Complexity | [complexity-analysis](01-complexity-analysis/README.md) |
| Space Complexity | [complexity-analysis](01-complexity-analysis/README.md) |
| Big O Notation | [complexity-analysis](01-complexity-analysis/README.md) |
| Memory Management | [memory-gc](04-memory-gc/README.md) |
| Garbage Collection | [memory-gc](04-memory-gc/README.md) |
| Object Pool | _ngoài phạm vi_ |
| Connection Pool | [measure-optimize](05-measure-optimize/README.md) |
| Batch Processing | [measure-optimize](05-measure-optimize/README.md) |
| Lazy Evaluation | [measure-optimize](05-measure-optimize/README.md) |
| Memory Leak | [memory-gc](04-memory-gc/README.md) |
| CPU Profiling | [measure-optimize](05-measure-optimize/README.md) |
| Memory Profiling | [memory-gc](04-memory-gc/README.md) |
| Benchmarking | [measure-optimize](05-measure-optimize/README.md) |
| + LRU Cache Implementation (HashMap + Doubly Linked List) | [practical-structures](06-practical-structures/README.md) |
| + Skip List | [practical-structures](06-practical-structures/README.md) |
| + Bloom Filter Implementation | [practical-structures](06-practical-structures/README.md) |
| + Token Bucket Implementation | [algorithms-in-systems](07-algorithms-in-systems/README.md) |
| + Consistent Hashing Implementation (ring, virtual nodes) | [algorithms-in-systems](07-algorithms-in-systems/README.md) |
| + Load Balancing Algorithms Implementation (round robin, weighted, least connections, IP hash) | [algorithms-in-systems](07-algorithms-in-systems/README.md) |
| + Rate Limiting Algorithms Implementation (fixed/sliding window, leaky bucket) | [algorithms-in-systems](07-algorithms-in-systems/README.md) |
<!-- sd:end coverage -->
