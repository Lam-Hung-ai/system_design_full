---
type: module
id: hld/security/identity-and-access
title: "Identity & Access – Danh tính và phân quyền"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/foundations/api-design"
  - "hld/foundations/networking"
technologies: []
sources:
  - "System-Design_roadmap.md#L733-L757"
concepts:
  - "Authentication"
  - "Authorization"
  - "JWT"
  - "OAuth 2.0"
  - "OpenID Connect"
  - "Single Sign-On (SSO)"
  - "RBAC"
  - "ABAC"
  - "Identity and Access Management (IAM)"
  - "Session Management & Token Revocation"
added_concepts:
  - "Session Management & Token Revocation"
out_of_scope: []
---

# Identity & Access – Danh tính và phân quyền

## Vai trò trong khoá học

Trả lời câu hỏi: hệ thống biết người gọi là ai, cho họ làm gì, và uỷ quyền cho bên thứ ba ra sao. Học sau API Design và Networking vì xác thực và phân quyền gắn vào từng request HTTP/API và đi qua kênh mạng. Học xong là nền cho module Data & Network Protection (API Security, mTLS, Zero Trust).

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Xác thực: session, JWT và thu hồi token](01-authentication/README.md) | `planned` | 40 | 3 |
| 02 | [Phân quyền: RBAC, ABAC và IAM](02-access-control/README.md) | `planned` | 35 | 4 |
| 03 | [Uỷ quyền và đăng nhập liên kết: OAuth 2.0, OpenID Connect, SSO](03-federated-identity/README.md) | `planned` | 40 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **10/10** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Authentication | [authentication](01-authentication/README.md) |
| Authorization | [access-control](02-access-control/README.md) |
| JWT | [authentication](01-authentication/README.md) |
| OAuth 2.0 | [federated-identity](03-federated-identity/README.md) |
| OpenID Connect | [federated-identity](03-federated-identity/README.md) |
| Single Sign-On (SSO) | [federated-identity](03-federated-identity/README.md) |
| RBAC | [access-control](02-access-control/README.md) |
| ABAC | [access-control](02-access-control/README.md) |
| Identity and Access Management (IAM) | [access-control](02-access-control/README.md) |
| + Session Management & Token Revocation | [authentication](01-authentication/README.md) |
<!-- sd:end coverage -->
