---
lesson: hld/scale-and-performance/caching/eviction-and-invalidation
---

# Storyline — Loại bỏ và làm mới cache: eviction, invalidation, consistency

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây). Bản này đã đồng bộ với `content.md` sau cold read lần hai: chuỗi chạy tay rút còn 6 lượt, bỏ khối `pitfall` (ý đã nằm ở `failure`, `tradeoff`, `takeaway`), bỏ bảng so sánh ba chính sách eviction (gộp vào ba gạch đầu dòng FIFO/LRU/LFU), đoạn Redis `maxmemory-policy` là văn xuôi không có khối riêng.

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Một buổi tối hai sự cố: job quét 1.000 trang/giây làm hit ratio tụt (cache 100.000 key, tải DB gấp 20 lần, chạm ngưỡng 2.000/giây), và giá đổi mà hai trang vẫn hiện giá cũ | key rời cache là việc chưa có quy tắc | — | Cache-Aside, hit ratio (bài 02) |
| 2 | problem | Hai nỗi đau, mỗi nỗi hai cách ngây thơ đều hỏng; câu hỏi là "key nào đi, khi nào, biết bằng cách nào" | hai nỗi đau khác loại | — | — |
| 3 | analogy | Cache = bảng ghim N cái ghim; gỡ vì hết ghim, quá giờ, hoặc biết là sai | ba lý do gỡ | — | — |
| 4 | terms | Eviction, expiry, invalidation (nhắc lại một dòng), working set và thrashing, cache pollution | — | — | — |
| 5 | figure | Ba lý do rời cache khác nhau về lý do, người quyết định và công cụ | eviction ≠ expiry ≠ invalidation | fig-three-exits (bảng) | terms |
| 6 | checkpoint | Đề xuất "tăng maxmemory + allkeys-lru" để chữa giá cũ: vì sao sai | eviction không sửa được dữ liệu sai | — | beat 5 |
| 7 | figure | Chạy tay FIFO/LRU/LFU trên cùng chuỗi 6 lượt, cache 3 key (ký hiệu đếm LFU, quy ước hoà) | chính sách quyết định nạn nhân | fig-evict-trace (bảng) | beat 4–5, ba gạch đầu dòng FIFO/LRU/LFU |
| 8 | checkpoint | Cache 2 key, chuỗi `A B A C B A`: LRU kém nhất | không chính sách nào thắng mọi chuỗi | — | beat 7 |
| 9 | example | Job quét làm FIFO và LRU đuổi key nóng, LFU giữ được (bảng trạng thái từng bước; FIFO = LRU chỉ là trùng hợp); quy mô thật; hai hướng xử lý | cache pollution | ex-scan | beat 7 |
| 10 | example | LFU kẹt với key từng nóng (thrashing); sau đó đoạn Redis `maxmemory-policy` (văn xuôi) | LFU nhớ quá lâu | ex-lfu-stale | beat 9 |
| 11 | figure | Một giá nằm ở ba key: xoá một key chưa đủ | invalidation cần biết key phụ thuộc | fig-multi-key (graph) | bài 02 |
| 12 | compare | Năm chiến lược invalidation (TTL, xoá khi ghi, sự kiện, version key, tag); định nghĩa pub/sub, CDC, tag, version key; version lưu ở đâu và rủi ro reset | — | bảng | beat 11 |
| 13 | example | TTL là núm xoay giữa độ tươi và tải DB: cận trên theo TTL và tải thật theo truy cập lệch (Zipf s = 1, giả định); 99% là giả định chung | TTL có giá | ex-ttl-load | beat 12 |
| 14 | checkpoint | Chọn chiến lược cho ba loại dữ liệu (mô tả, giá nhiều nơi ghi, danh sách chứa nhiều sản phẩm) | giảm số bản sao | — | beat 12–13 |
| 15 | figure | Race ở luồng đọc và lần xoá thứ hai dọn giá cũ (một sequence); xác suất giả định | cửa sổ race còn sót; delayed double delete | fig-read-race (sequence) | bài 02 |
| 16 | steps | Cách làm delayed double delete, Δ theo đuôi chậm và lớn hơn thời gian đọc-rồi-nạp; kinh nghiệm không phải đảm bảo | chọn Δ | — | beat 15 |
| 17 | example | Replica lag làm lần xoá thứ hai trượt (mốc thời gian dạng văn xuôi); cách giảm: Δ có biên, đọc primary, lease | replica lag | ex-replica-lag | beat 16 |
| 18 | checkpoint | Δ = 100 ms mà vẫn thấy giá cũ vì replica lag | — | — | beat 17 |
| 19 | example | Ngân sách độ cũ cho từng loại dữ liệu; độ cũ cộng dồn qua các tầng; cách làm mới L1; read-your-writes (văn xuôi sau ví dụ) | bounded staleness | ex-staleness-budget | beat 13–18 |
| 20 | example | Refresh-ahead: hit ratio và tải nạp theo chu kỳ đọc so với cửa sổ ngưỡng; ba lưu ý (single-flight → bài 04, race, không thay invalidation) | làm mới trước khi hết hạn | ex-refresh-ahead | beat 13 |
| 21 | checkpoint | Key đọc mỗi 50 giây vs 40 giây: refresh-ahead giúp key nào | lợi ích phụ thuộc chu kỳ đọc | — | beat 20 |
| 22 | tradeoff | Ba đánh đổi: tươi↔tải, đơn giản↔đúng, không miss↔tải thừa | — | — | toàn bài |
| 23 | failure | Bốn cơ chế hỏng thế nào, hậu quả, giảm thiểu; TTL là lưới an toàn | TTL là nền | bảng | beat 22 |
| 24 | decision | Bốn câu hỏi theo thứ tự chọn chiến lược invalidation chính; chính sách đuổi và các phụ kiện | — | bảng | beat 23 |
| 25 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng hai sự cố trong cùng một buổi tối để học viên *cảm thấy* "key rời cache" là việc chưa được thiết kế: một việc do cache quyết (hết chỗ), một việc do ta quyết (dữ liệu sai). Bảng ghim cho trực giác; bảng ba lý do (beat 5) tách rạch ròi ba khái niệm hay bị gộp; checkpoint đầu (beat 6) đánh vào đúng nhầm lẫn đó. Phần eviction đi bằng *chạy tay* trên cùng một chuỗi (beat 7) để mỗi chính sách thành thứ tính lại được, rồi hai ví dụ đối nghịch (quét hại LRU, key cũ hại LFU) để thấy không chính sách nào thắng tất cả; đoạn Redis kết phần này bằng thứ học viên sẽ cấu hình thật. Sang invalidation, hình "một giá ba key" chuyển bài toán từ "xoá key" sang "key nào chứa bản sao". Delayed double delete là lời hứa của bài 02, trình bày bằng một sequence duy nhất (race rồi lần xoá thứ hai), tiếp theo là ví dụ replica lag cho thấy chỗ nó trượt. Consistency đặt cuối như một thói quen thiết kế ("ngân sách độ cũ", tính độ cũ end-to-end) chứ không phải lý thuyết. Refresh-ahead đặt sau cùng vì nó dựa vào TTL và phép tính tải ở beat 13, chạm lại race ở beat 15 và trỏ sang bài `cache-failure-modes` cho single-flight.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-three-exits | table | Eviction, expiry, invalidation khác nhau về lý do, người quyết định và công cụ | bảng markdown | Bảng ba hàng: eviction vì hết chỗ do cache quyết, expiry vì hết TTL, invalidation vì nguồn sự thật đổi do ứng dụng quyết |
| fig-evict-trace | table | Cùng một chuỗi truy cập, FIFO đuổi mất key vừa được dùng còn LRU và LFU giữ lại (hai chính sách này chỉ tách nhau ở ví dụ quét) | bảng chạy tay sáu lượt | Bảng sáu lượt với nội dung cache của FIFO, LRU, LFU; FIFO 1 hit, LRU và LFU 2 hit |
| fig-multi-key | graph | Một giá nằm ở ba key, xoá một key để hai key còn giá cũ | mermaid flowchart (đã render thử) | Database trỏ tới ba key; một key đã xoá, hai key còn giá cũ |
| fig-read-race | sequence | Người đọc nạp giá cũ sau khi key đã bị xoá; lần xoá thứ hai sau Δ dọn nó đi | mermaid sequence (đã render thử) | Người đọc đọc giá cũ, writer ghi và xoá, người đọc muộn đặt giá cũ vào cache, writer xoá lần hai, key trống |
