---
lesson: hld/scale-and-performance/caching/cache-failure-modes
---

# Research — Khi cache gây sự cố: stampede, penetration, avalanche

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Các nguồn dưới đây đã được **tải về và đọc nội dung thật** (curl vào thư mục tạm, trích đoạn nguyên văn ghi ở cột ghi chú) khi soát lại bài; không phải chỉ đọc kết quả tìm kiếm.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | Nishtala et al., "Scaling Memcache at Facebook" (NSDI '13), mục 3.2.1 Leases | https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf | Lease chống stale set và thundering herd; số liệu 17K → 1,3K truy vấn/giây | primary (paper), đã mở bản gốc |
| S2 | Go `golang.org/x/sync/singleflight` | https://pkg.go.dev/golang.org/x/sync/singleflight | Ngữ nghĩa single-flight / duplicate suppression | primary (tài liệu thư viện), đã mở |
| S3 | Redis docs — Distributed Locks with Redis | https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/ | Khoá bằng `SET … NX PX`, giải phóng chỉ khi token khớp, rủi ro hết hạn khoá trước khi xong việc | primary (docs), đã mở |
| S4 | Redis docs — lệnh `SET` | https://redis.io/docs/latest/commands/set/ | Có tuỳ chọn `NX` và `PX` | primary (docs), đã mở |
| S5 | RFC 5861 — HTTP Cache-Control Extensions for Stale Content, mục 3 | https://www.rfc-editor.org/rfc/rfc5861 | `stale-while-revalidate` | primary (RFC), đã mở |
| S6 | RFC 2308 — Negative Caching of DNS Queries, mục 1–2 | https://www.rfc-editor.org/rfc/rfc2308 | Định nghĩa "negative caching" (tiền lệ ở DNS) | primary (RFC), đã mở |
| S7 | Wikipedia — Bloom filter | https://en.wikipedia.org/wiki/Bloom_filter | "Possibly in set / definitely not in set", không false negative, ~9,6 bit/phần tử ở 1%, `k = (m/n) ln 2` | secondary, đã mở |
| S8 | Redis docs — `redis-cli` | https://redis.io/docs/latest/develop/tools/cli/ | Công cụ `--hotkeys` tồn tại | primary (docs), đã mở; chỉ xác nhận sự tồn tại của tuỳ chọn |
| S9 | Mô phỏng và phép tính của chính bài (Python, seed cố định, chạy khi soát lại) | không lưu trong repo; số học thuần | Mọi con số trong ví dụ | tự tính từ giả định |
| S10 | System-Design_roadmap.md#L550-L573 | repo gốc | Danh sách khái niệm (Cache Stampede, Penetration, Avalanche) do ChatGPT sinh | secondary — chỉ dùng làm danh sách khái niệm |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Nhiều request cùng miss một key thì cùng đi đọc đường tốn kém (database): cơ chế "thundering herd" | fig-stampede, ex-stampede | S1 §3.2.1: "A thundering herd happens when a specific key undergoes heavy read and write activity. As the write activity repeatedly invalidates the recently set values, many reads default to the more costly path." | verified (cơ chế). **Lưu ý:** trong paper herd do key bị ghi/xoá liên tục, bài dùng nghĩa phổ biến "key hết hạn" — nội dung đã nói rõ khác biệt ở đoạn Facebook |
| 2 | Single-flight: nhiều caller cùng key thì chỉ một chạy hàm, caller đến sau chờ bản gốc và nhận cùng kết quả | fig-singleflight | S2: "making sure that only one execution is in-flight for a given key at a time. If a duplicate comes in, the duplicate caller waits for the original to complete and receives the same results." | verified |
| 3 | Gom trong tiến trình chỉ giảm tới số server (20), muốn 1 cần cơ chế dùng chung | ex-singleflight, cp-singleflight | suy luận từ định nghĩa S2 (mỗi tiến trình có bộ gom riêng) | suy luận (logic, không cần nguồn) |
| 4 | Khoá Redis lấy bằng `SET khoá token NX PX ms`, chỉ giải phóng nếu token khớp; người giữ khoá có thể mất khoá khi hết hạn trước khi xong việc | steps (single-flight), failure (khoá phân tán) | S3: "SET resource_name my_random_value NX PX 30000 … The command will set the key only if it does not already exist (NX option), with an expire of 30000 milliseconds (PX option)"; "a client may acquire the lock, get blocked … longer than the lock validity time … and later remove the lock, that was already acquired by some other client." S4 xác nhận có `NX`, `PX` | verified |
| 5 | Lease của Facebook: mỗi key mặc định cấp token nạp lại mỗi 10 giây; client khác được báo chờ ngắn rồi đọc lại; đỉnh truy vấn DB của nhóm key dễ bị herd giảm 17K → 1,3K/giây | đoạn Facebook (sau steps) | S1 §3.2.1: "By default, we configure these servers to return a token only once every 10 seconds per key. Requests for a key's value within 10 seconds of a token being issued results in a special notification telling the client to wait a short amount of time."; "Without leases … peak database query rate of 17K/s. With leases, the peak database query rate was 1.3K/s." | verified |
| 6 | Serve stale: `stale-while-revalidate` cho phép phục vụ response cũ một khoảng, đồng thời làm mới không chặn | đoạn sau steps single-flight | S5 §3: "caches MAY serve the response … after it becomes stale, up to the indicated number of seconds"; "the cache SHOULD attempt to revalidate it while still serving stale responses (i.e., without blocking)" | verified |
| 7 | Avalanche do nhiều key cùng TTL nạp cùng lúc; chặn bằng TTL cộng jitter; số key hết hạn/giây ≈ `N / max(khoảng nạp, khoảng jitter)` | fig-jitter, ex-two-layers | S9 (mô phỏng): 100.000 key nạp 10 s, jitter 120 s → trung bình đỉnh ≈ 910 (công thức 833, nhiễu ngẫu nhiên); nạp 120 s + jitter 120 s → ≈ 868 (công thức 833; công thức cũ `N/(a+b)` cho 417 là **sai**); 2.000 key nạp 1 s, jitter 120 s → trung bình 17, đỉnh mô phỏng 25–34 | giả định minh hoạ + suy luận số học, đã mô phỏng. Tên "Cache Avalanche" là **thuật ngữ cộng đồng**, không có định nghĩa primary |
| 8 | Mất node cache: phần key trên node mất thành miss; tải DB tăng theo tỉ lệ | ex-node-loss, cp-headroom | S9: 4 node mất 1 → 2.575/s; 10 node mất 1 → 1.090/s; 10 node mất 2 → 2.080/s | suy luận số học, đã kiểm |
| 9 | Chia key bằng `hash mod số node`: khi 4 → 3 node chỉ ~25% key giữ nguyên node, ~75% thành miss (~7.525/s) | ex-node-loss | S9 (đếm trên 120.000 giá trị hash: giữ 25%) | suy luận số học, đã kiểm |
| 10 | Penetration: request cho key không tồn tại luôn miss vì không có gì để lưu | ex-penetration | suy luận từ cơ chế Cache-Aside | suy luận. "Cache Penetration" là **thuật ngữ cộng đồng**, tên gọi không thống nhất giữa tài liệu |
| 11 | Negative caching = lưu kết quả "không có" | steps penetration | S6 mục 1–2: "'Negative caching' - the storage of knowledge that something does not exist." | verified (định nghĩa, từ DNS) |
| 12 | TTL âm ngắn; rủi ro: che bản ghi vừa tạo, lưu nhầm lỗi tạm thời thành "không có", tốn chỗ với id ngẫu nhiên; xoá key âm khi tạo bản ghi | steps penetration, cp-negcache, failure | suy luận từ định nghĩa S6 và cơ chế TTL | suy luận (thiết kế phòng thủ, không có nguồn trực tiếp) |
| 13 | Bloom filter trả "possibly in set" / "definitely not in set"; không có false negative; không xoá được phần tử | steps penetration | S7: "False positive matches are possible, but false negatives are not – in other words, a query returns either 'possibly in set' or 'definitely not in set'."; "Elements can be added to the set, but not removed" | verified |
| 14 | Cỡ filter: ~9,6 bit/phần tử ở 1% nhầm → 10 triệu id ≈ 12 MB; ~1% id lạ lọt qua (3.000 × 1% = 30/giây) | steps penetration | S7: "A Bloom filter with a 1% error and an optimal value of k … requires only about 9.6 bits per element"; `k = (m/n) ln 2`; S9: `m = −n·ln p/(ln 2)²` = 95,85 triệu bit ≈ 12 MB | verified (9,6 bit/phần tử); số 12 MB và 30/giây là số học từ giả định |
| 15 | Hot key: mỗi key nằm trên một node nên tổng tải thấp vẫn có thể đè một node; thêm node không giúp | ex-hotkey | suy luận từ mô hình phân vùng key | suy luận (số trong ví dụ là giả định) |
| 16 | Giảm hot key: L1 trong tiến trình TTL ngắn; nhân bản key bằng hậu tố; chỉ chia đều nếu các bản ở node khác nhau. 4 bản hash ngẫu nhiên vào 4 node: số bản lớn nhất trên một node = 1 (9,375%), 2 (70,3%), 3 (18,75%), 4 (1,56%) ⇒ kỳ vọng 2,125, P(≥ 3) ≈ 20,3%; tải node tệ nhất `2.000 × k + 500` = 2.500 / 4.500 / 6.500 / 8.500 | fig-hotkey, ex-hotkey, bài tập 6 | S9: liệt kê đủ 4⁴ = 256 cách đặt (vòng 2) | suy luận số học (kỹ thuật là thực hành phổ biến, chưa có nguồn primary) |
| 17 | Có công cụ đo key nóng của Redis (`redis-cli --hotkeys`) | đoạn "đo lượt đọc theo key" | S8 (tài liệu `redis-cli` có liệt kê tuỳ chọn `--hotkeys`) | verified (chỉ sự tồn tại của tuỳ chọn, không dùng thêm khẳng định nào về hành vi) |
| 18 | Cold start: cache rỗng làm hit ratio 0%, toàn bộ lượt đọc rơi xuống DB; warming = nạp trước key hay đọc, giới hạn tốc độ, TTL jitter, mở dần lưu lượng | ex-headroom, ex-warming, cp-warming | suy luận; bài `cache-patterns` đã nêu rủi ro "cache sống lại rỗng" | suy luận (thực hành phổ biến) |
| 19 | Thử lại ngay khi lỗi làm tải gấp `(số lần thử lại + 1)×`: 3 lần thử lại ⇒ gấp 4 | problem | suy luận số học (10.000 × 4 = 40.000 là cận trên) | suy luận số học |
| 20 | Hai lớp phòng thủ bổ sung nhau, cùng điều kiện nạp 20 ms: không có gì `2.000 + 2.000 × (5 × 0,02) + 100 = 2.300` (vượt ngưỡng → database chậm → vòng xoáy lên tới 10.000 như scenario); chỉ single-flight 2.100 (> 2.000); chỉ jitter `16,5 × 1,1 + 100 ≈ 118`; cả hai `16,5 + 100 ≈ 117` | ex-two-layers | S9; giả định nền 100/s, mỗi key 5 lượt đọc/giây, nạp lại 20 ms | giả định minh hoạ + số học đã kiểm |
| 21 | Stampede cũng xảy ra ngay sau khi xoá key nóng lúc ghi: 2.000 lượt/giây × 22 ms = 44 truy vấn giống nhau sau mỗi lần xoá (số của bài `cache-patterns`, `ex-delete-cost`) | đoạn mở mục Stampede | suy luận từ cơ chế Cache-Aside + giả định bài 02 | suy luận số học |
| 22 | Làm mới nền (refresh-ahead) cũng cần single-flight hoặc khoá, nếu không nhiều request trong cửa sổ làm mới cùng làm mới (bài `eviction-and-invalidation` đã nêu lưu ý chống trùng) | đoạn sau steps single-flight | suy luận; bài 03 trỏ sang bài này | suy luận (logic) |
| 23 | Node cache = một máy/shard trong cụm; mỗi key thuộc đúng một node | terms (Node cache), ex-node-loss, ex-hotkey | suy luận từ mô hình phân vùng key; chi tiết ở module `partitioning` | suy luận (định nghĩa dùng trong bài) |
| 24 | Bloom filter chỉ đáng khi id *thưa* trong khoảng hợp lệ; id liền mạch thì kiểm tra khoảng ở lớp 1 đủ (ví dụ id đã cấp 1…50 triệu, 10 triệu còn tồn tại) | ex-penetration, steps penetration | suy luận; con số id là giả định minh hoạ | suy luận (giả định minh hoạ) |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo, và được gắn nhãn "giả định" trong nội dung. Các kết quả tính đã kiểm bằng Python (S9):

- 10.000 lượt/giây × (1 − hit ratio): 99% → 100; 90% → 1.000; 80% → 2.000 (chạm ngưỡng giả định); 0% → 10.000.
- Sự cố mở đầu: toàn bộ 10.000 lượt đọc/giây vào 2.000 key đều miss ⇒ 10.000 truy vấn (đã gồm 2.000 lần nạp lại); cận trên, bỏ qua 100 truy vấn nền.
- Stampede: `500 × 0,5 = 250`; truy vấn 2 s: `500 × 2 = 1.000`. Single-flight trong từng server: 20; toàn cục: 1.
- Jitter: bảng ở dòng 7; công thức đỉnh `N / max(a, b)` (a = khoảng nạp, b = khoảng jitter); công thức `N / (a + b)` mà bản đầu của bài dùng **bị loại** vì cho 417 khi mô phỏng ra khoảng 868.
- Hai lớp phòng thủ: không có gì `2.000 + 2.000 × 0,1 + 100 = 2.300`; chỉ single-flight `2.000 + 100 = 2.100`; chỉ jitter `16,5 × 1,1 + 100 ≈ 118`; cả hai `16,5 + 100 ≈ 117`.
- Mất node: 4 node mất 1: `10.000 × (1% + 99% × 25%) = 2.575`; 10 node mất 1: 1.090; 10 node mất 2: 2.080 (cp-headroom); modulo 4 → 3: `10.000 × (1% + 99% × 75%) ≈ 7.525`.
- Penetration: 3.000/s > 2.000 (id đã cấp 1…50 triệu, 10 triệu tồn tại — giả định minh hoạ); negative cache nhóm 10.000 id TTL 60 s: 167/s; id ngẫu nhiên 3.000 × 60 = 180.000 key âm; Bloom 10 triệu id, p = 1%: 95,85 triệu bit ≈ 12 MB, k ≈ 6,6 → 7; lọt 30/giây.
- Hot key: `8.000 + 500 = 8.500` so với 5.000 (170%); nhân bản 4 ép khác node: `2.000 + 500 = 2.500`; để hash tự nhiên: kỳ vọng ≈ 4.750, nhưng ~70% node tệ nhất 4.500 (sát trần) và ~20% từ 6.500 (quá tải); L1: 8.000/20 = 400 lượt/giây mỗi server, TTL 1 s ⇒ ≤ 20 lượt/giây tới node cache.
- Warming: `2.000 × 20 ms = 40 s` (1 luồng) ≈ 50 truy vấn/giây; 10 luồng: 4 s ≈ 500/giây.
- Retry: `10.000 × 4 = 40.000` (cận trên).

Không dùng các số này như số đo của Redis hay database thật.

## Câu hỏi còn mở và đề xuất đã bác (sau hai vòng cold read)

- **Đã bác — "bỏ hẳn tham chiếu `retry-discipline` vì học viên chưa học":** id có thật (bài `planned` trong module rate-limiting) và là nơi dạy cách thử lại đúng; giữ một dòng trỏ tới, bỏ retry storm khỏi `terms` và `pitfall`.
- **Đã bác — tách bài hot key + warming:** vẫn phải dạy đủ 7 khái niệm `covers` trong bài này; thay vào đó rút văn xuôi và gộp bảng.
- **Đã bác — đọc hot key từ replica "bị bỏ sót":** đã thêm ở mức một dòng trong bản nháp rồi cắt để giữ độ dài; hai cách (L1, nhân bản hậu tố) là đủ cho mục tiêu học tập, replica read có thể thêm khi review nếu muốn.
- **Đã bác một phần — thêm câu hỏi liên hợp "flash sale hai lớp" thành checkpoint riêng:** ví dụ `ex-two-layers` đã làm việc này; thêm bài tập tương ứng ở `exercises.md`.
- Còn mở: tên gọi "avalanche" và "penetration" không có định nghĩa primary (thuật ngữ cộng đồng); kỹ thuật nhân bản key và L1 cho hot key mới ở mức suy luận/thực hành phổ biến, có thể bổ sung nguồn về hot key từ một bài kỹ thuật của hệ thống lớn khi review.
- Độ dài `content.md`: xem mục vòng 2 bên dưới (đã giảm xuống `wc -w` ≈ 4.040 từ, từ 4.513).

### Vòng 2 (cold read lần hai, rà soát nhất quán chéo, render Mermaid)

- **Đã sửa:** scenario ("thêm 10.000" → tổng 10.000 đã gồm 2.000 lần nạp); `ex-two-layers` cùng điều kiện nạp 20 ms (hàng "không có gì" 2.300 rồi vòng xoáy); phép tính nhân bản hậu tố (kỳ vọng 2,125 bản, ~20% quá tải); `fig-hotkey` có 8.000 → 400/server → 20; note Mermaid tràn mép (đã render lại bằng Chromium headless + Mermaid 10.9.3 và xem ảnh); id sản phẩm thưa để Bloom có ý nghĩa; cold start vs avalanche (cả cache vs một phần); `NX PX`/token/lease được giải thích; node cache được định nghĩa trước khi dùng; stampede sau `DEL` và refresh-ahead + single-flight (hai lời hứa chéo của bài 02/03); `cp-headroom` đổi sang 10 node mất 2 để không trùng `ex-node-loss`.
- **Đã bác một phần — bỏ `cp-headroom`:** mục tiêu 2 (tính tải) sẽ không còn checkpoint; giữ lại nhưng đổi sang "10 node mất 2 node" (2.080) và bỏ ca đó khỏi `ex-node-loss` để hết trùng.
- **Chưa thêm — đọc từ replica của shard nóng:** vẫn chỉ nêu hai cách (L1, nhân bản hậu tố) cho gọn; `ex-hotkey` nói "thêm node không giúp" chỉ cho trường hợp key vẫn nằm trên một node.
- **Chưa làm:** cold read lần ba cho bản vòng 2. Độ dài `content.md` sau vòng 2: `wc -w` ≈ 4.040 (gồm ký tự bảng và code Mermaid; phần văn xuôi thuần ≈ 3.450 từ).
