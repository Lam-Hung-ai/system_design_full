---
lesson: hld/scale-and-performance/caching/caching-fundamentals
---

# Caching cơ bản: cache ở đâu, đo hiệu quả thế nào

Khi hệ thống chậm vì *làm lại cùng một việc*, cách rẻ nhất là đừng làm lại: giữ kết quả lần trước ở nơi gần hơn. Bài này trả lời hai câu hỏi nền của module: bản sao đó nên nằm ở **tầng nào** trên đường từ người dùng tới database, và **đo bằng gì** để biết nó có ích.

:::scenario
Sàn thương mại điện tử mở đợt khuyến mãi lúc **12:00**. Trang chi tiết sản phẩm tăng từ khoảng 1.000 lên **10.000 lượt xem/giây** (giả định). Mỗi lượt xem là một truy vấn database, mà database chỉ chịu được khoảng **2.000 truy vấn/giây** (giả định, dùng xuyên suốt module).

Kết quả: CPU database chạm trần, độ trễ trang từ vài chục lên vài trăm mili-giây rồi báo lỗi hết thời gian chờ. Điều lạ: dữ liệu sản phẩm gần như **không đổi** — database đang trả lời *cùng một câu hỏi* hàng nghìn lần mỗi giây.
:::

:::problem
Hai phản xạ đầu tiên của hầu hết mọi người:

1. **Thêm app server.** Mọi server vẫn hỏi *cùng một database* và mỗi server mở thêm kết nối tới nó: nút cổ chai không nhúc nhích, thậm chí nặng hơn. Hỏng kiểu: *làm sai chỗ*.
2. **Nâng cấu hình database.** Đắt và có trần: máy lớn nhất vẫn hữu hạn, chỉ mua thêm thời gian. Hỏng kiểu: *đắt và có giới hạn*.

Cả hai chữa *triệu chứng* (thiếu sức), bỏ qua *nguyên nhân* (làm lại cùng một việc). Câu hỏi thật: **giữ bản sao của câu trả lời ở đâu để phần lớn request không chạm tới database — và làm sao biết bản sao đó đang làm việc?**
:::

:::analogy
Một văn phòng: mỗi nhân viên có **bàn riêng** (vài cuốn đang dùng, lấy trong một giây), cả phòng dùng chung **một giá sách** (nhiều hơn, phải đứng dậy đi tới), còn lại phải xuống **kho thư viện** (đầy đủ nhất, chậm nhất). Bàn riêng ≈ bộ nhớ của *từng* app server; giá sách chung ≈ một kho bộ nhớ dùng chung cho mọi server (Redis, phần sau); kho ≈ database.

**Chỗ phép ví dụ sai:** (1) mỗi bàn giữ bản chép riêng; khi sách trong kho được sửa, không ai tự đi sửa các bàn, nên mỗi bàn có thể giữ một phiên bản khác nhau. (2) Không có chỗ cho trình duyệt và CDN — những tầng nằm *ngoài* hạ tầng của bạn, gần người dùng hơn cả cái bàn.
:::

:::terms
- **Cache** — bản sao dữ liệu đặt ở nơi truy cập nhanh hơn hoặc rẻ hơn nguồn gốc; mỗi bản sao tra bằng một **key** (vd `product:42`).
- **Nguồn sự thật (source of truth)** — nơi giữ dữ liệu đúng cuối cùng, thường là database; với trình duyệt và CDN, đó là server gốc, gọi là **origin**.
- **Cache hit / cache miss** — hit: có trong cache, trả ngay; miss: không có, phải lấy từ tầng sau.
- **Hit ratio / miss ratio** — `hit ratio = hit ÷ (hit + miss)`, `miss ratio = 1 − hit ratio`.
- **TTL (time to live)** — thời gian sống của một bản sao; hết TTL thì nó hết hạn và lần đọc sau là miss.
- **Dữ liệu cũ (stale)** — bản sao còn trong cache nhưng đã khác nguồn sự thật.
:::

## Cache nằm ở những tầng nào

Hình dưới là bản đồ cho cả bài: đi từ trên xuống là đi *xa người dùng dần*; request chỉ đi tiếp xuống tầng sau khi tầng trước **miss**.

:::figure{id="fig-layers" kind="architecture" caption="Request chỉ đi xuống tầng sau khi tầng trước miss, nên mỗi tầng cache chặn bớt một phần request trước khi tới database"}
```mermaid {scale: 0.8}
flowchart TD
  U["Người dùng · cache trình duyệt"] -->|miss| CDN["CDN · cache ở edge"]
  CDN -->|miss| APP["Ứng dụng · cache trong tiến trình (L1)"]
  APP -->|miss| R["Redis · cache dùng chung (L2)"]
  R -->|miss| DB[("Database · buffer pool")]
```
:::

Đọc hình: tầng nào **hit** thì request dừng tại đó; database chỉ nhận phần lọt qua *mọi* tầng. (Đây là bản đồ lý tưởng: dữ liệu riêng từng người thường không đi qua CDN.) Bài này chưa nói cache được **nạp và ghi** thế nào (bài `cache-patterns`) hay cache **đầy** thì bỏ gì (bài `eviction-and-invalidation`).

### Client-side cache — trên máy người dùng

Trình duyệt (hoặc app di động) giữ lại ảnh, tệp JS/CSS, đôi khi cả phản hồi API. Đây là cache **nhanh nhất**: bản còn tươi thì không gọi mạng. Cái giá: bản sao nằm trên hàng triệu máy nên bạn gần như *không thu hồi được từ xa* — chỉ còn cách chờ hết hạn hoặc đổi URL. Nó do **header HTTP** điều khiển (phần sau).

### CDN cache — ở rìa mạng

CDN (Content Delivery Network) là nhóm server rải nhiều vị trí (**edge**), mỗi edge giữ bản sao và phục vụ người dùng gần nó. Hợp với nội dung **giống nhau cho mọi người** (ảnh, video, tệp tĩnh). CDN thường làm theo header của origin, nhưng cũng cho cấu hình riêng ghi đè header, và cho **purge** (ra lệnh xoá bản sao khỏi các edge).

### Server-side cache trong tiến trình

Phía server có hai kiểu cache; kiểu thứ nhất là một bản đồ key–value ngay trong RAM của ứng dụng (một `Map`, hoặc thư viện như Caffeine cho Java). Không đi qua mạng nên cực nhanh (giả định 0,05 ms), nhưng **mỗi server một bản riêng**: 5 server là 5 bản có thể khác nhau, và restart thì rỗng. Quy ước gọi tầng này là **L1**.

### Distributed cache — kho dùng chung

Kiểu thứ hai: Redis hoặc Memcached là kho key–value trong RAM, truy cập qua mạng nội bộ (một **hop mạng**), **dùng chung cho mọi app server**. Chậm hơn L1 (cỡ 1 ms — giả định) nhưng chỉ có *một bản* nên các server thấy cùng dữ liệu. Quy ước gọi tầng này là **L2**. Cái giá: thêm một thành phần phải vận hành; nó chết thì request đổ xuống database.

### Database cache — database tự giữ

Database tự giữ các trang dữ liệu và chỉ mục hay dùng trong RAM (**buffer pool**), nên truy vấn lặp lại thường không phải đọc đĩa. Bạn **không chọn được key**, và truy vấn vẫn phải tới database, vẫn tốn CPU — nó không thay được các tầng phía trước.

:::compare
| Nơi | Ai kiểm soát | Dùng chung giữa | Độ nhanh (giả định) |
|---|---|---|---|
| Client-side | Trình duyệt, theo header bạn gửi | Một người dùng | Không qua mạng |
| CDN | Nhà cung cấp, theo header và cấu hình | Người dùng gần một edge | Chục ms tới edge |
| L1 (trong tiến trình) | Ứng dụng | Một tiến trình | Chục micro-giây |
| L2 (Redis/Memcached) | Bạn | Mọi app server | Cỡ 1 ms |
| Database cache | Database | Bên trong database | Nhanh hơn đọc đĩa |

Không hàng nào thắng mọi cột; cột "độ nhanh" chỉ so *bậc độ lớn*, đừng cộng các con số này với nhau. Chỗ khó của từng nơi nằm ở phần "Nếu một tầng hỏng".
:::

:::checkpoint{id="cp-where" objective="1"}
**Câu hỏi.** Hệ thống có CDN cho ảnh, 5 app server sau một load balancer (mỗi server có `Map` riêng cho dữ liệu sản phẩm) và một Redis dùng chung. Database hiện có đúng một giá: 90.000đ. Khách tải lại trang vài lần liên tiếp, lúc thấy 90.000đ lúc 100.000đ. Tầng cache nào là nghi phạm số một, vì sao?

**Đáp án.** Cache trong tiến trình (L1). Mỗi server giữ bản riêng, nạp vào lúc khác nhau nên có bản còn giá cũ; load balancer đưa các lần tải tới các server khác nhau nên giá nhảy qua lại. Redis chỉ có một bản, CDN và trình duyệt cùng một edge/máy cũng thấy cùng một bản — nếu sai thì sai nhất quán, không nhảy qua lại.
:::

## Đo: hit ratio và miss ratio

Có cache rồi, "nó có ích không?" trả lời bằng hai con số đếm được: số **hit** và số **miss**.

:::example{id="ex-log"}
**Giả định minh hoạ:** log một khung giờ có **1.000 request** vào cache: **920 hit**, **80 miss**.

- Hit ratio = 920 ÷ 1.000 = **92%**; miss ratio = 80 ÷ 1.000 = **8%**.
- Chỉ **miss** mới tốn công: mỗi miss là một truy vấn xuống tầng sau. Ở 10.000 request/giây (giả định): 10.000 × 8% = **800 truy vấn/giây** xuống database.

Nếu hit ratio lên 96%, ta chỉ thấy "tăng 4 điểm"; nhưng miss ratio 8% → 4% nghĩa là **truy vấn xuống database giảm một nửa** (800 → 400/giây). Khi quan tâm tải database, hãy nhìn *miss ratio*.
:::

Hai lưu ý: hit ratio đo "có trong cache hay không" chứ **không đo "có còn đúng hay không"** (cache đầy dữ liệu cũ vẫn có hit ratio đẹp); và con số trung bình **che các key nóng** — 92% có thể gồm vài key 100% và hàng nghìn key 0%. Redis có sẵn bộ đếm `keyspace_hits`/`keyspace_misses` trong `INFO`; chúng *tích luỹ*, nên để thấy xu hướng hãy lấy *hiệu* giữa hai lần đọc.

## TTL: đổi độ tươi lấy hit ratio

Cách đơn giản nhất để cache khỏi giữ dữ liệu cũ mãi là gắn **TTL**: hết hạn thì bỏ, lần đọc sau nạp lại. (Cách làm mới tinh vi hơn ở bài `eviction-and-invalidation`.) TTL ngắn: tươi nhưng nhiều miss; TTL dài: ít miss nhưng cũ lâu. Hiệu quả phụ thuộc **tần suất đọc từng key**.

Quy ước trong bài: TTL tính **từ lúc nạp**, đọc (hit) không làm nó dài thêm. Trong ví dụ lý tưởng dưới đây mỗi lần hết hạn có đúng một miss; thực tế nhiều request đến cùng lúc có thể *cùng* miss (bài `cache-failure-modes`).

:::example{id="ex-ttl"}
**Giả định minh hoạ.**

| Key | Tần suất đọc | TTL | Diễn biến | Hit ratio |
|---|---|---|---|---|
| Sản phẩm hot | 10 lần/giây | 60 giây | 1 miss + 599 hit | **99,8%** |
| Sản phẩm hot | 10 lần/giây | 5 giây | 1 miss + 49 hit | **98,0%** |
| Key đọc thưa | 1 lần/40 giây | 60 giây | miss (t=0, hết hạn t=60) → hit (t=40) → miss (t=80) → hit (t=120) … | **50%** |
| Sản phẩm ế | 1 lần/100 giây | 60 giây | mỗi lần đọc đều gặp bản đã hết hạn (100 s > 60 s) | **0%** |

Key hot gần như không quan tâm TTL 60 hay 5 giây: giảm TTL 12 lần chỉ mất ~1,8 điểm hit ratio mà dữ liệu tươi hơn nhiều. Key ế thì cache *vô dụng*. Đừng đặt một TTL chung cho mọi thứ mà không nhìn tần suất đọc.
:::

:::checkpoint{id="cp-ttl" objective="2"}
**Câu hỏi.** Một key được đọc đúng một lần mỗi 25 giây. Hit ratio xấp xỉ bao nhiêu nếu TTL là 20 giây, và nếu TTL là 60 giây? (TTL tính từ lúc nạp.)

**Đáp án.** TTL 20 giây: lần đọc kế tiếp (25 giây sau) luôn gặp bản đã hết hạn → **0%**. TTL 60 giây: t=0 miss (hết hạn t=60); t=25, t=50 hit; t=75 miss (nạp lại); t=100, t=125 hit; t=150 miss… Chu kỳ "miss, hit, hit" → **2/3 ≈ 66,7%**. TTL ngắn hơn khoảng cách giữa hai lần đọc thì cache vô dụng với key đó.
:::

## HTTP caching: trình duyệt và CDN nghe lời header

Client-side cache và CDN làm theo **header HTTP** server gửi kèm phản hồi. Trước khi xem luồng, các từ khoá:

:::terms
- **`Cache-Control: max-age=N`** — bản sao còn tươi N giây kể từ lúc phản hồi được tạo; trong khoảng đó cache dùng ngay, không hỏi origin.
- **ETag, `If-None-Match`, `304`** — ETag là mã định danh phiên bản nội dung (chuỗi do server đặt, thường là mã băm); client gửi lại nó trong `If-None-Match`; khớp thì server trả `304 Not Modified` không kèm nội dung. Việc "hỏi lại xem còn đúng không" là **validation**.
- **`no-cache`** — cache **được lưu**, nhưng *phải validate với origin trước mỗi lần dùng lại*.
- **`no-store`** — cache **không được lưu** phản hồi (cả cache riêng lẫn cache dùng chung).
- **`private`** — cache dùng chung (như CDN) **không được lưu**; cache riêng của người dùng (trình duyệt) được lưu.
- **`s-maxage=N`** — như `max-age` nhưng chỉ cho cache dùng chung (CDN).
:::

:::figure{id="fig-http" kind="sequence" caption="HTTP caching: trong max-age dùng thẳng bản lưu; hết hạn thì hỏi lại bằng ETag và nhận 304 không kèm nội dung nếu chưa đổi"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant B as Trình duyệt
  participant S as Server (origin)
  B->>S: GET /products/42
  S-->>B: 200 + nội dung + ETag a1b2c3 + max-age=60
  Note over B,S: 60 giây đầu: trình duyệt dùng bản lưu
  B->>S: GET + If-None-Match a1b2c3 (sau khi hết hạn)
  S-->>B: 304 Not Modified (không có nội dung)
  Note over B,S: đã đổi thì trả 200 + nội dung mới
```
:::

Đọc hình từ trên xuống. Trong 60 giây, trình duyệt dùng bản lưu mà **không gửi request nào**. Hết hạn, bản lưu chưa bị vứt: trình duyệt hỏi lại với `If-None-Match` kèm ETag đã có. Chưa đổi thì server trả `304` — **không có nội dung** — và trình duyệt dùng tiếp bản lưu: vẫn tốn một vòng mạng nhưng tiết kiệm phần nội dung nặng.

Hai chỗ hay nhầm:

- **`no-cache` không phải "không cache".** Muốn cấm lưu là `no-store` — nhưng chuẩn HTTP cũng nói `no-store` *không* đủ để bảo đảm riêng tư; dữ liệu nhạy cảm vẫn cần TLS và xác thực.
- **Thiếu `Vary` thì CDN có thể trả nhầm biến thể** (vd bản nén cho client không hỗ trợ nén): `Vary` cho cache biết phản hồi còn phụ thuộc header request nào.

:::example{id="ex-cdn"}
**Giả định minh hoạ:** ảnh sản phẩm **200 KB**, **10.000 lượt tải ảnh/giây**, gửi với `Cache-Control: max-age=86400` (1 ngày).

- Không CDN: origin phát 10.000 × 200 KB ≈ **2 GB/giây**.
- Có CDN, hit ratio 98% (giả định): origin nhận 2% = **200 request/giây** = 200 × 200 KB = **40 MB/giây** — giảm **50 lần**.

98% là giả định cho *ảnh nóng*; mỗi edge tự nạp lần đầu từ origin nên ảnh ít người xem hoặc edge "nguội" hit thấp hơn nhiều — hãy đo. Cái giá: thay ảnh mà giữ URL thì nhiều người còn thấy ảnh cũ đến hết `max-age` hoặc đến khi purge; cách thường dùng là *đổi URL khi đổi nội dung* (gắn mã băm vào tên tệp).
:::

:::checkpoint{id="cp-http" objective="3"}
**Câu hỏi.** Trang "Tài khoản của tôi" (địa chỉ, số điện thoại) cần: CDN **không** được lưu, nhưng trình duyệt của chính người dùng được giữ để quay lại cho nhanh. Developer đặt `Cache-Control: no-cache`. Có đúng không? Nên đặt gì? Nếu thêm yêu cầu "máy dùng chung, trình duyệt cũng không được giữ" thì đổi thế nào?

**Đáp án.** Sai: `no-cache` vẫn *cho phép lưu* (kể cả ở cache dùng chung), chỉ bắt validate trước khi dùng lại. Yêu cầu đầu: **`private`** — CDN không lưu, trình duyệt được lưu. Thêm yêu cầu máy dùng chung: **`no-store`** — không cache nào lưu, đổi lại mất tốc độ khi quay lại trang.
:::

## Nhiều tầng cùng lúc: L1 và L2

Hệ thống thật hiếm khi dùng một tầng: **L1** trong tiến trình (rất nhanh, nhỏ, mỗi server một bản) đặt trước **L2** là Redis (chậm hơn chút, lớn, dùng chung). Chỉ phần miss của L1 mới tới Redis; chỉ phần miss của Redis mới tới database. (Tên L1/L2 mượn từ bộ nhớ đệm CPU; trong ứng dụng đây là quy ước, không phải chuẩn.)

:::example{id="ex-levels"}
**Giả định minh hoạ:** 10.000 request/giây vào thông tin sản phẩm. L1 hit **60%** (0,05 ms; hợp lý khi một nhóm nhỏ sản phẩm hot chiếm đa số lượt xem); trong phần L1 bỏ lỡ, Redis hit **90%** (1 ms); database 20 ms.

- L1 hit: 10.000 × 60% = **6.000**/giây; L1 miss → Redis: **4.000**/giây.
- Redis hit: 4.000 × 90% = **3.600**; Redis miss → database: **400**/giây (20% ngưỡng 2.000).

Hit ratio **tổng hợp** = 1 − 400 ÷ 10.000 = **96%**, dù từng tầng chỉ báo 60% và 90%.

Độ trễ trung bình: mọi request qua L1; 40% thêm Redis; 4% thêm database (bỏ qua chi phí ghi ngược vào cache cho gọn; bài `cache-patterns` tính đủ đường miss là 22 ms):
`0,6 × 0,05 + 0,36 × (0,05 + 1) + 0,04 × (0,05 + 1 + 20) = 0,03 + 0,378 + 0,842 = 1,25 ms`.

So với **chỉ Redis ở 90%**: `0,9 × 1 + 0,1 × (1 + 20) = 3,0 ms` và **1.000** truy vấn/giây xuống database. Thêm L1 vẫn đáng: Redis chỉ nhận 4.000 request thay vì 10.000, và database còn 400 (20% ngưỡng) thay vì 1.000 (50%) — nhiều dư địa hơn khi tải tăng.

**Cảnh báo:** phép so sánh giữ "Redis hit 90%" nguyên. Thực tế khi có L1 phía trước, Redis chỉ thấy các key nguội mà L1 bỏ lỡ nên hit ratio thường *thấp hơn*: 400/giây là cận lạc quan, hãy đo lại sau khi thêm L1.
:::

Điều cần rút ra: **hit ratio của từng tầng tính trên lượng request tới tầng đó**. Redis báo 90% nhưng chỉ thấy 4.000 request/giây; tính `10.000 × 10% = 1.000` là sai gấp 2,5 lần — đúng là 400.

:::checkpoint{id="cp-levels" objective="4"}
**Câu hỏi.** L1 hit 50%, Redis hit 80% (trên phần request tới Redis), 10.000 request/giây. Hit ratio tổng hợp là bao nhiêu và bao nhiêu truy vấn/giây xuống database?

**Đáp án.** Miss tổng = 50% × 20% = **10%** → hit ratio tổng hợp **90%**; tải database = 10.000 × 10% = **1.000 truy vấn/giây**. Sai thường gặp: lấy 80% làm hit ratio chung rồi kết luận 2.000 truy vấn/giây.
:::

## Chọn tầng nào, và khi nào không cache

:::tradeoff
**Gần người dùng ↔ dễ kiểm soát.** Càng gần người dùng, request bị chặn càng sớm nên thường nhanh hơn và giảm tải nhiều hơn — với dữ liệu dùng chung, ít đổi. Đổi lại: **nhiều bản sao hơn** (khó làm mới, dễ cũ), **ít quyền thu hồi hơn**, các bản có thể lệch nhau.

**TTL dài ↔ ngắn.** Dài: hit ratio cao nhưng cũ lâu. Ngắn: tươi hơn nhưng nhiều miss. Chọn theo dữ liệu được phép cũ bao lâu.

**Thêm tầng ↔ thêm độ phức tạp:** mỗi tầng là một nơi nữa để theo dõi và làm mới; chỉ thêm khi số đo cho thấy cần.
:::

:::decision
**Trước hết, đo:** hit ratio, tải database, dữ liệu nào bị đọc lặp lại. Mỗi key chỉ đọc một lần thì cache vô ích; truy vấn chậm vì thiếu chỉ mục (index) thì hãy sửa truy vấn trước — cache che lỗi thiết kế, không sửa nó.

Rồi trả lời **hai trục tách bạch**; mỗi bảng dừng ở câu đầu tiên trả lời "Có".

**Trục A — header HTTP (ai được giữ bản sao):**

| # | Câu hỏi | Chọn |
|---|---|---|
| A1 | Dữ liệu riêng từng người, CDN không được lưu? | `private` (thêm `no-store` nếu trình duyệt cũng không được giữ) |
| A2 | Nội dung giống nhau cho mọi người, hầu như không đổi (ảnh, JS, CSS)? | CDN + `max-age` dài, đổi URL khi đổi nội dung |
| A3 | Nội dung chung nhưng đổi khá thường xuyên? | `no-cache` (luôn validate, rẻ nhờ `304`) hoặc `s-maxage` ngắn |

**Trục B — server-side (bản sao ở đâu)**, độc lập với A (dữ liệu riêng từng người vẫn có thể ở Redis nếu key chứa định danh người dùng):

| # | Câu hỏi | Chọn |
|---|---|---|
| B1 | Dữ liệu nhỏ, đọc cực nhiều, ít đổi, chấp nhận các server lệch nhau vài giây? | L1 với TTL ngắn |
| B2 | Nhiều server cần thấy cùng một bản, hoặc dữ liệu quá lớn cho RAM của app? | Distributed cache (Redis/Memcached) |

Không câu nào ở trục A đúng thì vẫn đặt header tường minh (vd `no-cache`), đừng để trình duyệt tự đoán. B1 và B2 ghép được; dữ liệu nhạy độ cũ (giá, tồn kho) thường chỉ nên ở B2 với TTL ngắn. Đây là công cụ, không phải luật.
:::

:::example{id="ex-close"}
Quay lại **12:00** (10.000 lượt xem/giây, database chịu 2.000). **Mô tả, thông số sản phẩm** (ít đổi): L1 TTL ngắn + Redis → còn **400** truy vấn/giây xuống database, hết chạm trần. **Giá:** chỉ Redis, TTL ngắn, không L1 — lệch giá giữa các server là lỗi khách thấy được (`cp-where`). **Ảnh:** CDN + `max-age` dài + URL có mã băm → origin ~200 request/giây. **Tài khoản, đơn hàng:** `private`, không qua CDN. Mỗi loại dữ liệu một lựa chọn, theo đặc điểm dữ liệu chứ không theo công nghệ.
:::

:::checkpoint{id="cp-choose" objective="5"}
**Câu hỏi.** Chọn tầng cache (và header nếu có) kèm một cách hỏng cho: (a) banner khuyến mãi đổi mỗi tuần, giống nhau cho mọi người; (b) mô tả và thông số sản phẩm, đọc 10.000 lần/giây, đổi vài lần/ngày; (c) trang "Đơn hàng của tôi".

**Đáp án.** (a) CDN + `max-age` dài, URL có mã băm; hỏng: giữ URL khi thay banner thì người dùng thấy bản cũ đến hết `max-age` (hoặc đến khi purge). (b) L1 TTL ngắn + Redis; hỏng: các server lệch nhau tối đa một TTL, hoặc Redis chết (400 → 4.000/giây, vượt ngưỡng 2.000). (c) `private` (hoặc `no-store`), không qua CDN; hỏng: quên `private` thì cache dùng chung có thể phục vụ đơn hàng của người này cho người khác.
:::

## Nếu một tầng hỏng thì sao

:::failure
Mỗi tầng hỏng một kiểu:

| Sự cố | Điều xảy ra | Cách giảm |
|---|---|---|
| **L1 mỗi server một bản** | TTL 60 giây: sau khi đổi giá, ~60 giây các server trả giá khác nhau; khách tải lại thấy giá nhảy | TTL ngắn, hoặc bỏ L1 cho dữ liệu nhạy giá |
| **Redis chết** | Mọi request L1 bỏ lỡ (4.000/giây) đổ xuống database: 400 → **4.000** (gấp 10 lần, vượt ngưỡng 2.000), database sập theo | Redis có bản dự phòng; database chịu được tải dự phòng; sâu hơn ở bài `cache-failure-modes` |
| **CDN/trình duyệt giữ bản cũ** | Đổi ảnh nhưng giữ URL: nhiều người còn thấy ảnh cũ; server không thu hồi được bản trong trình duyệt | Đổi URL khi đổi nội dung; không đặt `max-age` rất dài cho URL sẽ đổi; purge CDN |
| **Dữ liệu cá nhân lọt vào cache dùng chung** | Người này thấy dữ liệu người kia: thiếu `private`/`no-store` hay `Vary`, hoặc CDN cache bất kể header | `private`/`no-store` cho phản hồi cá nhân; rà cấu hình CDN |
:::

:::takeaway
1. **Cache xếp tầng**: trình duyệt → CDN → L1 → Redis (L2) → database; càng gần người dùng càng nhanh và giảm tải nhiều hơn, nhưng càng khó làm mới và thu hồi.
2. **Đo bằng miss ratio và tải database**, không chỉ hit ratio; hit ratio từng tầng tính trên lượng request tới tầng đó.
3. **TTL đổi độ tươi lấy hit ratio** và phụ thuộc tần suất đọc từng key; **HTTP caching** điều khiển trình duyệt và CDN: `max-age` dùng thẳng, ETag + `304` hỏi lại rẻ, `no-cache` là "luôn hỏi lại", `no-store` mới là "đừng lưu".
:::
