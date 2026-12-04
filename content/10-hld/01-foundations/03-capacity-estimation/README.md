---
type: module
id: hld/foundations/capacity-estimation
title: "Capacity Estimation & Napkin Math – Ước tính quy mô"
track: hld
level: 2
lesson_plan: ready
prerequisites:
  - "hld/foundations/fundamentals"
technologies: []
sources:
  - "System-Design_roadmap.md#L431-L445"
  - "System-Design_roadmap.md#L277-L304"
concepts:
  - "Daily Active Users (DAU)"
  - "Monthly Active Users (MAU)"
  - "Concurrent Users"
  - "Queries Per Second (QPS)"
  - "Requests Per Second (RPS)"
  - "Transactions Per Second (TPS)"
  - "Peak Traffic"
  - "Read/Write Ratio"
  - "Storage Estimation"
  - "Bandwidth Estimation"
  - "Memory Estimation"
  - "Server Capacity Estimation"
  - "Back-of-the-envelope Calculation"
  - "Latency Numbers (memory, SSD, network, cross-region)"
  - "Throughput Numbers (memory, SSD, network, per-component QPS)"
  - "Powers of Two & Data Units (KB to PB)"
  - "Time Conversions (about 10^5 seconds per day)"
  - "Availability Nines & Downtime"
  - "Round-trip Costs (TCP/TLS handshake, +1 RTT)"
  - "Compression Ratios"
  - "Exponent Arithmetic (c × 10^e)"
  - "Fermi Decomposition"
  - "Units as Checksum & Sanity Check"
  - "Little's Law"
  - "Replication Factor & Storage Overhead"
  - "Headroom & Target Utilization"
  - "Cache Sizing (80/20 rule)"
  - "Cost Estimation (compute, storage, egress, requests)"
added_concepts:
  - "Latency Numbers (memory, SSD, network, cross-region)"
  - "Throughput Numbers (memory, SSD, network, per-component QPS)"
  - "Powers of Two & Data Units (KB to PB)"
  - "Time Conversions (about 10^5 seconds per day)"
  - "Availability Nines & Downtime"
  - "Round-trip Costs (TCP/TLS handshake, +1 RTT)"
  - "Compression Ratios"
  - "Exponent Arithmetic (c × 10^e)"
  - "Fermi Decomposition"
  - "Units as Checksum & Sanity Check"
  - "Little's Law"
  - "Replication Factor & Storage Overhead"
  - "Headroom & Target Utilization"
  - "Cache Sizing (80/20 rule)"
  - "Cost Estimation (compute, storage, egress, requests)"
out_of_scope: []
---

# Capacity Estimation & Napkin Math – Ước tính quy mô

## Vai trò trong khoá học

Trả lời câu hỏi: hệ thống phải chịu bao nhiêu tải, lưu bao nhiêu dữ liệu, cần bao nhiêu server — và trả lời trong vài phút bằng ước lượng (napkin math) thay vì cảm tính. Đặt sớm vì mọi quyết định về sau (cache, shard, queue) đều cần con số để biện minh; mở khoá mọi bài toán HLD.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Những con số cần thuộc: latency, throughput, đơn vị, availability](01-numbers-to-know/README.md) | `planned` | 30 | 7 |
| 02 | [Phương pháp Napkin Math: Fermi, bậc độ lớn, kiểm tra đơn vị](02-napkin-math-method/README.md) | `planned` | 30 | 5 |
| 03 | [Ước lượng lưu lượng: từ DAU đến QPS và peak](03-estimating-traffic/README.md) | `planned` | 30 | 8 |
| 04 | [Ước lượng tài nguyên: storage, bandwidth, memory, số server, chi phí](04-estimating-resources/README.md) | `planned` | 35 | 8 |
| 05 | [Napkin Math thực chiến: ba ví dụ làm từ đầu đến cuối](05-worked-examples/README.md) | `planned` | 40 |  |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **28/28** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Daily Active Users (DAU) | [estimating-traffic](03-estimating-traffic/README.md) |
| Monthly Active Users (MAU) | [estimating-traffic](03-estimating-traffic/README.md) |
| Concurrent Users | [estimating-traffic](03-estimating-traffic/README.md) |
| Queries Per Second (QPS) | [estimating-traffic](03-estimating-traffic/README.md) |
| Requests Per Second (RPS) | [estimating-traffic](03-estimating-traffic/README.md) |
| Transactions Per Second (TPS) | [estimating-traffic](03-estimating-traffic/README.md) |
| Peak Traffic | [estimating-traffic](03-estimating-traffic/README.md) |
| Read/Write Ratio | [estimating-traffic](03-estimating-traffic/README.md) |
| Storage Estimation | [estimating-resources](04-estimating-resources/README.md) |
| Bandwidth Estimation | [estimating-resources](04-estimating-resources/README.md) |
| Memory Estimation | [estimating-resources](04-estimating-resources/README.md) |
| Server Capacity Estimation | [estimating-resources](04-estimating-resources/README.md) |
| Back-of-the-envelope Calculation | [napkin-math-method](02-napkin-math-method/README.md) |
| + Latency Numbers (memory, SSD, network, cross-region) | [numbers-to-know](01-numbers-to-know/README.md) |
| + Throughput Numbers (memory, SSD, network, per-component QPS) | [numbers-to-know](01-numbers-to-know/README.md) |
| + Powers of Two & Data Units (KB to PB) | [numbers-to-know](01-numbers-to-know/README.md) |
| + Time Conversions (about 10^5 seconds per day) | [numbers-to-know](01-numbers-to-know/README.md) |
| + Availability Nines & Downtime | [numbers-to-know](01-numbers-to-know/README.md) |
| + Round-trip Costs (TCP/TLS handshake, +1 RTT) | [numbers-to-know](01-numbers-to-know/README.md) |
| + Compression Ratios | [numbers-to-know](01-numbers-to-know/README.md) |
| + Exponent Arithmetic (c × 10^e) | [napkin-math-method](02-napkin-math-method/README.md) |
| + Fermi Decomposition | [napkin-math-method](02-napkin-math-method/README.md) |
| + Units as Checksum & Sanity Check | [napkin-math-method](02-napkin-math-method/README.md) |
| + Little's Law | [napkin-math-method](02-napkin-math-method/README.md) |
| + Replication Factor & Storage Overhead | [estimating-resources](04-estimating-resources/README.md) |
| + Headroom & Target Utilization | [estimating-resources](04-estimating-resources/README.md) |
| + Cache Sizing (80/20 rule) | [estimating-resources](04-estimating-resources/README.md) |
| + Cost Estimation (compute, storage, egress, requests) | [estimating-resources](04-estimating-resources/README.md) |
<!-- sd:end coverage -->
