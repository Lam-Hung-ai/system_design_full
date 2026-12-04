---
lesson: hld/scale-and-performance/rate-limiting/limiter-in-practice
---

# Storyline — Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra.

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | 400 request/phút đều qua dù limit là 100; scale lên 20 instance thì 2.000 | limit hiệu dụng đổi theo N | — | bài limit-algorithms |
| 2 | problem | Ba cách ngây thơ: cục bộ, chia N, store với đọc-rồi-ghi | câu hỏi: đếm ở đâu, theo cách nào | — | — |
| 3 | analogy | Chuỗi cửa hàng và sổ chung ở trụ sở | cần sổ chung | — | — |
| 4 | terms | Sáu thuật ngữ nền | — | — | — |
| 5 | figure | Bộ đếm cục bộ: mỗi instance thấy 100 | N × limit | fig-local | terms |
| 6 | example | Chia limit/N: 80 request vẫn bị chặn oan 31,6% | chia đều không ổn | ex-split | fig-local |
| 7 | checkpoint | 6 instance, limit 60: bao nhiêu qua; vì sao chia nhỏ vẫn sai | — | — | beat 5–6 |
| 8 | figure | Bộ đếm chung ở store, cùng bố cục | mọi instance cùng thấy một số | fig-shared | fig-local |
| 9 | figure | Race đọc-rồi-ghi: 101 request qua | cần thao tác nguyên tử | fig-race | fig-shared |
| 10 | steps | Cách làm đúng: INCR / script nguyên tử; đặt TTL cùng lúc | nguyên tử | — | fig-race |
| 11 | example | Lấy lô lượt cho phép: 100 → 10 thao tác/giây, kẹt tối đa 30 | đổi chính xác lấy tải store | ex-lease | steps |
| 12 | checkpoint | Phát hiện race và sửa | — | — | beat 9–11 |
| 13 | figure | Ba tầng đặt limiter: client, gateway, service | mỗi tầng thấy khác nhau | fig-place | — |
| 14 | compare | So sánh ba tầng: biết gì, bảo vệ gì, bỏ lọt gì | — | bảng | fig-place |
| 15 | checkpoint | Chọn tầng cho ba kịch bản | — | — | beat 13–14 |
| 16 | steps | Phản hồi khi từ chối: 429, Retry-After, header | phản hồi nói cho client biết | — | — |
| 17 | example | Tính Retry-After từ token bucket và fixed window; 429 vs 503 | Retry-After tính từ trạng thái | ex-retry-after | steps |
| 18 | example | Khoá giới hạn: IP, user, API key, tenant; chia công bằng max-min | công bằng giữa tenant | ex-fair | — |
| 19 | compare | Từ chối, làm chậm (throttling), hay giảm chất lượng | throttling | bảng | beat 16 |
| 20 | failure | Store chết: fail open/closed; hot key; INCR/EXPIRE | limiter cũng hỏng | bảng | beat 10 |
| 21 | checkpoint | Chia quota max-min; chọn fail open/closed | — | — | beat 18–20 |
| 22 | decision | Chọn tầng đặt và nơi đếm theo thứ tự câu hỏi | — | bảng quyết định | toàn bài |
| 23 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 24 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng một sự cố âm thầm (limiter chạy đúng từng máy mà sai tổng) để học viên cảm thấy limiter phân tán là chuyện thật. Ba cách ngây thơ dựng ba trục: quá lỏng, quá cứng, race/điểm nghẽn. Hai sơ đồ cùng bố cục (cục bộ vs chung) cho thấy phần thay đổi; race sequence là hình quan trọng nhất của nửa đầu vì nó giải thích vì sao cần thao tác nguyên tử. Nửa sau chuyển từ *đếm ở đâu* sang *đặt ở đâu* và *nói gì khi từ chối*, rồi *công bằng giữa các khách*, và cuối cùng *nếu limiter hỏng*. Beat 17 cố ý nêu rủi ro `Retry-After` giống nhau cho mọi client để dẫn sang bài `retry-discipline`.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-local | architecture | Mỗi instance chỉ thấy phần request của mình nên tổng cho qua là N × limit | mermaid flowchart | Một khách gửi 400 request qua load balancer tới 4 instance, mỗi instance đếm riêng 100 |
| fig-shared | architecture | Khi mọi instance cùng hỏi một bộ đếm chung thì tổng được giới hạn đúng | mermaid flowchart (cùng bố cục) | Bốn instance cùng hỏi một bộ đếm chung ở Redis |
| fig-race | sequence | Đọc rồi ghi không nguyên tử làm hai request cùng thấy 99 và cùng được qua | mermaid sequence | Hai instance đều đọc 99, đều ghi 100 và đều cho qua |
| fig-place | architecture | Ba tầng đặt limiter, mỗi tầng chặn ở một độ chi tiết khác nhau | mermaid flowchart | Client, gateway, service và database nối tiếp, mỗi tầng có một limiter với khoá khác nhau |
