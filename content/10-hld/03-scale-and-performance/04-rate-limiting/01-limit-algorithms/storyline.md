---
lesson: hld/scale-and-performance/rate-limiting/limit-algorithms
---

# Storyline — Thuật toán rate limiting: bucket và window

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày.

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra.

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Chặn script lỗi bằng đếm theo phút, nhưng lọt 200 request trong chưa đầy 2 giây ở ranh giới phút | quy tắc đếm có thể sai | — | API, request |
| 2 | problem | Bốn cách ngây thơ, mỗi cách hỏng một kiểu | câu hỏi: đếm thế nào | — | — |
| 3 | analogy | Hộp vé ở cổng công viên | xô chứa vé, nạp đều | — | — |
| 4 | terms | Bảy thuật ngữ nền | — | — | — |
| 5 | concept | Rate limiter = hàm quyết định cho qua/từ chối theo key | định nghĩa limiter | — | terms |
| 6 | figure | Năm thuật toán thuộc hai họ: xô và cửa sổ | bản đồ | fig-map (bảng) | beat 5 |
| 7 | figure | Token bucket: vòi nạp, request lấy token | cơ chế token | fig-token-flow | beat 6 |
| 8 | example | Chạy tay B=5, r=1/s qua 5 mốc thời gian | tính lười, B + r×T | ex-token-trace | fig-token-flow |
| 9 | checkpoint | Tối đa bao nhiêu request qua trong 5 giây | — | — | beat 7–8 |
| 10 | figure | Leaky bucket: hàng đợi, đầu ra đều | làm trơn thay vì cho burst qua | fig-leaky | fig-token-flow |
| 11 | example | 8 request tới cùng lúc: 5 xếp hàng, 3 bị bỏ, chờ tới 5 s | cái giá là độ trễ | ex-leaky | fig-leaky |
| 12 | figure | Fixed window: bộ đếm xoá ở ranh giới → 200 request trong chưa đầy 2 giây | burst gấp đôi ở biên | fig-fixed-boundary (bảng) | beat 6 |
| 13 | checkpoint | Limit 60/phút: tối đa trong 2 giây là bao nhiêu | — | — | beat 12 |
| 14 | example | Sliding window log: chính xác nhưng 800 MB cho 1 triệu user | cái giá là bộ nhớ | ex-log-memory | beat 12 |
| 15 | figure | Sliding window counter: trộn hai bộ đếm theo tỉ lệ | ước lượng | fig-sliding-counter (bảng) | beat 12, 14 |
| 16 | example | 84×0,75+36 = 99; và ví dụ ước lượng sai (120 thật) | giới hạn của xấp xỉ | ex-sliding | fig-sliding-counter |
| 17 | checkpoint | Tính ước lượng và số request còn qua được | — | — | beat 15–16 |
| 18 | interactive | Bộ mô phỏng token bucket | — | sim-token | ex-token-trace |
| 19 | compare | So sánh năm thuật toán trên 5 tiêu chí | — | bảng | beat 7–16 |
| 20 | checkpoint | Tính bộ nhớ log vs counter cho 200.000 key | — | — | beat 14, 19 |
| 21 | decision | Chọn thuật toán theo câu hỏi có thứ tự | — | bảng quyết định | beat 19 |
| 22 | failure | Mỗi thuật toán hỏng kiểu nào và giảm thiểu | đồng hồ nhảy, B quá lớn | bảng | beat 19 |
| 23 | checkpoint | Chọn thuật toán cho ba kịch bản | — | — | beat 21–22 |
| 24 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 25 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng sự cố "chặn rồi mà vẫn lọt gấp đôi" để học viên thấy ngay cách đếm quan trọng; bốn cách ngây thơ dựng sẵn bốn trục đánh đổi (burst, chính xác, bộ nhớ, đều đặn). Hộp vé cho trực giác trước khi có tên. Token bucket đi đầu và đi sâu nhất (beat 7–9) vì là mặc định và có công thức B + r×T. Leaky bucket đặt ngay sau với cùng bố cục để so sánh bằng mắt. Ba thuật toán cửa sổ đi theo chuỗi *vấn đề → sửa → cái giá*: fixed (sai ở biên) → log (đúng nhưng đắt) → counter (rẻ và gần đúng). Compare/decision/failure gom lại, checkpoint cuối chọn thuật toán cho kịch bản mới.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-map | table | Năm thuật toán thuộc hai họ, mỗi họ trả lời một câu hỏi đếm khác nhau | bảng markdown | Bảng hai họ: xô có hai thuật toán, cửa sổ có ba |
| fig-token-flow | flow | Token được nạp đều và bị lấy khi có request; xô trống thì từ chối | mermaid flowchart | Vòi nạp token vào xô; request lấy một token để qua, hết token thì bị từ chối |
| fig-leaky | flow | Leaky bucket đưa request vào hàng đợi và xử lý đều; đầy thì bỏ | mermaid flowchart | Request dồn dập vào hàng đợi, ra đều đặn, hàng đợi đầy thì bỏ |
| fig-fixed-boundary | table | Hai cửa sổ đều đúng limit nhưng 200 request dồn trong chưa đầy 2 giây quanh ranh giới | bảng theo mốc thời gian | Bảng mốc thời gian quanh 12:01:00 cho thấy 100 request cuối cửa sổ 1 và 100 request đầu cửa sổ 2 |
| fig-sliding-counter | table | Ước lượng = bộ đếm trước × phần còn lại của cửa sổ trượt + bộ đếm hiện tại | bảng phép tính | Bảng tính ước lượng 84×0,75+36=99 |
