---
type: module
id: hld/distributed-systems/membership-and-partitioning
title: "Membership & Partitioning – Thành viên cụm và phân vùng dữ liệu"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/distributed-systems/consistency-and-cap"
technologies: []
sources:
  - "System-Design_roadmap.md#L575-L597"
concepts:
  - "Consistent Hashing"
  - "Gossip Protocol"
  - "Failure Detection (heartbeats, phi accrual)"
  - "Virtual Nodes"
  - "Rendezvous Hashing"
  - "Anti-entropy & Merkle Trees"
added_concepts:
  - "Failure Detection (heartbeats, phi accrual)"
  - "Virtual Nodes"
  - "Rendezvous Hashing"
  - "Anti-entropy & Merkle Trees"
out_of_scope: []
---

# Membership & Partitioning – Thành viên cụm và phân vùng dữ liệu

## Vai trò trong khoá học

Trả lời câu hỏi: cụm node tự biết ai còn sống, và chia dữ liệu cho các node sao cho thêm bớt node chỉ xáo trộn ít. Học sau Consistency & CAP vì các kỹ thuật này là nền của hệ thống phân tán có replication và eventual consistency. Đây là module sở hữu Consistent Hashing (Load Balancing chỉ tham chiếu). Học xong, học viên hiểu cách các hệ kiểu Dynamo/Cassandra phân vùng dữ liệu, phát hiện lỗi và sửa bất đồng bộ.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Chia dữ liệu cho node: Consistent Hashing, Virtual Nodes, Rendezvous](01-partitioning/README.md) | `planned` | 40 | 3 |
| 02 | [Biết ai còn sống và đồng bộ lại: gossip, failure detection, Merkle tree](02-membership/README.md) | `planned` | 40 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **6/6** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Consistent Hashing | [partitioning](01-partitioning/README.md) |
| Gossip Protocol | [membership](02-membership/README.md) |
| + Failure Detection (heartbeats, phi accrual) | [membership](02-membership/README.md) |
| + Virtual Nodes | [partitioning](01-partitioning/README.md) |
| + Rendezvous Hashing | [partitioning](01-partitioning/README.md) |
| + Anti-entropy & Merkle Trees | [membership](02-membership/README.md) |
<!-- sd:end coverage -->
