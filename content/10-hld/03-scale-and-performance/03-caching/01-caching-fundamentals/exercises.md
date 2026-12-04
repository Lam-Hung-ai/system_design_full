---
lesson: hld/scale-and-performance/caching/caching-fundamentals
---

# Bài tập — Caching cơ bản: cache ở đâu, đo hiệu quả thế nào

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`. Đáp số đã được kiểm lại bằng Python.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Tầng cache nào **gần như không thể thu hồi từ phía server** khi nội dung đã được phát đi?
- A. Redis · B. Cache trong tiến trình · **C. Cache của trình duyệt người dùng** · D. Buffer pool của database

> Đáp án C: bản sao nằm trên máy người dùng; chỉ còn cách chờ hết hạn hoặc đổi URL. A, B, D nằm trong hạ tầng của bạn nên xoá được.

**Câu 2** (Mục tiêu 2) — Hit ratio tăng từ 90% lên 95% ở 10.000 request/giây. Tải xuống database thay đổi thế nào?
- A. Giảm 5% · B. Giảm một nửa (1.000 → 500) · C. Không đổi · D. Giảm 10 lần

> Đáp án B: miss ratio từ 10% xuống 5%.

**Câu 3** (Mục tiêu 3) — Header nào bảo trình duyệt và CDN **không được lưu** phản hồi?
- A. `no-cache` · B. `max-age=0` · C. `private` · **D. `no-store`**

> Đáp án D. `no-cache` vẫn cho lưu nhưng phải validate trước khi dùng lại; `max-age=0` làm bản lưu cũ ngay lập tức chứ không cấm lưu; `private` chỉ cấm cache dùng chung (như CDN) lưu, trình duyệt vẫn được lưu.

**Câu 4** (Mục tiêu 3) — Server trả `304 Not Modified` có nghĩa là gì, và nó tiết kiệm được gì?
> Gợi ý: ETag mà client gửi (`If-None-Match`) còn khớp nên bản lưu vẫn dùng được; tiết kiệm việc gửi lại phần nội dung (304 không có nội dung), nhưng vẫn tốn một vòng mạng.

**Câu 5** (Mục tiêu 4) — L1 hit 70%, Redis hit 50% trên phần L1 bỏ lỡ. Hit ratio tổng hợp?
- A. 60% · B. 70% · **C. 85%** · D. 120%

> Đáp án C: miss tổng = 30% × 50% = 15%, hit tổng 85%. A là trung bình cộng (sai); D vô lý (> 100%).

**Câu 6** (Mục tiêu 5) — Trang "Đơn hàng của tôi" nên được xử lý thế nào ở CDN và vì sao?
> Gợi ý: nội dung riêng từng người; đặt `private` (hoặc `no-store` nếu cả trình duyệt cũng không được giữ) để cache dùng chung không phục vụ nhầm cho người khác. Phía server vẫn có thể cache trong Redis nếu key chứa định danh người dùng.

**Câu 7** (Mục tiêu 2) — Một key được đọc mỗi 30 giây, TTL 45 giây (TTL tính từ lúc nạp). Hit ratio xấp xỉ?
- A. 0% · **B. 50%** · C. 67% · D. 100%

> Đáp án B: t=0 miss (hết hạn t=45); t=30 hit; t=60 miss (nạp lại, hết hạn t=105); t=90 hit; t=120 miss… chu kỳ "miss, hit". Ý chính: TTL dài hơn khoảng cách đọc chưa đủ để đạt hit ratio cao; chỉ khi TTL dài hơn nhiều lần khoảng đọc mới gần 100%.

## Thảo luận / tình huống

**Tình huống:** Sau khi thêm L1 (cache trong tiến trình) cho giá sản phẩm với TTL 5 phút trên 10 app server, bộ phận chăm sóc khách hàng báo: "khách tải lại trang, giá lúc 90.000đ lúc 100.000đ". Hãy: (a) giải thích nguyên nhân; (b) đề xuất ít nhất hai cách khắc phục và nêu cái giá của mỗi cách; (c) nói cách bạn đo xem L1 có thật sự đáng giữ hay không.

*Gợi ý cho người giảng:* (a) 10 bản L1 độc lập, nạp vào các thời điểm khác nhau nên cùng lúc có thể chứa giá khác nhau; load balancer đưa hai lần tải tới hai server khác nhau. (b) Rút TTL ngắn lại (mất hit ratio của L1); bỏ L1 cho dữ liệu giá, chỉ dùng Redis (thêm một hop mạng, tải lên Redis tăng); sticky session (khó cân bằng tải, không giải quyết gốc). (c) So tải Redis/database và độ trễ khi có và không có L1 (hit ratio cục bộ của L1, miss ratio tổng hợp); nếu L1 chỉ hit vài phần trăm thì không đáng. Lưu ý phép so sánh phải đo lại hit ratio của Redis *sau* khi thêm L1, vì nó thường thấp hơn trước.

## Thực hành

Hệ thống nhận **6.000 request/giây** vào dữ liệu sản phẩm (giả định). Độ trễ: L1 0,05 ms, Redis 1 ms, database 20 ms (như trong bài, bỏ qua chi phí ghi ngược vào cache; bài `cache-patterns` tính đủ đường miss nên ra 22 ms). Log của một khung giờ cho thấy: L1 hit 3.000 trong 5.000 lần đọc; Redis hit 1.600 trong số lần đọc tới nó.

1. Tính hit ratio cục bộ của L1 và Redis (Redis nhận bao nhiêu lần đọc trong khung giờ đó?).
2. Tính hit ratio tổng hợp và tải xuống database (truy vấn/giây) ở 6.000 request/giây.
3. Tính độ trễ trung bình (bỏ qua chi phí ghi ngược vào cache) và so sánh với phương án chỉ Redis có cùng hit ratio cục bộ như ở câu 1.
4. Redis chết: tải xuống database là bao nhiêu và gấp mấy lần bình thường? Database của bạn chịu được tối đa 2.000 truy vấn/giây — bạn làm gì?

*Đáp số tham khảo:* (1) L1 = 3.000/5.000 = 60%; Redis nhận 5.000 − 3.000 = 2.000 lần đọc, hit 1.600/2.000 = 80%. (2) Miss tổng = 40% × 20% = 8% → hit tổng 92%; tải database = 6.000 × 8% = 480 truy vấn/giây. (3) Trung bình = 0,6 × 0,05 + 0,4 × 0,8 × 1,05 + 0,4 × 0,2 × 21,05 = 0,03 + 0,336 + 1,684 = 2,05 ms; chỉ Redis ở 80%: 0,8 × 1 + 0,2 × 21 = 5,0 ms và 1.200 truy vấn/giây. (4) Redis chết: 6.000 × 40% = 2.400 truy vấn/giây, gấp 5 lần (480 → 2.400) và vượt ngưỡng 2.000; cần Redis có dự phòng, giới hạn tốc độ (load shedding) hoặc tăng TTL của L1 khi Redis lỗi.

*Tiêu chí tự chấm:* (a) phân biệt hit ratio cục bộ và tổng hợp; (b) tính tải database bằng tích các miss ratio; (c) nhận ra Redis chết kéo tải database lên 5 lần; (d) nêu ít nhất một biện pháp giảm rủi ro.
