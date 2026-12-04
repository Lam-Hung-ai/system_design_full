---
type: module
id: lld/code-quality/error-handling
title: "Error Handling & Resilience"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/code-quality/clean-code"
technologies: []
sources:
  - "System-Design_roadmap.md#L1307-L1327"
concepts:
  - "Exception Handling"
  - "Custom Exception"
  - "Exception Hierarchy"
  - "Global Exception Handler"
  - "Result Pattern"
  - "Error Code Design"
  - "Business Error vs Technical Error"
  - "Fail Fast"
  - "Retry"
  - "Exponential Backoff"
  - "Timeout"
  - "Circuit Breaker Implementation"
  - "Fallback"
  - "Resource Cleanup"
  - "Defensive Programming"
  - "Input Sanitization"
  - "Idempotent Operation"
  - "Structured Logging"
  - "Correlation ID"
  - "Compensating Actions & Cleanup on Failure"
  - "Timeout & Cancellation Propagation"
added_concepts:
  - "Compensating Actions & Cleanup on Failure"
  - "Timeout & Cancellation Propagation"
out_of_scope:
  - "Fail Fast"
---

# Error Handling & Resilience

## Vai trò trong khoá học

Module trả lời câu hỏi: khi code gặp lỗi thì biểu diễn, ném, bắt, thử lại và ghi nhận lỗi thế nào để hệ thống không sập dây chuyền. Học sau Clean Code (module tiên quyết) vì xử lý lỗi sạch dựa trên hàm nhỏ, tên rõ và trách nhiệm đơn. Học xong, học viên có bộ công cụ cài đặt cho các ý tưởng độ tin cậy ở tầng HLD (retry, timeout, circuit breaker) và nền để học Testing, Security.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Exception design: biểu diễn lỗi thế nào cho rõ nghĩa](01-exception-design/README.md) | `planned` | 45 | 7 |
| 02 | [Defensive code: giữ hệ thống nhất quán khi lỗi xảy ra](02-defensive-code/README.md) | `planned` | 35 | 4 |
| 03 | [Resilient calls: gọi dịch vụ ngoài thế nào để lỗi không lan](03-resilient-calls/README.md) | `planned` | 45 | 7 |
| 04 | [Quan sát lỗi: log gì để lần ra nguyên nhân](04-error-observability/README.md) | `planned` | 25 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **21/21** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Exception Handling | [exception-design](01-exception-design/README.md) |
| Custom Exception | [exception-design](01-exception-design/README.md) |
| Exception Hierarchy | [exception-design](01-exception-design/README.md) |
| Global Exception Handler | [exception-design](01-exception-design/README.md) |
| Result Pattern | [exception-design](01-exception-design/README.md) |
| Error Code Design | [exception-design](01-exception-design/README.md) |
| Business Error vs Technical Error | [exception-design](01-exception-design/README.md) |
| Fail Fast | _ngoài phạm vi_ |
| Retry | [resilient-calls](03-resilient-calls/README.md) |
| Exponential Backoff | [resilient-calls](03-resilient-calls/README.md) |
| Timeout | [resilient-calls](03-resilient-calls/README.md) |
| Circuit Breaker Implementation | [resilient-calls](03-resilient-calls/README.md) |
| Fallback | [resilient-calls](03-resilient-calls/README.md) |
| Resource Cleanup | [defensive-code](02-defensive-code/README.md) |
| Defensive Programming | [defensive-code](02-defensive-code/README.md) |
| Input Sanitization | [defensive-code](02-defensive-code/README.md) |
| Idempotent Operation | [resilient-calls](03-resilient-calls/README.md) |
| Structured Logging | [error-observability](04-error-observability/README.md) |
| Correlation ID | [error-observability](04-error-observability/README.md) |
| + Compensating Actions & Cleanup on Failure | [defensive-code](02-defensive-code/README.md) |
| + Timeout & Cancellation Propagation | [resilient-calls](03-resilient-calls/README.md) |
<!-- sd:end coverage -->
