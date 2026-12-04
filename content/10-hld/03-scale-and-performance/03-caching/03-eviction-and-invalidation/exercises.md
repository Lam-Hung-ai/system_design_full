---
lesson: hld/scale-and-performance/caching/eviction-and-invalidation
---

# Bài tập — Loại bỏ và làm mới cache: eviction, invalidation, consistency

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`. Mọi số liệu trong đáp án đã được tính lại bằng Python; số trong đề là **giả định minh hoạ**.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Redis đạt giới hạn bộ nhớ và gỡ một key để nhường chỗ cho key mới. Đó là gì?
- **A. Eviction** · B. Expiry · C. Invalidation · D. Write-Behind

> Đáp án A: cache tự quyết vì hết chỗ. B cần TTL đã hết; C do ứng dụng ra lệnh vì dữ liệu gốc đổi; D là pattern ghi, không liên quan.

**Câu 2** (Mục tiêu 2) — Cache 3 key đang giữ hai key nóng. Một job đọc đúng một lần 10.000 key lạ rồi dừng. Trong ba chính sách FIFO, LRU, LFU, chính sách nào ít bị job này làm mất key nóng nhất?
- A. FIFO · B. LRU · **C. LFU** · D. Cả ba như nhau

> Đáp án C: key nóng có đếm cao, key quét chỉ có đếm 1 nên chỉ đuổi nhau. FIFO và LRU (A, B) đều đuổi key nóng khi chúng "lâu chưa dùng" hơn key quét (bảng `ex-scan`). Nhưng LFU có điểm yếu ngược lại: key từng nóng bám lại (`ex-lfu-stale`).

**Câu 3** (Mục tiêu 3) — Giá một sản phẩm nằm ở `product:42`, `category:phones:page:1` và `search:iphone:page:1`. Service giá chỉ xoá `product:42` khi đổi giá. Vì sao còn giá cũ?
- A. Redis không xoá được key · **B. Hai key còn lại chứa bản sao của giá và không bị làm mất hiệu lực** · C. TTL bị tắt · D. Do eviction

> Đáp án B. A sai; C và D không giải thích được việc *chỉ* hai key còn cũ.

**Câu 4** (Mục tiêu 4) — Delayed double delete **không** bảo vệ được trong trường hợp nào?
- A. Người đọc đọc database xong rồi nạp cache sau lần xoá thứ nhất, trước lần xoá thứ hai
- **B. Replica nhận bản ghi chậm hơn Δ, nên người đọc miss sau lần xoá thứ hai vẫn đọc giá cũ từ replica**
- C. Cache bị đầy
- D. Người đọc chậm hơn đúng bằng thời gian trung bình

> Đáp án B. A chính là trường hợp nó sinh ra để xử lý; C không liên quan; D: Δ phải chọn theo *đuôi chậm* chứ không phải trung bình, nên trường hợp trung bình vẫn được che.

**Câu 5** (Mục tiêu 5) — TTL = 10 giây, 50.000 key, tổng 8.000 lượt xem/giây. Tải nạp lại xuống database **tối đa** bao nhiêu truy vấn/giây?
> Đáp án: min(50.000 ÷ 10, 8.000) = min(5.000, 8.000) = **5.000**/giây. Đây là *cận trên* đúng với mọi kiểu truy cập, vì mỗi key miss tối đa một lần mỗi chu kỳ TTL; tải thật thường thấp hơn nhiều (truy cập lệch hoặc key đọc thưa).

**Câu 6** (Mục tiêu 5) — Refresh-ahead (ngưỡng 20% TTL cuối) có ích nhất cho loại key nào?
- A. Mọi key trong catalog · **B. Key rất nóng, được đọc đều và dày hơn cửa sổ ngưỡng** · C. Key không ai đọc · D. Key vừa bị invalidate

> Đáp án B (xem `ex-refresh-ahead`). A tốn tải gấp nhiều lần cho key không ai đọc; C: key không ai đọc nên để tự hết hạn; D: refresh-ahead không biết dữ liệu đã đổi, không thay invalidation.

## Thảo luận / tình huống

**Tình huống 1.** Một đồng nghiệp đề xuất: "Cho đơn giản, mỗi khi bất kỳ sản phẩm nào đổi, ta `FLUSHALL` cache." Hãy phản biện bằng số (10.000 lượt xem/giây, hit ratio thường ngày 99%, cache 1 ms, database 20 ms) và đưa ra phương án thay thế theo *ngân sách độ cũ* của từng loại dữ liệu.

*Gợi ý cho người giảng:* sau mỗi lần flush hit ratio về 0, tải database nhảy từ 100 lên tới 10.000 truy vấn/giây (gấp 100 lần) rồi phục hồi dần; nếu giá đổi vài lần mỗi phút thì cache gần như không bao giờ ấm. Thay thế: xoá đúng key bị ảnh hưởng (giảm số bản sao: cache danh sách mã, giá lấy từ `product:{id}`), thêm tag/sự kiện nếu ghi từ nhiều nơi, TTL làm lưới an toàn. Dẫn sang `cache-failure-modes` (cache rỗng đột ngột).

**Tình huống 2.** Hệ thống có Redis (TTL 60 giây cho giá), một L1 trong tiến trình (TTL 5 giây) và đọc từ replica tụt tối đa 1 giây. Khách báo "giá trang này khác giá lúc thanh toán". Liệt kê *tất cả* chỗ độ cũ có thể cộng dồn, tính độ cũ xấu nhất, và đề xuất một thay đổi để giá lúc thanh toán không bao giờ dựa vào cache.

*Gợi ý cho người giảng:* 60 + 5 + 1 = 66 giây cho trang hiển thị; bước thanh toán đọc thẳng primary trong cùng giao dịch với việc tạo đơn.

## Thực hành

**Bài 1 — chạy tay (Mục tiêu 2).** Cache chứa 3 key, chuỗi đọc `A A B C D A B A E B`. Với FIFO, LRU, LFU (hoà thì đuổi key lâu nhất chưa dùng; đếm LFU tính từ lúc vào cache): lập bảng từng bước (nội dung cache, hit/miss, key bị đuổi), đếm hit, nêu chính sách thắng và *vì sao*.

*Đáp án mẫu:* FIFO **3** hit (lượt 2, 8, 10); LRU **3** hit (lượt 2, 8, 10); LFU **4** hit (lượt 2, 6, 8, 10). LFU thắng vì A có đếm cao nên không bị đuổi; FIFO và LRU đều đuổi A ở lượt 5 (A vào sớm nhất, cũng là key lâu chưa dùng nhất) nên lượt 6 phải nạp lại A. Từng bước LFU: A¹ → A² → A²B¹ → A²B¹C¹ → (D, đuổi B) A²C¹D¹ → (A hit) A³C¹D¹ → (B, đuổi C) A³D¹B¹ → (A hit) A⁴D¹B¹ → (E, đuổi D) A⁴B¹E¹ → (B hit) A⁴B²E¹.

**Bài 2 — thiết kế invalidation (Mục tiêu 3).** Với trang sản phẩm có (a) mô tả, (b) giá hiển thị, (c) số lượt xem, (d) tồn kho tại bước thanh toán, điền bảng: ngân sách độ cũ · chiến lược invalidation · TTL · độ cũ xấu nhất · rủi ro còn lại. Nếu giá còn được sửa bởi một job nhập hàng loạt ngoài service giá, bảng thay đổi thế nào? (gợi ý: ánh xạ hàng → key trong CDC)

**Bài 3 — vẽ race (Mục tiêu 4).** Không nhìn bài, vẽ sequence diagram (người đọc, writer, database, cache) cho race ở luồng đọc rồi thêm lần xoá thứ hai để vá. Sau đó lập bảng mốc thời gian cho trường hợp **replica lag**: ghi lúc t = 0, Δ = 300 ms, replica nhận bản ghi lúc t = 800 ms; người đọc miss lúc t = 400 ms. Cache giữ giá nào, đến khi nào, và Δ tối thiểu để tránh lỗi là bao nhiêu?

*Đáp án mẫu (phần bảng mốc):* t = 0 ghi primary và xoá lần 1; t = 300 ms xoá lần 2; t = 400 ms người đọc miss, đọc replica (còn giá cũ) và `SET` giá cũ; t = 800 ms replica nhận giá mới nhưng cache giữ giá cũ **đến hết TTL**. Cần Δ > 800 ms cộng biên an toàn (vd 1 giây), hoặc cho luồng nạp đọc primary.

**Bài 4 — tính toán (Mục tiêu 5).** Cache 80.000 key, TTL 40 giây; trong mỗi chu kỳ chỉ 3% số key (2.400 key) được đọc, còn lại không ai đọc.
- (a) Cận trên của tải nạp lại xuống database (mỗi key miss tối đa một lần mỗi chu kỳ TTL, bất kể có ai đọc hay không)?
- (b) Tải nạp tối đa thực tế của cách nạp theo yêu cầu (lazy), biết key không ai đọc thì không bao giờ miss?
- (c) Refresh-ahead (ngưỡng 20% TTL cuối, tức từ giây 32). Hai key nóng, một key đọc đều mỗi 36 giây, một key mỗi 25 giây: hit ratio dài hạn của mỗi key khi dùng lazy và khi dùng refresh-ahead? Tải nạp của key đọc mỗi 36 giây thay đổi bao nhiêu lần? Vì sao refresh-ahead không làm tải nạp của 77.600 key không ai đọc tăng lên?

*Đáp án mẫu:* (a) 80.000 ÷ 40 = **2.000**/giây (cận trên, đúng với mọi kiểu truy cập). (b) 2.400 ÷ 40 = **60**/giây — nhỏ hơn cận trên 33 lần vì key không ai đọc không miss. (c) Cửa sổ = giây 32–40. Key đọc mỗi **36 giây**: giây 36 rơi vào cửa sổ nên mỗi lần đọc gia hạn key ⇒ hit ratio từ 50% (lazy: miss, hit, miss, hit…) lên ≈ **100%**, nhưng database nạp 1 lần/36 giây thay vì 1 lần/72 giây — **gấp đôi**. Key đọc mỗi **25 giây**: lần đọc ở giây 25 chưa tới cửa sổ, lần ở giây 50 đã quá hạn ⇒ vẫn **50%** và tải nạp như nhau, refresh-ahead không giúp gì. Key không ai đọc không bao giờ kích hoạt làm mới (refresh-ahead chỉ chạy khi *có người đọc*), nên không tốn thêm tải — cái giá nằm ở key đọc thưa như key 36 giây ở trên.

*Tiêu chí tự chấm:* (a) tách đúng ba lý do rời cache (eviction / expiry / invalidation) và người quyết định; (b) bảng chạy tay đúng từng bước, có quy ước hoà của LFU; (c) với dữ liệu quyết định (tồn kho thanh toán) nhận ra rằng không nên dựa vào cache; (d) luôn giữ TTL làm lưới an toàn và nêu giới hạn của delayed double delete (Δ theo đuôi chậm, replica lag); (e) mọi con số có phép tính và ghi "giả định", biết phân biệt cận trên với tải thật.
