---
lesson: hld/scale-and-performance/scalability/bottlenecks
---

# Bài tập — Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Chuỗi xử lý: load balancer 20.000 req/s → ứng dụng 6 × 400 req/s → database 3.000 req/s → dịch vụ gửi SMS 1.000 req/s. Throughput tối đa của hệ thống là bao nhiêu?
- A. 20.000 · B. 3.000 · C. 2.400 · **D. 1.000**

> Đáp án D: `min(20.000; 2.400; 3.000; 1.000) = 1.000`. A là số lớn nhất, không có nghĩa gì; B là database nhưng không phải tầng nhỏ nhất; C là tầng ứng dụng (6 × 400 = 2.400), cũng lớn hơn dịch vụ SMS. Nút cổ chai là tầng nhỏ nhất trên đường đi của *mọi* yêu cầu.

**Câu 2** (Mục tiêu 2) — Công cụ báo CPU của 10 server ứng dụng chỉ 25%, nhưng người dùng vẫn thấy trang chậm và có timeout. Việc nào hợp lý nhất để làm **trước**?
- A. Thêm 10 server nữa · B. Kết luận "do mạng" · **C. Kiểm tra utilization, saturation, errors của các tài nguyên khác mà ứng dụng phụ thuộc (database, connection pool, dịch vụ ngoài)** · D. Nâng CPU mỗi server

> Đáp án C. A và D làm tầng ứng dụng dư sức hơn, trong khi CPU thấp là dấu hiệu nó đang chờ thứ khác. B là kết luận không có bằng chứng.

**Câu 3** (Mục tiêu 3) — Sau khi bạn nâng sức chứa của nút cổ chai hiện tại, điều gì gần như chắc chắn xảy ra?
- A. Hệ thống không còn nút cổ chai · **B. Tầng chật nhất kế tiếp trở thành nút cổ chai (và có thể bị quá tải thật nếu trước đó nó được che chắn)** · C. Throughput tăng gấp đôi · D. Latency giảm đúng bằng tỉ lệ nâng sức chứa

> Đáp án B. Luôn có tầng nhỏ nhất (A sai); mức tăng throughput bị chặn bởi tầng kế tiếp (C sai); throughput và latency là hai chỉ số khác nhau (D sai).

**Câu 4** (Mục tiêu 4) — Xếp thứ tự cân nhắc theo thứ bậc tối ưu tài nguyên (resource optimization): (1) thêm replica đọc, (2) cache kết quả, (3) loại truy vấn thừa, (4) thêm index.
> Gợi ý: (3) bớt việc → (2) dùng lại → (4) làm rẻ hơn → (1) thêm sức. Có thể đổi chỗ (2) và (4) tuỳ chi phí và rủi ro dữ liệu cũ; điều quan trọng là "thêm sức" đứng cuối trừ khi đang sự cố.

**Câu 5** (Mục tiêu 5) — Một hệ thống có 5% công việc tuần tự. Tăng tốc tối đa là bao nhiêu, và với 20 server thì gần bao nhiêu?
> Đáp án: trần `1 ÷ 0,05 = 20` lần. Với N = 20: `1 ÷ (0,05 + 0,95 ÷ 20) = 1 ÷ 0,0975 ≈ 10,3` lần, nghĩa là 20 server chỉ được khoảng một nửa trần, hiệu suất ≈ 51%.

**Câu 6** (Mục tiêu 5) — Đúng hay sai: "Theo USL, thêm node không bao giờ làm throughput giảm, chỉ làm lợi ích nhỏ dần." Giải thích.
> Đáp án: **Sai.** Đó là kết luận của Amdahl (κ = 0). USL có thêm số hạng chi phí phối hợp κ; khi κ > 0 throughput đạt đỉnh tại `N* = √((1 − σ) ÷ κ)` rồi giảm.

## Thảo luận / tình huống

**Tình huống 1 — "Trước hay sau sự cố":** Đang 12:05, khuyến mãi bắt đầu, database chạm 100% CPU và đơn bị lỗi. Đội A muốn thêm 10 replica ngay (bậc "thêm sức"), đội B muốn sửa truy vấn N+1 (bậc "bớt việc") và nói "đừng mua gì thêm". Bạn quyết định thế nào, và tuyên bố nào bạn cần số liệu để xác nhận trước?

*Gợi ý cho người giảng:* tách hai thời điểm. Lúc đang sự cố, thêm sức (hoặc giới hạn tải) là cầm máu, chấp nhận đắt hơn. Ngay sau đó phải sửa gốc (bớt việc) rồi đo lại và thu nhỏ phần thêm sức nếu dư. Đáng hỏi: replica có giúp không nếu phần lớn tải là *ghi*? (xem bài 3: replica không tăng sức chứa ghi.) Số liệu cần: tỉ lệ đọc/ghi, truy vấn nào chiếm thời gian, replication lag.

**Tình huống 2 — "Nút che nút":** Đội nâng hạn mức cổng thanh toán từ 800 lên 1.600 và ngay hôm sau database sập lúc cao điểm, dù trước đó chưa sập lần nào. Giải thích vì sao đây là hệ quả dự đoán được, và đội nên đã làm gì trước khi nâng hạn mức.

*Gợi ý cho người giảng:* cổng thanh toán che giới hạn thật của database: nhờ backpressure, database chưa bao giờ phải nhận quá ~800 đơn/giây, nên khi mở van dòng chảy tăng lên tới sức chứa 1.200 của nó (và retry có thể đẩy tải cao hơn). Trước khi mở van: kiểm tra sức chứa tầng kế tiếp (1.200), có giới hạn tốc độ hoặc hàng đợi đệm ở giữa (module `rate-limiting`, bài 2), và nâng theo bước có đo lại.

## Thực hành

**Bài làm tại nhà (45–60 phút).** Cho chuỗi xử lý của một dịch vụ đặt vé: load balancer 30.000 req/s → ứng dụng (5 server × 600 req/s) → cache (hit ratio 80%) → database 2.500 req/s → cổng email xác nhận 600 req/s. Nhu cầu đỉnh 1.800 đặt vé/giây; mục tiêu chạy tối đa 70%; bỏ qua sức chứa của chính cache (coi như không phải nút chặn); giả định mỗi đặt vé đều gọi cổng email và 20% yêu cầu (cache miss) mới đụng database.

1. Tính sức chứa hiệu dụng của từng tầng **tính theo đặt vé/giây** (gợi ý: database nhận 20% tải nên sức chứa hiệu dụng = 2.500 ÷ 0,2) rồi chỉ ra nút cổ chai và utilization từng tầng khi hệ thống chạy ở throughput thực.
2. Lập bảng "sửa từng nút" giống `fig-walk`: mỗi bước sửa một nút cổ chai (bạn chọn cách sửa và nêu thuộc bậc nào trong thứ bậc tối ưu), ghi sức chứa hệ thống mới và nút kế tiếp, dừng khi đạt `1.800 ÷ 0,7 ≈ 2.571`.
3. Phần tuần tự: nếu 8% công việc mỗi đặt vé là bước giữ chỗ trên cùng một dòng dữ liệu, hãy tính speedup tối đa của tầng ứng dụng và speedup khi tăng từ 5 lên 20 server (theo Amdahl). Có đáng thêm server không?
4. Nêu hai số liệu bạn sẽ đo để xác nhận mô hình ở các bước 1–3 (không tin con số giả định).

*Tiêu chí tự chấm:* (a) tính đúng min và utilization (kể cả hệ số 20% cho database); (b) mỗi bước sửa có nêu bậc tối ưu và nút kế tiếp; (c) đạt mục tiêu có headroom chứ không dừng ở "vừa đủ"; (d) bước 3 nhận ra trần `1 ÷ 0,08 = 12,5` và hiệu suất giảm khi N lớn; (e) có ít nhất một số liệu độ phân giải ngắn hoặc p99 và một số liệu về hàng chờ trong phần "đo gì".

*Đáp án tham khảo (để người chấm đối chiếu):* hiệu dụng — LB 30.000; ứng dụng 3.000; database 12.500 (2.500 ÷ 0,2); cổng email 600 → nút cổ chai là **cổng email (600)**. Hệ thống đạt khoảng 600 đặt vé/giây dù nhu cầu 1.800. Amdahl s = 0,08: N = 5 → `1 ÷ (0,08 + 0,92 ÷ 5) = 1 ÷ 0,264 ≈ 3,79`; N = 20 → `1 ÷ (0,08 + 0,046) ≈ 7,94`; trần 12,5; hiệu suất 76% → 40%.
