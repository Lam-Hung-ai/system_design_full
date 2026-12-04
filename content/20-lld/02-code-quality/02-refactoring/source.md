# Nguồn tham chiếu — Refactoring – Tái cấu trúc code

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1089–1122

````markdown
## 10. Refactoring – Tái cấu trúc code

Học cách cải thiện cấu trúc code mà không làm thay đổi hành vi quan sát được của hệ thống.

| Kỹ thuật | Mục đích |
|--------|--------|
| Extract Method | Tách method nhỏ hơn |
| Extract Class | Tách trách nhiệm thành class riêng |
| Extract Interface | Tạo abstraction |
| Inline Method | Loại bỏ method trung gian không cần thiết |
| Move Method | Di chuyển method đến class phù hợp |
| Move Field | Di chuyển thuộc tính |
| Rename Method | Cải thiện tên method |
| Replace Conditional with Polymorphism | Thay điều kiện bằng đa hình khi phù hợp |
| Replace Magic Number | Thay số cố định bằng hằng số có ý nghĩa |
| Introduce Parameter Object | Gom nhóm tham số liên quan |
| Encapsulate Field | Đóng gói thuộc tính |
| Decompose Conditional | Đơn giản hóa điều kiện phức tạp |

Các Code Smell cần nhận diện\:

- God Class
- Long Method
- Large Class
- Long Parameter List
- Feature Envy
- Shotgun Surgery
- Primitive Obsession
- Data Clumps
- Circular Dependency
- Dead Code
- Duplicated Code
- Tight Coupling
- Anemic Domain Model trong mô hình nghiệp vụ cần hành vi phong phú
````
