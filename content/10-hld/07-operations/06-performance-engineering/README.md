---
type: module
id: hld/operations/performance-engineering
title: "Performance Engineering – Kiểm thử và tối ưu hiệu năng"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/operations/observability"
technologies:
  - "k6"
  - "JMeter"
sources:
  - "System-Design_roadmap.md#L811-L834"
concepts:
  - "Load Testing"
  - "Stress Testing"
  - "Spike Testing"
  - "Soak Testing"
  - "Performance Profiling"
  - "Root Cause Analysis (RCA)"
  - "Queueing Basics (utilization vs latency)"
  - "Benchmarking Methodology"
added_concepts:
  - "Queueing Basics (utilization vs latency)"
  - "Benchmarking Methodology"
out_of_scope: []
---

# Performance Engineering – Kiểm thử và tối ưu hiệu năng

## Vai trò trong khoá học

Trả lời câu hỏi: hệ thống chịu được bao nhiêu tải, vì sao chậm đi khi tải tăng và tìm nguyên nhân thế nào. Học sau Observability vì mọi bài kiểm thử và profiling đều cần metric, latency percentile và trace để diễn giải kết quả. Đây là module cuối của track vận hành, kết nối dữ liệu quan sát với quyết định tối ưu và capacity.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Queueing và benchmark: vì sao latency tăng vọt khi gần đầy tải](01-queueing-and-benchmarks/README.md) | `planned` | 30 | 2 |
| 02 | [Các loại kiểm thử tải: load, stress, spike, soak](02-load-test-types/README.md) | `planned` | 35 | 4 |
| 03 | [Profiling và RCA: tìm nút cổ chai và nguyên nhân gốc](03-profiling-and-rca/README.md) | `planned` | 35 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **8/8** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Load Testing | [load-test-types](02-load-test-types/README.md) |
| Stress Testing | [load-test-types](02-load-test-types/README.md) |
| Spike Testing | [load-test-types](02-load-test-types/README.md) |
| Soak Testing | [load-test-types](02-load-test-types/README.md) |
| Performance Profiling | [profiling-and-rca](03-profiling-and-rca/README.md) |
| Root Cause Analysis (RCA) | [profiling-and-rca](03-profiling-and-rca/README.md) |
| + Queueing Basics (utilization vs latency) | [queueing-and-benchmarks](01-queueing-and-benchmarks/README.md) |
| + Benchmarking Methodology | [queueing-and-benchmarks](01-queueing-and-benchmarks/README.md) |
<!-- sd:end coverage -->
