---
type: module
id: hld/scale-and-performance/load-balancing
title: "Load Balancing – Cân bằng tải"
track: hld
level: 2
lesson_plan: ready
prerequisites:
  - "hld/scale-and-performance/scalability"
  - "hld/foundations/networking"
technologies:
  - "Nginx"
  - "HAProxy"
  - "Envoy"
  - "AWS ELB"
sources:
  - "System-Design_roadmap.md#L478-L492"
  - "System Design Course.txt#L455-L815 (transcript, xấp xỉ)"
concepts:
  - "Layer 4 Load Balancer"
  - "Layer 7 Load Balancer"
  - "Round Robin"
  - "Weighted Round Robin"
  - "Least Connections"
  - "Least Response Time"
  - "IP Hash"
  - "Consistent Hashing"
  - "Sticky Session"
  - "Health Check"
  - "Global Load Balancing"
  - "DNS-based Load Balancing & Anycast"
  - "TLS Termination"
  - "Connection Draining"
  - "Load Balancer High Availability (no SPOF)"
added_concepts:
  - "DNS-based Load Balancing & Anycast"
  - "TLS Termination"
  - "Connection Draining"
  - "Load Balancer High Availability (no SPOF)"
out_of_scope:
  - "Consistent Hashing"
---

# Load Balancing – Cân bằng tải

## Vai trò trong khoá học

Trả lời câu hỏi: khi có nhiều server, ai quyết định request đi đến server nào và làm sao tránh gửi đến server hỏng. Học sau Scalability (scale out tạo ra nhu cầu phân phối tải) và Networking (cần hiểu tầng 4/7, DNS, TLS). Consistent Hashing được dạy ở module Membership & Partitioning. Học xong, học viên đặt được load balancer đúng tầng, chọn thuật toán phù hợp và thiết kế cho nhiều vùng.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination](01-lb-layers/README.md) | `reviewed` | 30 | 3 |
| 02 | [Chọn server nào: các thuật toán cân bằng tải](02-lb-algorithms/README.md) | `reviewed` | 40 | 6 |
| 03 | [Cân bằng tải đáng tin cậy: health check, HA và đa vùng](03-lb-reliability/README.md) | `reviewed` | 40 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **15/15** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Layer 4 Load Balancer | [lb-layers](01-lb-layers/README.md) |
| Layer 7 Load Balancer | [lb-layers](01-lb-layers/README.md) |
| Round Robin | [lb-algorithms](02-lb-algorithms/README.md) |
| Weighted Round Robin | [lb-algorithms](02-lb-algorithms/README.md) |
| Least Connections | [lb-algorithms](02-lb-algorithms/README.md) |
| Least Response Time | [lb-algorithms](02-lb-algorithms/README.md) |
| IP Hash | [lb-algorithms](02-lb-algorithms/README.md) |
| Consistent Hashing | _ngoài phạm vi_ |
| Sticky Session | [lb-algorithms](02-lb-algorithms/README.md) |
| Health Check | [lb-reliability](03-lb-reliability/README.md) |
| Global Load Balancing | [lb-reliability](03-lb-reliability/README.md) |
| + DNS-based Load Balancing & Anycast | [lb-reliability](03-lb-reliability/README.md) |
| + TLS Termination | [lb-layers](01-lb-layers/README.md) |
| + Connection Draining | [lb-reliability](03-lb-reliability/README.md) |
| + Load Balancer High Availability (no SPOF) | [lb-reliability](03-lb-reliability/README.md) |
<!-- sd:end coverage -->
