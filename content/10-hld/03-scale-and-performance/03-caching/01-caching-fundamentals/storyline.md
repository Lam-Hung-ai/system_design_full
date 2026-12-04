---
lesson: hld/scale-and-performance/caching/caching-fundamentals
---

# Storyline — Caching cơ bản: cache ở đâu, đo hiệu quả thế nào

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây). Đã cập nhật sau hai vòng cold read: bỏ hình `fig-flow-numbers` và khối `interactive` (phép tính đã nằm trong `ex-levels`), bỏ khối `pitfall` (ý đã dạy trong thân bài), thêm `ex-close` và `cp-choose`; vòng 2: `fig-layers` dọc và caption mới, khối terms HTTP đặt trước `fig-http`, ngưỡng database 2.000/giây, tách giá khỏi L1, thêm hàng A3 ở `decision`, bỏ `cp-hit`.

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Khuyến mãi 12:00: 10.000 lượt xem/giây vs ngưỡng database 2.000/giây (giả định), CPU chạm trần dù dữ liệu gần như không đổi | database làm lại cùng một việc | — | database là nút cổ chai (module scalability) |
| 2 | problem | Thêm app server và nâng cấu hình database đều chữa triệu chứng | cần bản sao câu trả lời, không cần thêm sức | — | — |
| 3 | analogy | Văn phòng: bàn riêng (từng app server) – giá sách chung (Redis) – kho (database); nêu chỗ sai: mỗi bàn một bản chép, và không có trình duyệt/CDN | gần thì nhanh nhưng chứa ít | — | — |
| 4 | terms | Sáu thuật ngữ nền: cache (và key), nguồn sự thật/origin, hit/miss, hit/miss ratio, TTL, stale | — | — | — |
| 5 | figure | Năm tầng từ người dùng tới database, request chỉ đi tiếp khi tầng trước miss | cache xếp tầng | fig-layers | terms |
| 6 | compare | Năm nơi đặt cache so sánh theo ai kiểm soát, độ nhanh, chỗ khó | mỗi nơi một đánh đổi | bảng so sánh | fig-layers |
| 7 | checkpoint | Giá nhảy qua lại giữa các lần tải → L1 mỗi server một bản (`cp-where`, mục tiêu 1) | — | — | beat 5–6 |
| 8 | example | 920/1.000 hit → miss ratio 8% → 800 truy vấn/giây; 96% thì còn 400 (`ex-log`) | nhìn miss ratio, không chỉ hit ratio | — | terms |
| 10 | example | TTL 60 s vs 5 s với key hot, key đọc thưa (xen kẽ miss/hit) và key ế (`ex-ttl`) | TTL đổi độ tươi lấy hit ratio, phụ thuộc tần suất đọc | — | ex-log |
| 11 | checkpoint | Dự đoán hit ratio khi đọc mỗi 25 s với TTL 20 s và 60 s (`cp-ttl`, mục tiêu 2) | — | — | beat 10 |
| 12 | terms | max-age, ETag/If-None-Match/304 (validation), no-cache, no-store, private, s-maxage — đặt trước hình | — | — | beat 5 |
| 13 | figure | ETag → 200, max-age, If-None-Match, 304 (`fig-http`) và hai chỗ hay nhầm: no-cache ≠ không cache, thiếu Vary | validation rẻ vì không gửi lại nội dung | fig-http | beat 12 |
| 14 | example | CDN giảm băng thông origin 2 GB/s → 40 MB/s; 98% là giả định cho ảnh nóng (`ex-cdn`) | CDN chặn tải và băng thông | — | beat 13 |
| 15 | checkpoint | `no-cache` không phải cấm lưu; chọn `private` hay `no-store` theo yêu cầu (`cp-http`, mục tiêu 3) | — | — | beat 12–14 |
| 16 | example | L1 60% + Redis 90% → database 400/giây (20% ngưỡng), trung bình 1,25 ms; so với chỉ Redis 3,0 ms và 1.000/giây; cảnh báo giả định độc lập (`ex-levels`) | hit ratio tổng hợp ≠ hit ratio từng tầng | — | beat 8 |
| 17 | checkpoint | Tính hit ratio tổng hợp của 50% và 80% (`cp-levels`, mục tiêu 4) | — | — | beat 16 |
| 18 | tradeoff | Gần người dùng ↔ dễ kiểm soát; TTL dài ↔ ngắn; thêm tầng ↔ phức tạp | — | — | toàn bài |
| 19 | decision | Hai trục tách bạch: A = header HTTP (A1 riêng tư, A2 tĩnh, A3 chung nhưng hay đổi), B = bản sao server-side ở đâu; đo trước | — | hai bảng quyết định | beat 18 |
| 20 | example | Đóng vòng 12:00: mô tả/thông số (L1+Redis), giá (chỉ Redis), ảnh (CDN), đơn hàng (`private`), kèm kết quả bằng số (`ex-close`) | — | — | beat 19 |
| 21 | checkpoint | Chọn tầng cho banner, mô tả/thông số sản phẩm, đơn hàng và nêu một cách hỏng (`cp-choose`, mục tiêu 5) | — | — | beat 19–20 |
| 22 | failure | Mỗi tầng hỏng một kiểu: L1 lệch, Redis chết (×10, vượt ngưỡng 2.000), CDN/trình duyệt giữ bản cũ, dữ liệu cá nhân lọt cache dùng chung | database phải tự đứng vững | bảng | beat 18 |
| 23 | takeaway | Ba ý cần nhớ | — | — | — |

**Loại khối hợp lệ:** `scenario` · `requirements` · `problem` · `analogy` · `concept` · `terms` · `figure` · `example` · `steps` · `evolution` · `tradeoff` · `compare` · `failure` · `decision` · `pitfall` · `checkpoint` · `interactive` · `takeaway` · `aside`. Khối bắt buộc theo loại bài: xem `docs/content-format.md`.

## Luồng dẫn dắt

Mở bằng sự cố khuyến mãi để học viên *cảm thấy* database làm lại cùng một việc hàng nghìn lần; hai cách ngây thơ (thêm server, nâng cấu hình) bị chặn để câu hỏi "giữ bản sao ở đâu" hiện ra. Phép ví dụ bàn–giá–kho cho trực giác "gần thì nhanh nhưng chứa ít" và nêu ngay chỗ sai. Hình kiến trúc phân tầng là bản đồ của cả bài; năm nơi đặt cache đi theo đúng thứ tự trên hình rồi gom thành bảng so sánh. Phần đo (hit ratio) và TTL dùng số khác với bài `cache-patterns` và nhấn vào *miss ratio*. HTTP caching tách thành phần riêng vì có từ vựng riêng; sequence diagram chỉ vài mũi tên để dễ đọc. Học viên dễ lạc nhất ở hai chỗ: `no-cache` vs `no-store`, và hit ratio tổng hợp của hai tầng — giữ họ bằng checkpoint ngay sau mỗi chỗ. Beat 18–21 khép lại: đánh đổi, bảng quyết định hai trục, quay lại tình huống 12:00 (đóng vòng) và một câu chọn tầng; beat 22 giữ tư duy "nếu hỏng thì sao", dẫn sang `cache-patterns` (ai nạp và ghi cache) và `cache-failure-modes`.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-layers | architecture | Request chỉ đi xuống tầng sau khi tầng trước miss, nên mỗi tầng chặn bớt request trước khi tới database | mermaid flowchart dọc (TD), mũi tên ghi miss | Chuỗi năm khối từ trên xuống: người dùng, CDN, ứng dụng với L1, Redis L2, database; mỗi mũi tên là một lần miss |
| fig-http | sequence | Trong max-age dùng thẳng bản lưu; hết hạn thì hỏi lại bằng ETag và nhận 304 không kèm nội dung | mermaid sequence | Trình duyệt nhận 200 kèm ETag, dùng bản lưu 60 giây, rồi hỏi lại bằng If-None-Match và nhận 304; nếu nội dung đã đổi thì nhận 200 mới |
