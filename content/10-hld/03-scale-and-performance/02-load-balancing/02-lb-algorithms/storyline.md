---
lesson: hld/scale-and-performance/load-balancing/lb-algorithms
---

# Storyline — Chọn server nào: các thuật toán cân bằng tải

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | LB chia đều số request mà hai server vẫn chạm 100% | đều số request ≠ đều tải | — | lb-layers |
| 2 | problem | Ba cách ngây thơ đều hỏng; câu hỏi thật: LB dựa vào thông tin gì | thông tin và chi phí | — | — |
| 3 | analogy | LB = nhân viên dẫn khách vào quầy thu ngân | mỗi thuật toán là một cách dẫn | — | — |
| 4 | terms | Năm thuật ngữ nền | — | — | — |
| 5 | figure | Sáu cơ chế = ba nhóm thông tin LB dùng | bản đồ thuật toán | fig-map (bảng) | terms |
| 6 | example | Chín request qua Round Robin: request nặng trúng cùng một server (18/3/3 giây) | RR đếm request, không đo công việc | ex-rr | fig-map |
| 7 | example | Weighted RR cho server 150/150/300 ở tải 450 và 540 | trọng số | ex-wrr | beat 6 |
| 8 | checkpoint | Tính mức sử dụng với RR và WRR | — | — | beat 7 |
| 9 | example | Cùng chuỗi chín request qua Least Connections: 12/8/4 giây | LC đếm kết nối đang mở | ex-lc | beat 6 |
| 10 | checkpoint | Chạy tay RR và LC cho chuỗi mới | — | — | beat 6, 9 |
| 11 | example | Server mới 0 kết nối bị dồn; slow start | cách hỏng của LC | ex-lc-new | beat 9 |
| 12 | aside | Power of two choices | giảm dồn khi nhiều LB | — | beat 11 |
| 13 | example | Least Response Time và server trả lỗi nhanh | hố đen | ex-lrt | beat 9 |
| 14 | checkpoint | Vì sao server lỗi hút traffic và cách chặn | — | — | beat 13 |
| 15 | figure | IP Hash mod N: từ 3 lên 4 server, 9/12 khách đổi server | xáo trộn khi đổi N | fig-remap (bảng) | beat 5 |
| 16 | example | NAT: 2.000 người một IP vào một server | hash theo IP lệch | ex-nat | beat 15 |
| 17 | figure | Sticky bằng cookie: lần đầu LB chọn, lần sau cookie quyết định | ghim bằng cookie cần L7 | fig-sticky | lb-layers, beat 15 |
| 18 | steps | Cách dùng sticky ít gây hại | điều kiện dùng sticky | — | beat 17 |
| 19 | checkpoint | Xếp sáu cơ chế vào ba nhóm; cái nào cần L7 | — | — | beat 5–18 |
| 20 | compare | Sáu cơ chế trên năm tiêu chí | — | bảng | beat 5–18 |
| 21 | tradeoff | Đánh đổi chính của từng nhóm | — | — | beat 20 |
| 22 | decision | Hỏi theo thứ tự để chọn thuật toán và sticky | — | bảng quyết định | beat 20–21 |
| 23 | failure | Mỗi cơ chế hỏng kiểu nào và giảm thiểu | thông tin sai thì chọn sai | bảng | beat 20 |
| 24 | interactive | Mô phỏng phân bố tải theo thuật toán | — | calc-lb-sim | beat 6–13 |
| 25 | example | Quay lại cửa hàng: chọn cho từng loại lưu lượng | — | bảng | beat 22–23 |
| 26 | checkpoint | Chọn thuật toán và sticky cho ba kịch bản | — | — | beat 22–25 |
| 27 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 28 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng một sự cố khó hiểu — LB chia "đều tuyệt đối" mà vẫn có hai server chạm trần — để học viên cảm thấy "đều số request" chưa phải "đều tải". Ba cách ngây thơ đặt câu hỏi *LB nên biết gì*; bản đồ ba nhóm thông tin (theo cấu hình, theo số đo thực tế, định danh) là xương sống để học viên không phải nhớ sáu thuật toán rời rạc. Đi theo đúng thứ tự nhóm: theo cấu hình trước (Round Robin rồi Weighted, vì Weighted giải đúng sự cố mở đầu), rồi theo số đo thực tế (Least Connections, Least Response Time), rồi định danh (IP Hash, sticky). Chuỗi chín request chạy tay xuất hiện hai lần — qua Round Robin rồi qua Least Connections — để so sánh trên *cùng* dữ liệu; ví dụ thứ hai nhắc lại bảng để học viên không phải lật lại. Hai thuật toán động mỗi cái có một cách hỏng đặc trưng (server mới bị dồn; hố đen) — thông điệp: thông tin động cũng có thể sai. Sticky nối lại với bài lb-layers (ghim bằng cookie cần L7) và với scaling-the-app (vì sao nên tránh). Nửa sau là công cụ ra quyết định rồi khép vòng bằng cửa hàng ban đầu. Chỗ dễ lạc: lẫn Weighted Round Robin (tĩnh) với Least Connections (động) — checkpoint xếp nhóm ở beat 19 kiểm tra đúng chỗ này.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-map | table | Sáu cơ chế chỉ là ba cách trả lời câu hỏi "LB biết gì về server và khách" | bảng markdown | Bảng ba nhóm: theo cấu hình, theo số đo thực tế, theo danh tính khách; mỗi nhóm liệt kê thuật toán |
| fig-remap | table | IP Hash theo mod N: từ 3 lên 4 server, 9 trong 12 khách đổi server | bảng markdown | Bảng 12 giá trị hash với server khi N bằng 3 và 4, đánh dấu ô đổi |
| fig-sticky | sequence | Ghim bằng cookie: lần đầu LB chọn và gắn cookie, các lần sau cookie quyết định | mermaid sequence | Khách gửi request đầu, LB chọn server 2 và gắn cookie; request sau mang cookie tới đúng server 2 |
