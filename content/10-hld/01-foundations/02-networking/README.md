---
type: module
id: hld/foundations/networking
title: "Networking Fundamentals – Kiến thức mạng"
track: hld
level: 1
lesson_plan: ready
prerequisites: []
technologies: []
sources:
  - "System-Design_roadmap.md#L398-L411"
  - "System-Design_roadmap.md#L45-L60"
  - "System Design Course.txt#L1257-L1665 (transcript, xấp xỉ)"
concepts:
  - "OSI Model, TCP/IP Model"
  - "TCP vs UDP"
  - "HTTP/1.1, HTTP/2, HTTP/3"
  - "HTTPS, SSL/TLS"
  - "DNS"
  - "IP, Port, Socket"
  - "Forward Proxy"
  - "Reverse Proxy"
  - "Connection Pooling"
  - "Keep-Alive"
  - "Network Latency"
  - "Bandwidth"
  - "TCP Handshake & Congestion Control"
  - "TLS Handshake"
  - "Head-of-line Blocking"
  - "Event-driven I/O & the C10K Problem"
  - "Checksums & Error Detection"
  - "WebRTC (peer-to-peer real-time media)"
added_concepts:
  - "TCP Handshake & Congestion Control"
  - "TLS Handshake"
  - "Head-of-line Blocking"
  - "Event-driven I/O & the C10K Problem"
  - "Checksums & Error Detection"
  - "WebRTC (peer-to-peer real-time media)"
out_of_scope:
  - "Connection Pooling"
---

# Networking Fundamentals – Kiến thức mạng

## Vai trò trong khoá học

Trả lời câu hỏi: một request đi từ trình duyệt đến server qua những lớp mạng nào, và mỗi lớp tốn gì về latency, băng thông và độ tin cậy. Học sau Fundamentals vì cần từ vựng latency/throughput để hiểu vì sao HTTP/2, HTTP/3 hay TLS tồn tại. Mở khoá module API Design (REST, gRPC, WebSocket) và các module về load balancing, caching, CDN.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Mạng nhìn từ trên xuống: các tầng, địa chỉ, và hai chỉ số latency vs bandwidth](01-network-stack/README.md) | `planned` | 40 | 5 |
| 02 | [Tầng transport: TCP hay UDP, bắt tay, congestion và phục vụ hàng nghìn kết nối](02-transport/README.md) | `planned` | 45 | 4 |
| 03 | [Web trên TCP: HTTP/1.1, HTTP/2, HTTP/3 và TLS làm gì cho mỗi kết nối](03-http-tls/README.md) | `planned` | 45 | 5 |
| 04 | [Đi đến đúng server: DNS, forward proxy và reverse proxy](04-dns-proxy/README.md) | `planned` | 30 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **18/18** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| OSI Model, TCP/IP Model | [network-stack](01-network-stack/README.md) |
| TCP vs UDP | [transport](02-transport/README.md) |
| HTTP/1.1, HTTP/2, HTTP/3 | [http-tls](03-http-tls/README.md) |
| HTTPS, SSL/TLS | [http-tls](03-http-tls/README.md) |
| DNS | [dns-proxy](04-dns-proxy/README.md) |
| IP, Port, Socket | [network-stack](01-network-stack/README.md) |
| Forward Proxy | [dns-proxy](04-dns-proxy/README.md) |
| Reverse Proxy | [dns-proxy](04-dns-proxy/README.md) |
| Connection Pooling | _ngoài phạm vi_ |
| Keep-Alive | [http-tls](03-http-tls/README.md) |
| Network Latency | [network-stack](01-network-stack/README.md) |
| Bandwidth | [network-stack](01-network-stack/README.md) |
| + TCP Handshake & Congestion Control | [transport](02-transport/README.md) |
| + TLS Handshake | [http-tls](03-http-tls/README.md) |
| + Head-of-line Blocking | [http-tls](03-http-tls/README.md) |
| + Event-driven I/O & the C10K Problem | [transport](02-transport/README.md) |
| + Checksums & Error Detection | [network-stack](01-network-stack/README.md) |
| + WebRTC (peer-to-peer real-time media) | [transport](02-transport/README.md) |
<!-- sd:end coverage -->
