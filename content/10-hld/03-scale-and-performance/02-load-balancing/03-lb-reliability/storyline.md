---
lesson: hld/scale-and-performance/load-balancing/lb-reliability
---

# Storyline — Cân bằng tải đáng tin cậy: health check, HA và đa vùng

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Một tuần ba sự cố ở ba tầng: server treo, triển khai, LB đơn | hỏng xảy ra ở nhiều tầng | — | lb-layers, lb-algorithms |
| 2 | problem | Ba cách ngây thơ đều hỏng; câu hỏi thật: phát hiện, rút, giữ LB, dẫn sang vùng khác | bốn câu hỏi thiết kế | — | — |
| 3 | analogy | LB = tổng đài điều phối taxi | mỗi tầng có một cơ chế | — | — |
| 4 | terms | Năm thuật ngữ nền | — | — | — |
| 5 | figure | Ba lần thăm dò thất bại rồi gỡ server | thời gian phát hiện | fig-probe | terms |
| 6 | example | 5 s × 3 + 2 s = 17 s; 5.100 so với 216.000 request lỗi | công thức phát hiện | ex-detect | fig-probe |
| 7 | checkpoint | Tính phát hiện và lỗi với tham số mới | — | — | beat 5–6 |
| 8 | example | Health check sâu gỡ cả 10 server khi database chậm | dây chuyền của check sâu | ex-deep (kèm bảng độ sâu) | beat 6 |
| 9 | checkpoint | Vì sao gỡ cả cụm; hai cách giảm | — | — | beat 8 |
| 10 | steps | Quy trình draining: gỡ khỏi LB trước, tắt sau | thứ tự rút server | — | beat 6 |
| 11 | example | Tắt thẳng ≈ 17.200 lỗi; draining ≈ 0; cái giá thời gian | chi phí của draining | ex-drain | beat 10 |
| 12 | checkpoint | Vì sao tắt trước vẫn lỗi; thứ tự đúng | — | — | beat 10–11 |
| 13 | figure | Active-passive: VIP và heartbeat | LB là SPOF và cách có VIP | fig-ha-ap | terms |
| 14 | figure | Active-active: lớp phân phối phía trên (cùng bố cục) | đẩy câu hỏi lên tầng trên | fig-ha-aa | beat 13 |
| 15 | example | 99,9% → 8,76 giờ/năm; hai LB độc lập → khoảng 32 giây/năm (lý tưởng) | HA tính được bằng số | ex-ha | beat 13–14 |
| 16 | compare | Active-passive và active-active trên sáu tiêu chí | split-brain, cấu hình chung | bảng | beat 13–15 |
| 17 | checkpoint | Chọn kiểu HA cho hai kịch bản | — | — | beat 16 |
| 18 | figure | DNS-based GSLB: IP vùng gần và khoẻ, cache theo TTL | TTL chặn failover | fig-dns-flow | beat 13 |
| 19 | example | TTL 300/60/30 s → 315/75/45 s; truy vấn DNS 1×/5×/10× | đánh đổi TTL | ex-ttl | beat 18 |
| 20 | figure | DNS-based so với anycast | anycast | fig-gslb-cmp (bảng) | beat 18–19 |
| 20b | figure | Anycast: một IP quảng bá từ nhiều vùng | một IP nhiều nơi | fig-anycast | beat 18–19 |
| 21 | example | Hai vùng mỗi vùng ≤ 50% | dung lượng khi mất vùng | ex-capacity | beat 20 |
| 22 | checkpoint | Ước lượng failover, cách rút ngắn, giới hạn của GSLB | — | — | beat 18–21 |
| 23 | tradeoff | Các đánh đổi chính theo từng tầng | — | — | beat 5–22 |
| 24 | decision | Bảng chọn lớp bảo vệ theo vấn đề | — | bảng quyết định | beat 23 |
| 25 | failure | Mỗi tầng hỏng: phát hiện, hành động, thời gian | HA đẩy SPOF lên tầng trên | bảng | beat 23 |
| 26 | interactive | Tính thời gian phát hiện và lỗi từ tham số health check | — | calc-health-check | beat 6 |
| 27 | example | Quay lại ba sự cố với cơ chế và số | — | bảng | beat 24–25 |
| 28 | pitfall | Năm hiểu lầm thường gặp | — | — | toàn bài |
| 29 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng ba sự cố trong một tuần, mỗi sự cố ở một tầng, để cấu trúc bài (server → rút server → LB → vùng) hiện ra *từ nỗi đau* thay vì từ danh sách khái niệm. Ba cách ngây thơ đặt bốn câu hỏi thiết kế; phép ví dụ tổng đài taxi ánh xạ từng câu hỏi vào một vai. Đi từ dưới lên: health check trước vì đơn giản và có công thức đo được (17 giây, 5.100 lỗi); độ sâu của check ngay sau đó vì đó là bẫy phổ biến nhất; draining dùng lại số của health check để thấy vì sao "tắt trước, gỡ sau" gây lỗi (1.700 mỗi server). HA đặt hai sơ đồ cùng bố cục để so sánh bằng mắt, kèm con số lý tưởng 32 giây/năm *và* chỗ nó sai (lỗi tương quan, cấu hình chung). Global LB dùng cùng tư duy "phát hiện + chuyển" (cộng TTL) và kết thúc ở câu hỏi dung lượng — thứ nhiều người quên. Nửa cuối: đánh đổi, bảng chọn, bảng hỏng, rồi khép vòng bằng ba sự cố ban đầu. Chỗ dễ lạc: lẫn health check (server hỏng) với draining (rút có chủ ý) — bảng "thời gian mất" ở failure và câu cuối của khối steps nhắc lại khác biệt. Bài dài nhất module, nên giữ đúng một ý mới mỗi mục.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-probe | sequence | Thời gian phát hiện tối đa bằng chu kỳ nhân ngưỡng cộng timeout | mermaid sequence | LB thăm dò server ba lần, mỗi lần không trả lời; sau lần thứ ba LB đánh dấu server không khoẻ |
| fig-ha-ap | architecture | Active-passive: hai LB chia sẻ VIP, chỉ một cái nhận traffic | mermaid flowchart | Khách tới VIP; LB-A active nhận traffic, LB-B passive theo dõi bằng heartbeat |
| fig-ha-aa | architecture | Active-active: nhiều LB cùng nhận traffic nhờ lớp phân phối phía trên | mermaid flowchart | Khách tới lớp phân phối, lớp này chia cho LB-A và LB-B, cả hai đều tới hai server |
| fig-anycast | architecture | Anycast: hai vùng quảng bá cùng một IP, mạng đưa khách tới vùng gần nhất và tự chuyển khi một vùng ngừng quảng bá | mermaid flowchart | Khách châu Á tới Singapore, khách châu Âu tới Frankfurt, cùng một địa chỉ; nếu Singapore ngừng quảng bá, khách châu Á sang Frankfurt |
| fig-dns-flow | sequence | DNS-based GSLB: câu trả lời IP vùng bị cache theo TTL nên đổi vùng không tức thì | mermaid sequence | Khách hỏi resolver, resolver hỏi DNS có health check, nhận IP Singapore với TTL 60 giây rồi kết nối |
| fig-gslb-cmp | table | DNS-based và anycast khác nhau ở cách chọn vùng, thời gian failover và kiểm soát | bảng markdown | Bảng so sánh sáu tiêu chí giữa DNS-based và anycast |
