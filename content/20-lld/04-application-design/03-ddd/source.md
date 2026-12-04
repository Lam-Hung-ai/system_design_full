# Nguồn tham chiếu — Domain-Driven Design (DDD)

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1159–1188

````markdown
## 12. Domain-Driven Design (DDD)

DDD đặc biệt quan trọng khi xây dựng ERP, CRM, hệ thống quản lý vận tải, kế toán, nhân sự và các hệ thống có nghiệp vụ phức tạp.

| Nhóm | Nội dung |
|--------|--------|
| Strategic Design | Domain, Subdomain, Core Domain |
| Strategic Design | Bounded Context |
| Strategic Design | Ubiquitous Language |
| Strategic Design | Context Mapping |
| Tactical Design | Entity |
| Tactical Design | Value Object |
| Tactical Design | Aggregate |
| Tactical Design | Aggregate Root |
| Tactical Design | Domain Service |
| Tactical Design | Application Service |
| Tactical Design | Domain Event |
| Tactical Design | Repository |
| Tactical Design | Factory |
| Tactical Design | Specification |
| Integration | Anti-Corruption Layer |
| Business Logic | Domain Invariants |

**Ví dụ Aggregate trong DDD**

[sơ đồ SVG gốc → assets/order-aggregate.svg]

Các thay đổi nghiệp vụ bên trong Order Aggregate được kiểm soát thông qua Aggregate Root để bảo vệ tính hợp lệ của dữ liệu.
````
