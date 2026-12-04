# Nguồn tham chiếu — Quy trình phân tích & thiết kế một hệ thống

> **Chỉ đọc.** Nguyên liệu trích nguyên văn từ roadmap gốc (do ChatGPT sinh nên có thể sai/thiếu). Nội dung chuẩn nằm ở `README.md` và các bài học; số liệu/tuyên bố phải được kiểm chứng ở `research.md` của từng bài. Đừng sửa file này.

## System-Design_roadmap.md · dòng 248–304

````markdown
# 3. Học cách phân tích và thiết kế một hệ thống

Khi nhận một bài toán System Design, bạn có thể thực hiện theo quy trình sau.

1. **Requirement Analysis**
   
   Xác định yêu cầu chức năng và phi chức năng.
2. **Capacity Estimation**
   
   Ước tính số người dùng, request/giây, dung lượng lưu trữ và băng thông.
3. **API Design**
   
   Thiết kế endpoint, request, response và mã lỗi.
4. **Database Design**
   
   Thiết kế bảng, quan hệ, index và lựa chọn database.
5. **High-Level Design**
   
   Vẽ sơ đồ kiến trúc và luồng dữ liệu.
6. **Detailed Design**
   
   Phân tích các thành phần và luồng xử lý quan trọng.
7. **Scaling &amp; Reliability**
   
   Xác định điểm nghẽn, tối ưu hiệu năng và khả năng chịu lỗi.
8. **Trade-off Analysis**
   
   Phân tích sự đánh đổi giữa chi phí, hiệu năng, độ phức tạp và độ tin cậy.

Đặc biệt, bạn cần biết tính toán Capacity Estimation thay vì thiết kế theo cảm tính.

### Ví dụ tính toán tải hệ thống

Thay đổi các thông số để xem quy mô hệ thống cần xử lý.

Người dùng hoạt động mỗi ngày (DAU)


Số request mỗi người mỗi ngày


Kích thước response trung bình (KB)


---

Request mỗi ngày

Request/giây trung bình

Request/giây cao điểm (giả định x3)

Dữ liệu response mỗi ngày

# GB

Đây là ước tính sơ bộ, chưa tính overhead mạng, lưu lượng ghi và sự biến động tải thực tế.
````

## System-Design_roadmap.md · dòng 875–905

````markdown
# Quy trình thực hiện một bài High-Level Design

```mermaid
graph TD
 A[1. Requirement Analysis] --> B[2. Capacity Estimation]
 B --> C[3. API Design]
 C --> D[4. Data Model Design]
 D --> E[5. High-Level Architecture]
 E --> F[6. Data Flow Design]
 F --> G[7. Scalability]
 G --> H[8. Reliability and Security]
 H --> I[9. Trade-off Analysis]
 I --> J[10. Final Architecture]
```

Sau khi học xong, với bất kỳ bài toán HLD nào, bạn cần trả lời được các câu hỏi\:

- Hệ thống cần những thành phần nào?
- Các thành phần giao tiếp với nhau như thế nào?
- Dữ liệu được lưu trữ và xử lý ở đâu?
- Tại sao lựa chọn kiến trúc và công nghệ này?
- Nếu lưu lượng tăng gấp 10 hoặc 100 lần thì xử lý thế nào?
- Nếu một thành phần bị lỗi thì hệ thống có tiếp tục hoạt động không?
- Làm sao đảm bảo dữ liệu nhất quán?
- Làm sao bảo mật và giám sát hệ thống?
- Chi phí xây dựng và vận hành là bao nhiêu?
- Những đánh đổi của phương án thiết kế là gì?

**Cốt lõi của High-Level Design là 5 năng lực\:** thiết kế kiến trúc, thiết kế dữ liệu, thiết kế giao tiếp, thiết kế khả năng mở rộng và thiết kế khả năng chịu lỗi.

Không cần thành thạo mọi công nghệ được liệt kê. Quan trọng nhất là hiểu nguyên lý, ưu nhược điểm, điều kiện áp dụng và khả năng kết hợp chúng để giải quyết bài toán thực tế.
````

## System-Design_roadmap.md · dòng 1461–1478

````markdown
# 23. Quy trình thực hiện một bài Low-Level Design

```mermaid
graph TD
 A[1. Requirement Analysis] --> B[2. Identify Use Cases]
 B --> C[3. Identify Entities and Objects]
 C --> D[4. Define Responsibilities]
 D --> E[5. Define Relationships]
 E --> F[6. Design Classes and Interfaces]
 F --> G[7. Apply Design Principles and Patterns]
 G --> H[8. Class and Sequence Diagram]
 H --> I[9. Implement Business Logic]
 I --> J[10. Handle Edge Cases and Concurrency]
 J --> K[11. Unit Testing]
 K --> L[12. Refactoring]
```

Khi thực hiện LLD, cần xác định được các đối tượng nghiệp vụ, trách nhiệm của từng class, quan hệ giữa các class, hợp đồng interface, hướng dependency, quy tắc nghiệp vụ và cách kiểm thử từng thành phần.
````
