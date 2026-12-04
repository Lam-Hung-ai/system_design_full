---
type: module
id: lld/code-quality/security-implementation
title: "Security Implementation"
track: lld
level: 3
lesson_plan: ready
prerequisites:
  - "lld/application-design/api-interface-design"
technologies: []
sources:
  - "System-Design_roadmap.md#L1329-L1354"
concepts:
  - "Authentication Implementation"
  - "Authorization Implementation"
  - "Password Hashing"
  - "Password Salting"
  - "JWT Validation"
  - "Token Lifecycle"
  - "Refresh Token Rotation"
  - "RBAC"
  - "ABAC"
  - "Permission-based Authorization"
  - "Policy-based Authorization"
  - "Input Validation"
  - "SQL Injection Prevention"
  - "XSS Prevention"
  - "CSRF Prevention"
  - "Secure Coding"
  - "Sensitive Data Masking"
  - "Secret Management"
  - "Audit Trail"
  - "Data Encryption"
  - "Access Control"
  - "Resource-level Authorization"
  - "OWASP Top 10 in Code"
  - "Dependency & Supply-chain Security (SCA)"
  - "CORS & Security Headers"
added_concepts:
  - "OWASP Top 10 in Code"
  - "Dependency & Supply-chain Security (SCA)"
  - "CORS & Security Headers"
out_of_scope: []
---

# Security Implementation

## Vai trò trong khoá học

Module trả lời câu hỏi: cài đặt xác thực, phân quyền và phòng thủ tấn công phổ biến trong code thế nào cho đúng. Học sau API Interface Design (module tiên quyết) vì mọi cơ chế ở đây bám vào ranh giới API: ai gọi, gửi gì, được làm gì. Học xong, học viên có checklist cài đặt bảo mật ở tầng code, bổ trợ cho phần security ở tầng kiến trúc.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Authentication: xác minh danh tính và quản lý token an toàn](01-authentication/README.md) | `planned` | 45 | 6 |
| 02 | [Authorization: ai được làm gì, mô hình quyền nào phù hợp](02-authorization/README.md) | `planned` | 45 | 7 |
| 03 | [Chống tấn công qua input: injection, XSS, CSRF và header bảo vệ](03-input-attacks/README.md) | `planned` | 45 | 7 |
| 04 | [Bảo vệ dữ liệu và chuỗi cung ứng: bí mật, mã hoá, dấu vết, thư viện](04-data-protection/README.md) | `planned` | 40 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **25/25** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Authentication Implementation | [authentication](01-authentication/README.md) |
| Authorization Implementation | [authorization](02-authorization/README.md) |
| Password Hashing | [authentication](01-authentication/README.md) |
| Password Salting | [authentication](01-authentication/README.md) |
| JWT Validation | [authentication](01-authentication/README.md) |
| Token Lifecycle | [authentication](01-authentication/README.md) |
| Refresh Token Rotation | [authentication](01-authentication/README.md) |
| RBAC | [authorization](02-authorization/README.md) |
| ABAC | [authorization](02-authorization/README.md) |
| Permission-based Authorization | [authorization](02-authorization/README.md) |
| Policy-based Authorization | [authorization](02-authorization/README.md) |
| Input Validation | [input-attacks](03-input-attacks/README.md) |
| SQL Injection Prevention | [input-attacks](03-input-attacks/README.md) |
| XSS Prevention | [input-attacks](03-input-attacks/README.md) |
| CSRF Prevention | [input-attacks](03-input-attacks/README.md) |
| Secure Coding | [input-attacks](03-input-attacks/README.md) |
| Sensitive Data Masking | [data-protection](04-data-protection/README.md) |
| Secret Management | [data-protection](04-data-protection/README.md) |
| Audit Trail | [data-protection](04-data-protection/README.md) |
| Data Encryption | [data-protection](04-data-protection/README.md) |
| Access Control | [authorization](02-authorization/README.md) |
| Resource-level Authorization | [authorization](02-authorization/README.md) |
| + OWASP Top 10 in Code | [input-attacks](03-input-attacks/README.md) |
| + Dependency & Supply-chain Security (SCA) | [data-protection](04-data-protection/README.md) |
| + CORS & Security Headers | [input-attacks](03-input-attacks/README.md) |
<!-- sd:end coverage -->
