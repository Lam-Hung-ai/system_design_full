# Thuật ngữ & ngôn ngữ

## Nguyên tắc

1. Nội dung giảng bằng **tiếng Việt**; giữ **thuật ngữ kỹ thuật tiếng Anh** vì học viên sẽ gặp chúng trong tài liệu, code và phỏng vấn: cache, load balancer, replication, sharding, queue, broker, throughput, latency, trade-off, failover…
2. **Lần đầu** một thuật ngữ xuất hiện trong bài: *Tiếng Việt (English)* hoặc *English — giải thích ngắn*. Sau đó dùng một dạng nhất quán.
3. Không dịch những từ mà bản dịch làm mơ hồ hơn: không dịch tên pattern (Cache-Aside, Saga, Circuit Breaker), tên giao thức, tên công nghệ.
4. Tên khoá frontmatter, slug, id: tiếng Anh `kebab-case`.
5. Tiêu đề module giữ nguyên dạng trong roadmap ("Caching – Bộ nhớ đệm").

## Bảng quy ước (mở rộng dần)

| Giữ tiếng Anh | Dịch/diễn giải tiếng Việt khi cần |
|---------------|-----------------------------------|
| cache, cache hit/miss, TTL, eviction | bộ nhớ đệm (lần đầu) |
| scalability, availability, reliability | khả năng mở rộng, tính sẵn sàng, độ tin cậy |
| latency, throughput | độ trễ, thông lượng |
| stale data | dữ liệu cũ (stale) |
| trade-off | đánh đổi |
| race condition, deadlock | giữ nguyên |
| single point of failure (SPOF) | điểm lỗi đơn |
| consistency, durability | tính nhất quán, độ bền dữ liệu |

Khi thống nhất thêm một thuật ngữ, thêm một dòng vào bảng này.
