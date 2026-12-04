# Nguồn tham chiếu — Enterprise Application Patterns

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1043–1063

````markdown
## 8. Enterprise Application Patterns

Các mẫu thiết kế thường gặp trong hệ thống Backend và ứng dụng doanh nghiệp.

| Pattern | Mục đích |
|--------|--------|
| Repository Pattern | Trừu tượng hóa truy cập dữ liệu |
| Unit of Work | Quản lý các thay đổi trong một đơn vị công việc |
| Data Mapper | Ánh xạ giữa đối tượng và dữ liệu lưu trữ |
| Active Record | Đối tượng kết hợp dữ liệu và thao tác lưu trữ |
| DAO | Đóng gói truy cập dữ liệu |
| DTO | Truyền dữ liệu giữa các lớp |
| Service Layer | Cung cấp các thao tác của ứng dụng |
| Domain Model | Biểu diễn mô hình nghiệp vụ |
| Transaction Script | Tổ chức logic theo từng nghiệp vụ |
| Table Data Gateway | Truy cập dữ liệu theo bảng |
| Identity Map | Quản lý đối tượng đã được tải |
| Specification Pattern | Đóng gói điều kiện nghiệp vụ |
| Dependency Injection | Cung cấp dependency từ bên ngoài |
| Inversion of Control | Đảo ngược quyền kiểm soát |
| Lazy Loading | Tải dữ liệu khi cần thiết |
````
