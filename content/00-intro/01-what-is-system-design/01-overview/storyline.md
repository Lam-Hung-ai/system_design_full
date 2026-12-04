---
lesson: intro/what-is-system-design/overview
---

# Storyline — System Design là gì? HLD và LLD

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Code đúng từng hàm nhưng app đặt xe vẫn hỏng ba kiểu khác nhau lúc ra mắt | có lỗi không nằm trong hàm nào | — | biết viết code |
| 2 | problem | Ba phản xạ (code nhanh hơn, máy to hơn, nhiều bản sao) mỗi cái hỏng một kiểu | cần một mức nghĩ khác | — | — |
| 3 | analogy | Viết code = nấu một món; thiết kế hệ thống = vận hành nhà hàng | HLD/LLD ≈ mặt bằng và công thức | — | — |
| 4 | terms | Bảy thuật ngữ nền, đúng thứ tự dùng | — | — | — |
| 5 | concept | System Design = thiết kế sự phối hợp giữa các thành phần; ba triệu chứng → ba câu hỏi → ba thuộc tính | định nghĩa System Design | bảng triệu chứng–câu hỏi–thuộc tính | beat 1–4 |
| 6 | example | 20.000 tài xế × 1 lần/5 giây = 4.000 ghi/giây — con số không nằm trong hàm nào | quy mô sinh ra quyết định | ex-load | beat 5 |
| 7 | checkpoint | Nhận ra câu hỏi nào nằm ngoài một hàm | — | — | beat 5–6 |
| 8 | figure | HLD nhìn từ xa: hộp là service/kho dữ liệu, mũi tên là giao tiếp | HLD | fig-hld-view | beat 5 |
| 9 | figure | LLD phóng to vào một hộp: class, interface, quan hệ | LLD | fig-lld-view | fig-hld-view |
| 10 | figure | HLD và LLD khác nhau ở phạm vi, đơn vị, mục tiêu, sơ đồ, kiểm thử | hai mục tiêu (scalability/reliability vs maintainability/extensibility) | fig-compare (bảng) | beat 8–9 |
| 11 | example | Cùng yêu cầu "không giao một xe cho hai khách" được giải ở hai độ cao | một yêu cầu, hai mức lời giải | ex-same-requirement | beat 10 |
| 12 | decision | Bảng hỏi theo thứ tự để biết một câu hỏi là HLD hay LLD | — | bảng quyết định | beat 10–11 |
| 13 | checkpoint | Phân loại câu hỏi HLD/LLD; vì sao lời giải đúng ở một mức không thay được mức kia | — | — | beat 10–12 |
| 14 | tradeoff | Thiết kế bao nhiêu là đủ: quyết định khó đảo ngược đáng nghĩ kỹ hơn | thiết kế vừa đủ | — | beat 5 |
| 15 | failure | Hai kiểu hỏng: bỏ qua thiết kế và thiết kế quá tay | — | — | beat 14 |
| 16 | checkpoint | Nhận ra một đề xuất thiết kế quá tay | — | — | beat 14–15 |
| 17 | pitfall | Ba hiểu lầm thường gặp | — | — | toàn bài |
| 18 | takeaway | Ba ý cần nhớ + bản đồ khoá học | — | bảng bản đồ khoá học | — |

## Luồng dẫn dắt

Mở bằng ngày ra mắt của một app đặt xe: code từng hàm đều đúng mà vẫn hỏng — học viên phải *cảm thấy* rằng "đúng từng hàm" chưa đủ (beat 1–2). Sau khi ba phản xạ ngây thơ bị chặn, ví dụ nhà hàng cho trực giác về hai độ cao nhìn (3). Beat 5–6 gọi tên System Design từ chính ba triệu chứng vừa gặp và cho một con số cụ thể để thấy quy mô buộc ta phải quyết định (4.000 ghi/giây không nằm trong hàm nào). Sau đó tách hai độ cao: HLD (8), LLD (9), rồi so sánh (10) và cho học viên *tự thấy* khác biệt bằng cùng một yêu cầu giải hai lần (11). Chỗ dễ lạc là bảng so sánh dài — giữ nó ở sau khi đã có hai hình, để mỗi dòng của bảng gắn vào thứ học viên đã nhìn. Cuối bài cân đối lại bằng `tradeoff`/`failure` (khi nào *không* cần) để học viên không rời bài với ấn tượng "thiết kế càng nhiều càng tốt".

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-hld-view | architecture | HLD là bản đồ nhìn từ xa: chỉ có service, kho dữ liệu và đường giao tiếp, không có class | mermaid flowchart, ~6 hộp | Hai app (khách, tài xế) đi qua một cổng vào tới dịch vụ đặt xe và dịch vụ vị trí; đặt xe ghi vào DB đặt xe và báo cho dịch vụ thông báo; vị trí ghi vào một kho nhanh |
| fig-lld-view | graph | LLD phóng to vào *một* hộp (dịch vụ đặt xe) và thấy class, interface, quan hệ | mermaid classDiagram, 4 class | Bốn lớp: BookingService dùng giao diện DriverRepository và tạo Booking; Booking giữ chỗ một Driver |
| fig-compare | table | Hai độ cao có đơn vị thiết kế, mục tiêu và cách kiểm thử khác nhau | bảng 7 dòng × 2 cột | Bảng so sánh HLD và LLD theo phạm vi, đơn vị, câu hỏi, mục tiêu, kiến thức nền, sơ đồ, kiểm thử |
| fig-map | table | Khoá học đặt HLD và LLD ở đâu (bản đồ track) | bảng | Bảng ánh xạ từng mức thiết kế sang track học và track bài toán thực hành |
