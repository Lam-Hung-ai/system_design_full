# Nguồn tham chiếu — Application Architecture – Kiến trúc bên trong ứng dụng

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1124–1157

````markdown
## 11. Application Architecture – Kiến trúc bên trong ứng dụng

**Layered Architecture**

---

**Clean Architecture**

[sơ đồ SVG gốc → assets/clean-architecture.svg]

Clean Architecture hướng dependency từ bên ngoài vào trong, giúp nghiệp vụ không phụ thuộc trực tiếp vào framework và database.

Các kiến trúc cần học\:

- MVC – Model View Controller
- MVP – Model View Presenter
- MVVM – Model View ViewModel
- Layered Architecture
- N-Tier Architecture
- Clean Architecture
- Onion Architecture
- Hexagonal Architecture
- Ports and Adapters
- Vertical Slice Architecture
- Modular Architecture
- Feature-based Architecture
- Package by Layer
- Package by Feature
- Dependency Rule
- Composition Root

Một số kiến trúc thuộc cả HLD và LLD. Khi học LLD, cần tập trung vào cấu trúc module, class và hướng phụ thuộc bên trong ứng dụng.
````
