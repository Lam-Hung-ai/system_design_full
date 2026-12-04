---
type: module
id: hld/foundations/fundamentals
title: "System Design Fundamentals – Kiến thức nền tảng"
track: hld
level: 1
lesson_plan: ready
prerequisites: []
technologies: []
sources:
  - "System-Design_roadmap.md#L413-L429"
  - "System Design Course.txt#L1-L330 (transcript, xấp xỉ)"
concepts:
  - "Client-Server Architecture"
  - "Functional Requirements"
  - "Non-functional Requirements"
  - "Latency"
  - "Throughput"
  - "Availability"
  - "Reliability"
  - "Scalability"
  - "Maintainability"
  - "Durability"
  - "Fault Tolerance"
  - "Single Point of Failure (SPOF)"
  - "Stateless vs Stateful"
  - "Synchronous vs Asynchronous"
  - "Trade-off Analysis"
  - "Requirements Clarification (scope, scale, constraints)"
  - "Amdahl's Law"
added_concepts:
  - "Requirements Clarification (scope, scale, constraints)"
  - "Amdahl's Law"
out_of_scope:
  - "Fault Tolerance"
---

# System Design Fundamentals – Kiến thức nền tảng

## Vai trò trong khoá học

Trả lời câu hỏi: trước khi vẽ bất kỳ sơ đồ nào, ta cần nói chung một ngôn ngữ về yêu cầu, các chỉ số đo hệ thống và những lựa chọn thiết kế cơ bản. Đây là module đầu tiên của khoá nên không có tiên quyết; mọi module sau (mạng, database, scalability, các bài case study) đều dùng lại từ vựng này. Học xong, học viên làm rõ được yêu cầu, gọi đúng tên các chỉ số và biết nói về đánh đổi thay vì chỉ liệt kê công nghệ.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Yêu cầu hệ thống: client-server và làm rõ bài toán trước khi thiết kế](01-requirements/README.md) | `planned` | 30 | 4 |
| 02 | [Đo hiệu năng: latency, throughput, scalability và giới hạn của việc tăng tốc](02-performance-metrics/README.md) | `planned` | 40 | 4 |
| 03 | [Hệ thống đáng tin: availability, reliability, durability và điểm hỏng đơn](03-dependability/README.md) | `planned` | 40 | 5 |
| 04 | [Lựa chọn thiết kế nền tảng: stateless hay stateful, sync hay async, và phân tích đánh đổi](04-design-choices/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **17/17** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Client-Server Architecture | [requirements](01-requirements/README.md) |
| Functional Requirements | [requirements](01-requirements/README.md) |
| Non-functional Requirements | [requirements](01-requirements/README.md) |
| Latency | [performance-metrics](02-performance-metrics/README.md) |
| Throughput | [performance-metrics](02-performance-metrics/README.md) |
| Availability | [dependability](03-dependability/README.md) |
| Reliability | [dependability](03-dependability/README.md) |
| Scalability | [performance-metrics](02-performance-metrics/README.md) |
| Maintainability | [dependability](03-dependability/README.md) |
| Durability | [dependability](03-dependability/README.md) |
| Fault Tolerance | _ngoài phạm vi_ |
| Single Point of Failure (SPOF) | [dependability](03-dependability/README.md) |
| Stateless vs Stateful | [design-choices](04-design-choices/README.md) |
| Synchronous vs Asynchronous | [design-choices](04-design-choices/README.md) |
| Trade-off Analysis | [design-choices](04-design-choices/README.md) |
| + Requirements Clarification (scope, scale, constraints) | [requirements](01-requirements/README.md) |
| + Amdahl's Law | [performance-metrics](02-performance-metrics/README.md) |
<!-- sd:end coverage -->
