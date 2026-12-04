---
type: module
id: hld/architecture-and-integration/messaging
title: "Message Queue & Event Streaming"
track: hld
level: 2
lesson_plan: ready
prerequisites:
  - "hld/foundations/api-design"
  - "hld/scale-and-performance/scalability"
technologies:
  - "Kafka"
  - "RabbitMQ"
  - "Redis Streams"
  - "Amazon SQS"
  - "Apache Pulsar"
sources:
  - "System-Design_roadmap.md#L599-L623"
  - "System-Design_roadmap.md#L126-L143"
concepts:
  - "Message Broker"
  - "Message Queue"
  - "Producer, Consumer"
  - "Publish/Subscribe"
  - "Point-to-Point Messaging"
  - "Event Streaming"
  - "Topic, Partition, Offset"
  - "Consumer Group"
  - "Message Ordering"
  - "Message Acknowledgement"
  - "At-most-once Delivery"
  - "At-least-once Delivery"
  - "Exactly-once Semantics"
  - "Dead Letter Queue (DLQ)"
  - "Retry Mechanism"
  - "Message Deduplication"
  - "Idempotent Consumer"
  - "Backpressure"
  - "Consumer Lag"
  - "Event Replay"
  - "Schema Registry"
  - "Queue vs Log vs Pub/Sub (choosing)"
  - "Kafka Internals (segments, replication, ISR)"
  - "Competing Consumers"
  - "Delayed & Scheduled Messages"
  - "Poison Message"
added_concepts:
  - "Queue vs Log vs Pub/Sub (choosing)"
  - "Kafka Internals (segments, replication, ISR)"
  - "Competing Consumers"
  - "Delayed & Scheduled Messages"
  - "Poison Message"
out_of_scope: []
---

# Message Queue & Event Streaming

## Vai trò trong khoá học

Trả lời câu hỏi: làm sao các thành phần giao tiếp bất đồng bộ mà không mất, không trùng và không làm nhau nghẽn. Học sau API Design (đồng bộ vs bất đồng bộ) và Scalability (tách tải, hấp thụ đột biến). Học xong là nền để hiểu Saga, Outbox, Inbox và CQRS ở module Distributed Patterns.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Messaging cơ bản: broker, queue, pub/sub và cách chia việc cho consumer](01-messaging-basics/README.md) | `planned` | 35 | 6 |
| 02 | [Đảm bảo giao message: ack, at-least-once và xử lý trùng](02-delivery-guarantees/README.md) | `planned` | 40 | 6 |
| 03 | [Xử lý message lỗi: retry, DLQ, poison message, delayed message](03-failure-handling/README.md) | `planned` | 35 | 4 |
| 04 | [Event streaming: log phân vùng, consumer group, ordering và Kafka internals](04-event-streaming/README.md) | `planned` | 45 | 7 |
| 05 | [Giữ hệ thống messaging khoẻ: backpressure, consumer lag, schema registry](05-flow-and-schema/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **26/26** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Message Broker | [messaging-basics](01-messaging-basics/README.md) |
| Message Queue | [messaging-basics](01-messaging-basics/README.md) |
| Producer, Consumer | [messaging-basics](01-messaging-basics/README.md) |
| Publish/Subscribe | [messaging-basics](01-messaging-basics/README.md) |
| Point-to-Point Messaging | [messaging-basics](01-messaging-basics/README.md) |
| Event Streaming | [event-streaming](04-event-streaming/README.md) |
| Topic, Partition, Offset | [event-streaming](04-event-streaming/README.md) |
| Consumer Group | [event-streaming](04-event-streaming/README.md) |
| Message Ordering | [event-streaming](04-event-streaming/README.md) |
| Message Acknowledgement | [delivery-guarantees](02-delivery-guarantees/README.md) |
| At-most-once Delivery | [delivery-guarantees](02-delivery-guarantees/README.md) |
| At-least-once Delivery | [delivery-guarantees](02-delivery-guarantees/README.md) |
| Exactly-once Semantics | [delivery-guarantees](02-delivery-guarantees/README.md) |
| Dead Letter Queue (DLQ) | [failure-handling](03-failure-handling/README.md) |
| Retry Mechanism | [failure-handling](03-failure-handling/README.md) |
| Message Deduplication | [delivery-guarantees](02-delivery-guarantees/README.md) |
| Idempotent Consumer | [delivery-guarantees](02-delivery-guarantees/README.md) |
| Backpressure | [flow-and-schema](05-flow-and-schema/README.md) |
| Consumer Lag | [flow-and-schema](05-flow-and-schema/README.md) |
| Event Replay | [event-streaming](04-event-streaming/README.md) |
| Schema Registry | [flow-and-schema](05-flow-and-schema/README.md) |
| + Queue vs Log vs Pub/Sub (choosing) | [event-streaming](04-event-streaming/README.md) |
| + Kafka Internals (segments, replication, ISR) | [event-streaming](04-event-streaming/README.md) |
| + Competing Consumers | [messaging-basics](01-messaging-basics/README.md) |
| + Delayed & Scheduled Messages | [failure-handling](03-failure-handling/README.md) |
| + Poison Message | [failure-handling](03-failure-handling/README.md) |
<!-- sd:end coverage -->
