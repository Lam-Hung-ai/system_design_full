# Nguồn tham chiếu — Caching – Bộ nhớ đệm

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 550–573

````markdown
## 9. Caching – Bộ nhớ đệm

- Client-side Cache
- Server-side Cache
- Distributed Cache
- Database Cache
- CDN Cache
- Cache Aside
- Read Through
- Write Through
- Write Around
- Write Behind
- Cache Invalidation
- Cache Eviction
- TTL
- LRU, LFU, FIFO
- Cache Hit/Miss
- Cache Hit Ratio
- Cache Stampede
- Cache Penetration
- Cache Avalanche
- Cache Consistency

Công nghệ: Redis, Memcached.
````

## System-Design_roadmap.md · dòng 105–124

````markdown
## 2.4. Caching – Bộ nhớ đệm

Caching giúp giảm thời gian phản hồi và giảm tải cho database.

[sơ đồ SVG gốc → assets/cache-aside-flow.svg]

Nếu dữ liệu có sẵn trong Redis, backend không cần truy vấn database.

| Nội dung | Ý nghĩa |
|--------|--------|
| Redis, Memcached | Công cụ caching |
| Cache Aside | Đọc cache trước database |
| Write Through | Ghi qua cache xuống database |
| Write Behind | Ghi xuống database bất đồng bộ |
| TTL | Thời gian hết hạn cache |
| LRU, LFU | Chính sách loại bỏ cache |
| Cache Invalidation | Xử lý cache không còn hợp lệ |
| Cache Stampede | Nhiều request đồng thời truy vấn lại dữ liệu |
````
