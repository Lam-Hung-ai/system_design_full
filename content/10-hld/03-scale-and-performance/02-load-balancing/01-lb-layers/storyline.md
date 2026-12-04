---
lesson: hld/scale-and-performance/load-balancing/lb-layers
---

# Storyline — Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | LB chuyển gói rất nhanh mà không làm được ba việc đơn giản | LB có thể "mù" nội dung | — | LB là gì (một dòng) |
| 2 | problem | Ba cách ngây thơ đều hỏng; câu hỏi thật: hiểu request đến đâu, giải mã TLS ở đâu | hai câu hỏi thiết kế | — | — |
| 3 | analogy | LB = phòng thư: nhìn phong bì hay bóc thư | mức hiểu quyết định việc làm được | — | — |
| 4 | terms | Năm thuật ngữ nền dùng suốt bài | — | — | — |
| 5 | figure | Bảng "LB nhìn thấy gì": L4 chỉ thấy phong bì, L7 đọc cả thư | L4 vs L7 theo thông tin nhìn thấy | fig-sees (bảng) | terms |
| 6 | figure | L4 chuyển tiếp luồng, không đọc nội dung | luồng L4 | fig-l4-flow | fig-sees |
| 7 | figure | L7 kết thúc kết nối của khách rồi mở kết nối mới tới server | L7 có hai kết nối | fig-l7-flow | fig-l4-flow |
| 8 | example | Một request `GET /api/orders/42` đi qua L4 và qua L7 | định tuyến theo path | ex-route | fig-l7-flow |
| 9 | checkpoint | L4 có định tuyến `/images` được không khi traffic là HTTPS? | — | — | beat 5–8 |
| 10 | example | Một kết nối dài mang 600 req/s: L4 cho 700/100/100, L7 cho 300/300/300 | đơn vị cân bằng | ex-unit | beat 6–7 |
| 11 | checkpoint | Tính tải mỗi server với số mới | — | — | beat 10 |
| 12 | figure | Ba kiểu xử lý TLS: passthrough, termination, re-encryption | ai giữ khoá, ai đọc được | fig-tls (bảng) | beat 5 |
| 13 | example | 20 server cần 20 chứng chỉ; termination còn 1 | gom chứng chỉ | ex-cert | fig-tls |
| 14 | checkpoint | Chọn kiểu TLS cho yêu cầu mã hoá đầu-cuối | — | — | beat 12–13 |
| 15 | example | Server thấy IP của LB: giới hạn tốc độ theo IP chặn tất cả mọi người | mất IP khách | ex-ip | beat 7 |
| 16 | checkpoint | Cách khôi phục IP khách ở L4 và L7 | — | — | beat 15 |
| 17 | compare | L4 và L7 trên 7 tiêu chí | — | bảng | beat 5–15 |
| 18 | tradeoff | Chọn vế nào khi nào, và mất gì | — | — | beat 17 |
| 19 | decision | Hỏi theo thứ tự để chọn tầng và kiểu TLS | — | bảng quyết định | beat 17–18 |
| 20 | failure | LB quá tải, chứng chỉ hết hạn ở LB, route sai, L4 mù lỗi ứng dụng | LB cũng hỏng được | bảng | beat 17 |
| 21 | example | Quay lại cửa hàng: thiết kế đã chọn | — | bảng | beat 19–20 |
| 22 | checkpoint | Chọn tầng và TLS cho ba kịch bản mới | — | — | beat 19–21 |
| 23 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 24 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng một LB nằm giữa mọi request mà không làm được việc đơn giản (đổi hướng `/api`, quản lý chứng chỉ) để học viên thấy "LB" không phải một hộp đen đồng nhất. Phép ví dụ phòng thư cho trực giác "nhìn phong bì hay bóc thư" trước khi có tên L4/L7. Bảng "nhìn thấy gì" rồi hai sequence cùng bố cục cho thấy khác biệt *cơ chế* (một kết nối so với hai kết nối), từ đó ví dụ số 700/100/100 làm lộ hệ quả "đơn vị cân bằng". TLS đến sau vì nó là *điều kiện* để L7 đọc được nội dung của HTTPS — giữ thứ tự này để học viên không phải học TLS trước khi hiểu vì sao cần. Mất IP khách là hệ quả cuối cùng của việc có một proxy ở giữa. Nửa sau bài chuyển sang tư duy ra quyết định (so sánh, đánh đổi, bảng chọn, hỏng thì sao) rồi khép vòng bằng cửa hàng ban đầu. Chỗ dễ lạc: nhầm L4 với "không có proxy" — phép ví dụ đã nêu giới hạn; ví dụ số giúp neo.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-sees | table | L4 chỉ thấy địa chỉ và cổng, L7 thấy cả method, path, header, cookie (nếu đã giải mã) | bảng markdown | Bảng hai cột: L4 thấy địa chỉ, cổng, giao thức; L7 thấy thêm nội dung HTTP |
| fig-l4-flow | sequence | L4 chuyển tiếp luồng giữa khách và server mà không đọc nội dung | mermaid sequence | Khách gửi gói tới LB, LB chọn server theo địa chỉ và cổng rồi chuyển tiếp |
| fig-l7-flow | sequence | L7 giải mã, đọc path, rồi mở kết nối riêng tới cụm đúng | mermaid sequence | Khách kết nối an toàn tới LB, LB đọc đường dẫn và gửi tới cụm API |
| fig-tls | table | Ba kiểu xử lý TLS đổi ai-giữ-khoá lấy khả năng đọc nội dung | bảng markdown | Bảng ba hàng: passthrough, termination, re-encryption |
