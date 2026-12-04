---
lesson: hld/scale-and-performance/scalability/scale-up-vs-out
---

# Storyline — Scale up hay scale out: hai hướng mở rộng cơ bản

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Khuyến mãi 12:00 đẩy tải lên 3.000 req/s, gấp 6 lần sức chứa một máy | tải vượt sức chứa | — | throughput |
| 2 | problem | Chờ thì hàng đợi phình ra; mua máy to nhất thì có trần, đắt, một điểm hỏng | cả hai phản xạ đều hỏng | bảng nhỏ hàng đợi | — |
| 3 | analogy | Một bếp khổng lồ ↔ nhiều bếp nhỏ giống nhau | hai hướng | — | — |
| 4 | terms | Sức chứa, scale up, scale out, load balancer, N+1 | — | — | — |
| 5 | figure | Hai hướng cùng bố cục: một máy to ↔ nhiều máy sau load balancer | hai sơ đồ | fig-two-ways | terms |
| 6 | example | Tính số máy cho 3.000 req/s có dự phòng N+1: 7 máy nhỏ ↔ 2 máy lớn | N+1 | ex-n-plus-1 | beat 5 |
| 7 | figure | Bảng so sánh số máy, chi phí, độ sử dụng, phần mất khi hỏng một máy | granularity | fig-nplus1 | beat 6 |
| 8 | interactive | Kéo tải đỉnh và số máy hỏng chịu được, xem số máy/chi phí/độ sử dụng | quy luật | calc-capacity | beat 6–7 |
| 9 | checkpoint | Tính lại với tải đỉnh khác | — | — | beat 6–8 |
| 10 | figure | Một request vẫn mất 40 ms dù có 1 hay 6 máy; chỉ khi quá tải mới khác | sức chứa ≠ tốc độ | fig-capacity-latency | beat 6 |
| 11 | checkpoint | Dự đoán: thêm máy khi chưa quá tải thì latency đổi không | — | — | beat 10 |
| 12 | compare | Scale up ↔ scale out theo 6 tiêu chí | — | bảng | beat 5–10 |
| 13 | failure | Mỗi hướng hỏng kiểu nào; điểm hỏng đơn mới của scale out | điểm hỏng mới | bảng | beat 12 |
| 14 | concept | Shared Nothing: các nút không dùng chung bộ nhớ/đĩa; thêm nút không cần phối hợp | không dùng chung | — | beat 5 |
| 15 | figure | Dùng chung một kho thì kho là cổ chai; không dùng chung thì mỗi nút tự lo | hai sơ đồ | fig-shared-nothing | beat 14 |
| 16 | tradeoff | Cái giá của Shared Nothing: dữ liệu phải được đặt ở đâu đó | vị trí dữ liệu | — | beat 15 |
| 17 | checkpoint | Bắt lỗi: thiết kế "scale out" nhưng mọi máy dùng chung một kho | — | — | beat 14–16 |
| 18 | concept | Scale Cube: nhân bản (X), tách chức năng (Y), tách dữ liệu (Z) | ba trục | — | beat 5, 14 |
| 19 | figure | Ba trục cùng một ứng dụng đặt món | trực quan ba trục | fig-scale-cube | beat 18 |
| 20 | figure | Bảng: trục nào ↔ chia gì ↔ cái giá ↔ học ở đâu | bản đồ khoá học | fig-axis-map | beat 19 |
| 21 | checkpoint | Phân loại bốn thay đổi vào X/Y/Z/không trục | — | — | beat 18–20 |
| 22 | decision | Hỏi theo thứ tự để chọn hướng | — | bảng | beat 12–20 |
| 23 | example | Tải tăng gấp 10 lần: scale up hết đường, scale out cần 61 máy và lộ cổ chai mới | cổ chai tiếp theo | ex-growth | beat 22 |
| 24 | checkpoint | Chọn hướng cho ba tình huống | — | — | beat 22–23 |
| 25 | pitfall | Bốn hiểu lầm | — | — | toàn bài |
| 26 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng một sự cố có số (3.000 so với 500) để "mở rộng" là việc phải làm ngay chứ không phải khái niệm. Bài chặn hai phản xạ — chờ và mua máy to nhất — để câu hỏi "đổi lấy gì?" hiện ra. Phép ví dụ bếp cho trực giác trước khi có tên gọi; sau đó mọi thứ được **tính** (beat 6–9) vì học viên chỉ tin lựa chọn khi tự tính lại được số máy và chi phí. Beat 10 tách *sức chứa* khỏi *tốc độ một request* — hiểu lầm lớn nhất, nên có hình riêng và checkpoint riêng. Phần Shared Nothing và Scale Cube (beat 14–21) chuyển từ "mấy máy" sang "máy nào được dùng chung cái gì" và "mở rộng theo trục nào", đóng vai bản đồ cho ba bài sau. Beat 23 quay lại tình huống đầu và cố ý để lộ cổ chai mới (database, load balancer) làm cầu nối sang bài 02–04. Chỗ dễ lạc: beat 14–21 là phần trừu tượng nhất; giữ bằng việc luôn vẽ lại *cùng ứng dụng đặt món* và nêu một ví dụ cụ thể cho từng trục.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-two-ways | architecture | Cùng một tải, hai cách mở rộng: một máy lớn hoặc nhiều máy nhỏ sau load balancer | mermaid flowchart, hai nhóm cùng bố cục | Hai sơ đồ: bên trái người dùng đến một máy lớn; bên phải người dùng đến load balancer rồi sáu máy nhỏ |
| fig-nplus1 | table | Cùng đỉnh 3.000 req/s và chịu được một máy hỏng, scale out cần ít chi phí hơn và mất ít sức chứa hơn khi hỏng | bảng markdown | Bảng so sánh số máy, chi phí, độ sử dụng và sức chứa mất khi một máy hỏng |
| fig-capacity-latency | table | Thêm máy chỉ giảm thời gian một request khi hệ thống đang quá tải | bảng markdown | Bảng thời gian một request ở ba mức tải với một máy và sáu máy |
| fig-shared-nothing | architecture | Dùng chung một kho thì kho là cổ chai; không dùng chung thì mỗi nút tự lo phần của mình | mermaid flowchart, hai nhóm | Bên trái ba máy cùng nối vào một kho; bên phải ba máy mỗi máy có kho riêng |
| fig-scale-cube | architecture | Ba cách mở rộng khác nhau: nhân bản, tách theo chức năng, tách theo dữ liệu | mermaid flowchart, ba nhóm | Ba sơ đồ: trục X nhiều bản sao sau load balancer; trục Y các dịch vụ thực đơn, đơn hàng, thanh toán; trục Z hai nhóm dữ liệu theo nhà hàng |
| fig-axis-map | table | Mỗi trục chia thứ khác nhau, trả giá khác nhau và được dạy ở một chỗ riêng | bảng markdown | Bảng ba hàng X, Y, Z với cột chia gì, cái giá, học ở đâu |
