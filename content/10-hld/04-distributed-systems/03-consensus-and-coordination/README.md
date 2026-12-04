---
type: module
id: hld/distributed-systems/consensus-and-coordination
title: "Consensus & Coordination – Đồng thuận và phối hợp"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/distributed-systems/consistency-and-cap"
  - "hld/distributed-systems/time-and-ordering"
technologies: []
sources:
  - "System-Design_roadmap.md#L575-L597"
concepts:
  - "Distributed Consensus"
  - "Leader Election"
  - "Raft"
  - "Paxos"
  - "Distributed Lock"
  - "Fencing Tokens & Leases"
  - "Coordination Services (ZooKeeper, etcd)"
  - "Replicated State Machine"
  - "Distributed ID Generation (Snowflake, UUID, ULID)"
  - "Byzantine Fault Tolerance (overview)"
added_concepts:
  - "Fencing Tokens & Leases"
  - "Coordination Services (ZooKeeper, etcd)"
  - "Replicated State Machine"
  - "Distributed ID Generation (Snowflake, UUID, ULID)"
  - "Byzantine Fault Tolerance (overview)"
out_of_scope: []
---

# Consensus & Coordination – Đồng thuận và phối hợp

## Vai trò trong khoá học

Trả lời câu hỏi: nhiều node đồng ý về một giá trị hoặc một leader bằng cách nào dù có node chết và mạng lỗi, và những dịch vụ phối hợp nào được xây trên nền đó. Học sau Consistency & CAP và Time & Ordering vì consensus là cách đạt strong consistency và cần mô hình thứ tự sự kiện. Học xong, học viên hiểu Raft ở mức ý tưởng, biết dùng lock/lease an toàn và tạo ID phân tán.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Đồng thuận: cả cụm đồng ý một giá trị bằng Raft và Paxos](01-consensus-raft/README.md) | `planned` | 45 | 6 |
| 02 | [Phối hợp an toàn: distributed lock, lease, fencing và ZooKeeper/etcd](02-locks-and-leases/README.md) | `planned` | 40 | 3 |
| 03 | [Sinh ID duy nhất mà không cần một nơi điều phối](03-distributed-ids/README.md) | `planned` | 25 | 1 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **10/10** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Distributed Consensus | [consensus-raft](01-consensus-raft/README.md) |
| Leader Election | [consensus-raft](01-consensus-raft/README.md) |
| Raft | [consensus-raft](01-consensus-raft/README.md) |
| Paxos | [consensus-raft](01-consensus-raft/README.md) |
| Distributed Lock | [locks-and-leases](02-locks-and-leases/README.md) |
| + Fencing Tokens & Leases | [locks-and-leases](02-locks-and-leases/README.md) |
| + Coordination Services (ZooKeeper, etcd) | [locks-and-leases](02-locks-and-leases/README.md) |
| + Replicated State Machine | [consensus-raft](01-consensus-raft/README.md) |
| + Distributed ID Generation (Snowflake, UUID, ULID) | [distributed-ids](03-distributed-ids/README.md) |
| + Byzantine Fault Tolerance (overview) | [consensus-raft](01-consensus-raft/README.md) |
<!-- sd:end coverage -->
