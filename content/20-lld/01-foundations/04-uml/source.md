# Nguồn tham chiếu — UML – Unified Modeling Language

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 973–993

````markdown
## 4. UML – Unified Modeling Language

Học cách biểu diễn thiết kế phần mềm thông qua sơ đồ.

| Sơ đồ | Mục đích | Ưu tiên |
|--------|--------|--------|
| Class Diagram | Mô tả class và quan hệ | Rất cao |
| Sequence Diagram | Mô tả trình tự tương tác | Rất cao |
| State Diagram | Mô tả trạng thái đối tượng | Rất cao |
| Activity Diagram | Mô tả luồng xử lý | Cao |
| Use Case Diagram | Mô tả chức năng và tác nhân | Cao |
| Component Diagram | Mô tả các thành phần phần mềm | Trung bình |
| Object Diagram | Mô tả đối tượng tại một thời điểm | Trung bình |
| Package Diagram | Mô tả tổ chức package | Trung bình |
| Communication Diagram | Mô tả tương tác giữa đối tượng | Trung bình |

Ví dụ Class Diagram của hệ thống thanh toán\:

PaymentService phụ thuộc vào interface, cho phép bổ sung phương thức thanh toán mà không thay đổi logic điều phối chính.

Cần học thêm các ký hiệu UML: Association, Aggregation, Composition, Generalization, Realization, Dependency, Multiplicity (1–1, 1–N, N–N).
````
