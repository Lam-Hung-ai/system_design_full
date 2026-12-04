---
type: module
id: hld/operations/observability
title: "Observability – Giám sát hệ thống"
track: hld
level: 3
lesson_plan: ready
prerequisites:
  - "hld/operations/compute-and-containers"
technologies:
  - "Prometheus"
  - "Grafana"
  - "OpenTelemetry"
  - "Jaeger"
  - "ELK Stack"
sources:
  - "System-Design_roadmap.md#L811-L834"
  - "System-Design_roadmap.md#L216-L232"
concepts:
  - "Centralized Logging"
  - "Structured Logging"
  - "Metrics"
  - "Distributed Tracing"
  - "Correlation ID"
  - "Application Performance Monitoring (APM)"
  - "Health Check"
  - "Liveness Probe"
  - "Readiness Probe"
  - "Monitoring & Alerting"
  - "CPU, RAM, Disk, Network Metrics"
  - "P50, P95, P99 Latency"
  - "RED Method"
  - "USE Method"
  - "Golden Signals"
  - "Alert Design & Alert Fatigue"
  - "On-call & Incident Response"
  - "Postmortems"
added_concepts:
  - "Golden Signals"
  - "Alert Design & Alert Fatigue"
  - "On-call & Incident Response"
  - "Postmortems"
out_of_scope:
  - "Health Check"
---

# Observability – Giám sát hệ thống

## Vai trò trong khoá học

Trả lời câu hỏi: làm sao biết hệ thống đang làm gì, hỏng ở đâu và đội vận hành phản ứng thế nào khi có sự cố. Học sau Compute & Containers vì log, metric, trace và probe gắn với container và service chạy trên cluster. Mở khoá Performance Engineering, nơi dữ liệu quan sát được dùng để kiểm thử tải và tìm nguyên nhân gốc.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Logging và Tracing: chuyện gì đã xảy ra, request đi qua đâu](01-logs-and-traces/README.md) | `planned` | 40 | 4 |
| 02 | [Metrics: đo tài nguyên, độ trễ và dùng APM](02-metrics-and-latency/README.md) | `planned` | 35 | 4 |
| 03 | [RED, USE và Golden Signals: nên theo dõi chỉ số nào](03-monitoring-methods/README.md) | `planned` | 30 | 3 |
| 04 | [Probes và Alerting: báo đúng lúc mà không gây mệt mỏi](04-probes-and-alerting/README.md) | `planned` | 40 | 4 |
| 05 | [Incident Response: on-call và postmortem](05-incident-response/README.md) | `planned` | 30 | 2 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **18/18** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| Centralized Logging | [logs-and-traces](01-logs-and-traces/README.md) |
| Structured Logging | [logs-and-traces](01-logs-and-traces/README.md) |
| Metrics | [metrics-and-latency](02-metrics-and-latency/README.md) |
| Distributed Tracing | [logs-and-traces](01-logs-and-traces/README.md) |
| Correlation ID | [logs-and-traces](01-logs-and-traces/README.md) |
| Application Performance Monitoring (APM) | [metrics-and-latency](02-metrics-and-latency/README.md) |
| Health Check | _ngoài phạm vi_ |
| Liveness Probe | [probes-and-alerting](04-probes-and-alerting/README.md) |
| Readiness Probe | [probes-and-alerting](04-probes-and-alerting/README.md) |
| Monitoring & Alerting | [probes-and-alerting](04-probes-and-alerting/README.md) |
| CPU, RAM, Disk, Network Metrics | [metrics-and-latency](02-metrics-and-latency/README.md) |
| P50, P95, P99 Latency | [metrics-and-latency](02-metrics-and-latency/README.md) |
| RED Method | [monitoring-methods](03-monitoring-methods/README.md) |
| USE Method | [monitoring-methods](03-monitoring-methods/README.md) |
| + Golden Signals | [monitoring-methods](03-monitoring-methods/README.md) |
| + Alert Design & Alert Fatigue | [probes-and-alerting](04-probes-and-alerting/README.md) |
| + On-call & Incident Response | [incident-response](05-incident-response/README.md) |
| + Postmortems | [incident-response](05-incident-response/README.md) |
<!-- sd:end coverage -->
