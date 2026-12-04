---
type: module
id: hld/operations/delivery-and-deployment
title: "Delivery & Deployment – CI/CD và chiến lược triển khai"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/operations/compute-and-containers"
technologies:
  - "Terraform"
  - "Argo CD"
sources:
  - "System-Design_roadmap.md#L787-L809"
concepts:
  - "Infrastructure as Code (IaC)"
  - "CI/CD"
  - "Rolling Deployment"
  - "Blue-Green Deployment"
  - "Canary Deployment"
  - "Feature Flag"
  - "GitOps"
  - "Database Schema Migrations in Deployments"
  - "Twelve-Factor App & Configuration Management"
added_concepts:
  - "GitOps"
  - "Database Schema Migrations in Deployments"
  - "Twelve-Factor App & Configuration Management"
out_of_scope: []
---

# Delivery & Deployment – CI/CD và chiến lược triển khai

## Vai trò trong khoá học

Trả lời câu hỏi: đưa thay đổi lên production thường xuyên mà không làm hỏng hệ thống đang chạy bằng cách nào. Học sau Compute & Containers vì các chiến lược triển khai và GitOps giả định ứng dụng đã đóng gói và được điều phối. Mở khoá Observability, nơi ta đo xem một lần triển khai có thực sự an toàn hay không.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Pipeline giao phần mềm: IaC, CI/CD, GitOps và cấu hình](01-pipeline-and-config/README.md) | `planned` | 40 | 4 |
| 02 | [Chiến lược release: rolling, blue-green, canary và schema migration](02-release-strategies/README.md) | `planned` | 45 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **9/9** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Infrastructure as Code (IaC) | [pipeline-and-config](01-pipeline-and-config/README.md) |
| CI/CD | [pipeline-and-config](01-pipeline-and-config/README.md) |
| Rolling Deployment | [release-strategies](02-release-strategies/README.md) |
| Blue-Green Deployment | [release-strategies](02-release-strategies/README.md) |
| Canary Deployment | [release-strategies](02-release-strategies/README.md) |
| Feature Flag | [release-strategies](02-release-strategies/README.md) |
| + GitOps | [pipeline-and-config](01-pipeline-and-config/README.md) |
| + Database Schema Migrations in Deployments | [release-strategies](02-release-strategies/README.md) |
| + Twelve-Factor App & Configuration Management | [pipeline-and-config](01-pipeline-and-config/README.md) |
<!-- sd:end coverage -->
