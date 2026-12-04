---
lesson: hld/scale-and-performance/scalability/bottlenecks
---

# Storyline — Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Nhân đôi server mà số đơn hoàn tất vẫn 800/giây, tiền gấp đôi, CPU chỉ 20% | tăng tài nguyên có thể vô tác dụng | — | scale out (bài 1–2) |
| 2 | problem | Ba cách ngây thơ (thêm server theo cảm tính, tối ưu mọi thứ, thêm đến hết lỗi) đều hỏng; câu hỏi thật là "tầng nào đang chặn?" | câu hỏi "chặn ở đâu" | — | — |
| 3 | analogy | Quán ăn: bốn đầu bếp, một máy quẹt thẻ | cả dây chuyền chạy theo mắt xích chậm nhất | — | — |
| 4 | terms | Thuật ngữ nền: bottleneck, capacity, utilization, saturation, errors, headroom | — | — | — |
| 5 | concept | Throughput của chuỗi = sức chứa tầng nhỏ nhất | công thức min | fig-chain | terms |
| 6 | figure | Chuỗi bốn tầng với sức chứa; tầng nhỏ nhất là nút cổ chai | đọc chuỗi bằng mắt | fig-chain (flow) | beat 5 |
| 7 | example | Tính utilization từng tầng: app 40%, DB 67%, cổng thanh toán 100% | utilization = lưu lượng thực / sức chứa | ex-chain | fig-chain |
| 8 | checkpoint | Nhân đôi app thì throughput bao nhiêu? | — | — | beat 5–7 |
| 9 | steps | USE: với mỗi tài nguyên hỏi utilization, saturation, errors | saturation (hàng chờ) khác utilization | fig-use (bảng) | beat 7 |
| 10 | figure | Bảng USE điền số cho bốn tầng: chỉ cổng thanh toán vừa 100% vừa có hàng chờ và lỗi | CPU thấp vẫn có thể là nút chặn | fig-use | beat 9 |
| 11 | steps | Vòng lặp đo → tìm → sửa chỗ rẻ nhất → đo lại | nút cổ chai dời chỗ | fig-loop (flow) | beat 10 |
| 12 | example | Đi qua bốn lần sửa: cổng thanh toán → DB → cổng thanh toán → app | mỗi lần sửa lộ nút kế tiếp | ex-walk, fig-walk (bảng) | beat 11 |
| 13 | interactive | Nhập sức chứa các tầng → nút cổ chai, nút kế tiếp, utilization | — | calc-chain | beat 12 |
| 14 | checkpoint | Sau khi tăng quota cổng thanh toán lên 1.600, nút chặn là gì? | — | — | beat 12 |
| 15 | compare | Thứ bậc Resource Optimization: bớt việc > dùng lại > làm rẻ hơn > thêm sức, áp vào bước DB | thứ bậc tối ưu | bảng | beat 12 |
| 16 | checkpoint | Chọn thứ tự cho một tình huống mới | — | — | beat 15 |
| 17 | problem | Đúng chỗ rồi mà thêm server vẫn đắt dần: đợt khuyến mãi lớn thử 8 → 64 server | lợi ích nhỏ dần | — | beat 12 |
| 18 | figure | Bảng Amdahl với phần tuần tự 10%: 8 → 4,7×; 16 → 6,4×; 64 → 8,8× kèm hiệu suất | trần 1/s | fig-amdahl (bảng) | Amdahl 1 dòng |
| 19 | figure | Thêm chi phí phối hợp (USL): throughput đạt đỉnh rồi giảm | retrograde | fig-usl (bảng) | beat 18 |
| 20 | interactive | Kéo phần tuần tự, hệ số phối hợp và số server → speedup, hiệu suất | — | calc-amdahl | beat 19 |
| 21 | checkpoint | Tính speedup khi phần tuần tự 20% với 16 server; giải thích | — | — | beat 18–20 |
| 22 | tradeoff | Dừng khi nào? Đo tốn công, headroom tốn tiền, tối ưu làm mã phức tạp | điểm dừng | — | toàn bài |
| 23 | failure | Đo sai và sửa sai kiểu nào: trung bình che đỉnh, chỉ nhìn CPU, sửa xong làm quá tải tầng sau | rủi ro khi sửa | — | beat 10–12 |
| 24 | checkpoint | Bắt lỗi trong một báo cáo "hệ thống khoẻ" | — | — | beat 23 |
| 25 | decision | Triệu chứng → tài nguyên nghi ngờ → việc làm trước | — | bảng | beat 15, 23 |
| 26 | aside | Tổng kết module: bài 1–3 là công cụ, bài này là cách chọn | — | bảng | — |
| 27 | pitfall | Bốn hiểu lầm | — | — | toàn bài |
| 28 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng sự cố mà học viên vừa được dạy ở các bài trước dễ tin ("thêm server là xong") và cho nó thất bại để câu hỏi "chặn ở đâu" hiện ra. Quán ăn một máy quẹt thẻ cho trực giác trước khi có công thức. Beat 5–8 chỉ một ý: throughput của chuỗi = tầng nhỏ nhất, bằng một con số tính tay. Beat 9–10 thêm công cụ *đo* (USE) rồi mới đến *quy trình* (beat 11–14), để học viên không bị nhồi hai thứ một lúc. Ví dụ bốn bước (beat 12) là xương sống: mỗi bước sửa một nút cổ chai, và bảng cho thấy nút kế tiếp lộ ra. Thứ bậc tối ưu (15) tách riêng vì là "sửa thế nào" chứ không phải "sửa ở đâu". Beat 17 là chỗ dễ lạc: học viên có thể nghĩ đã xong. Ta dùng một câu hỏi thật ("giờ thêm 8 → 64 server thì sao?") để dẫn sang Amdahl và USL bằng số. Beat 26 đóng module và trỏ về ba bài trước. Phần USL chỉ giữ ở mức quy luật (throughput có thể giảm), không đi vào hồi quy.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-chain | flow | Throughput của chuỗi bằng sức chứa tầng nhỏ nhất | mermaid flowchart LR, tầng nhỏ nhất tô màu khác | Bốn ô nối nhau: load balancer 50.000, ứng dụng 2.000, database 1.200, cổng thanh toán 800 đơn/s; ô cổng thanh toán được nhấn mạnh |
| fig-use | table | Chỉ cổng thanh toán vừa bị dùng hết vừa có hàng chờ và lỗi, dù CPU ứng dụng chỉ 20–40% | bảng markdown | Bảng bốn tầng, mỗi tầng ba cột sử dụng, hàng chờ, lỗi |
| fig-loop | flow | Quy trình là một vòng lặp, không phải một lần sửa | mermaid flowchart LR 4 node + mũi tên quay lại | Bốn bước đo, tìm, sửa, đo lại, mũi tên từ đo lại quay về tìm |
| fig-walk | table | Mỗi lần sửa một nút cổ chai, nút kế tiếp lộ ra và sức chứa hệ thống tăng theo bậc | bảng markdown | Bảng năm dòng từ ban đầu đến bước 4: sức chứa và nút cổ chai |
| fig-amdahl | table | Phần tuần tự đặt trần speedup và hiệu suất mỗi server giảm | bảng markdown | Bảng số server, speedup, hiệu suất cho phần tuần tự 10% |
| fig-usl | table | Có chi phí phối hợp thì thêm server quá điểm đỉnh làm throughput giảm | bảng markdown | Bảng số node, speedup theo USL, hiệu suất; đỉnh khoảng 44 node |
