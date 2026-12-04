---
lesson: hld/scale-and-performance/rate-limiting/overload-protection
---

# Bài tập — Khi quá tải: load shedding, traffic shaping và ưu tiên request

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Dịch vụ xử lý 200 request/giây, hàng đợi FIFO không giới hạn, tải vào 600 request/giây, timeout client 2 giây. Request đến lúc t giây phải chờ:
- A. t giây · **B. 2t giây** · C. 4t giây · D. không chờ vì có hàng đợi

> Đáp án B: hàng đợi dài thêm 400/giây; chờ = 400t / 200 = 2t. Request đến sau t = 1 giây sẽ chờ quá 2 giây.

**Câu 2** (Mục tiêu 1) — "Goodput" khác "throughput" ở điểm nào?
> Gợi ý: throughput đếm mọi request server xử lý; goodput chỉ đếm request xử lý xong *trước khi client bỏ chờ*. Server có thể bận 100% mà goodput bằng 0.

**Câu 3** (Mục tiêu 2) — Dịch vụ xử lý 600 request/giây, mỗi request 0,2 giây. Giới hạn số request đang xử lý hợp lý khoảng:
- A. 3 · B. 30 · **C. 120** · D. 600

> Đáp án C: 600 × 0,2 = 120 (Định luật Little). A, B nhầm đơn vị; D quên nhân thời gian xử lý.

**Câu 4** (Mục tiêu 2) — Vì sao giới hạn theo số đang xử lý chịu được backend chậm tốt hơn giới hạn theo tốc độ cố định?
> Gợi ý: backend chậm → mỗi request chiếm chỗ lâu hơn → cùng giới hạn đang xử lý thì thông lượng tự giảm (L / W); giới hạn tốc độ cố định vẫn cho vào cùng một lượng, làm số đang xử lý phình ra.

**Câu 5** (Mục tiêu 3) — Sức chứa 500 request/giây; nhu cầu: thanh toán 100, tìm kiếm 300, báo cáo nền 400 (tổng 800). Ưu tiên thanh toán > tìm kiếm > báo cáo. Báo cáo được:
- A. 0 · **B. 100** · C. 200 · D. 400

> Đáp án B: thanh toán 100 + tìm kiếm 300 = 400; còn 100 cho báo cáo.

**Câu 6** (Mục tiêu 4) — Công cụ nào *giữ lại và thả đều* thay vì từ chối phần vượt?
- A. Rate limiting · B. Load shedding · **C. Traffic shaping** · D. Ưu tiên request

> Đáp án C.

## Thảo luận / tình huống

**Tình huống:** Dịch vụ của bạn có autoscale, nhưng instance mới mất 4 phút để sẵn sàng. Đợt tăng tải thường kéo dài 90 giây. Đồng nghiệp đề nghị "bật autoscale nhạy hơn" thay vì thêm load shedding. Bạn trả lời thế nào? Autoscale nhạy hơn có giúp được phần nào?

*Gợi ý cho người giảng:* đợt tăng kết thúc trước khi instance mới sẵn sàng nên autoscale không giúp trong lúc cần nhất; nhạy hơn chỉ giúp cho các đợt dài hơn thời gian khởi động. Load shedding bảo vệ trong 4 phút đó (và 90 giây tăng). Hai thứ bổ sung nhau; không thay thế nhau. Thảo luận thêm: chi phí chạy sẵn dư công suất so với chi phí từ chối một số request.

## Thực hành

1. Dịch vụ xử lý 800 request/giây, timeout 3 giây, hàng đợi FIFO không giới hạn, tải vào 2.000/giây. Lập bảng giống `fig-collapse` cho t = 0,5; 1; 1,5; 3; 6 giây (đã tới, đã xử lý, hàng đợi, thời gian chờ) và tìm mốc t mà request mới bắt đầu quá hạn và mốc server chỉ còn làm việc vô ích.
2. Cùng dịch vụ trên bật load shedding với chi phí từ chối bằng 10% chi phí xử lý. Tính số request được nhận `a` và so goodput với trường hợp không có shedding.
3. Thiết kế mức ưu tiên cho một ứng dụng đặt xe: đặt xe, theo dõi vị trí tài xế, tìm kiếm điểm đến, gửi thông báo khuyến mãi, ghi log phân tích. Gán mức, nêu ai quyết định mức đó và request nào bị bỏ đầu tiên khi quá tải.
4. Thiết kế cách gửi 300.000 SMS xác thực chiến dịch qua nhà mạng chịu 500 SMS/giây. Chọn công cụ, tốc độ shaping, thời gian hoàn thành, và quyết định có để SMS OTP đăng nhập chen vào cùng hàng hay không.

*Tiêu chí tự chấm:* (a) tính đúng mốc từ giả định; (b) chọn công cụ khớp câu hỏi (khách vượt phần / hệ thống quá tải / bên nhận chịu tốc độ); (c) nêu ít nhất một cách cơ chế bảo vệ có thể hỏng; (d) không bỏ qua trả `Retry-After` hoặc health check.

*Đáp án gợi ý:* Thực hành 1: hàng đợi tăng 1.200/giây; chờ = 1.200t/800 = 1,5t; quá hạn khi 1,5t > 3 → t > 2 giây; request đến lúc t = 2 được xử lý lúc t + 1,5t = 5 giây; từ giây 5 trở đi server chỉ làm việc vô ích. Bảng: t = 0,5 → đã tới 1.000, xử lý 400, hàng đợi 600, chờ 0,75 s; t = 1 → 2.000, 800, 1.200, 1,5 s; t = 1,5 → 3.000, 1.200, 1.800, 2,25 s; t = 3 → 6.000, 2.400, 3.600, 4,5 s; t = 6 → 12.000, 4.800, 7.200, 9 s. Thực hành 2: a + (2.000 − a) × 0,1 = 800 → 0,9a = 800 − 200 = 600 → a ≈ 667 request/giây (goodput ≈ 667 so với 0). Thực hành 4: shaping ở khoảng 450 SMS/giây (90%): 300.000 / 450 ≈ 667 giây ≈ 11 phút; SMS OTP nên đi qua đường ưu tiên riêng, không xếp sau chiến dịch.
