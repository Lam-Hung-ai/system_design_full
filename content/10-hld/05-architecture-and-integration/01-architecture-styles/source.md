# Nguồn tham chiếu — Software Architecture – Mô hình kiến trúc

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 625–649

````markdown
## 12. Software Architecture – Mô hình kiến trúc

**Monolithic Architecture**

---

**Microservices Architecture**

---

**Event-Driven Architecture**

- Monolithic Architecture
- Modular Monolith
- Layered Architecture
- Microservices Architecture
- Service-Oriented Architecture (SOA)
- Event-Driven Architecture (EDA)
- Serverless Architecture
- Hexagonal Architecture
- Clean Architecture
- Domain-Driven Design (DDD)
- Multi-tenant Architecture
- Service Mesh
- Cell-Based Architecture
````

## System-Design_roadmap.md · dòng 145–172

````markdown
## 2.6. Software Architecture – Kiến trúc phần mềm

**Monolithic Architecture**

Dễ phát triển và triển khai ban đầu, các module cùng nằm trong một ứng dụng.

---

**Microservices Architecture**

Chia thành các service có thể phát triển và triển khai độc lập.

Những mô hình kiến trúc cần học\:

| Kiến trúc | Mục đích |
|--------|--------|
| Monolithic | Ứng dụng nguyên khối |
| Modular Monolith | Nguyên khối chia module rõ ràng |
| Microservices | Các dịch vụ độc lập |
| Event-Driven Architecture | Xử lý dựa trên sự kiện |
| Layered Architecture | Kiến trúc phân tầng |
| Clean Architecture | Tách biệt nghiệp vụ và công nghệ |
| Hexagonal Architecture | Kiến trúc Ports &amp; Adapters |
| Serverless | Giảm trách nhiệm quản lý máy chủ |
| CQRS | Tách mô hình đọc và ghi |
| Domain-Driven Design (DDD) | Thiết kế xoay quanh nghiệp vụ |

Không nên mặc định Microservices tốt hơn Monolith. Cần học cả ưu điểm, nhược điểm và điều kiện áp dụng của từng kiến trúc.
````
