# Nguồn tham chiếu — Behavioral Patterns – Mẫu hành vi

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1021–1041

````markdown
## 7. Design Patterns – Behavioral Patterns

Các mẫu thiết kế hành vi và tương tác giữa đối tượng.

| Pattern | Mục đích | Ví dụ |
|--------|--------|--------|
| Strategy | Thay đổi thuật toán linh hoạt | Tính giá, thanh toán |
| Observer | Thông báo khi trạng thái thay đổi | Notification |
| Command | Đóng gói yêu cầu thành đối tượng | Undo/Redo |
| State | Thay đổi hành vi theo trạng thái | Trạng thái đơn hàng |
| Template Method | Định nghĩa khung thuật toán | Import dữ liệu |
| Chain of Responsibility | Xử lý qua chuỗi handler | Quy trình phê duyệt |
| Mediator | Điều phối tương tác | Chat Room |
| Iterator | Duyệt tập hợp đối tượng | Collection |
| Memento | Lưu và khôi phục trạng thái | Document History |
| Visitor | Bổ sung thao tác trên cấu trúc đối tượng | Export dữ liệu |
| Interpreter | Diễn giải biểu thức | Rule Engine |

Tổng cộng ba nhóm trên là **23 GoF Design Patterns** kinh điển.

Các Pattern nên ưu tiên học trước: Strategy, Factory Method, Builder, Adapter, Facade, Observer, State, Command, Decorator và Chain of Responsibility.
````
