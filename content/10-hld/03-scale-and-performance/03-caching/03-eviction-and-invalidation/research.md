---
lesson: hld/scale-and-performance/caching/eviction-and-invalidation
---

# Research — Loại bỏ và làm mới cache: eviction, invalidation, consistency

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
>
> **Mức kiểm chứng của bản này (sau cold read lần 2):** các nguồn S1–S10 đã được **tải về và đọc đúng đoạn liên quan** (trang HTML/PDF/raw file lưu trong thư mục tạm, trích bằng `grep`); cột "Ghi chú" ghi trích ngắn (tiếng Anh nguyên văn, không sao chép dài) và vị trí. Những dòng không dựa vào nguồn ghi rõ là **suy luận**, **mô phỏng/giả định minh hoạ**, hoặc **thực hành phổ biến** (không có nguồn chính thức).

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại | Đã mở? |
|----|-------|--------------|----------|------|--------|
| S1 | Redis docs — Key eviction | https://redis.io/docs/latest/develop/reference/eviction/ | Danh sách `maxmemory-policy`, `noeviction`, `volatile-*`/`allkeys-*`, LRU/LFU xấp xỉ, mẫu 5 key, khuyên tách instance | primary (nhà cung cấp) | có |
| S2 | `redis.conf` mẫu (nhánh `unstable`) | https://raw.githubusercontent.com/redis/redis/unstable/redis.conf | Giá trị mặc định ghi trong file mẫu: `maxmemory-policy noeviction`, `maxmemory-samples 5` | primary | có |
| S3 | Nishtala et al., "Scaling Memcache at Facebook" (NSDI '13) | https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf | Ghi DB rồi `delete`; lease chống stale set; mcsqueal; remote marker | primary (paper) | có (PDF → `pdftotext`) |
| S4 | Alibaba Cloud blog — Exploring Cache Data Consistency | https://www.alibabacloud.com/blog/exploring-cache-data-consistency_600308 | Mô tả delayed double delete, giới hạn, đề xuất binlog/Canal | secondary (blog kỹ thuật) | có |
| S5 | BestHub — How Long Should the Delay Be in Delayed Double Delete? | https://besthub.dev/articles/how-long-should-the-delay-be-in-delayed-double-delete-a-deep-dive-into-cache-consistency-7cd4382eab84 | Cách chọn độ trễ, giới hạn kỹ thuật | secondary (blog, độ tin cậy thấp) | có |
| S6 | Wikipedia — Cache replacement policies | https://en.wikipedia.org/wiki/Cache_replacement_policies | Định nghĩa FIFO, LRU, LFU | secondary | có |
| S7 | Wikipedia — Change data capture | https://en.wikipedia.org/wiki/Change_data_capture | Định nghĩa CDC | secondary | có |
| S8 | MySQL 8.0 Reference Manual — Replication | https://dev.mysql.com/doc/refman/8.0/en/replication.html | Replication bất đồng bộ theo mặc định | primary | có |
| S9 | Caffeine wiki — Refresh | https://github.com/ben-manes/caffeine/wiki/Refresh | Hành vi refresh-ahead (`refreshAfterWrite`) của một thư viện cache | secondary (tài liệu thư viện) | có |
| S10 | System-Design_roadmap.md#L550-L573 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu | — |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái | Ghi chú (trích / vị trí / loại) |
|---|----------------------|-------|-------|------------|---------|
| 1 | Eviction: cache gỡ key khi dung lượng vượt giới hạn, theo chính sách đã chọn | fig-three-exits, đoạn Eviction | S1 | verified | S1: "When the size of your cache exceeds the limit set by `maxmemory`, Redis will enforce your chosen eviction policy" |
| 2 | FIFO đuổi key vào sớm nhất; LRU đuổi key lâu nhất chưa dùng; LFU đuổi key được dùng ít nhất | đoạn Eviction, fig-evict-trace | S6 | verified | S6: FIFO "evicts blocks in the order in which they were added, regardless of how often…"; LRU "Discards least recently used items first"; LFU "those used less often are discarded first" |
| 3 | Các `maxmemory-policy`: `noeviction`, `allkeys-lru/lfu/random/lrm`, `volatile-lru/lfu/random/lrm`, `volatile-ttl` | đoạn "Trong Redis" | S1 | verified | S1, mục "Eviction policies": liệt kê đúng chín tên + `noeviction`; `lrm` = least recently modified (chính sách có trong bản docs hiện tại). Redis **không** có chính sách FIFO trong danh sách |
| 4 | `noeviction`: lệnh cần thêm bộ nhớ báo lỗi, lệnh đọc vẫn chạy | đoạn "Trong Redis"; failure | S1 | verified | S1: "Keys are not evicted but the server will return an error when you try to execute commands that cache new data… commands that only read existing data still work" |
| 5 | `volatile-*` không có key nào có TTL thì như `noeviction` | đoạn "Trong Redis"; failure | S1 | verified | S1: "The volatile-xxx policies behave like noeviction if no keys have an associated expiration" |
| 6 | `volatile-ttl` đuổi key có TTL còn lại ngắn nhất | đoạn "Trong Redis" | S1 | verified | S1: "Evict keys with an associated expiration (TTL) that have the shortest remaining TTL value" |
| 7 | LRU của Redis là xấp xỉ: lấy mẫu ngẫu nhiên vài key, đuổi key lâu chưa dùng nhất trong mẫu; mặc định 5 | đoạn "Trong Redis"; compare | S1, S2 | verified | S1: "samples a small number of keys at random and then evicts the ones with the longest time since last access"; `maxmemory-samples 5`. S2: `# maxmemory-samples 5` |
| 8 | Docs Redis gợi ý `allkeys-lru` làm mặc định hợp lý; nên tách instance nếu trộn cache và key bền | đoạn "Trong Redis"; decision | S1 | verified | S1: "allkeys-lru is a good default option if you have no reason to prefer any others"; "you should consider running two separate Redis instances in a case like this, if possible" (nói về volatile-lru/lrm/random khi dùng một instance cho cả cache và key bền) |
| 9 | `allkeys-*` đuổi *mọi* key, nên trên instance có session/hàng đợi sẽ đuổi luôn chúng | đoạn "Trong Redis" | S1 + suy luận | verified (phần định nghĩa) / suy luận (hệ quả) | S1: "allkeys-lru: Evict the least recently used (LRU) keys" (mọi key); hệ quả là suy luận trực tiếp từ định nghĩa |
| 10 | LFU của Redis dùng bộ đếm xác suất (Morris counter), có suy giảm theo thời gian, mặc định mỗi phút (`lfu-decay-time 1`) | đoạn "Trong Redis"; ex-lfu-stale | S1 | verified | S1: "probabilistic counter, called a Morris counter… combined with a decay period so that the counter is reduced over time"; "Decay the counter every one minute"; `lfu-decay-time 1` |
| 11 | `maxmemory` mặc định 0 (không giới hạn) trên hệ 64-bit; `redis.conf` mẫu để `noeviction` | đoạn "Trong Redis" | S1, S2 | verified | S1: "Set maxmemory to zero… This is the default behavior for 64-bit systems"; S2 dòng ~1299: `# maxmemory-policy noeviction` (dòng chú thích trong file mẫu, nghĩa là giá trị mặc định) |
| 12 | Facebook: ghi DB rồi gửi `delete` tới memcache; chọn xoá thay vì cập nhật vì xoá là idempotent | nền cho "xoá khi ghi"; bài 02 | S3 | verified | S3 §2 (Overview): "sends a delete request to memcache that invalidates any stale data. We choose to delete cached data instead of updating it because deletes are idempotent" |
| 13 | Lease: token cho người đọc bị miss; memcached từ chối set nếu token đã bị vô hiệu do nhận `delete`, nhờ đó chống stale set | ex-replica-lag (lease) | S3 | verified | S3 §3.2.1: "stale set occurs when a web server sets a value… that does not reflect the latest value… when concurrent updates get reordered"; "Verification can fail if memcached has invalidated the lease token due to receiving a delete request" |
| 14 | Invalidation theo nhật ký commit (mcsqueal) là cách làm thật; câu SQL được bổ sung các key cần xoá → nhu cầu ánh xạ hàng → key | compare (hàng "Theo sự kiện") | S3 | verified | S3 §3 (đoạn mô tả mcsqueal, trước §4; Figure 6): "SQL statements that modify authoritative state are amended to include memcache keys that need to be invalidated once the transaction commits"; mcsqueal "inspects the SQL statements that its database commits, extracts any deletes, and broadcasts" |
| 15 | Facebook dùng "remote marker" để giảm xác suất đọc dữ liệu cũ sau ghi (đọc chéo vùng) | **đã bỏ khỏi nội dung ở vòng 2** | S3 | verified (nguồn) — không còn dùng | S3 §5 (đoạn "Writes from a non-master region"): "we explicitly trade additional latency when there is a cache miss, for a decreased probability of reading stale data". Marker của paper phục vụ đọc chéo vùng; bài chỉ nêu cách chung (#35) để khỏi nói quá |
| 16 | Delayed double delete tồn tại như một thực hành trong blog kỹ thuật; chính các nguồn nêu giới hạn (khó đánh giá sleep, không đảm bảo) | fig-read-race, steps | S4, S5 | verified (rằng nguồn nói vậy); **thực hành phổ biến, không phải chuẩn** | S4: "it is difficult to evaluate the specific sleep duration… this scheme is only to ensure consistency as much as possible… not recommended" (S4 khuyên subscribe binlog); S5: "read-operation latency plus a few hundred milliseconds". Cả hai mô tả thứ tự "xoá → ghi DB → chờ → xoá"; bài dùng "ghi DB → xoá → chờ → xoá" cho khớp bài 02 — **thứ tự khác nguồn, ghi chú ở đây** |
| 17 | Δ phải lớn hơn *đuôi chậm* (cỡ p99,9) chứ không phải thời gian trung bình | steps | suy luận | suy luận | Cơ sở: race xảy ra với bất kỳ người đọc nào còn dở dang, kể cả chậm bất thường. S5 nêu "trung bình + vài trăm ms" — bài chọn cách diễn đạt chặt hơn và ghi là suy luận |
| 18 | Replication MySQL mặc định bất đồng bộ | ex-replica-lag, steps | S8 | verified | S8: "Replication is asynchronous by default" |
| 19 | Replica lag làm lần xoá thứ hai trượt khi Δ nhỏ hơn lag | ex-replica-lag, cp-replica-lag | S8 + suy luận | suy luận (từ #18); số trong ví dụ là giả định | Mốc t = 0 / 0,5 / 0,6 / 1,0 s (văn xuôi trong `ex-replica-lag`) là **giả định minh hoạ** |
| 20 | CDC là cách xác định và theo dõi dữ liệu đã thay đổi để hành động dựa trên thay đổi đó | terms/đoạn invalidation, compare | S7 | verified | S7: "a set of software design patterns used to determine and track the data that has changed (the 'deltas') so that action can be taken using the changed data" |
| 21 | CDC chỉ cho biết *hàng nào đổi*; vẫn phải ánh xạ hàng → các key cache | compare | S7, S3 + suy luận | suy luận (có ví dụ thực tế ở #14) | Facebook phải bổ sung key vào câu SQL để mcsqueal biết xoá key nào |
| 22 | Version key: bộ đếm trong cache có thể bị đuổi/reset → key phiên bản cũ có thể "sống lại"; tăng phiên bản sau khi ghi DB | compare, đoạn sau | suy luận / thực hành phổ biến | suy luận | Không có nguồn chính thức; lập luận từ định nghĩa eviction |
| 23 | Tag / nhóm key: chỉ mục tag → danh sách key | compare | thực hành phổ biến | thực hành phổ biến (không nguồn) | Nhiều cache framework có tính năng tương tự nhưng chưa trích nguồn; bài dùng như một mẫu thiết kế |
| 24 | Nhờ TTL, độ cũ có chặn trên (*bounded staleness*), một dạng eventual consistency; độ cũ end-to-end cộng dồn qua các tầng | đoạn consistency, ex-staleness-budget | suy luận từ định nghĩa TTL | suy luận (tên gọi là thuật ngữ phổ biến; bài `consistency-and-cap` định nghĩa chính thức) | Số 60 + 5 + 1 = 66 giây là **giả định minh hoạ**. Biên tính từ lúc *nạp* (xem #34) |
| 25 | Refresh-ahead: chỉ khởi động làm mới khi entry được truy vấn; vẫn trả giá trị cũ trong lúc làm mới; entry không ai truy vấn thì để hết hạn; làm mới đang chạy của một key được gộp | ex-refresh-ahead và ba lưu ý | S9 | verified | S9: "a refresh will only be actually initiated when the entry is queried"; "The old value (if any) is still returned while the key is being refreshed"; "If an entry isn't queried after it comes eligible for refreshing, it is allowed to expire"; "`LoadingCache.refresh(K)`… will deduplicate requests while they are in-flight" (Nội dung không còn nêu tên Caffeine; S9 chỉ làm chứng cho cơ chế.) |
| 26 | Làm mới nền chỉ là một lần "đọc rồi nạp" nên có thể ghi đè giá cũ như race ở luồng đọc | ba lưu ý (refresh-ahead) | suy luận | suy luận | Logic trực tiếp từ cơ chế #25 và hình fig-read-race |
| 27 | Quét làm ô nhiễm FIFO/LRU, LFU ít bị; LFU kẹt với key từng nóng | ex-scan, ex-lfu-stale, compare | định nghĩa (S6) + mô phỏng | suy ra từ định nghĩa; mô phỏng Python đã chạy | Xem mục "Số liệu" |
| 28 | Cận trên tải nạp lại ≤ min(`số key ÷ TTL`, lượt xem/giây) với mọi kiểu truy cập | ex-ttl-load | suy luận toán | suy luận | Mỗi key miss tối đa một lần mỗi chu kỳ TTL (sau miss entry sống ≥ TTL) |
| 29 | Redis không có chính sách FIFO; FIFO dạy làm mốc so sánh | đoạn Eviction | S1 | verified | S1 liệt kê `noeviction`, `allkeys-*`, `volatile-*` — không có FIFO |
| 30 | pub/sub: bên ghi phát thông báo, các bên đăng ký tự xoá key (kể cả L1) | đoạn thuật ngữ invalidation, ex-staleness-budget | S3 (mcsqueal "broadcasts" delete, #14) + định nghĩa chung | suy luận / thực hành phổ biến | Pub/sub là một cách cài đặt phổ biến, không có nguồn riêng |
| 31 | Version key: số phiên bản nằm ở key riêng trong Redis (hai `GET` mỗi lần đọc); dùng phiên bản không lặp lại (cột `version` trong DB), tăng sau khi ghi DB xong | đoạn sau bảng compare | suy luận / thực hành phổ biến | suy luận | Mở rộng #22 (rủi ro bộ đếm bị đuổi/reset) |
| 32 | `DEL` gửi Redis không với tới L1 trong tiến trình; L1 dùng TTL rất ngắn hoặc nhận sự kiện để tự xoá | ex-staleness-budget | suy luận | suy luận | Hệ quả kiến trúc: L1 là bộ nhớ riêng của từng tiến trình (định nghĩa ở bài `caching-fundamentals`) |
| 33 | Cache thường không cho strong consistency; quyết định phải đúng tuyệt đối thì đọc thẳng primary | đoạn consistency, decision | suy luận | suy luận | Cùng lập luận #24; thanh toán là ví dụ minh hoạ |
| 34 | Một `SET` muộn (race ở luồng đọc) khởi động lại đồng hồ TTL nên giá cũ có thể sống thêm một TTL đầy đủ | đoạn consistency | suy luận | suy luận | Hệ quả của #24 và fig-read-race: `SET` đặt TTL mới khi thực thi |
| 35 | Sau khi ghi, cho các lần đọc của phiên đó bỏ qua cache và replica, đi thẳng primary trong khoảng dài hơn lag đo được, là cách giảm mất read-your-writes | đoạn read-your-writes | thực hành phổ biến | thực hành phổ biến (không nguồn) | Bài không còn dẫn "remote marker" (#15) |
| 36 | Mô hình Zipf s = 1 (key thứ k nhận tỉ lệ ∝ 1/k) và tải nạp Σ λₖ ÷ (1 + λₖ·TTL) | ex-ttl-load | mô hình tự tính | giả định minh hoạ | Công thức chu kỳ tái tạo: mỗi key sống TTL rồi chờ ~1/λ đến lần đọc kế tiếp; xem mục Số liệu |
| 37 | Refresh-ahead có thể làm tải nạp gấp đôi lazy với key đọc thưa (1 lần/50 giây thay vì 1 lần/100 giây) | ex-refresh-ahead, cp-refresh | mô phỏng | giả định minh hoạ | Xem mục Số liệu |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung). Dòng "suy luận / thực hành phổ biến / giả định" không phải `unverified`: chúng được ghi rõ nguồn gốc lập luận và nội dung không trình bày chúng như sự thật có nguồn.

## Số liệu / ước lượng

Mọi con số là **giả định minh hoạ**, không phải số đo; đã chạy lại bằng Python:

- **Chạy tay eviction** (cache 3 key, `A B C A D A E B A`): FIFO 2/9, LRU 3/9, LFU 3/9 (hoà: đuổi key lâu nhất chưa dùng; đếm LFU tính từ lúc vào cache). **Cache 2 key, `A B A C B A`:** FIFO 2, LRU 1, LFU 2.
- **Quét dữ liệu** (`A B A B A B S1 S2 S3 S4 A B A B`, cache 3): FIFO 6/14, LRU 6/14, LFU 8/14; hit ở 4 lượt cuối: 2, 2, 4. Trạng thái cache từng bước trong bảng `ex-scan` đã khớp mô phỏng.
- **LFU kẹt** (`A A A A A B C D B C D B C D`, cache 3): FIFO 10/14, LRU 10/14, LFU 4/14; 9 lượt cuối: 6, 6, 0.
- **Tải ở tình huống mở đầu:** khách 10.000 × (1 − 0,90) = 1.000/giây; job 1.000 trang/giây (mỗi trang miss) ⇒ tổng 2.000; so với 10.000 × 0,01 = 100/giây ⇒ gấp 20 lần, chạm ngưỡng 2.000 (giả định chung của module). Cache 100.000 key ÷ 1.000 trang/giây ⇒ key quét lấp đầy cache sau ≈ 100 giây (`ex-scan`). (Bản nháp đầu chỉ tính phần khách, "gấp 10 lần"; cold read chỉ ra thiếu phần của job.)
- **TTL ↔ tải (ex-ttl-load):** cận trên `100.000 ÷ TTL` = 20.000 (chặn 10.000), ≈ 1.667, ≈ 55,6 (TTL 1.800 s), ≈ 27,8 (3.600 s). Zipf s = 1, N = 100.000, R = 10.000/giây (tải = Σ λₖ ÷ (1 + λₖ·TTL), λₖ = R ÷ (k·H_N)): 2.668, 913, 53,8, 27,3 ⇒ hit 73%, 91%, 99,5%, 99,7%. Truy cập đều (mỗi key 0,1 lượt/giây): 6.667, 1.429, 27,7 ⇒ hit 33%, 86%, 99,7% (không đưa vào bài). Bài giữ cột cận trên và cột Zipf cho TTL 5 / 60 / 1.800 giây; mọi số là giả định, 99% nền là giả định chung của module.
- **Race:** xác suất ≈ 1 − e^(−m·w) với m = 1/60 miss/giây (key chỉ miss khi hết TTL 60 s), w = 20 ms ⇒ ≈ 0,033% mỗi lần ghi; 1 triệu lần ghi/ngày ⇒ ≈ 333 key cũ/ngày (giả định). Bản trước dùng m = 1 miss/giây ⇒ 2% mỗi lần ghi, mâu thuẫn với `ex-ttl-load` nên đã thay.
- **Độ cũ cộng dồn:** 60 + 5 + 1 = 66 giây (giả định).
- **Refresh-ahead (TTL 60, ngưỡng từ giây 48, đọc đều; mô phỏng trạng thái ổn định 100.000 lượt):** chu kỳ 5 s: lazy 91,7% / refresh ≈ 100%, tải nạp 1,2 lần; 50 s: 50% / ≈ 100%, 2 lần; 40 s: 50% / 50%, 1 lần. Các số cũ 91,5% và 99,7% là hiệu ứng của mô phỏng chỉ 400 lượt (một lần miss đầu tiên = 1/400) và đã được thay bằng trạng thái ổn định (≈ 92%, ≈ 100%).
- **Bài tập 4:** TTL 40 s, 80.000 key, 3% được đọc: 80.000 ÷ 40 = 2.000; 2.400 ÷ 40 = 60; tỉ lệ 33. Ngưỡng từ giây 32: chu kỳ 36 s: lazy 50% / refresh ≈ 100%, tải nạp 1 lần/72 s → 1 lần/36 s (gấp 2); chu kỳ 25 s: 50% / 50%, tải như nhau (mô phỏng).
- **Bài tập 1:** `A A B C D A B A E B`, cache 3: FIFO 3, LRU 3, LFU 4.

## Câu hỏi còn mở / quyết định sau cold read

**Vòng 1 (cold read lần 1) — đã nhận:** `decision` tách thành hai phần (nay chỉ còn một bảng chọn chiến lược chính + một dòng phụ kiện); làm rõ "vài giây" vs TTL và độ cũ cộng dồn; ex-ttl-load là cận trên; tính cả miss của job quét vào tải; hợp nhất hai sequence race thành một và thêm ví dụ replica lag; Δ theo đuôi chậm; bung chữ CDC, nêu ánh xạ hàng → key, version key, tag; caption `fig-evict-trace`, ký hiệu `A¹`; `ex-scan` có bảng trạng thái; refresh-ahead nêu rõ điều kiện hưởng lợi, single-flight, race; read-your-writes nêu cơ chế và primary; cảnh báo `allkeys-*`; thuật ngữ thrashing/CDC/pub/sub/tag định nghĩa trước chỗ dùng; khối `interactive` bỏ khỏi nội dung.

**Vòng 2 (cold read lần 2 + rà soát nhất quán chéo) — đã nhận:**
- `scenario` nêu dung lượng cache (100.000 key), tốc độ job (1.000 trang/giây), ngưỡng DB 2.000/giây; `ex-scan` giải thích "FIFO = LRU chỉ là trùng hợp"; caption `fig-evict-trace` sửa (LRU và LFU chỉ tách nhau ở ví dụ quét); phân biệt pollution (job quét) và thrashing (cache nhỏ hơn working set) ở `terms`, `ex-lfu-stale` và bảng `failure`.
- Chuỗi chạy tay rút còn 6 lượt (`A B C A D A`: FIFO 1, LRU 2, LFU 2) để bớt dài.
- Đoạn Redis viết gọn, đúng nguồn (S1/S2): mặc định `noeviction`; hết mâu thuẫn "mặc định LRU" — nay nói "điểm xuất phát hợp lý" cho LRU.
- Version key nói rõ phiên bản lưu ở đâu và rủi ro bị đuổi/reset; pub/sub, tag được định nghĩa.
- Race: giả định "1 miss/giây" thay bằng ≤ 1 miss/60 s khớp `ex-ttl-load`; thêm lý do Δ phải lớn hơn thời gian đọc-rồi-nạp; `ex-replica-lag` sửa "kể cả ngay sau lần xoá đầu" (lần miss trước lần xoá thứ hai được dọn).
- `ex-staleness-budget`: "mọi hàng *có cache* đều có TTL" (hàng đọc thẳng primary không có); read-your-writes = bỏ qua cache và replica cho phiên đó; thêm hai câu về cách làm mới L1 (TTL ngắn hoặc sự kiện).
- Refresh-ahead: bỏ so sánh "làm mới mọi key bất kể có ai đọc"; nêu cái giá thật (key đọc thưa: tải nạp gấp đôi); bỏ tên Caffeine; sửa số 91,5%/99,7% (xem mục Số liệu); nối single-flight sang bài `cache-failure-modes`; bài tập 4 viết lại cho khớp.
- Bỏ dẫn "remote marker" khỏi nội dung (marker của paper phục vụ đọc chéo vùng; tránh nói quá). Sửa các tuyên bố nói quá: "strong consistency phải bỏ cache" → "thường không cho strong consistency; quyết định phải đúng tuyệt đối thì đọc primary"; "bounded staleness là một dạng eventual consistency" → chặn trên tính từ lúc nạp, `SET` muộn khởi động lại TTL.
- `cp-strategy` (c) đổi sang danh sách chứa nhiều sản phẩm (giảm số bản sao/tag); `cp-lru-predict` giữ đáp án, không còn bị lộ vì đã bỏ khối `pitfall`.
- Ép độ dài: bỏ cột/hàng trùng ý (compare eviction gộp thành gạch đầu dòng, hàng failure trùng, Phần B của `decision`, cột "Câu hỏi cần trả lời" của `fig-three-exits`, cột Zipf hàng 3.600 s), bỏ khối `pitfall`, rút các đoạn văn.

**Đã bác hoặc chỉ nhận một phần (và vì sao):**
- *Rút còn ≤ 4.000 từ theo `wc -w`:* **chưa đạt hẳn** — `content.md` từ 5.015 xuống ≈ 4.550 từ theo `wc -w` (≈ 4.200 không tính ký hiệu bảng và Mermaid). Rút thêm sẽ mất khái niệm trong `covers` hoặc một checkpoint của năm mục tiêu; cách đúng là tách bài (ví dụ delayed double delete + consistency thành bài riêng), nhưng việc đó đổi cấu trúc module nên ngoài phạm vi. Ước đọc ≈ 40 phút gồm checkpoint (xem báo cáo).
- *Câu "LFU của Redis khởi tạo bộ đếm khác 0 để key mới không bị đuổi ngay":* **không đưa vào** — trang S1 không nêu chi tiết này.
- *Thanh toán "đọc rồi trả tiền vẫn có race, cần giao dịch/khoá":* nhận một phần — bài ghi "đọc thẳng primary"; chi tiết khoá/giao dịch thuộc module khác.
- *Cách Redis xoá key hết hạn (passive + active):* bỏ khỏi bài (ngoài trọng tâm).
- *Chuyển Refresh-ahead sang bài 04:* **bác** theo quyết định chung của module (bài 03 giữ `covers`, chỉ trỏ single-flight sang bài 04).

**Còn mở:**
- Có nên dạy thêm 2Q/ARC/TinyLFU/SIEVE như phần đọc thêm? Hiện ngoài phạm vi (S6 liệt kê nhiều thuật toán mới).
- Số liệu "hit ratio 99% → 90%" vẫn là giả định; thay bằng số đo công khai nếu tìm được.
- Thứ tự "xoá → ghi → chờ → xoá" (S4, S5) khác "ghi → xoá → chờ → xoá" (bài): đã ghi chú ở dòng #16.
- Cold read lần 3 cho phần viết lại (bài tập 4, cp-strategy (c), ex-ttl-load) chưa làm.
