---
type: module
id: lld/runtime-and-performance/concurrency
title: "Concurrency & Multithreading"
track: lld
level: 4
lesson_plan: ready
prerequisites:
  - "lld/foundations/oop"
technologies: []
sources:
  - "System-Design_roadmap.md#L1247-L1278"
concepts:
  - "Process vs Thread"
  - "Concurrency vs Parallelism"
  - "Synchronous vs Asynchronous"
  - "Async/Await"
  - "Task, Future, Promise"
  - "Thread Pool"
  - "Race Condition"
  - "Critical Section"
  - "Thread Safety"
  - "Mutex"
  - "Semaphore"
  - "Monitor"
  - "Lock"
  - "Read-Write Lock"
  - "Atomic Operation"
  - "Deadlock"
  - "Livelock"
  - "Starvation"
  - "Concurrent Collections"
  - "Producer-Consumer Pattern"
  - "Thread-safe Singleton"
  - "Cancellation Token"
  - "Resource Synchronization"
  - "Memory Visibility"
  - "Actor Model"
  - "Event Loop / Reactor Pattern"
  - "Lock-free Programming & CAS"
  - "Immutable Data & Copy-on-write"
  - "Structured Concurrency"
  - "Blocking vs Non-blocking Queues"
added_concepts:
  - "Actor Model"
  - "Event Loop / Reactor Pattern"
  - "Lock-free Programming & CAS"
  - "Immutable Data & Copy-on-write"
  - "Structured Concurrency"
  - "Blocking vs Non-blocking Queues"
out_of_scope: []
---

# Concurrency & Multithreading

## Vai trò trong khoá học

Trả lời câu hỏi: làm sao để code xử lý nhiều tác vụ cùng lúc mà vẫn đúng, không treo và không phí tài nguyên. Học sau OOP vì cần hiểu đối tượng, trạng thái và đóng gói trước khi bàn đến trạng thái dùng chung giữa nhiều luồng. Học xong, học viên có từ vựng và công cụ (lock, queue, async, lock-free) để đọc và thiết kế các bài LLD có tính đồng thời, cũng như nhận ra race condition và deadlock khi review code.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Nền tảng đồng thời: process, thread và cách chạy nhiều việc cùng lúc](01-threads-basics/README.md) | `planned` | 35 | 4 |
| 02 | [Race condition: vì sao code đa luồng sai và đâu là vùng cần bảo vệ](02-race-conditions/README.md) | `planned` | 40 | 6 |
| 03 | [Khoá đồng bộ: chọn mutex, semaphore, monitor hay read-write lock](03-locks/README.md) | `planned` | 40 | 6 |
| 04 | [Deadlock, livelock, starvation: khi chương trình an toàn nhưng không tiến lên](04-liveness-hazards/README.md) | `planned` | 30 | 3 |
| 05 | [Chia sẻ dữ liệu giữa luồng: concurrent collections và producer-consumer](05-collections-queues/README.md) | `planned` | 35 | 3 |
| 06 | [Tránh khoá dùng chung: CAS, dữ liệu bất biến và actor](06-lock-free-design/README.md) | `planned` | 40 | 3 |
| 07 | [Lập trình bất đồng bộ: async/await, event loop, huỷ và quản lý vòng đời tác vụ](07-async-programming/README.md) | `planned` | 45 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **30/30** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Process vs Thread | [threads-basics](01-threads-basics/README.md) |
| Concurrency vs Parallelism | [threads-basics](01-threads-basics/README.md) |
| Synchronous vs Asynchronous | [threads-basics](01-threads-basics/README.md) |
| Async/Await | [async-programming](07-async-programming/README.md) |
| Task, Future, Promise | [async-programming](07-async-programming/README.md) |
| Thread Pool | [threads-basics](01-threads-basics/README.md) |
| Race Condition | [race-conditions](02-race-conditions/README.md) |
| Critical Section | [race-conditions](02-race-conditions/README.md) |
| Thread Safety | [race-conditions](02-race-conditions/README.md) |
| Mutex | [locks](03-locks/README.md) |
| Semaphore | [locks](03-locks/README.md) |
| Monitor | [locks](03-locks/README.md) |
| Lock | [locks](03-locks/README.md) |
| Read-Write Lock | [locks](03-locks/README.md) |
| Atomic Operation | [race-conditions](02-race-conditions/README.md) |
| Deadlock | [liveness-hazards](04-liveness-hazards/README.md) |
| Livelock | [liveness-hazards](04-liveness-hazards/README.md) |
| Starvation | [liveness-hazards](04-liveness-hazards/README.md) |
| Concurrent Collections | [collections-queues](05-collections-queues/README.md) |
| Producer-Consumer Pattern | [collections-queues](05-collections-queues/README.md) |
| Thread-safe Singleton | [locks](03-locks/README.md) |
| Cancellation Token | [async-programming](07-async-programming/README.md) |
| Resource Synchronization | [race-conditions](02-race-conditions/README.md) |
| Memory Visibility | [race-conditions](02-race-conditions/README.md) |
| + Actor Model | [lock-free-design](06-lock-free-design/README.md) |
| + Event Loop / Reactor Pattern | [async-programming](07-async-programming/README.md) |
| + Lock-free Programming & CAS | [lock-free-design](06-lock-free-design/README.md) |
| + Immutable Data & Copy-on-write | [lock-free-design](06-lock-free-design/README.md) |
| + Structured Concurrency | [async-programming](07-async-programming/README.md) |
| + Blocking vs Non-blocking Queues | [collections-queues](05-collections-queues/README.md) |
<!-- sd:end coverage -->
