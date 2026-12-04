---
type: module
id: lld/application-design/api-interface-design
title: "API & Interface Design"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
  - "hld/foundations/api-design"
technologies: []
sources:
  - "System-Design_roadmap.md#L1220-L1245"
concepts:
  - "Interface Contract"
  - "REST Resource Design"
  - "HTTP Methods"
  - "HTTP Status Codes"
  - "Request Model"
  - "Response Model"
  - "DTO Mapping"
  - "Input Validation"
  - "Output Validation"
  - "Error Response Design"
  - "Exception Mapping"
  - "API Versioning"
  - "Pagination"
  - "Filtering"
  - "Sorting"
  - "Idempotency Key"
  - "OpenAPI / Swagger"
  - "Middleware"
  - "Interceptor"
  - "Serialization"
  - "Deserialization"
  - "API Backward Compatibility"
  - "Webhook Design (signing, retries)"
  - "Problem Details Error Format (RFC 9457)"
added_concepts:
  - "Webhook Design (signing, retries)"
  - "Problem Details Error Format (RFC 9457)"
out_of_scope:
  - "Input Validation"
  - "Sorting"
---

# API & Interface Design

## Vai trò trong khoá học

Module trả lời câu hỏi: hợp đồng giao tiếp của một service (resource, model, lỗi, phân trang, phiên bản) được thiết kế và cài đặt ở tầng code thế nào. Học sau oop và hld/foundations/api-design (đã biết REST, giao thức ở mức HLD). Học xong có thể thiết kế API nhất quán, dễ tiến hoá và dùng được từ phía client, làm nền cho các bài về xử lý nghiệp vụ phía sau controller.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Hợp đồng API: resource, HTTP method, status code và OpenAPI](01-contract-resources/README.md) | `planned` | 40 | 5 |
| 02 | [Request/Response model: DTO, serialization và kiểm tra đầu ra](02-models-dto/README.md) | `planned` | 40 | 6 |
| 03 | [Xử lý lỗi và pipeline: error response, exception mapping, middleware](03-errors-pipeline/README.md) | `planned` | 40 | 5 |
| 04 | [API cho client thực tế: pagination, filtering, idempotency và webhook](04-lists-retries-webhooks/README.md) | `planned` | 40 | 4 |
| 05 | [Versioning và backward compatibility: đổi API mà không phá client](05-versioning/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **24/24** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Interface Contract | [contract-resources](01-contract-resources/README.md) |
| REST Resource Design | [contract-resources](01-contract-resources/README.md) |
| HTTP Methods | [contract-resources](01-contract-resources/README.md) |
| HTTP Status Codes | [contract-resources](01-contract-resources/README.md) |
| Request Model | [models-dto](02-models-dto/README.md) |
| Response Model | [models-dto](02-models-dto/README.md) |
| DTO Mapping | [models-dto](02-models-dto/README.md) |
| Input Validation | _ngoài phạm vi_ |
| Output Validation | [models-dto](02-models-dto/README.md) |
| Error Response Design | [errors-pipeline](03-errors-pipeline/README.md) |
| Exception Mapping | [errors-pipeline](03-errors-pipeline/README.md) |
| API Versioning | [versioning](05-versioning/README.md) |
| Pagination | [lists-retries-webhooks](04-lists-retries-webhooks/README.md) |
| Filtering | [lists-retries-webhooks](04-lists-retries-webhooks/README.md) |
| Sorting | _ngoài phạm vi_ |
| Idempotency Key | [lists-retries-webhooks](04-lists-retries-webhooks/README.md) |
| OpenAPI / Swagger | [contract-resources](01-contract-resources/README.md) |
| Middleware | [errors-pipeline](03-errors-pipeline/README.md) |
| Interceptor | [errors-pipeline](03-errors-pipeline/README.md) |
| Serialization | [models-dto](02-models-dto/README.md) |
| Deserialization | [models-dto](02-models-dto/README.md) |
| API Backward Compatibility | [versioning](05-versioning/README.md) |
| + Webhook Design (signing, retries) | [lists-retries-webhooks](04-lists-retries-webhooks/README.md) |
| + Problem Details Error Format (RFC 9457) | [errors-pipeline](03-errors-pipeline/README.md) |
<!-- sd:end coverage -->
