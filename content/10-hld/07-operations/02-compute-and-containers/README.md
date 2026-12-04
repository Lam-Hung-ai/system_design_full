---
type: module
id: hld/operations/compute-and-containers
title: "Compute & Containers – Máy ảo, container, Kubernetes"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/foundations/networking"
technologies:
  - "Docker"
  - "Kubernetes"
sources:
  - "System-Design_roadmap.md#L787-L809"
concepts:
  - "Virtual Machine"
  - "Container"
  - "Docker"
  - "Kubernetes"
  - "Container Orchestration"
  - "Service Discovery"
  - "Ingress Controller"
  - "Serverless (FaaS)"
  - "Edge Computing"
added_concepts:
  - "Serverless (FaaS)"
  - "Edge Computing"
out_of_scope:
  - "Service Discovery"
---

# Compute & Containers – Máy ảo, container, Kubernetes

## Vai trò trong khoá học

Trả lời câu hỏi: code của bạn chạy trên đơn vị tính toán nào (VM, container, function, edge) và ai chịu trách nhiệm xếp chúng lên máy. Học sau Networking vì container, ingress và edge đều dựa trên IP, port, DNS và proxy. Mở khoá module Delivery & Deployment, nơi các chiến lược triển khai giả định ứng dụng đã được đóng gói và điều phối.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Virtual Machine và Container: đóng gói ứng dụng thế nào](01-vm-and-containers/README.md) | `planned` | 30 | 3 |
| 02 | [Kubernetes: điều phối container và đưa traffic vào cluster](02-kubernetes-basics/README.md) | `planned` | 40 | 3 |
| 03 | [Serverless và Edge Computing: khi nào không cần quản lý máy chủ](03-serverless-and-edge/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **9/9** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Virtual Machine | [vm-and-containers](01-vm-and-containers/README.md) |
| Container | [vm-and-containers](01-vm-and-containers/README.md) |
| Docker | [vm-and-containers](01-vm-and-containers/README.md) |
| Kubernetes | [kubernetes-basics](02-kubernetes-basics/README.md) |
| Container Orchestration | [kubernetes-basics](02-kubernetes-basics/README.md) |
| Service Discovery | _ngoài phạm vi_ |
| Ingress Controller | [kubernetes-basics](02-kubernetes-basics/README.md) |
| + Serverless (FaaS) | [serverless-and-edge](03-serverless-and-edge/README.md) |
| + Edge Computing | [serverless-and-edge](03-serverless-and-edge/README.md) |
<!-- sd:end coverage -->
