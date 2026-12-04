---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Research — Cache patterns: ai nạp và ai ghi cache?

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây. Các trang nguồn đã được tải về và đọc bằng `curl` (không chỉ đọc trích đoạn tìm kiếm) khi trạng thái là `verified`; mọi trích dẫn dưới đây là đoạn ngắn nguyên văn tiếng Anh của nguồn.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | Microsoft Azure Architecture Center — Cache-Aside pattern | https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside | Luồng đọc/ghi Cache-Aside, thứ tự ghi rồi xoá, TTL, nhất quán | primary |
| S2 | AWS Whitepaper — Database Caching Strategies Using Redis (Caching patterns) | https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/caching-patterns.html | Lazy loading (= Cache-Aside), Write-Through, nhược điểm từng cách | primary |
| S3 | Nishtala et al., "Scaling Memcache at Facebook" (NSDI '13) | https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf | Lý do xoá thay vì cập nhật; stale set; leases | primary (paper) |
| S4 | Caffeine wiki — Population (`LoadingCache`) | https://github.com/ben-manes/caffeine/wiki/Population | Ví dụ thư viện có loader (Read-Through trong tiến trình) | secondary |
| S5 | Wikipedia — Cache (computing), mục write policies | https://en.wikipedia.org/wiki/Cache_(computing) | Định nghĩa Write-Through, Write-Back, write around (no-write allocate) | secondary |
| R1 | Redis docs — Redis cache-aside with redis-py | https://redis.io/docs/latest/develop/use-cases/cache-aside/redis-py/ | Redis dùng theo kiểu Cache-Aside trong ứng dụng; ghi rồi xoá key; TTL | primary (nhà cung cấp) |
| R2 | Redis blog — Introducing Redis Data Integration | https://redis.io/blog/introducing-redis-data-integration/ | Read-Through / Write-Through / Write-Behind của Redis là tính năng tích hợp riêng, nêu ở mục "Looking ahead" | primary (nhà cung cấp) |
| S6 | System-Design_roadmap.md#L550-L573 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái | Ghi chú (đã thấy gì) |
|---|----------------------|-------|-------|------------|-------|
| 1 | Cache-Aside: ứng dụng kiểm tra cache, miss thì đọc DB rồi nạp cache (lazy loading) | fig-aside-read | S1, S2 | verified | S1: "If the item isn't in the cache, also known as a cache miss, the application retrieves the item from the data store. The application adds the item to the cache and then returns it"; S2: "lazy loading is a caching strategy that loads data into the cache only when necessary" |
| 2 | Khi ghi: ghi DB rồi làm mất hiệu lực (xoá) key trong cache | steps | S1, S3, R1 | verified | S1: "writes the change to the data store and then invalidates the corresponding item in the cache"; S3 §2 Overview: "issues SQL statements to the database and then sends a delete request to memcache"; R1: "the application updates the primary and then deletes the cache key" |
| 3 | Chọn xoá thay vì cập nhật vì xoá là idempotent; trong bài tách hai tính chất: kết quả không phụ thuộc thứ tự (chống race) và lặp lại vô hại (thử lại an toàn) — hai tính chất sau là diễn giải của bài, nguồn chỉ nêu từ "idempotent" | steps | S3 | verified (từ nguồn) + diễn giải | S3 §2 Overview: "We choose to delete cached data instead of updating it because deletes are idempotent." |
| 4 | `SET` của hai writer đồng thời có thể bị đảo thứ tự và để lại giá cũ (kịch bản job khựng 50 ms) | fig-aside-race, ex-product-page | S3 | verified (cơ chế); kịch bản cụ thể là dựng minh hoạ | S3 §3.2.1 Leases: "A stale set occurs when a web server sets a value in memcache that does not reflect the latest value that should be cached. This can occur when concurrent updates to memcache get reordered." Các mốc 10:00:00.000/.010/.060 và "khựng 50 ms" là giả định minh hoạ |
| 5 | Phải ghi DB trước rồi mới xoá key (đảo thì người đọc xen vào nạp lại giá cũ) | steps | S1 | verified | S1 (Note): "Update the data store before removing the item from the cache. If you remove the cached item first, there's a small window of time when a client might fetch the item before the data store is updated... This sequence leads to stale data in the cache." |
| 6 | Vẫn còn race ở luồng đọc (đọc giá cũ → writer ghi và xoá → người đọc nạp giá cũ); cửa sổ ≈ đọc DB + nạp cache ≈ 21 ms | đoạn nối sau steps | S3 (cơ chế stale set), suy luận | verified (cơ chế chung); trình tự cụ thể là suy luận | S3 dùng leases để chặn đúng loại "stale set"; 21 ms = 20 ms + 1 ms từ giả định (vòng 2 bỏ bảng mốc 0/5/8/21 ms, bài 03 là chủ) |
| 7 | TTL giới hạn thời gian cache cũ (độ cũ tối đa ≈ TTL) | đoạn nối sau steps, ex-product-page | S1, R1 | verified | S1: "The cached item is configured to expire to prevent it from becoming stale if another service or process updates it"; R1: "Bounded staleness — every entry expires within a known window" |
| 8 | Delayed double delete giảm xác suất (không loại bỏ) và bị trượt nếu đọc từ replica chậm | đoạn nối sau steps | suy luận; thực hành phổ biến | suy luận (đã diễn đạt là "giảm, không loại bỏ") | Không có nguồn chính thức nào mô tả kỹ thuật này; nội dung chỉ nhắc ở mức nền và trỏ sang bài `eviction-and-invalidation` (nơi nguồn của kỹ thuật được ghi riêng) |
| 9 | Read-Through: lớp cache có loader tự tải từ DB khi miss; ví dụ `LoadingCache` của Caffeine | fig-read-through | S4 | verified | S4: "A LoadingCache is a Cache built with an attached CacheLoader." (nạp đồng bộ khi thiếu key); Caffeine là thư viện trong tiến trình |
| 10 | Redis cơ bản không tự đọc database của bạn: tài liệu Redis hướng dẫn tự viết Cache-Aside trong ứng dụng; read-through là tính năng tích hợp riêng của sản phẩm Redis | fig-read-through (đoạn lưu ý) | R1, R2 | verified (có giới hạn) | R1: "the application checks Redis first and only falls back to the primary on a miss"; R2 mục "Looking ahead" nêu Read-through là tính năng RDI "đang phát triển" ở thời điểm bài đăng (ngày bài không rõ). Nội dung đã dặn kiểm tra tài liệu phiên bản đang dùng vì tính năng có thể đã đổi |
| 11 | Write-Through: ghi đồng bộ cả cache và DB; ghi chậm hơn vì đi hai nơi; cache chứa dữ liệu ít đọc (ý "node cache mới thiếu dữ liệu" của S2 không còn dùng trong bài) | fig-write-through, ex-write-cost | S2, S1 | verified | S2: "The write-through strategy adds data or updates data in the cache whenever data is written to the database"; "Every write involves two trips"; "Cache churn. Most data is never read". S1: write-through "updates the data store and the cache in the same write operation so that readers see the new value immediately after a successful write" |
| 12 | Write-Through chỉ giữ nhất quán cho ghi đi qua lớp cache | fig-write-through | suy luận từ định nghĩa; S1 (tương tự cho Cache-Aside) | suy luận | S1: "an external process can change an item in the data store at any time. This change doesn't appear in the cache until the item loads again" (nói về Cache-Aside; cùng lập luận cho ghi bỏ qua lớp cache) |
| 13 | Write-Through có thể tránh lỗi SET vì lớp cache tuần tự hoá các ghi cùng key; phụ thuộc cài đặt | fig-write-through | suy luận | suy luận (đã diễn đạt có điều kiện) | Không nguồn nào khẳng định chung; nội dung nêu rõ "phụ thuộc cách cài đặt" |
| 14 | Cache và DB thường không có giao dịch chung nên Write-Through có thể hỏng nửa chừng | fig-write-through | suy luận | suy luận | Cần quyết định chặn ghi hay chấp nhận cache cũ + dựa vào TTL |
| 15 | Write-Around: ghi thẳng backing store, cache chỉ được nạp khi read miss | trong văn xuôi, ex-write-cost | S5 | verified | S5: "No-write allocate (also called write-no-allocate or write around): Data at the missed-write location is not loaded to cache, and is written directly to the backing store. ... data is loaded into the cache on read misses only." (nguồn mô tả cho cache nói chung/CPU; áp dụng cho cache ứng dụng bằng tương tự) |
| 16 | Write-Behind (= write-back): ghi cache trước, DB hoãn lại | fig-write-behind | S5 | verified | S5: "Write-back: Initially, writing is done only to the cache. The write to the backing store is postponed..." (tên "write-behind" là cách gọi phổ biến cho cùng ý, nguồn dùng "write-back") |
| 17 | Write-Behind gộp nhiều ghi thành lô; mất dữ liệu nếu cache chết trước flush; DB tụt hậu so với cache | fig-write-behind, ex-write-cost, cp-failure | suy luận từ định nghĩa | suy luận | Dữ liệu mới chỉ nằm ở cache cho tới khi flush; việc gộp theo lô là cách cài đặt phổ biến, số liệu bộ đếm là giả định |
| 18 | Lazy loading: node cache hỏng không làm ứng dụng chết, đọc rơi về DB nhưng chậm hơn | failure | S2 | verified | S2: "Node failures aren't fatal for your application. ... your application continues to function, though with increased latency." |
| 19 | Lệnh `DEL` thất bại khi cache lỗi có thể để cache sống lại giữ giá cũ | failure | suy luận; S1 (Cache-Aside không đảm bảo nhất quán) | suy luận | S1: "The Cache-Aside pattern doesn't guarantee consistency between the data store and the cache." |
| 20 | Replica có độ trễ nhân bản làm người đọc nạp giá cũ dù đúng thứ tự | đoạn nối sau steps | suy luận (khái niệm replica lag) | suy luận | Chi tiết và ví dụ ở bài `eviction-and-invalidation` |

| 21 | Write-Behind: key chưa flush bị đẩy khỏi cache vì đầy cũng làm mất dữ liệu; ai đọc thẳng DB thấy dữ liệu tụt hậu | đoạn Write-Behind, decision | suy luận từ định nghĩa | suy luận | Dữ liệu mới chỉ nằm ở cache cho tới khi flush; chi tiết eviction ở bài `eviction-and-invalidation` |
| 22 | "Lớp cache" của Write-Through (thư viện/data grid/dịch vụ đặt trước DB, nhận mọi ghi) không có ở Redis thuần | đoạn Write-Through | R1, R2, suy luận | suy luận (phần Redis dựa R1/R2) | R1 hướng dẫn tự viết Cache-Aside trong ứng dụng; R2 nêu write-through là tính năng tích hợp riêng |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung). `suy luận` = lập luận từ định nghĩa/giả định, đã diễn đạt có điều kiện trong nội dung và không dùng như số đo hay lời nguồn.

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo, và được gắn nhãn "giả định" ngay trong nội dung: 10.000 lượt xem/giây; TTL 1 giờ (scenario) và 60 giây (ví dụ chọn TTL); cache 1 ms, database 20 ms; hit ratio 50%/90%/99%; job khựng 50 ms; sản phẩm bán chạy 2.000 lượt đọc/giây; bộ đếm 1.000 lần tăng/giây, flush mỗi 1 giây. Các kết quả tính đã chạy lại bằng Python:
- Độ trễ trung bình: 0,9×1 + 0,1×22 = 3,1; 0,99×1 + 0,01×22 = 1,21 ms; 0,95×1 + 0,05×22 = 2,05 ms (checkpoint cp-cost). Miss đủ đường 22 ms; bài `caching-fundamentals` tính gọn 21 ms — đã ghi rõ trong nội dung. Hàng 50% (11,5 ms) bỏ khỏi nội dung ở vòng 2.
- Truy vấn xuống DB: 10.000 × 0,1 / 0,01 / 0,05 = 1.000 / 100 / 500 mỗi giây; cache chết ở 99%: 100 → 10.000 (gấp 100 lần, gấp 5 lần ngưỡng 2.000 truy vấn/giây là giả định chung của module).
- Phía ghi: DB 20 + DEL 1 = 21 ms; Write-Through 1 + 20 = 21 ms (hơn Write-Around 20 ms đúng 1 ms = 5%); Write-Behind 1 ms (~20 lần nhanh hơn).
- Burst sau DEL: (1 + 20 + 1) ms = 22 ms; 2.000 × 0,022 = 44 request.
- Bộ đếm: 1.000 lần tăng/giây, flush mỗi 1 giây → 1 lần ghi/giây (giảm 1.000 lần); mất tối đa ≈ 1.000 lượt nếu cache chết ngay trước flush.

Không dùng các số này như số đo thực của Redis hay database cụ thể.

## Câu hỏi còn mở / đề xuất cold read đã bác

- **Vòng 2 (cold read lần 2 + rà soát nhất quán chéo):** đã nhận — bỏ định nghĩa lại cache/hit/miss/TTL/stale; bỏ `cp-hit-ratio` + `calc-hit-ratio` (bài 01 là chủ của hit ratio) và thay bằng `cp-cost` giữ mục tiêu 5; rút `ex-read-race` thành đoạn nối trỏ bài 03; vẽ lại fig-write-through có bước cập nhật cache; nói rõ "lớp cache" của Write-Through và khác biệt với "ghi DB rồi SET"; thêm cảnh báo Write-Behind (key bị đẩy trước flush, DB tụt hậu); sửa mâu thuẫn "cache sống lại giữ giá cũ"/"rỗng", Write-Around "luôn miss", cột DEL trong ex-product-page, 10.000 vs 2.000 lượt/giây, TTL 1 giờ vs 60 giây; scenario nêu dữ kiện server của job bận; decision có ví dụ ghép; bỏ khối `pitfall` (ý đã nằm ở problem/failure/takeaway). Bác một phần: "fig-map liệt kê 6 dòng nhưng hứa 5 pattern" — giữ vì dòng "ghi DB rồi xoá key" được ghi rõ là nửa ghi của Cache-Aside, không phải pattern thứ sáu; "bỏ thuật ngữ idempotent" — giữ vì nguồn dùng từ này, đã tách hai tính chất. Mermaid: render lại ba hình đã sửa bằng Chromium + Mermaid 10.9.3 (khung 760 px), không lỗi; Note của fig-write-behind mở rộng bằng `Note over C,DB`.
- **Đã đóng:** câu hỏi cũ "delayed double delete để bài 03 hay thêm khối riêng" — chốt: bài 02 chỉ nêu ở mức nền, bài 03 dạy sâu. Cột "Dữ liệu cũ" của Write-Around đã diễn đạt lại (key cũ phải xoá hoặc chờ TTL). Ví dụ pseudo-code Cache-Aside: để phần thực hành/bài tập, không đưa vào nội dung.
- **Bác một phần — "idempotent" nên đổi thành "không phụ thuộc thứ tự":** nguồn (S3) dùng đúng từ *idempotent*; nội dung giữ cả hai cách nói (kết quả không phụ thuộc thứ tự, và nêu tên *idempotent* kèm nguồn).
- **Bác — gộp cả bốn hình ghi thành một hình:** đã bỏ hình riêng của Write-Around (chỉ một mũi tên), giữ hình Write-Through và Write-Behind vì mục tiêu 1 yêu cầu vẽ được luồng ghi và hai hình này có hình dạng khác hẳn nhau.
- **Bác — thêm hẳn một mục về replica lag:** chỉ một câu ở mức nền, chi tiết thuộc bài 03 để tránh trùng lặp.
- **Còn mở (không chặn `reviewed`):** `LoadingCache` là cache trong tiến trình nên minh hoạ chưa hoàn hảo cho Read-Through với cache dùng chung — đã ghi rõ trong nội dung; khi có thư viện/dịch vụ Read-Through cho Redis ổn định thì nên thay ví dụ.
