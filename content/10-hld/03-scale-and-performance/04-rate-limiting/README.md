---
type: module
id: hld/scale-and-performance/rate-limiting
title: "Rate Limiting & Traffic Management"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/scale-and-performance/caching"
  - "hld/scale-and-performance/load-balancing"
technologies: []
sources:
  - "System-Design_roadmap.md#L674-L688"
concepts:
  - "Token Bucket"
  - "Leaky Bucket"
  - "Fixed Window Counter"
  - "Sliding Window Log"
  - "Sliding Window Counter"
  - "Distributed Rate Limiting"
  - "Throttling"
  - "Backpressure"
  - "Load Shedding"
  - "Traffic Shaping"
  - "Exponential Backoff"
  - "Jitter"
  - "Request Prioritization"
  - "Rate Limiter Placement (client, gateway, service)"
  - "Rate Limit Responses (429, Retry-After)"
  - "Per-tenant Quotas & Fair Usage"
  - "Retry Storm & Thundering Herd"
added_concepts:
  - "Rate Limiter Placement (client, gateway, service)"
  - "Rate Limit Responses (429, Retry-After)"
  - "Per-tenant Quotas & Fair Usage"
  - "Retry Storm & Thundering Herd"
out_of_scope:
  - "Backpressure"
---

# Rate Limiting & Traffic Management

## Vai trò trong khoá học

Trả lời câu hỏi: làm sao giới hạn lượng request để bảo vệ hệ thống và chia công bằng giữa các người dùng, và client nên phản ứng thế nào khi bị từ chối. Học sau Caching và Load Balancing vì cần biết các lớp đứng trước backend, nơi đặt rate limiter. Backpressure được dạy ở module khác (out_of_scope ở đây). Học xong, học viên thiết kế được rate limiter phân tán và cơ chế bảo vệ quá tải cả phía server lẫn client.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Thuật toán rate limiting: bucket và window](01-limit-algorithms/README.md) | `planned` | 40 | 5 |
| 02 | [Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi](02-limiter-in-practice/README.md) | `planned` | 40 | 5 |
| 03 | [Khi quá tải: load shedding, traffic shaping và ưu tiên request](03-overload-protection/README.md) | `planned` | 35 | 3 |
| 04 | [Phía client: retry thế nào để không gây retry storm](04-retry-discipline/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **17/17** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Token Bucket | [limit-algorithms](01-limit-algorithms/README.md) |
| Leaky Bucket | [limit-algorithms](01-limit-algorithms/README.md) |
| Fixed Window Counter | [limit-algorithms](01-limit-algorithms/README.md) |
| Sliding Window Log | [limit-algorithms](01-limit-algorithms/README.md) |
| Sliding Window Counter | [limit-algorithms](01-limit-algorithms/README.md) |
| Distributed Rate Limiting | [limiter-in-practice](02-limiter-in-practice/README.md) |
| Throttling | [limiter-in-practice](02-limiter-in-practice/README.md) |
| Backpressure | _ngoài phạm vi_ |
| Load Shedding | [overload-protection](03-overload-protection/README.md) |
| Traffic Shaping | [overload-protection](03-overload-protection/README.md) |
| Exponential Backoff | [retry-discipline](04-retry-discipline/README.md) |
| Jitter | [retry-discipline](04-retry-discipline/README.md) |
| Request Prioritization | [overload-protection](03-overload-protection/README.md) |
| + Rate Limiter Placement (client, gateway, service) | [limiter-in-practice](02-limiter-in-practice/README.md) |
| + Rate Limit Responses (429, Retry-After) | [limiter-in-practice](02-limiter-in-practice/README.md) |
| + Per-tenant Quotas & Fair Usage | [limiter-in-practice](02-limiter-in-practice/README.md) |
| + Retry Storm & Thundering Herd | [retry-discipline](04-retry-discipline/README.md) |
<!-- sd:end coverage -->
