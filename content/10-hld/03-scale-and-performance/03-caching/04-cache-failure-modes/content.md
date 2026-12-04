---
lesson: hld/scale-and-performance/caching/cache-failure-modes
---

# Khi cache gây sự cố: stampede, penetration, avalanche

Database đã **quen dựa vào** cache: khi hit ratio tụt đột ngột — dù cache "chạy đúng thiết kế" — database có thể sập theo. Câu hỏi thiết kế: những kiểu sự cố nào do cache gây ra hoặc làm lộ ra, và mỗi kiểu được chặn bằng cơ chế nào, với cái giá gì?

:::scenario
Flash sale của một sàn thương mại điện tử mở lúc **20:00**; **10.000 lượt xem/giây** (giả định) đổ vào 2.000 sản phẩm của đợt sale. Bình thường hit ratio 99%, database nhận khoảng 100 truy vấn/giây và chịu tối đa khoảng **2.000 truy vấn/giây** (giả định). Lúc **19:50**, một job nạp trước 2.000 sản phẩm đó vào Redis trong khoảng 1 giây, cùng TTL 10 phút.

Đúng **20:00:00**, cả 2.000 key hết hạn cùng lúc. Cả 10.000 lượt đọc/giây đều miss: 10.000 truy vấn (đã gồm 2.000 lần nạp lại), gấp 5 lần ngưỡng. Database chậm đi, mỗi lần nạp kéo từ 20 ms lên cỡ 1 giây nên miss chồng thêm; request timeout, ứng dụng thử lại; trang chết đúng lúc sale mở. Lạ ở chỗ: Redis **không hỏng**, mọi key hết hạn đúng như TTL — cache dựng để *bảo vệ* database lại là điểm khởi đầu của sự cố.
:::

:::problem
Ba phản xạ đầu tiên, mỗi cái hỏng một kiểu:

1. **Tăng TTL thật dài** (24 giờ): hỏng kiểu *dữ liệu cũ* — giá, tồn kho sai nằm lại cả ngày; key vẫn hết hạn đồng loạt, chỉ muộn hơn.
2. **Nâng năng lực database lên 5 lần**: hỏng kiểu *chi phí* — trả tiền cho thứ gần như không dùng.
3. **Thử lại ngay khi lỗi**: hỏng kiểu *tự khuếch đại* — mỗi request thử lại 3 lần thì tải gấp 4 lần (cách đúng ở `hld/scale-and-performance/rate-limiting/retry-discipline`).

Câu hỏi thật: **làm sao để hit ratio không tụt đột ngột — và khi nó vẫn tụt, làm sao để database không bị đè?**
:::

:::analogy
Cache là **kệ hàng ở mặt tiền**, database là **kho phía sau** chỉ có vài nhân viên. Kệ trống *đồng loạt* đúng giờ mở cửa thì đám đông chen vào kho; hỏi món không có thì nhân viên về tay không; một món quá hot thì một góc kệ bị vây kín. **Chỗ phép ví dụ sai:** nhân viên cửa hàng tự nói "đợi nhé, một người đi lấy cho cả nhóm"; các server không tự biết nhau, phải *thiết kế* cơ chế đó, và nó cũng có thể hỏng.
:::

:::terms
- **Ngưỡng chịu tải** — số truy vấn/giây tối đa một thành phần xử lý được trước khi chậm hẳn (database: **2.000/giây**, giả định).
- **Node cache** — một máy (hoặc shard) trong cụm cache; cụm chia key cho nhiều node, mỗi key thuộc đúng một node (cách chia: `hld/distributed-systems/membership-and-partitioning/partitioning`).
- **Cache lạnh / ấm** — lạnh: rỗng nên hit ratio thấp; ấm: đã chứa các key hay được đọc. **Cold start** là lúc cache bắt đầu chạy khi còn lạnh (sau deploy, khởi động lại, hoặc **failover** — chuyển sang bản dự phòng, có thể rỗng).
:::

## Khung chung: hit ratio tụt nhanh hơn database kịp chịu

:::concept
Database được cấp tài nguyên với *giả định ngầm* rằng cache đỡ phần lớn lượt đọc. Các sự cố trong bài thuộc hai nhóm: (a) hit ratio tụt nhanh hơn database kịp chịu — stampede, avalanche, penetration, cold start; (b) cache vẫn trúng nhưng *một node* bị đè — hot key. Chặn sự cố là giữ hit ratio ổn định, hoặc giữ cho phần miss không dồn vào database cùng lúc.
:::

:::example{id="ex-headroom"}
**Giả định:** 10.000 lượt/giây; database chịu 2.000/giây. Truy vấn xuống database = `10.000 × (1 − hit ratio)`: hit ratio **99%** → 100/giây (5% ngưỡng); **80%** → 2.000/giây (**chạm ngưỡng**); **0%** (cache lạnh) → 10.000/giây (500%). Khoảng đệm chỉ **19 điểm phần trăm**.
:::

## Cache Stampede: một key mất hiệu lực, nhiều request cùng đi tải

Khi *một* key rất nóng hết hạn, mọi request tới lúc key còn rỗng đều miss, và vì chưa ai nạp xong nên **tất cả cùng đọc database** — cùng truy vấn, cùng kết quả. Đó là cache stampede (thundering herd); nó đè **database**, còn hot key (phần sau) đè **một node cache**. Key cũng rỗng ngay sau khi bị xoá lúc ghi (bài `cache-patterns`: 2.000 lượt/giây × 22 ms = 44 truy vấn giống nhau sau *mỗi* lần xoá) — cùng cơ chế, cùng cách chặn.

:::figure{id="fig-stampede" kind="sequence" caption="Stampede: nhiều request cùng miss trên một key mất hiệu lực, mỗi request tự chạy một truy vấn giống hệt xuống database"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant R1 as Request 1
  participant R2 as Request 2
  participant C as Cache
  participant DB as Database
  R1->>C: GET product:42
  C-->>R1: miss
  R2->>C: GET product:42
  C-->>R2: miss
  R1->>DB: truy vấn nặng cho id 42
  R2->>DB: cùng truy vấn nặng
  Note over R1,DB: N request miss thành N truy vấn giống nhau
```
:::

:::example{id="ex-stampede"}
**Giả định:** key `product:42` được đọc **500 lần/giây**; truy vấn mất **500 ms**. Từ lúc key rỗng đến lúc request đầu nạp xong có `500 × 0,5 = 250` request miss: **250 truy vấn nặng giống hệt** cho *một* key (database chậm, truy vấn mất 2 giây: `500 × 2 = 1.000`).
:::

### Request Coalescing (Single-flight): chỉ một người đi tải

Khi nhiều request cùng cần nạp *một key*, chỉ **một** request đi tải; các request còn lại **chờ** rồi dùng chung kết quả. Đó là request coalescing hay single-flight (thư viện Go `singleflight` mô tả đúng ngữ nghĩa này).

:::figure{id="fig-singleflight" kind="sequence" caption="Single-flight: chỉ request đầu tiên đi tải; request sau chờ và nhận cùng kết quả"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant R1 as Request 1
  participant R2 as Request 2
  participant SF as Bộ gom
  participant DB as Database
  R1->>SF: miss, cần tải product:42
  SF->>DB: một truy vấn duy nhất
  R2->>SF: miss, cần tải product:42
  Note over R2,DB: đã có người tải, Request 2 chờ
  DB-->>SF: kết quả
  SF-->>R1: kết quả
  SF-->>R2: cùng kết quả
```
:::

:::example{id="ex-singleflight"}
Tiếp ví dụ trước: 250 request miss trong 500 ms, giả định chia đều trên **20 server**, server nào cũng có request miss. Không gom: **250** truy vấn. Single-flight trong từng server (trong tiến trình): **20**, mỗi server một người tải — giảm hơn 12 lần mà không cần hạ tầng mới. Single-flight toàn hệ thống (khoá dùng chung): **1**, nếu khoá hoạt động đúng — nhưng thêm một chỗ có thể hỏng.
:::

:::steps
**Single-flight toàn hệ thống bằng khoá Redis.** Lấy khoá bằng `SET khoá token NX PX thời_hạn`: chỉ tạo được nếu khoá chưa có (`NX`), tự hết hạn sau `thời_hạn` ms (`PX`); `token` là chuỗi ngẫu nhiên của người lấy, chỉ token khớp mới được giải phóng khoá.

1. Request miss thử lấy khoá của key; ai lấy được là **người tải**.
2. Người tải **đọc lại cache** (có thể người khác vừa nạp xong); vẫn rỗng mới đọc database, ghi cache, giải phóng khoá. Thiếu bước này, 249 request lần lượt lấy khoá và vẫn tải *tuần tự*.
3. Request không lấy được khoá **chờ ngắn rồi đọc lại cache**, hoặc **trả tạm giá trị cũ** nếu có; đừng chờ vô hạn.
:::

Facebook dùng ý tưởng này dưới tên *lease* (quyền nạp lại tạm thời cho đúng một client): đỉnh truy vấn database của nhóm key hay bị herd giảm từ 17K xuống 1,3K/giây (NSDI '13; ở paper herd do key bị ghi/xoá dồn dập, không do TTL). Hai cách bổ sung đổi chút độ tươi lấy sự ổn định: **serve stale** — trả tạm giá trị cũ trong lúc *một* request làm mới ở nền (RFC 5861, `stale-while-revalidate`); và **refresh-ahead** (bài trước) — nạp lại *trước khi* hết hạn. Làm mới nền cũng phải qua single-flight hoặc khoá: nếu không, mọi request rơi vào cửa sổ làm mới sẽ cùng làm mới.

## Cache Avalanche: nhiều key (hoặc cả cache) mất hiệu lực cùng lúc

Stampede là *một* key bị nhiều request đánh; **avalanche** (tuyết lở) là *nhiều key* mất hiệu lực cùng lúc nên tổng miss vượt ngưỡng database. Hai nguồn: cùng TTL nạp cùng lúc (sự cố mở đầu), hoặc một *phần* cache biến mất (node chết). Cả cache rỗng gọi riêng là cold start (phần Warming).

### Nguồn 1: cùng TTL, cùng thời điểm nạp

Cách chặn đơn giản nhất: **TTL cộng jitter** — thêm lượng ngẫu nhiên (jitter) vào TTL mỗi key để các key hết hạn rải đều. Số key hết hạn mỗi giây xấp xỉ `N / max(khoảng nạp, khoảng jitter)`: chia cho khoảng *dài hơn* trong hai khoảng.

:::figure{id="fig-jitter" kind="table" caption="Mô phỏng 2.000 key nạp trong 1 giây: TTL cố định dồn hết hạn vào 1 giây, jitter rải ra hơn hai phút"}
| Cách đặt TTL | Hết hạn rải trong | Key hết hạn mỗi giây |
|---|---|---|
| TTL cố định 600 s | khoảng 1 giây | **2.000** (mỗi key ít nhất một lần nạp lại → đã ≥ 2.000 truy vấn/giây, chạm ngưỡng) |
| TTL 600 s + jitter 0–20% | khoảng 121 giây | **trung bình ≈ 17; đỉnh mô phỏng 25–34** |

*Giả định minh hoạ (`2.000 / 120 ≈ 17`). Đây là số **key**, không phải số truy vấn: mỗi key còn kéo theo nhiều request miss.*
:::

Giá của jitter: tuổi thọ key không đoán trước chính xác; nếu "cũ tối đa 10 phút" là yêu cầu cứng, đặt jitter *trong* giới hạn (TTL 540–600 s). Quay lại sự cố mở đầu: hai lớp phòng thủ **bổ sung** nhau.

:::example{id="ex-two-layers"}
**Giả định:** nền 100 truy vấn/giây; mỗi key 5 lượt đọc/giây; nạp lại mất 20 ms (database chưa chậm). Với jitter, dùng `2.000 / 121 giây ≈ 16,5` key/giây (bảng trên làm tròn thành ≈ 17).

- **Không có gì:** `2.000 + 2.000 × (5 × 0,02) + 100 = 2.300` — vượt ngưỡng, database chậm, vòng xoáy lên 10.000.
- **Chỉ single-flight:** `2.000 + 100 = 2.100` — vẫn vượt, vì 2.000 key vẫn cùng hết hạn.
- **Chỉ jitter 0–20%:** `16,5 × 1,1 + 100 ≈ 118` — ổn lúc bình thường; database chậm thì stampede lộ ra.
- **Cả hai:** `16,5 + 100 ≈ 117` — dư dả, chịu được cả khi database chậm.
:::

### Nguồn 2: mất một phần cache

:::example{id="ex-node-loss"}
**Giả định:** 4 node chia đều key; hit ratio 99%; 10.000 lượt/giây; database chịu 2.000/giây. Một node chết **và key của nó chưa được nạp lại ở đâu khác**: `1% + 99% × 25% = 25,75%` miss, tức `2.575/giây` — **vượt ngưỡng**, dù ba node còn lại vẫn khoẻ. Với 10 node, mất 1 node chỉ còn `10.000 × (1% + 99% × 10%) = 1.090/giây`. Chia key bằng `hash(key) mod số node` thì khi 4 node còn 3, khoảng 75% key đổi node và thành miss (`≈ 7.525/giây`).
:::

Cần **cả hai**: nhiều node nhỏ *và* nhân bản. Lớp cuối bảo vệ chính database: **load shedding** (từ chối bớt request khi quá tải thay vì để tất cả cùng chậm) và **circuit breaker** (ngắt tạm đường gọi đang lỗi) — ở `hld/scale-and-performance/rate-limiting/overload-protection` và `hld/architecture-and-integration/distributed-patterns/resilience`.

## Cache Penetration: hỏi những key không hề tồn tại

Stampede và avalanche xoay quanh key *có* trong database nhưng chưa nằm trong cache. **Penetration** (xuyên thủng): request hỏi key **không tồn tại ở đâu cả**; database trả "không có", không có gì để lưu, nên lần sau lại miss.

:::example{id="ex-penetration"}
**Giả định:** id đã cấp nằm trong `1…50.000.000`, hiện chỉ 10 triệu còn tồn tại. Một bot quét `GET /product/{id}` với id ngẫu nhiên, **3.000 request/giây**, hầu hết không tồn tại. Coi như database nhận ~3.000 truy vấn/giây — **vượt ngưỡng 2.000** — chỉ từ bot.
:::

Các lớp chặn, xếp **theo đường đi của request, từ rẻ đến đắt**:

:::steps
1. **Kiểm tra đầu vào và giới hạn tốc độ** (ở rìa): id sai định dạng hoặc ngoài khoảng đã cấp bị loại ngay; giới hạn tốc độ theo IP/khách cắt nguồn bot (`hld/scale-and-performance/rate-limiting`). Bot hỏi id *trong khoảng* thì vượt qua.
2. **Bloom filter** trước cache: trả lời "chắc chắn không có" hoặc "có thể có" (không bao giờ sai theo chiều "không có"). Nạp mọi id còn tồn tại; id "chắc chắn không có" thì từ chối. Với 10 triệu id, tỉ lệ nhầm 1%: cỡ **12 MB** (≈ 9,6 bit mỗi id). Giá: khoảng **1% id lạ vẫn lọt** (≈ `3.000 × 1% = 30/giây`), và id *mới tạo* phải thêm ngay, nếu không bị từ chối nhầm (cách hoạt động: `hld/data/probabilistic-data-structures/bloom-filter`). Chỉ đáng khi id *thưa* trong khoảng hợp lệ; id liền mạch thì lớp 1 đủ.
3. **Negative caching** — lưu cả kết quả "không có" với **TTL ngắn**. Chỉ có ích khi *cùng một id lạ bị hỏi lặp lại*: nếu đứng một mình và bot lặp trong nhóm 10.000 id, TTL âm 60 giây thì còn `10.000 / 60 ≈ 167/giây` thay vì 3.000.
:::

Ba bẫy của negative caching: **id ngẫu nhiên không lặp** làm nó vô dụng (3.000 key âm/giây × 60 giây = 180.000 key) và, nếu cache nhỏ, đẩy key thật ra khỏi cache; **lỗi tạm thời** (timeout) bị lưu nhầm thành "không có"; **key âm che bản ghi vừa tạo**, nên phải xoá key âm khi tạo bản ghi (xoá này cũng có thể dính race như bài trước).

## Hot Key Problem: một key quá nóng cho một node

Hot key thuộc nhóm (b): hit ratio vẫn cao, nhưng **một node cache** bị đè, vì mỗi key nằm trên đúng một node.

:::example{id="ex-hotkey"}
**Giả định:** cache 4 node, mỗi node chịu tối đa **5.000 lượt/giây**; tổng tải 10.000. Một key flash sale nhận **8.000 lượt/giây**; 2.000 còn lại chia đều (mỗi node thêm 500). Node chứa key nóng nhận `8.000 + 500 = 8.500` — **170%** năng lực — trong khi ba node kia gần như rảnh. Thêm node không giúp: key vẫn nằm trên đúng một node.
:::

:::figure{id="fig-hotkey" kind="architecture" caption="L1 trong mỗi server chặn phần lớn lượt đọc: 8.000 lượt/giây vào key nóng còn 20 lượt/giây tới node cache"}
```mermaid {scale: 0.8}
flowchart TB
  U["Người dùng: 8.000 lượt/giây vào key nóng"] --> S["20 server, mỗi server nhận 400 lượt/giây"]
  S --> L1["L1 mỗi server, TTL 1 giây: chặn 399 trên 400 lượt"]
  L1 -- "mỗi server 1 lượt/giây, tổng 20" --> N["Node cache giữ key nóng"]
  N -. miss .-> DB[("Database")]
```
:::

Hai cách giảm, mỗi cách một cái giá:

- **L1 cục bộ trong tiến trình** cho key nóng, TTL 1–2 giây: 20 server × 1 lượt/giây = 20 lượt/giây thay vì 8.000. Giá: cũ tới 1 giây; và L1 cũng cần single-flight, nếu không mỗi lần L1 hết hạn hàng trăm request trong một server cùng hỏi node cache.
- **Nhân bản key bằng hậu tố:** lưu `product:42#0` … `#3` (mỗi bản 2.000 lượt/giây), đọc ngẫu nhiên một bản. Chỉ chia đều (mỗi node `2.000 + 500 = 2.500`) nếu 4 bản nằm trên 4 node *khác nhau*; để hash tự nhiên, xác suất đó chỉ `4!/4⁴ ≈ 9,4%`, ~70% node tệ nhất giữ 2 bản (4.500, sát trần 5.000) và ~20% giữ từ 3 bản (từ 6.500, quá tải). Giá: khi ghi phải xoá cả 4 bản.

Phải **đo lượt đọc theo key** (Redis có `redis-cli --hotkeys`) rồi chỉ áp các cách trên cho key nóng.

## Cache Warming: đừng để cache bắt đầu rỗng

Cache sống lại đúng lúc đang rỗng (bài `cache-patterns`) còn nguy hiểm hơn cache chết hẳn: đó là **cold start**, hit ratio 0% và toàn bộ lượt đọc rơi xuống database (hàng 0% của `ex-headroom`). Failover sang Redis rỗng là cold start (*cả* cache mất); mất một node là avalanche (một *phần* mất). **Cache warming** là nạp trước các key nhiều khả năng được đọc *trước khi* cho cache nhận tải thật. Job 19:50 ở sự cố mở đầu có làm ấm, nhưng nạp dồn 1 giây với cùng TTL nên tự dựng bom hẹn giờ: warming đúng phải **kiểm soát tốc độ nạp** và **đặt TTL có jitter**.

:::example{id="ex-warming"}
**Giả định:** nạp 2.000 sản phẩm sale, mỗi lần 20 ms, TTL 600 s + jitter 0–20%. Nạp tuần tự (1 luồng): `2.000 × 20 ms = 40 s`, tức khoảng **50 truy vấn/giây**; 10 luồng: 4 s, khoảng 500/giây — cả hai dưới ngưỡng 2.000. Để người dùng làm ấm lúc 20:00 thì tải lên tới 10.000/giây và database sập trước khi cache ấm.
:::

Lấy danh sách key từ nguồn đáng tin (sản phẩm sale, top key theo log). Sau failover thì **mở dần lưu lượng**: định tuyến 10% → 50% → 100% người dùng tới cache mới, chỉ tăng bước khi hit ratio đủ cao và tải database còn xa ngưỡng; phần chưa mở nhận trang tĩnh hoặc bị từ chối bớt. Key ngoài danh sách ấm dần qua miss, được bảo vệ bởi single-flight và giới hạn tải. Giá: tốn công, nạp cả key không ai đọc, danh sách sai thì vô ích.

## Chẩn đoán và chọn cách chặn

:::decision
Đọc **cả năm dòng**; nhiều dòng có thể cùng đúng (sự cố mở đầu là avalanche kèm stampede, nên cần cả jitter và single-flight).

| # | Quan sát | Chẩn đoán | Cách chặn chính |
|---|---|---|---|
| 1 | Cả cache rỗng (deploy, failover); hit ratio từ ~0 tăng dần | Cold start | Warming có kiểm soát tốc độ; mở dần lưu lượng |
| 2 | Hit ratio tụt ở *một phần* key: nhiều key cùng hết hạn (theo chu kỳ TTL) hoặc mất node | Avalanche | Jitter TTL; nhiều node + nhân bản; giới hạn tải |
| 3 | Rất nhiều truy vấn *giống hệt* trên một key vừa hết hạn hoặc bị xoá | Stampede | Single-flight; refresh-ahead; serve stale |
| 4 | Hit ratio thấp kéo dài; truy vấn id lạ trả 0 dòng | Penetration | Kiểm tra đầu vào; Bloom filter; negative cache; rate limiting |
| 5 | Một node nghẽn, node khác rảnh, hit ratio vẫn cao | Hot key | L1 cho key nóng; nhân bản key |

Dòng 1–4 đè **database**; dòng 5 đè **một node cache**. Stampede khác hot key: stampede là cái giá *lúc key mất hiệu lực* (thoáng qua), hot key là *tải đều đặn* lên một node.
:::

:::tradeoff
Mọi cơ chế đổi **độ tươi hoặc chi phí lấy sự ổn định**: serve stale, L1, negative cache làm khách thấy dữ liệu cũ hơn; nhân bản, warming, khoá phân tán tốn công và tiền. Hỏi: *dữ liệu này chịu cũ bao lâu, sự cố nào có thể xảy ra?* Ảnh bìa chịu cũ 30 giây → L1 và serve stale thoải mái; tồn kho lúc thanh toán → đọc thẳng database.
:::

:::failure
Mỗi lớp bảo vệ có cách hỏng riêng; không nghĩ trước thì nó thành sự cố mới.

| Cơ chế | Cách hỏng → giảm thiểu |
|---|---|
| Jitter, warming | Jitter quá lệch thì key hết hạn quá sớm; warming nạp sai key hoặc quá nhanh thì tự gây tải → jitter trong giới hạn độ cũ; danh sách từ log, giới hạn tốc độ |
| Single-flight, khoá phân tán | Người tải chậm, lỗi hoặc chết thì cả nhóm chờ theo; TTL khoá ngắn hơn thời gian tải thì hai người cùng tải → giới hạn thời gian chờ, trả giá trị cũ, TTL khoá dài hơn thời gian tải |
| Nhiều node, nhân bản | Nhiều node thì xác suất *có node chết* cao hơn; cả hai bản chết vẫn mất → giới hạn tải cho database |
| Bloom filter, negative cache | Bản ghi mới bị từ chối (chưa vào filter) hoặc bị key âm che; lưu nhầm lỗi tạm thời → thêm id ngay, xoá key âm, TTL âm 30–60 giây, chỉ lưu "không có" thật |
| L1 cho key nóng | Mỗi server một L1 nên thấy giá trị khác nhau → TTL L1 ngắn |
| Cả lớp cache | Cache chết hoàn toàn → database có giới hạn tải riêng và đường rơi về |

Nguyên tắc chung: **không cơ chế nào thay được giới hạn tải riêng cho database** — cache giảm xác suất sự cố, giới hạn tải quyết định có sập dây chuyền hay không.
:::

:::checkpoint{id="cp-diagnose" objective="1"}
**Câu hỏi.** Chọn *một* kiểu đúng nhất (stampede / avalanche / penetration / hot key / cold start) — nguyên nhân chính, dù sự cố thật có thể nhiều nhãn:
(a) Cùng một truy vấn `WHERE id = 42` xuất hiện 300 lần trong một giây ngay sau 20:00:03; key khác bình thường.
(b) Hit ratio tụt 99% → 60% đúng mỗi 10 phút kể từ lần nạp hàng loạt; TTL 10 phút.
(c) Hit ratio thấp kéo dài; database nhận hàng nghìn truy vấn/giây với id *khác nhau mỗi lần* trong khoảng đã cấp (`31204877`, `7019552`…), đều trả 0 dòng.
(d) CPU một node Redis 95%, các node khác 20%, hit ratio 99%.
(e) Vừa failover sang Redis *rỗng*; ba phút đầu hit ratio 2% rồi tăng dần lên 95%.

**Đáp án.** (a) **Stampede** — một key, truy vấn giống hệt. (b) **Avalanche** — nhiều key, chu kỳ khớp TTL. (c) **Penetration** — id lạ, kết quả rỗng. (d) **Hot key** — hit ratio cao nhưng một node nghẽn. (e) **Cold start** — *cả* cache rỗng (avalanche chỉ mất một phần). Dễ nhầm (a) với (b): khác ở *số key*.
:::

:::checkpoint{id="cp-headroom" objective="2"}
**Câu hỏi.** Giả định như `ex-node-loss`: cache 10 node mất **2** node cùng lúc. Tải xuống database bao nhiêu, có vượt ngưỡng không, bạn làm gì?

**Đáp án.** `1% + 99% × 20% = 20,8%` → `2.080/giây`, **vượt** ngưỡng (mất 1 node thì 1.090, chưa vượt). Làm: nhân bản key để còn bản dự phòng và đặt giới hạn tải cho database; thêm node chỉ giảm mức hỏng.
:::

:::checkpoint{id="cp-singleflight" objective="3"}
**Câu hỏi.** Key `product:42` có 250 request miss trong 500 ms trên 20 server. Bạn bật single-flight trong tiến trình: bao nhiêu truy vấn xuống database? Muốn còn 1 thì cần thêm gì, giá là gì?

**Đáp án.** **20** (mỗi server một người tải). Muốn còn 1 cần **khoá dùng chung** (khoá Redis có TTL) hoặc lease, và người tải đọc lại cache trước khi tải. Giá: thêm thành phần có thể hỏng (người giữ khoá chết, TTL khoá sai). Dừng ở 20 là hợp lý: giảm hơn 12 lần, đơn giản hơn nhiều.
:::

:::checkpoint{id="cp-negcache" objective="4"}
**Câu hỏi.** Negative cache TTL **1 giờ** cho mọi id "không tìm thấy". 10:01 có người xem sản phẩm 777 (chưa tồn tại); 10:05 người bán tạo nó. Khách xem 777 lúc 10:30 thấy gì? Sửa thế nào?

**Đáp án.** Vẫn "không tìm thấy" đến **11:01** vì key âm còn sống. Sửa: TTL âm **ngắn** (vài chục giây), **xoá key âm khi tạo bản ghi**, và chỉ lưu "không có" thật (không lưu lỗi tạm thời).
:::

:::checkpoint{id="cp-warming" objective="5"}
**Câu hỏi.** 19:55 Redis failover sang instance *rỗng*, sale mở 20:00, database chịu 2.000/giây. Bạn có 5 phút: làm gì, tránh sai lầm nào?

**Đáp án.** Nạp trước 2.000 key sale (10 luồng, khoảng 4 s) với **tốc độ giới hạn** dưới ngưỡng và **TTL có jitter**; rồi **mở dần lưu lượng** (10% → 50% → 100%) theo hit ratio, key ngoài danh sách ấm dần qua miss với single-flight và giới hạn tải. Tránh: nạp không giới hạn tốc độ, TTL cố định (nạp 19:55 với TTL 10 phút thì hết hạn 20:05 giữa sale — lại avalanche), danh sách key sai, dồn 100% lưu lượng ngay.
:::

:::takeaway
1. **Database dựa vào hit ratio.** Gần như mọi sự cố là hit ratio tụt nhanh hơn database kịp chịu (hot key: một node bị đè); hãy biết khoảng đệm của mình.
2. **Chẩn đoán trước, chặn sau, chặn nhiều lớp:** một key → single-flight; nhiều key/mất node → jitter, nhiều node, nhân bản; key không tồn tại → kiểm tra đầu vào, Bloom filter, negative cache; một node nghẽn → L1; cache rỗng → warming.
3. **Mỗi cơ chế có giá và cách hỏng riêng**, và không cơ chế nào thay được giới hạn tải riêng cho database.
:::
