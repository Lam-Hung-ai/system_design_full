# Nguồn tham chiếu — Business Logic & Workflow Design

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1280–1305

````markdown
## 16. Business Logic &amp; Workflow Design

Thiết kế logic nghiệp vụ phức tạp, tránh việc đưa toàn bộ xử lý vào một class hoặc chuỗi `if-else` khó bảo trì.

- Business Rule Design
- Business Rule Engine
- State Machine
- Workflow Engine
- Approval Workflow
- Validation Pipeline
- Processing Pipeline
- Chain of Responsibility
- Policy-based Design
- Specification-based Validation
- Calculation Strategy
- Domain Invariants
- Event-driven Business Logic
- Command and Handler
- Query and Handler
- CQRS
- Mediator Pattern
- Compensation Logic

Ví dụ State Machine của một đơn hàng\:

Ví dụ các trạng thái và chuyển trạng thái hợp lệ của đơn hàng. Quy tắc chuyển trạng thái phụ thuộc vào nghiệp vụ thực tế.
````
