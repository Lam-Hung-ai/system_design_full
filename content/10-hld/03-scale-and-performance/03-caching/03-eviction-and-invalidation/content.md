---
lesson: hld/scale-and-performance/caching/eviction-and-invalidation
---

# Loại bỏ và làm mới cache: eviction, invalidation, consistency

Bài trước quyết định *ai nạp, ai ghi* cache. Bài này hỏi chiều ngược lại: một key đã nằm trong cache thì **khi nào và bằng cách nào nó phải rời đi** — vì hết chỗ, hết hạn, hay nguồn sự thật đã đổi.

:::scenario
Vẫn là sàn thương mại điện tử ở bài `cache-patterns`. **Giả định:** catalog 600.000 sản phẩm; 10.000 lượt xem/giây lúc cao điểm; Redis chứa tối đa 100.000 key (sản phẩm được xem nhiều), dùng Cache-Aside; database chịu khoảng 2.000 truy vấn/giây (giả định chung của module). Hai chuyện trong một buổi tối.

**20:00** — job SEO quét 500.000 trang ít người xem, 1.000 trang/giây, mỗi trang đọc một lần. Chúng chen vào cache và đẩy key hữu ích ra: **hit ratio rơi từ 99% xuống 90% (giả định).** Tải database: khách 10.000 × 10% = 1.000/giây, cộng 1.000 của chính job = **2.000** — gấp **20 lần** mức 100 lúc 99%, chạm đúng ngưỡng, dù lượng khách không đổi.

**21:00** — đội giá giảm sản phẩm số 42 từ 100.000đ xuống 90.000đ; backend ghi database rồi xoá `product:42`, đúng như bài trước. Trang sản phẩm hiện 90.000đ, nhưng trang "Điện thoại, trang 1" và kết quả tìm kiếm "iphone" vẫn hiện 100.000đ. Không log nào báo lỗi.
:::

:::problem
**Cache hữu hạn.** (1) *Thêm RAM mãi, không đuổi gì:* chi phí tăng theo catalog, mà đuôi dài các key không ai đọc lại. (2) *Đầy thì xoá key ngẫu nhiên:* rẻ, nhưng có thể xoá đúng sản phẩm đang được xem 1.000 lần/giây.

**Nguồn sự thật đổi mà bản sao rải nhiều nơi.** (1) *TTL rất ngắn:* dữ liệu mới, nhưng database gánh lại phần lớn tải. (2) *TTL rất dài:* nhẹ cho database, nhưng giá cũ nằm lại hàng giờ.

Câu hỏi thật sự: **khi hết chỗ thì key nào đi? khi dữ liệu sai thì key nào đi? và hệ thống biết "sai" bằng cách nào?**
:::

:::analogy
Cache là **tấm bảng ghim giấy ghi chú** có đúng N cái ghim. Hết ghim thì gỡ một tờ cũ; tờ ghi "dùng đến 17:00" quá giờ thì gỡ; tờ biết chắc đã sai thì gỡ ngay.

**Chỗ phép ví dụ sai:** người nhìn bảng tự thấy khi tài liệu gốc đổi; cache thì không — nó chỉ biết điều ta nói, và cùng một thông tin có thể nằm trên *nhiều* tờ (giá ở trang sản phẩm, trang danh mục, kết quả tìm kiếm).
:::

:::terms
- **Eviction (đuổi key)** — cache tự gỡ key *vì hết chỗ*; key bị đuổi có thể vẫn đúng.
- **Expiry (hết hạn)** — key bị gỡ vì TTL đã hết.
- **Invalidation** — như bài trước: gỡ key *vì nguồn sự thật (source of truth) đã đổi*; do ứng dụng hoặc hệ thống ngoài ra lệnh.
- **Working set** — tập key được đọc lại trong một khoảng thời gian đủ gần (vài phút). Cache nhỏ hơn working set thì liên tục đuổi key sắp được dùng lại: **thrashing**.
- **Cache pollution (ô nhiễm)** — key chỉ đọc *một lần* chiếm chỗ và đẩy key hữu ích ra, kể cả khi working set vẫn vừa cache.
:::

## Ba lý do một key rời cache

:::figure{id="fig-three-exits" kind="table" caption="Eviction, expiry và invalidation là ba việc khác nhau: lý do, người quyết định và công cụ đều khác"}
| | Lý do | Ai quyết định | Công cụ |
|---|---|---|---|
| **Eviction** | Hết chỗ | Cache | FIFO / LRU / LFU |
| **Expiry** | Hết TTL | Cache (theo giờ đã hẹn) | TTL |
| **Invalidation** | Nguồn sự thật đã đổi | Ứng dụng hoặc hệ thống ngoài | Xoá khi ghi, sự kiện, version key, tag |
:::

Key bị đuổi *không sai*, ta chỉ phải nạp lại; key chưa hết hạn mà nguồn sự thật đã đổi mới *sai* — chỉ invalidation sửa được.

:::checkpoint{id="cp-three-exits" objective="1"}
**Câu hỏi.** Đồng nghiệp nói: "Trang danh mục hiện giá cũ vì cache đầy. Tăng `maxmemory` và đặt `allkeys-lru` là hết." Đúng không? Vì sao?

**Đáp án.** Không. Giá cũ do **nguồn sự thật đã đổi mà key chưa bị làm mất hiệu lực** (invalidation), không do hết chỗ. Eviction chọn nạn nhân theo mức *dùng*, không biết giá đã đổi; LRU còn giữ lại key giá cũ *đang được xem nhiều*.
:::

## Eviction: khi cache hết chỗ

Cache được thiết kế để đầy — đầy không phải lỗi; điều cần theo dõi là hit ratio và số key bị đuổi. Khi cache đầy mà có key mới cần vào, cache chọn nạn nhân theo một **chính sách eviction**:

- **FIFO** — đuổi key *vào cache sớm nhất*, bất kể có đang dùng. Rẻ nhất; dạy chủ yếu làm **mốc so sánh** (Redis không có chính sách FIFO).
- **LRU** — đuổi key *lâu nhất chưa được đọc*; giả định vừa dùng xong thì sắp dùng lại. Điểm xuất phát hợp lý khi truy cập lệch và chưa có số đo.
- **LFU** — đuổi key *được đọc ít lần nhất*; giả định dùng nhiều sẽ còn dùng nhiều. Hợp khi tập key nóng ổn định và có luồng quét.

Chạy tay. **Giả định minh hoạ:** cache **3 key**, chuỗi `A B C A D A`. Ký hiệu `A²` = "A đã được đọc 2 lần *từ khi vào cache*" (bị đuổi rồi nạp lại thì đếm từ 1). LFU hoà thì đuổi key lâu nhất chưa dùng.

:::figure{id="fig-evict-trace" kind="table" caption="Cùng một chuỗi truy cập, FIFO đuổi mất A dù A vừa được dùng; LRU và LFU giữ A (ở chuỗi này hai chính sách đó giống nhau, chúng chỉ tách nhau ở ví dụ quét bên dưới)"}
| Lượt | Đọc | FIFO (cũ → mới) | LRU (lâu chưa dùng → mới dùng) | LFU (key, số lần) |
|---|---|---|---|---|
| 1 | A | miss · A | miss · A | miss · A¹ |
| 2 | B | miss · A B | miss · A B | miss · A¹ B¹ |
| 3 | C | miss · A B C | miss · A B C | miss · A¹ B¹ C¹ |
| 4 | A | hit · A B C | hit · B C A | hit · A² B¹ C¹ |
| 5 | D | miss, **đuổi A** · B C D | miss, đuổi B · C A D | miss, đuổi B · A² C¹ D¹ |
| 6 | A | miss, đuổi B · C D A | hit · C D A | hit · A³ C¹ D¹ |
| | **Số hit** | **1 / 6** | **2 / 6** | **2 / 6** |
:::

Lượt 4: A được đọc lại — LRU đẩy A về phía "mới dùng", LFU tăng đếm, FIFO không ghi nhận gì; nên lượt 5 FIFO đuổi A.

:::checkpoint{id="cp-lru-predict" objective="2"}
**Câu hỏi.** Cache **2 key**, chuỗi `A B A C B A`. Tính số hit của FIFO, LRU, LFU (LFU hoà thì đuổi key lâu nhất chưa dùng). Chính sách nào kém nhất, vì sao?

**Đáp án.** **FIFO 2, LRU 1, LFU 2.** LRU kém nhất: chỉ hit ở lượt 3, rồi lượt 4, 5, 6 lần lượt đuổi B, A, C — mỗi lần đuổi đúng key sắp được đọc lại; LFU giữ A (đếm 2) nên hit ở lượt 6. Không chính sách nào thắng mọi chuỗi: tốt là chính sách *khớp kiểu truy cập*.
:::

### Quét dữ liệu làm ô nhiễm cache

Đây là nỗi đau 20:00 thu nhỏ. **Giả định:** cache 3 key; A, B nóng; một job đọc **một lần** bốn key lạ S1–S4; rồi khách đọc lại A, B. Chuỗi `A B A B A B` · `S1 S2 S3 S4` · `A B A B`.

:::example{id="ex-scan"}
Trạng thái cache sau từng bước (cũ → mới):

| Sau lượt | FIFO = LRU | LFU |
|---|---|---|
| `A B A B A B` | A B | A³ B³ |
| S1 | A B S1 (còn chỗ, chưa đuổi ai) | A³ B³ S1¹ |
| S2 | B S1 S2 (**đuổi A**) | A³ B³ S2¹ (đuổi S1) |
| S3, S4 | S2 S3 S4 (đuổi cả B) | A³ B³ S4¹ |
| **Hit ở `A B A B` cuối** | 2 / 4 | **4 / 4** |

FIFO và LRU mất cả hai key nóng vì A, B "lâu chưa dùng" hơn key quét; LFU giữ A, B (đếm 3) và để key quét đuổi *nhau*. (FIFO = LRU *chỉ ở chuỗi này*: A, B luân phiên nên "vào sớm" khớp "lâu chưa dùng".) Ở quy mô thật (cache 100.000 key, job 1.000 trang/giây) key quét lấp đầy cache sau ≈ 100 giây, nên mọi key đọc thưa hơn ≈ 100 giây một lần bị đuổi — nguồn của cú tụt lúc 20:00. **Hướng xử lý:** chính sách ưu tiên tần suất, hoặc thường rẻ hơn, **cho job không đi qua cache**.
:::

LFU yếu ở chỗ nhớ *quá lâu*:

:::example{id="ex-lfu-stale"}
**Giả định:** cache 3 key; A được đọc 5 lần (đợt khuyến mãi đã hết), rồi khách đọc luân phiên `B C D B C D B C D`. **LFU:** A giữ đếm 5 nên bám mãi; B, C, D tranh **2 ô** và đuổi nhau (thrashing) — 9 lượt cuối **0 hit**. **LRU:** A bị đuổi ở lượt 8 (lượt 1–5 là A, lượt 8 là lần đọc D đầu tiên), B, C, D nằm gọn — 9 lượt cuối **6 hit**.
:::

**Trong Redis**, chính sách chọn bằng `maxmemory-policy` và chỉ có tác dụng khi đã đặt `maxmemory` (mặc định `0`: không giới hạn, trên hệ 64-bit). Mặc định là `noeviction`: không đuổi, lệnh cần thêm bộ nhớ báo lỗi. Họ `allkeys-*` (`-lru`, `-lfu`, `-random`) đuổi trong *mọi* key; họ `volatile-*` (`-lru`, `-lfu`, `-random`, thêm `volatile-ttl`: đuổi key còn TTL ngắn nhất) chỉ xét key *có TTL* — không key nào có TTL thì như `noeviction`. LRU của Redis là **xấp xỉ** (lấy mẫu 5 key, đuổi key lâu chưa dùng nhất trong mẫu); LFU có bộ đếm **suy giảm theo thời gian**, nên key từng nóng nhạt dần. Docs khuyên tách instance nếu trộn cache với dữ liệu bền: `allkeys-*` sẽ đuổi luôn session hay hàng đợi.

## Invalidation: khi nguồn sự thật đã đổi

Invalidation là việc *của ta* và khó hơn eviction vì cache không tự biết nguồn sự thật đã đổi. "Ghi database rồi xoá key" đủ khi mỗi sự thật nằm ở đúng **một** key; nỗi đau 21:00 cho thấy thực tế hay không như vậy:

:::figure{id="fig-multi-key" kind="graph" caption="Một giá của sản phẩm 42 nằm ở ba key: xoá một key khiến hai key còn lại giữ giá cũ"}
```mermaid {scale: 0.8}
flowchart LR
  DB["Database: giá sản phẩm 42 = 90.000đ"] --> K1["product:42 (đã xoá, đúng)"]
  DB -.-> K2["category:phones:page:1 (còn giá 100.000đ)"]
  DB -.-> K3["search:iphone:page:1 (còn giá 100.000đ)"]
```
:::

Câu hỏi thật của invalidation là **"những key nào chứa bản sao của dữ liệu này?"** Bốn thuật ngữ cho bảng dưới: **pub/sub** — bên ghi *phát* thông báo ("sản phẩm 42 đã đổi") lên một kênh, các bên đã *đăng ký* nhận và tự xoá key; **CDC (Change Data Capture)** — đọc *nhật ký thay đổi* của database (vd binlog MySQL) và phát sự kiện "hàng X đã đổi"; **tag** — nhãn gắn cho mọi key cùng chứa một sự thật, xoá theo nhãn là xoá cả nhóm; **version key** — phiên bản nằm trong tên key.

:::compare
| Chiến lược | Cách làm | Giá phải trả / chỗ hỏng |
|---|---|---|
| **TTL** | Key tự hết hạn | TTL ngắn → tải DB; dài → cũ |
| **Xoá khi ghi** | Ghi DB xong thì `DEL` các key đã biết | Phải biết hết key chứa bản sao; `DEL` lỗi hoặc quên key → cũ đến hết TTL |
| **Theo sự kiện** (pub/sub, CDC) | Hệ thống ngoài thấy thay đổi rồi xoá key | Thêm hạ tầng; CDC chỉ cho biết *hàng nào đổi*, vẫn phải **ánh xạ hàng → các key**; tin nhắn mất/trễ → cũ đến hết TTL |
| **Version key** (`product:42:v17`) | Đổi dữ liệu thì tăng phiên bản; key cũ bị bỏ rơi | Mỗi lần đọc thêm một lần lấy phiên bản; key phiên bản bị đuổi/reset → key cũ "sống lại" |
| **Tag** | Chỉ mục `tag:product:42` → {các key}; xoá theo tag | Duy trì chỉ mục tag → key; chỉ mục lệch với key thật |
:::

Số phiên bản thường nằm ở một key riêng trong Redis: mỗi lần đọc là hai `GET` (phiên bản, rồi `product:42:v{phiên bản}`). Nếu nó bị đuổi và đếm lại từ 1, `v1` cũ có thể sống lại với giá cũ — nên dùng phiên bản không lặp lại (cột `version` trong database) và chỉ tăng **sau khi** ghi database xong. Nguyên tắc đáng nhớ hơn mọi chiến lược: **giảm số nơi chứa bản sao** — cache danh sách *mã sản phẩm* và lấy giá từ `product:{id}`; giá đổi thì chỉ xoá một key.

TTL nên là bao lâu? Phép tính sau cho thấy TTL có giá thật.

:::example{id="ex-ttl-load"}
**Giả định:** 100.000 key, 10.000 lượt xem/giây. Một key miss **tối đa một lần mỗi chu kỳ TTL**, nên mọi kiểu truy cập đều có tải nạp lại ≤ `100.000 ÷ TTL` (và ≤ 10.000): **cận trên**. Cột phải là mô hình tự tính — *giả định*, không phải số đo: lượt đọc phân bố Zipf (s = 1: key thứ k nhận tỉ lệ ∝ 1/k).

| TTL | Cận trên | Truy cập lệch (Zipf, s = 1) |
|---|---|---|
| 5 giây | 20.000 → chặn ở 10.000/giây | ≈ 2.668/giây (hit 73%) |
| 60 giây | ≈ 1.667/giây | ≈ 913/giây (hit 91%) |
| 1.800 giây | ≈ 56/giây | ≈ 54/giây (hit 99,5%) |

TTL là núm xoay giữa **độ tươi** và **tải database**. Hit ratio 99% dùng khắp module là *giả định chung*; mô hình này cho thấy muốn đạt nó cần TTL cỡ nửa giờ. TTL vài giây vẫn giữ ≈ 73%: cache chỉ giúp ít hơn, không "vô dụng".
:::

:::checkpoint{id="cp-strategy" objective="3"}
**Câu hỏi.** Chọn chiến lược invalidation và nêu một rủi ro còn lại cho: (a) mô tả sản phẩm (đổi vài lần/tuần, cũ vài phút được); (b) giá hiển thị ở trang sản phẩm và danh mục (cũ vài giây được), sửa bởi cả service giá lẫn job nhập hàng loạt; (c) danh sách 50 sản phẩm "cùng danh mục", mỗi sản phẩm có thể đổi giá hay tên bất cứ lúc nào (cũ vài chục giây được).

**Đáp án.** (a) **Chỉ TTL** (~5 phút); rủi ro: cũ tối đa 5 phút (đã chấp nhận). (b) **Sự kiện/CDC** (hoặc tag), vì ghi từ nhiều nơi — chỉ xoá trong service giá thì job hàng loạt làm cache lệch; thêm TTL 60 giây. Rủi ro: tin nhắn mất/trễ, ánh xạ hàng → key bị sót. (c) **Giảm số bản sao**: cache danh sách *mã*, mỗi sản phẩm một key — đổi giá chỉ xoá một key; hoặc xoá theo **tag**. Rủi ro: chỉ mục tag lệch.
:::

## Cửa sổ race còn sót và delayed double delete

Bài trước hứa quay lại cửa sổ race ở **luồng đọc**, kể cả khi đã ghi database rồi xoá key.

:::figure{id="fig-read-race" kind="sequence" caption="Race ở luồng đọc: người đọc nạp giá cũ sau khi key đã bị xoá; lần xoá thứ hai (sau độ trễ Δ) dọn giá cũ đó"}
```mermaid {scale: 0.6}
sequenceDiagram
  participant R as Người đọc
  participant W as Writer
  participant DB as Database
  participant C as Cache
  R->>DB: đọc giá (miss) → 100
  W->>DB: ghi giá = 90
  W->>C: DEL product:42 (lần 1)
  R->>C: SET product:42 = 100 (muộn)
  Note over DB,C: DB=90, Cache=100 (cũ)
  W->>C: DEL (lần 2, sau Δ)
  Note over DB,C: key trống, lần đọc sau nạp 90
```
:::

**Đọc hình:** người đọc miss và nhận 100; *trong lúc nó cầm giá cũ*, writer ghi 90 rồi xoá key. Key trống nên khi người đọc `SET` giá cũ, không gì ngăn nó: cache giữ 100 đến hết TTL. **Delayed double delete** xoá key *lần nữa* sau độ trễ Δ để dọn giá cũ đó. Hiếm theo từng lần ghi — **giả định** key chỉ miss khi hết TTL 60 giây, đọc-rồi-nạp 20 ms ⇒ xác suất ≈ 0,02 ÷ 60 ≈ 0,03% — nhưng 1 triệu lần ghi/ngày (giả định) vẫn cho khoảng 330 key cũ mỗi ngày.

:::steps
**Delayed double delete cho Cache-Aside:**

1. Ghi **database**, rồi **xoá** key (lần 1).
2. Chờ **Δ** lớn hơn thời gian "đọc database rồi nạp cache" của người đọc *chậm nhất* — nếu lần xoá thứ hai chạy *trước* khi người đọc dở dang kịp `SET`, không còn lần xoá nào dọn giá cũ. Chọn Δ theo *đuôi chậm* (cỡ p99,9), không theo trung bình: *giả định* trung bình 20 ms, đuôi vài trăm ms ⇒ Δ cỡ 500 ms–1 giây.
3. **Xoá** lần hai qua hàng đợi hoặc tác vụ nền, có thử lại.

**Kinh nghiệm, không phải đảm bảo:** một số bài kỹ thuật dùng nó, số khác khuyên đi theo sự kiện/binlog thay vì đoán Δ. TTL vẫn là lưới an toàn cuối.
:::

Giới hạn lớn nhất là **replica lag**: replication thường bất đồng bộ (MySQL mặc định như vậy), bản ghi lên primary trước, replica nhận sau.

:::example{id="ex-replica-lag"}
**Giả định:** người đọc nạp cache từ replica tụt 1 giây; Δ = 500 ms. Ghi giá 90 vào **primary** lúc t = 0 và xoá key; xoá lần hai lúc t = 0,5 s (cache trống, đúng dự định); lúc t = 0,6 s một khách miss, đọc **replica** — còn 100 — và `SET` 100; lúc t = 1,0 s replica nhận 90 nhưng cache giữ 100 đến hết TTL. Khác hình trên: **không cần ai dở dang lúc ghi** — mọi lần miss từ lúc xoá lần hai đến khi replica bắt kịp đều có thể nạp giá cũ. Cách giảm: Δ lớn hơn lag *đo được*; nạp key vừa ghi từ **primary**; hoặc **lease** (cache cấp "vé" cho người đọc đang miss và từ chối `SET` nếu key đã bị xoá sau đó — paper Facebook Memcache).
:::

:::checkpoint{id="cp-replica-lag" objective="4"}
**Câu hỏi.** Đội bạn dùng delayed double delete với Δ = 100 ms và vẫn thỉnh thoảng thấy giá cũ sau khi đổi giá. Luồng đọc lấy dữ liệu từ một replica. Nguyên nhân có khả năng nhất? Cách sửa?

**Đáp án.** **Replica lag** lớn hơn 100 ms: người đọc miss sau lần xoá thứ hai vẫn đọc giá cũ từ replica rồi nạp vào cache. Sửa: Δ lớn hơn lag đo được, đọc primary cho key vừa ghi, hoặc lease/phiên bản; giữ TTL làm lưới an toàn.
:::

## Cache consistency: chấp nhận cũ bao lâu?

Cache và database là **hai bản sao**; giữa chúng luôn có một **cửa sổ** mà hai bản khác nhau. Cache thường *không* cho strong consistency: quyết định phải đúng tuyệt đối thì đọc thẳng primary. Với phần còn lại, TTL cho cửa sổ một **chặn trên** (*bounded staleness*; lý thuyết ở `hld/distributed-systems/consistency-and-cap`) — biên tính từ lúc *nạp*, nên một `SET` muộn (race ở luồng đọc) khởi động lại đồng hồ TTL và giá cũ sống thêm một TTL đầy đủ. Thói quen đáng có: **đặt cho mỗi loại dữ liệu một "ngân sách độ cũ"**.

:::example{id="ex-staleness-budget"}
Trang sản phẩm (ngân sách là *giả định*; mỗi sản phẩm thực tế sẽ khác):

| Dữ liệu | Ngân sách độ cũ | Cách đạt | Cũ xấu nhất |
|---|---|---|---|
| Giá hiển thị | vài giây | Xoá khi ghi (+ sự kiện nếu ghi nhiều nơi) + TTL 60 giây | 60 giây nếu `DEL` thất bại |
| Giá, tồn kho **lúc thanh toán** | **0** | Đọc thẳng primary, không cache | 0 |

Độ cũ xấu nhất **cộng dồn từ đầu đến cuối**: thêm L1 trong tiến trình (TTL 5 giây) và nạp từ replica trễ 1 giây thì giá cũ có thể 60 + 5 + 1 = **66 giây** (giả định). `DEL` gửi Redis không với tới L1 của từng server: L1 dùng TTL rất ngắn, hoặc nhận sự kiện (pub/sub) từ nơi ghi để tự xoá. Mọi hàng *có cache* đều nên có TTL, kể cả hàng dùng xoá khi ghi.
:::

Tình huống khó chịu cho *chính người ghi*: người bán sửa giá, bấm F5 vẫn thấy giá cũ — mất **read-your-writes**. Thường do replica trễ, một tầng khác (L1, CDN, trình duyệt) chưa bị xoá, invalidate bất đồng bộ chưa xong, hoặc trang họ xem là một key *khác*. Cách thường dùng: sau khi ghi, đánh dấu phiên và cho các lần đọc của họ **bỏ qua cả cache lẫn replica, đi thẳng primary**, trong khoảng dài hơn lag đo được.

## Refresh-ahead: làm mới trước khi hết hạn

Key rất nóng mà hết hạn thì một người dùng trả giá miss (22 ms thay vì 1 ms, theo số giả định bài trước). **Refresh-ahead** nạp lại key *trước khi hết hạn*: mỗi lần đọc, nếu thời gian còn lại dưới một ngưỡng (ví dụ 20% TTL cuối) thì một tác vụ **nền** đọc lại database và ghi đè, trong lúc đó vẫn trả giá trị hiện có. Chỉ chạy khi *có người đọc*; key không ai đọc tự hết hạn.

:::example{id="ex-refresh-ahead"}
**Giả định:** TTL 60 giây, ngưỡng làm mới 12 giây cuối (từ giây 48). So với **lazy** (chỉ nạp khi miss, như Cache-Aside), key đọc đều đặn (mô phỏng, trạng thái ổn định):

| Key đọc mỗi | Hit ratio lazy | Hit ratio refresh-ahead | Tải nạp database so với lazy |
|---|---|---|---|
| 5 giây | ≈ 92% | **≈ 100%** | 1,2 lần |
| 50 giây | 50% | **≈ 100%** | **2 lần** |
| 40 giây | 50% | 50% | như nhau |

Hàng 50 giây: lần đọc ở giây 50 *tình cờ* rơi vào cửa sổ [48, 60), và database nạp **gấp đôi** (1 lần/50 giây thay vì 1 lần/100 giây) — đổi tải lấy độ trễ. Hàng 40 giây: không lần đọc nào rơi vào cửa sổ.
:::

Ba lưu ý. (1) Nhiều người đọc cùng rơi vào cửa sổ sẽ kích hoạt *nhiều* lần làm mới; cần **single-flight** (gộp các lần nạp đang chạy của cùng một key) — xem bài `cache-failure-modes`. (2) Làm mới nền **chỉ là một lần "đọc rồi nạp"**, nên có thể dính chính race ở hình trên, và **không thay** invalidation vì không biết nguồn sự thật đã đổi. (3) Vì cái giá ở trên, chỉ đáng cho nhóm nhỏ key *rất nóng*, được đọc nhiều lần trong mỗi cửa sổ ngưỡng: khi đó phí chỉ cỡ một lần nạp mỗi TTL.

:::checkpoint{id="cp-refresh" objective="5"}
**Câu hỏi.** TTL 60 giây, ngưỡng làm mới 12 giây cuối. Key A được đọc đều đặn mỗi 50 giây, key B mỗi 40 giây. Refresh-ahead giúp key nào? Hit ratio dài hạn của mỗi key khi không dùng và khi dùng?

**Đáp án.** Chỉ giúp **A**: lazy ≈ 50% (giây 0 miss, giây 50 hit, giây 100 miss vì key hết hạn lúc 60 — luân phiên), refresh-ahead ≈ 100% vì lần đọc ở giây 50 rơi vào [48, 60) và gia hạn key — đổi lại tải nạp gấp đôi. **B** giữ ≈ 50% vì các lần đọc ở giây 40, 80, … không bao giờ rơi vào cửa sổ. Lợi ích phụ thuộc *chu kỳ đọc so với cửa sổ ngưỡng*.
:::

## Đánh đổi, hỏng hóc và cách chọn

:::tradeoff
- **Độ tươi ↔ tải database.** TTL ngắn hay invalidation chặt cho dữ liệu mới hơn nhưng mỗi lần làm mất hiệu lực là một lần database làm việc. Chọn *tươi* khi sai gây thiệt hại (giá lúc thanh toán), *nhẹ* khi cũ vài phút không ai để ý (mô tả).
- **Đơn giản ↔ đúng.** "Xoá một key" dễ viết; theo dõi mọi key chứa bản sao (tag, sự kiện, version) đúng hơn nhưng thêm hạ tầng và chỗ hỏng.
- **Không gặp miss ↔ tải thừa.** Refresh-ahead tránh miss cho key nóng, đổi lại nạp nhiều hơn.
:::

:::failure
| Cơ chế | Hỏng thế nào | Hậu quả | Giảm thiểu |
|---|---|---|---|
| `DEL` / tin nhắn invalidate mất hoặc trễ | Cache không biết dữ liệu đã đổi | Cũ đến hết TTL | TTL làm lưới; thử lại qua hàng đợi bền |
| Ô nhiễm bởi job quét, hoặc thrashing (cache nhỏ hơn working set) | Key dùng một lần đẩy key nóng ra / key đuổi nhau liên tục | Hit ratio tụt (99% → 90%, tải DB gấp 20 lần ở tình huống mở đầu) | Tách job khỏi cache; ưu tiên tần suất; theo dõi số key bị đuổi; tăng dung lượng |
| Refresh-ahead | Làm mới key đọc thưa; ghi đè giá cũ | Tải DB thừa | Chỉ key rất nóng; chống trùng; vẫn invalidate khi ghi |

**TTL là cơ chế duy nhất không cần ai nhớ làm gì**, nên mọi chiến lược invalidation tinh vi hơn nên dựng *chồng lên* TTL, không thay thế nó.
:::

:::decision
**Chọn chiến lược invalidation chính.** Hỏi theo thứ tự, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Dữ liệu phải đúng tuyệt đối khi ra quyết định (thanh toán, số dư)? | **Không cache** — đọc thẳng primary |
| 2 | Chấp nhận cũ tối đa vài phút và ít đổi? | **Chỉ TTL** |
| 3 | Chỉ ghi qua ứng dụng của bạn, mỗi sự thật ở một key? | **Ghi database + xoá key**, thêm TTL |
| 4 | Còn lại: ghi từ nhiều nơi, hoặc một sự thật ở nhiều key? | **Sự kiện/CDC**, **tag** hoặc **version key** |

**Chính sách đuổi:** bắt đầu từ **LRU**, chuyển **LFU** khi hit ratio tụt vì quét. Delayed double delete, refresh-ahead, đọc primary cho người vừa ghi là *phụ kiện* thêm vào khi gặp đúng nỗi đau tương ứng.
:::

:::takeaway
1. **Một key rời cache vì ba lý do khác nhau** — hết chỗ (eviction), hết hạn (expiry), dữ liệu sai (invalidation) — mỗi lý do cần công cụ riêng. LRU là điểm xuất phát hợp lý, LFU chống quét, không chính sách nào thắng mọi chuỗi truy cập.
2. **Invalidation khó vì cache không tự biết dữ liệu đã đổi** và bản sao hay nằm ở nhiều key: giảm số bản sao, xoá khi ghi, dùng sự kiện/version/tag khi cần — và luôn giữ TTL làm lưới an toàn.
3. **Đặt "ngân sách độ cũ" cho từng loại dữ liệu** và tính độ cũ từ đầu đến cuối; delayed double delete chỉ giảm rủi ro (replica lag làm nó trượt); refresh-ahead chỉ đáng cho nhóm nhỏ key rất nóng.
:::
