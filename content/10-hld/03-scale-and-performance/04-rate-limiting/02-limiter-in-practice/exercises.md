---
lesson: hld/scale-and-performance/rate-limiting/limiter-in-practice
---

# Bài tập — Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Limit 100 request/phút, 5 instance, mỗi instance giữ bộ đếm cục bộ với limit 100, load balancer chia đều. Khách gửi 500 request/phút. Bao nhiêu request qua?
- A. 100 · B. 200 · **C. 500** · D. 20

> Đáp án C: mỗi instance thấy 100, không vượt limit cục bộ, nên cho qua hết. A là hành vi mong muốn nhưng không xảy ra; D là 100/5, không liên quan.

**Câu 2** (Mục tiêu 2) — Cách nào tránh được race khi nhiều instance cùng cập nhật bộ đếm fixed window trong Redis?
- A. Đọc bộ đếm, rồi ghi lại giá trị cộng 1 · **B. Một lệnh tăng nguyên tử như `INCR` và dùng giá trị nó trả về** · C. Cho mỗi instance chờ ngẫu nhiên vài mili-giây trước khi đọc · D. Tăng timeout của kết nối Redis

> Đáp án B. A là chính lỗi race; C chỉ làm race hiếm hơn; D không liên quan.

**Câu 3** (Mục tiêu 3) — Giới hạn nào **không** thể chỉ đặt ở client?
- A. Tự giảm tốc khi nhận `Retry-After` · B. Tiết kiệm băng thông di động · **C. Bảo vệ API trước bot độc hại** · D. Làm mượt lưu lượng của app chính chủ

> Đáp án C: client do bên ngoài kiểm soát nên kẻ xấu bỏ qua SDK và gọi thẳng API.

**Câu 4** (Mục tiêu 4) — Fixed window theo phút, một request bị từ chối lúc 14:07:25. `Retry-After` hợp lý là:
- A. 1 · B. 25 · **C. 35** · D. 60

> Đáp án C: cửa sổ kết thúc lúc 14:08:00, tức 60 − 25 = 35 giây nữa.

**Câu 5** (Mục tiêu 4) — Khi nào nên dùng 503 thay vì 429?
> Gợi ý: 503 khi *server* quá tải hoặc không phục vụ được bất kể ai gửi; 429 khi *khách này* vượt hạn mức của họ.

**Câu 6** (Mục tiêu 5) — Hệ thống xử lý 900 request/giây; ba tenant cần P = 700, Q = 150, R = 100 (tổng 950). Max-min cho mỗi tenant bao nhiêu?
> Q và R được đủ (150, 100); P được 900 − 250 = **650**.

## Thảo luận / tình huống

**Tình huống:** Bạn thiết kế limiter cho API thanh toán dùng Redis cluster. Redis chết 3 phút lúc cao điểm. Chọn fail open hay fail closed cho (a) endpoint tạo thanh toán và (b) endpoint xem lịch sử giao dịch? Bạn có thêm giải pháp dự phòng nào để không phải chọn cực đoan?

*Gợi ý cho người giảng:* không có đáp án duy nhất; mong học viên nêu hậu quả của từng lựa chọn. (a) Thường nghiêng về giới hạn cục bộ chặt hoặc fail closed có kiểm soát vì thao tác liên quan tiền và gian lận; (b) fail open dễ chấp nhận hơn. Giải pháp dự phòng: bộ đếm cục bộ với limit thận trọng khi store chết, thời gian chờ ngắn cho lời gọi limiter, cảnh báo riêng cho tình trạng "limiter đang ở chế độ dự phòng".

## Thực hành

1. Tình huống 4 instance, limit 100/phút, chia 25 mỗi instance, khách gửi 80 request/phút. Dùng bảng `ex-split` để giải thích với đồng nghiệp vì sao khách bị chặn oan khoảng một phần ba số phút, và đề xuất một thiết kế thay thế.
2. Một khách lớn có limit 3.000 request/phút gửi sát limit, 6 instance, lấy lượt cho phép theo lô 20. Tính: (a) số thao tác/giây lên store so với hỏi từng request; (b) quota kẹt tối đa và tỉ lệ so với limit. Lặp lại với khách nhỏ có limit 120/phút. Rút ra quy tắc chọn kích thước lô.
3. Viết một phản hồi `429` hoàn chỉnh (dòng trạng thái, header, thân JSON) cho token bucket với r = 4 token/giây, xô có 0,2 token lúc từ chối. Tính `Retry-After` và giải thích cách bạn làm tròn.
4. Thiết kế ba lớp limiter (client, gateway, service) cho một API có endpoint `GET /items` rẻ và `POST /exports` tốn 10 giây CPU. Điền bảng: lớp nào giới hạn gì, theo khoá nào, và kẻ xấu lọt lớp nào.

*Tiêu chí tự chấm:* (a) có nêu rõ nơi bộ đếm nằm và nó cập nhật nguyên tử thế nào; (b) có tính được số liệu từ giả định; (c) nêu cách mỗi lựa chọn hỏng; (d) có quyết định fail open/closed kèm lý do.

*Đáp án gợi ý:* Thực hành 2: khách 3.000/phút = 50 request/giây → hỏi từng request: 50 thao tác/giây; lô 20: 2,5 thao tác/giây (giảm 20 lần). Kẹt tối đa 5 instance × 20 = 100 quota, tức 100/3.000 ≈ **3,3%**. Khách nhỏ limit 120: kẹt tối đa 100/120 ≈ **83%** — lô quá lớn so với limit; quy tắc: lô phải rất nhỏ so với limit, hoặc dùng lô thích ứng theo limit của từng key. Thực hành 3: cần thêm 1 − 0,2 = 0,8 token, mất 0,8/4 = 0,2 giây; `Retry-After` là số nguyên giây nên làm tròn lên thành 1.
