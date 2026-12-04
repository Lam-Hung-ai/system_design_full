# Nguồn tham chiếu — Capacity Estimation & Napkin Math – Ước tính quy mô

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 431–445

````markdown
## 3. Capacity Estimation – Ước tính quy mô hệ thống

- Daily Active Users (DAU)
- Monthly Active Users (MAU)
- Concurrent Users
- Queries Per Second (QPS)
- Requests Per Second (RPS)
- Transactions Per Second (TPS)
- Peak Traffic
- Read/Write Ratio
- Storage Estimation
- Bandwidth Estimation
- Memory Estimation
- Server Capacity Estimation
- Back-of-the-envelope Calculation
````

## System-Design_roadmap.md · dòng 277–304

````markdown
Đặc biệt, bạn cần biết tính toán Capacity Estimation thay vì thiết kế theo cảm tính.

### Ví dụ tính toán tải hệ thống

Thay đổi các thông số để xem quy mô hệ thống cần xử lý.

Người dùng hoạt động mỗi ngày (DAU)


Số request mỗi người mỗi ngày


Kích thước response trung bình (KB)


---

Request mỗi ngày

Request/giây trung bình

Request/giây cao điểm (giả định x3)

Dữ liệu response mỗi ngày

# GB

Đây là ước tính sơ bộ, chưa tính overhead mạng, lưu lượng ghi và sự biến động tải thực tế.
````
