# Nguồn tham chiếu — Observability – Giám sát hệ thống

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Module này nhận **một phần** khái niệm của mục roadmap bên dưới (xem `concepts` trong README); các khái niệm còn lại thuộc module anh em trong cùng area. Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 811–834

````markdown
## 20. Observability &amp; Performance

- Centralized Logging
- Structured Logging
- Metrics
- Distributed Tracing
- Correlation ID
- Application Performance Monitoring (APM)
- Health Check
- Liveness Probe
- Readiness Probe
- Monitoring &amp; Alerting
- CPU, RAM, Disk, Network Metrics
- P50, P95, P99 Latency
- RED Method
- USE Method
- Load Testing
- Stress Testing
- Spike Testing
- Soak Testing
- Performance Profiling
- Root Cause Analysis (RCA)

Công nghệ: Prometheus, Grafana, OpenTelemetry, Jaeger, ELK Stack, k6, JMeter.
````

## System-Design_roadmap.md · dòng 216–232

````markdown
## 2.10. Observability – Giám sát hệ thống

**Logging**

Chuyện gì đã xảy ra?

**Metrics**

Hệ thống đang hoạt động ra sao?

**Tracing**

Request đi qua những đâu?

Công nghệ thường dùng: Prometheus, Grafana, ELK Stack, OpenTelemetry, Jaeger.

Ngoài ra, cần hiểu SLA, SLO, SLI, Alerting, Health Check, Error Budget, Backup, Disaster Recovery, RPO và RTO.
````
