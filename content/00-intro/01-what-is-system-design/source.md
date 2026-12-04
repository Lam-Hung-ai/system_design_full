# Nguồn tham chiếu — System Design là gì? HLD và LLD

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

## System-Design_roadmap.md · dòng 13–41

````markdown
# System Design là gì? Lộ trình học từ cơ bản đến nâng cao

**System Design (thiết kế hệ thống)** là quá trình thiết kế kiến trúc, thành phần, cơ sở dữ liệu, cách giao tiếp và luồng xử lý của một hệ thống phần mềm nhằm đáp ứng các yêu cầu nghiệp vụ và kỹ thuật.

Nếu Coding tập trung vào việc viết code để giải quyết một bài toán, thì System Design tập trung vào việc làm thế nào để nhiều thành phần phần mềm phối hợp với nhau, hoạt động ổn định và có khả năng mở rộng.

Ví dụ, khi xây dựng một ứng dụng đặt xe\:

- Làm sao xử lý 100.000 người dùng đồng thời?
- Làm sao cập nhật vị trí tài xế theo thời gian thực?
- Làm sao tránh hai khách hàng đặt cùng một xe?
- Nếu một server bị lỗi thì hệ thống có tiếp tục hoạt động không?
- Làm sao tối ưu chi phí vận hành?

Đó là những bài toán của System Design.

## 1. Tổng quan kiến trúc hệ thống

Ví dụ kiến trúc hệ thống phân tán sử dụng Microservices. Không phải hệ thống nào cũng cần đầy đủ các thành phần này.

System Design thường được chia thành hai cấp độ\:

| Tiêu chí | HLD | LLD |
|--------|--------|--------|
| Tên đầy đủ | High-Level Design | Low-Level Design |
| Phạm vi | Kiến trúc tổng thể | Thiết kế chi tiết |
| Tập trung | Server, database, service | Class, interface, method |
| Kiến thức | Distributed Systems | OOP, SOLID, Design Patterns |
| Ví dụ | Thiết kế hệ thống đặt xe | Thiết kế class Booking |
````

## System-Design_roadmap.md · dòng 923–925

````markdown
Nếu High-Level Design trả lời câu hỏi **hệ thống gồm những thành phần nào và chúng giao tiếp ra sao**, thì Low-Level Design trả lời câu hỏi **bên trong từng thành phần sẽ được thiết kế và lập trình như thế nào**\.

HLD thiết kế các Service; LLD thiết kế chi tiết các Class, Interface và Logic bên trong Service.
````

## System-Design_roadmap.md · dòng 1503–1519

````markdown
# 25. Tổng hợp so sánh HLD và LLD

| Tiêu chí | High-Level Design | Low-Level Design |
|--------|--------|--------|
| Phạm vi | Toàn hệ thống | Bên trong ứng dụng |
| Đơn vị thiết kế | Service, Server, Database | Class, Object, Interface |
| Mục tiêu | Scalability, Reliability | Maintainability, Extensibility |
| Nguyên lý | CAP, PACELC, Distributed Systems | OOP, SOLID, DRY, KISS |
| Kiến trúc | Microservices, Event-Driven | Clean, Onion, Hexagonal |
| Design Patterns | Saga, Circuit Breaker, Outbox | Strategy, Factory, Observer |
| Dữ liệu | Replication, Sharding | Entity, ORM, Repository |
| Giao tiếp | gRPC, HTTP, Message Queue | Interface, Method, DTO |
| Sơ đồ | System Context, Container Diagram | Class, Sequence, State Diagram |
| Hiệu năng | Scaling, Caching, Load Balancing | Algorithm, Memory, Concurrency |
| Kiểm thử | Load Test, Chaos Test | Unit Test, Integration Test |
| Bảo mật | Network, IAM, WAF | Authentication, Validation, Access Control |
| Kết quả | Kiến trúc tổng thể hệ thống | Bản thiết kế chi tiết để triển khai code |
````
