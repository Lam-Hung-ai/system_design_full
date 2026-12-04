---
type: module
id: hld/security/data-and-network-protection
title: "Data & Network Protection – Bảo vệ dữ liệu và mạng"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/security/identity-and-access"
technologies: []
sources:
  - "System-Design_roadmap.md#L733-L757"
concepts:
  - "API Security"
  - "Encryption at Rest"
  - "Encryption in Transit"
  - "Hashing"
  - "Secret Management"
  - "Key Management"
  - "Mutual TLS (mTLS)"
  - "Web Application Firewall (WAF)"
  - "DDoS Protection"
  - "Zero Trust Architecture"
  - "Network Segmentation"
  - "Audit Logging"
  - "Tenant Isolation"
  - "Principle of Least Privilege"
  - "OWASP Top 10 (overview)"
  - "Threat Modeling (STRIDE)"
  - "Data Privacy & Compliance (GDPR, PCI DSS)"
  - "CORS & Content Security Policy"
added_concepts:
  - "OWASP Top 10 (overview)"
  - "Threat Modeling (STRIDE)"
  - "Data Privacy & Compliance (GDPR, PCI DSS)"
  - "CORS & Content Security Policy"
out_of_scope: []
---

# Data & Network Protection – Bảo vệ dữ liệu và mạng

## Vai trò trong khoá học

Trả lời câu hỏi: dữ liệu và đường truyền được bảo vệ ra sao khi kẻ tấn công đã ở gần, và làm sao chứng minh hệ thống tuân thủ. Học sau Identity & Access vì mọi lớp bảo vệ ở đây giả định đã có danh tính và quyền hạn rõ ràng. Học xong là có bộ công cụ để phân tích bảo mật trong các case study.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Tư duy bảo mật: threat modeling, least privilege, OWASP Top 10](01-threat-mindset/README.md) | `planned` | 35 | 3 |
| 02 | [Bảo vệ dữ liệu: mã hoá, hashing, quản lý key và secret](02-data-protection/README.md) | `planned` | 45 | 5 |
| 03 | [Phòng thủ mạng: mTLS, segmentation, zero trust, WAF, DDoS](03-network-defense/README.md) | `planned` | 40 | 5 |
| 04 | [Bảo mật API và trình duyệt: API Security, CORS, CSP](04-api-and-web/README.md) | `planned` | 30 | 2 |
| 05 | [Chứng minh và cô lập: audit logging, tenant isolation, GDPR/PCI DSS](05-audit-and-compliance/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **18/18** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| API Security | [api-and-web](04-api-and-web/README.md) |
| Encryption at Rest | [data-protection](02-data-protection/README.md) |
| Encryption in Transit | [data-protection](02-data-protection/README.md) |
| Hashing | [data-protection](02-data-protection/README.md) |
| Secret Management | [data-protection](02-data-protection/README.md) |
| Key Management | [data-protection](02-data-protection/README.md) |
| Mutual TLS (mTLS) | [network-defense](03-network-defense/README.md) |
| Web Application Firewall (WAF) | [network-defense](03-network-defense/README.md) |
| DDoS Protection | [network-defense](03-network-defense/README.md) |
| Zero Trust Architecture | [network-defense](03-network-defense/README.md) |
| Network Segmentation | [network-defense](03-network-defense/README.md) |
| Audit Logging | [audit-and-compliance](05-audit-and-compliance/README.md) |
| Tenant Isolation | [audit-and-compliance](05-audit-and-compliance/README.md) |
| Principle of Least Privilege | [threat-mindset](01-threat-mindset/README.md) |
| + OWASP Top 10 (overview) | [threat-mindset](01-threat-mindset/README.md) |
| + Threat Modeling (STRIDE) | [threat-mindset](01-threat-mindset/README.md) |
| + Data Privacy & Compliance (GDPR, PCI DSS) | [audit-and-compliance](05-audit-and-compliance/README.md) |
| + CORS & Content Security Policy | [api-and-web](04-api-and-web/README.md) |
<!-- sd:end coverage -->
