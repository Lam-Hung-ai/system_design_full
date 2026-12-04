# Nguồn tham chiếu — Software Testing & Testable Design

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

> Khái niệm có dấu `+` trong README là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`).

## System-Design_roadmap.md · dòng 1356–1382

````markdown
## 19. Software Testing &amp; Testable Design

LLD tốt phải đảm bảo code có thể kiểm thử dễ dàng.

[sơ đồ SVG gốc → assets/testing-pyramid.svg]

Testing Pyramid – mô hình tham khảo để cân bằng các loại kiểm thử.

| Nhóm | Nội dung cần học |
|--------|--------|
| Unit Testing | Kiểm thử đơn vị |
| Integration Testing | Kiểm thử tích hợp |
| End-to-End Testing | Kiểm thử toàn bộ luồng |
| Contract Testing | Kiểm thử hợp đồng giao tiếp |
| TDD | Test-Driven Development |
| BDD | Behavior-Driven Development |
| Test Doubles | Mock, Stub, Fake, Spy, Dummy |
| Test Structure | Arrange, Act, Assert |
| Test Coverage | Statement, Branch Coverage |
| Test Data | Test Fixture, Test Data Builder |
| Testability | Dependency Injection, Loose Coupling |
| Advanced Testing | Property-based Testing, Mutation Testing |
| Regression Testing | Kiểm thử hồi quy |

Công nghệ: xUnit, NUnit, Moq, JUnit, Mockito, pytest, Jest.
````
