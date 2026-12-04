---
type: module
id: hld/operations/cloud-networking
title: "Cloud Networking & Cost – Mạng cloud và chi phí"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/foundations/networking"
technologies:
  - "AWS"
  - "Azure"
  - "GCP"
sources:
  - "System-Design_roadmap.md#L787-L809"
concepts:
  - "Virtual Private Cloud (VPC)"
  - "Public/Private Subnet"
  - "NAT Gateway"
  - "Cloud Load Balancer"
  - "Cloud Auto Scaling"
  - "Infrastructure Cost Optimization"
  - "Multi-cloud & Vendor Lock-in"
added_concepts:
  - "Multi-cloud & Vendor Lock-in"
out_of_scope: []
---

# Cloud Networking & Cost – Mạng cloud và chi phí

## Vai trò trong khoá học

Trả lời câu hỏi: dựng mạng riêng trên cloud thế nào để traffic vào, ra và co giãn đúng cách mà vẫn kiểm soát được chi phí. Học sau Networking vì VPC, subnet, NAT và load balancer là các khái niệm mạng cơ bản đặt lên hạ tầng cloud. Học xong có thể đọc sơ đồ hạ tầng cloud trong các bài toán thiết kế và nêu trade-off về chi phí, lock-in.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [VPC và đường đi của traffic: subnet, NAT và load balancer](01-vpc-and-traffic/README.md) | `planned` | 40 | 4 |
| 02 | [Co giãn và chi phí: auto scaling, tối ưu chi phí, lock-in](02-scaling-and-cost/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **7/7** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Virtual Private Cloud (VPC) | [vpc-and-traffic](01-vpc-and-traffic/README.md) |
| Public/Private Subnet | [vpc-and-traffic](01-vpc-and-traffic/README.md) |
| NAT Gateway | [vpc-and-traffic](01-vpc-and-traffic/README.md) |
| Cloud Load Balancer | [vpc-and-traffic](01-vpc-and-traffic/README.md) |
| Cloud Auto Scaling | [scaling-and-cost](02-scaling-and-cost/README.md) |
| Infrastructure Cost Optimization | [scaling-and-cost](02-scaling-and-cost/README.md) |
| + Multi-cloud & Vendor Lock-in | [scaling-and-cost](02-scaling-and-cost/README.md) |
<!-- sd:end coverage -->
