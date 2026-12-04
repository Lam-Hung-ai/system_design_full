# Nguồn tham chiếu — Concurrency & Multithreading

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1247–1278

````markdown
## 15. Concurrency &amp; Multithreading

Thiết kế code xử lý nhiều tác vụ đồng thời một cách an toàn.

- Process vs Thread
- Concurrency vs Parallelism
- Synchronous vs Asynchronous
- Async/Await
- Task, Future, Promise
- Thread Pool
- Race Condition
- Critical Section
- Thread Safety
- Mutex
- Semaphore
- Monitor
- Lock
- Read-Write Lock
- Atomic Operation
- Deadlock
- Livelock
- Starvation
- Concurrent Collections
- Producer-Consumer Pattern
- Thread-safe Singleton
- Cancellation Token
- Resource Synchronization
- Memory Visibility

Ví dụ Race Condition khi hai khách hàng đặt cùng một chiếc xe\:

Cần thiết kế transaction, locking hoặc cập nhật nguyên tử kết hợp ràng buộc dữ liệu để tránh đặt trùng.
````
