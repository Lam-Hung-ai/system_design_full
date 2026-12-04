# Nguồn tham chiếu — Lộ trình học & tư duy đúng khi học

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Lưu ý: roadmap gốc có widget tương tác (lộ trình 6 tháng, checklist HLD/LLD, danh sách bài tập) không được export — các mục đó chỉ còn tiêu đề. Cần soạn lại nếu muốn dùng.

## System-Design_roadmap.md · dòng 306–370

````markdown
# 4. Lộ trình học System Design trong 6 tháng

Giả định bạn đã có kiến thức lập trình cơ bản và dành khoảng 1–2 giờ mỗi ngày.

# 5. Các bài tập System Design nên thực hành

**Danh sách bài tập từ cơ bản đến nâng cao**  /12

# 6. Tài liệu học System Design

**Designing Data-Intensive Applications**

Martin Kleppmann và các tác giả tùy ấn bản. Tài liệu chuyên sâu về database, replication, consistency và distributed systems.

Trình độ: Trung cấp – Nâng cao

---

**System Design Interview – An Insider's Guide**

Alex Xu. Hướng dẫn thiết kế hệ thống thông qua các bài toán thực tế, dễ tiếp cận.

Trình độ: Cơ bản – Trung cấp

---

**Clean Architecture**

Robert C. Martin. Học cách tổ chức code, quản lý dependency và xây dựng kiến trúc dễ bảo trì.

Trình độ: Trung cấp

---

**Domain-Driven Design**

Eric Evans. Phù hợp khi xây dựng hệ thống doanh nghiệp có nghiệp vụ phức tạp.

Trình độ: Trung cấp – Nâng cao

Các nguồn học trực tuyến miễn phí\:

- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [System Design Roadmap](https://roadmap.sh/system-design)
- [ByteByteGo](https://www.youtube.com/@ByteByteGo)
- [High Scalability](https://highscalability.com/)
- [AWS Architecture Center](https://aws.amazon.com/architecture/)

# 7. Thứ tự ưu tiên kiến thức

Nếu mới bắt đầu, không cần học tất cả các công nghệ cùng một lúc.

| Mức độ | Kiến thức |
|--------|--------|
| Bắt buộc | Networking, API, SQL, Database Design, OOP, SOLID |
| Rất quan trọng | Caching, Load Balancing, Message Queue, Scalability |
| Trung cấp | Microservices, Security, Docker, Clean Architecture |
| Nâng cao | Distributed Systems, DDD, Saga, CQRS, Kubernetes |
| Chuyên sâu | Consensus, Multi-region, Disaster Recovery, Cost Optimization |

**Điều quan trọng nhất khi học System Design không phải là biết nhiều công nghệ, mà là hiểu tại sao sử dụng công nghệ đó, khi nào cần sử dụng và khi nào không nên sử dụng.**

Ví dụ, thay vì chỉ biết Redis là gì, bạn phải trả lời được tại sao hệ thống cần Redis, nếu Redis bị lỗi thì chuyện gì xảy ra, dữ liệu cache và database không đồng nhất thì xử lý thế nào.

Khi có khả năng trả lời những câu hỏi như vậy, bạn mới thực sự hình thành tư duy thiết kế hệ thống, thay vì chỉ biết cách sử dụng công nghệ.
````

## System-Design_roadmap.md · dòng 838–846

````markdown
# Thứ tự học High-Level Design

Không nhất thiết học hết 20 nhóm cùng lúc. Nên chia thành 4 cấp độ.

**Checklist lộ trình HLD**  /20

# %

[Sao chép lộ trình]
````

## System-Design_roadmap.md · dòng 1421–1429

````markdown
# 21. Thứ tự học Low-Level Design

Nên chia thành 4 cấp độ, thay vì học tất cả Design Pattern ngay từ đầu.

**Checklist lộ trình LLD**  /20 chủ đề

# %

[Sao chép lộ trình]
````

## System-Design_roadmap.md · dòng 1480–1501

````markdown
# 24. Tài liệu học Low-Level Design

| Sách | Tác giả | Nội dung |
|--------|--------|--------|
| Head First Design Patterns | Eric Freeman, Elisabeth Robson và các đồng tác giả | Design Patterns dễ tiếp cận |
| Design Patterns: Elements of Reusable Object-Oriented Software | Gang of Four | 23 Design Patterns kinh điển |
| Clean Code | Robert C. Martin | Viết code sạch |
| Clean Architecture | Robert C. Martin | Kiến trúc ứng dụng |
| Refactoring | Martin Fowler | Tái cấu trúc code |
| Patterns of Enterprise Application Architecture | Martin Fowler | Enterprise Patterns |
| Domain-Driven Design | Eric Evans | Thiết kế hướng nghiệp vụ |
| Implementing Domain-Driven Design | Vaughn Vernon | Triển khai DDD |
| Working Effectively with Legacy Code | Michael Feathers | Cải thiện hệ thống cũ |
| A Philosophy of Software Design | John Ousterhout | Quản lý độ phức tạp phần mềm |

Nguồn học trực tuyến\:

- [Refactoring Guru](https://refactoring.guru/design-patterns)
- [Martin Fowler](https://martinfowler.com/)
- [Microsoft Architecture Guides](https://learn.microsoft.com/en-us/dotnet/architecture/)
- [SourceMaking](https://sourcemaking.com/)
- [Low-Level Design Roadmap](https://roadmap.sh/)
````

## System-Design_roadmap.md · dòng 1521–1539

````markdown
# 26. Mức độ ưu tiên kiến thức LLD

| Mức độ | Kiến thức |
|--------|--------|
| Bắt buộc | OOP, SOLID, UML, Clean Code |
| Rất quan trọng | Design Patterns, Refactoring, Dependency Injection |
| Trung cấp | Repository, Unit of Work, Clean Architecture, Testing |
| Nâng cao | DDD, CQRS, State Machine, Concurrency |
| Chuyên sâu | Rule Engine, Workflow Engine, Performance Optimization, Enterprise Patterns |

**Cốt lõi của Low-Level Design là 5 năng lực\:**

- **Abstraction\:** Biết cách trừu tượng hóa đối tượng và hành vi.
- **Responsibility\:** Biết phân chia trách nhiệm giữa các class.
- **Dependency\:** Biết quản lý sự phụ thuộc giữa các thành phần.
- **Extensibility\:** Biết thiết kế để mở rộng khi nghiệp vụ thay đổi.
- **Testability\:** Biết thiết kế code có thể kiểm thử độc lập.

Không nên học thuộc Design Patterns rồi cố áp dụng vào mọi bài toán. Mục tiêu cuối cùng của LLD là giải quyết được nghiệp vụ với cấu trúc code đơn giản, rõ ràng, dễ thay đổi và có độ phức tạp phù hợp.
````
