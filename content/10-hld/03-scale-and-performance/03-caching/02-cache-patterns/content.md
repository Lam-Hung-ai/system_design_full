---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Cache patterns: ai nạp và ai ghi cache?

Cache là một **bản sao**, và bản sao thì có thể lệch khỏi bản gốc. Bài này hỏi: khi dữ liệu thay đổi hoặc chưa có trong cache, *ai* nạp và ghi cache — ứng dụng hay lớp cache — và mỗi cách đổi lấy điều gì. Bài trước vẽ bản đồ nhiều tầng; ở đây ta thu hẹp vào một tầng: cache dùng chung đặt trước database, kiểu Redis (tầng L2 ở bài `caching-fundamentals`), gọi tắt là "cache".

:::scenario
Một sàn thương mại điện tử có trang chi tiết sản phẩm được xem rất nhiều — **giả định 10.000 lượt xem/giây** cho toàn trang lúc cao điểm. Giá sản phẩm 42 nằm trong Redis với **TTL 1 giờ** (giả định).

Lúc **10:00:00**, hai thứ gần như cùng lúc đổi giá sản phẩm này, mỗi thứ chạy trên một server ứng dụng khác nhau: một job tự động kết thúc khuyến mãi cũ và ghi giá 100.000đ (server của job đang bận nên mọi lệnh của nó chậm hơn vài chục mili-giây); ngay sau đó, đội giá dùng công cụ admin ghi giá khuyến mãi mới 90.000đ. Database nhận job trước, đội giá sau, nên giá đúng là **90.000đ**.

Đến **10:05**, nhiều khách vẫn thấy 100.000đ trên trang, nhưng khi thanh toán lại bị tính 90.000đ. Cả hai đoạn code đều *có* cập nhật cache, Redis không báo lỗi, TTL 1 giờ chưa hết. Vậy sai ở đâu? (Tình huống dựng để học cơ chế; cuối bài ta phát lại đúng dòng thời gian này.)
:::

:::problem
Ba cách mà ai cũng nghĩ tới đầu tiên, mỗi cách hỏng một kiểu:

1. **Không cache.** Mỗi lượt xem là một truy vấn database; 10.000 lượt/giây làm database quá tải.
2. **Cache và không bao giờ cập nhật** (hoặc hết hạn rất lâu). Nhanh, nhưng giá cũ nằm lại hàng giờ.
3. **Ghi database xong thì `SET` lại cache.** Nghe hợp lý, nhưng khi *hai người cùng sửa*, cache có thể kết thúc **cũ hơn** database (sẽ thấy ở phần Cache-Aside).

Cả ba đều né hai câu hỏi: **khi đọc mà cache chưa có, ai nạp? Khi ghi, ai cập nhật cache, theo thứ tự nào?** Các pattern là những câu trả lời khác nhau.
:::

:::analogy
Cache là **cuốn sổ ghi nhớ trên bàn làm việc**, database là **tủ hồ sơ ở phòng bên**. Cần một con số, bạn nhìn sổ trước vì nó ngay trước mặt; không thấy thì sang phòng bên lấy ở tủ rồi chép vào sổ. Nếu tủ được sửa mà sổ không sửa theo, sổ **sai** — và bạn vẫn tin sổ vì nó nhanh.

**Chỗ phép ví dụ sai:** cuốn sổ chỉ có một người sửa. Cache thật được dùng chung bởi *nhiều server ứng dụng chạy song song*, nên hai bên có thể sửa cùng lúc — chính là chỗ nảy sinh lỗi ở phần sau.
:::

:::terms
- **Source of truth (nguồn sự thật)** — nơi giữ giá trị đúng cuối cùng; ở đây là database (chính là "origin" của bài trước). Cache lệch thì nạp lại từ database là sửa được; mất dữ liệu ở database thì không lấy lại từ đâu.
- **Invalidate (làm mất hiệu lực)** — xoá key khỏi cache để lần đọc kế tiếp là miss và nạp lại giá trị mới.
- **`GET` / `SET` / `DEL`** — ba lệnh Redis: đọc một key, ghi đè giá trị của key, xoá key.
- **Race condition** — kết quả phụ thuộc vào thứ tự xen kẽ của hai thao tác đồng thời (học kỹ ở LLD, module concurrency).
:::

## Hai câu hỏi tạo ra các pattern

Mọi pattern trả lời hai câu hỏi độc lập: *khi **đọc** mà cache chưa có thì ai nạp?* và *khi **ghi** thì cache và database được cập nhật thế nào?*

:::figure{id="fig-map" kind="table" caption="Các pattern là câu trả lời cho hai câu hỏi độc lập: ai nạp khi đọc, và cập nhật thế nào khi ghi"}
| | Câu hỏi | Cách trả lời | Pattern |
|---|---|---|---|
| **Đọc** | Miss thì ai nạp cache? | Ứng dụng tự nạp | **Cache-Aside** |
| | | Lớp cache tự nạp | **Read-Through** |
| **Ghi** | Ghi thì cache được cập nhật thế nào? | Ghi database rồi **xoá key** | nửa ghi của Cache-Aside |
| | | Ghi cache và database cùng lúc, đồng bộ | **Write-Through** |
| | | Ghi thẳng database, không đụng cache | **Write-Around** |
| | | Ghi cache trước, database sau (bất đồng bộ) | **Write-Behind** |
:::

Người ta ghép một cách đọc với một cách ghi (ví dụ Read-Through + Write-Through).

## Cache-Aside: ứng dụng tự lo

Pattern phổ biến nhất. Ứng dụng là bên điều phối: hỏi cache trước, nếu miss thì tự đọc database rồi tự nạp lại cache. Còn gọi là *lazy loading* vì chỉ dữ liệu thật sự được đọc mới vào cache.

:::figure{id="fig-aside-read" kind="sequence" caption="Cache-Aside, luồng đọc: hit trả ngay, miss thì ứng dụng tự đọc database rồi nạp cache"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Cache
  participant DB as Database
  App->>C: GET product:42
  alt cache hit
    C-->>App: dữ liệu
  else cache miss
    C-->>App: không có
    App->>DB: SELECT theo id 42
    DB-->>App: dữ liệu
    App->>C: SET product:42 kèm TTL
  end
```
:::

:::example{id="ex-trace"}
**Giả định minh hoạ (không phải số đo):** một lần gọi cache mất **1 ms**, một truy vấn database mất **20 ms**.

| Tình huống | Các bước | Tổng thời gian |
|---|---|---|
| Cache hit | đọc cache (1 ms) | **1 ms** |
| Cache miss | đọc cache (1 ms) → đọc DB (20 ms) → ghi cache (1 ms) | **22 ms** |

Bài trước tính miss gọn là 21 ms (bỏ qua bước ghi ngược vào cache); ở đây tính đủ đường nên là **22 ms**. Độ trễ trung bình theo hit ratio `h`: `trung bình = h × 1 + (1 − h) × 22` (ms).

| Hit ratio | Độ trễ trung bình | Truy vấn xuống DB (trên 10.000 lượt/giây) |
|---|---|---|
| 90% | 3,1 ms | 1.000 / giây |
| 99% | 1,21 ms | 100 / giây |

Hit ratio 90% → 99%: độ trễ trung bình giảm hơn 2 lần, tải database giảm **10 lần**.
:::

:::checkpoint{id="cp-cost" objective="5"}
**Câu hỏi.** Với giả định cache 1 ms, database 20 ms và 10.000 lượt/giây: (a) hit ratio 95% thì độ trễ trung bình và số truy vấn/giây xuống database là bao nhiêu? (b) Một lệnh ghi theo Write-Through báo thành công sau bao lâu, nếu ghi tuần tự cache rồi database?

**Đáp án.** (a) `0,95 × 1 + 0,05 × 22` = **2,05 ms**; tải database = 10.000 × 5% = **500 truy vấn/giây**. Miss phải tính đủ 22 ms (đọc cache + đọc DB + ghi cache), không phải 20 ms. (b) 1 ms + 20 ms = **21 ms** — chỉ hơn ghi thẳng database (20 ms) khoảng 1 ms.
:::

## Cache-Aside khi ghi: vì sao xoá, không `SET`

Khi giá đổi, cache phải được làm cho đúng. Hai cách tự nhiên: **cập nhật** key bằng giá trị mới (`SET`), hoặc **xoá** key (`DEL`). Đây chính là chỗ lỗi lúc 10:05 nảy sinh.

:::figure{id="fig-aside-race" kind="sequence" caption="Hai writer ở hai server: SET của job bị khựng nên đến sau, cache giữ giá cũ trong khi database đã có giá mới"}
```mermaid {scale: 0.6}
sequenceDiagram
  participant A as Job
  participant B as Admin
  participant DB as Database
  participant C as Cache
  A->>DB: ghi giá = 100.000
  B->>DB: ghi giá = 90.000
  B->>C: SET giá = 90.000
  Note over A: bị khựng 50 ms
  A->>C: SET giá = 100.000
  Note over DB,C: DB 90.000, Cache 100.000
```
:::

Database thấy job rồi admin nên giữ 90.000 — đúng. Nhưng server của job bị khựng (thu gom rác, mạng chậm…) nên `SET` của nó đến *sau* `SET` của admin. Không lỗi nào được báo; cache giữ 100.000 đến hết TTL.

:::steps
**Cách ít rủi ro hơn cho Cache-Aside khi ghi:**

1. Ghi vào **database** (source of truth).
2. **Xoá** key trong cache (`DEL`), đừng `SET`.
3. Lần đọc kế tiếp sẽ miss và nạp lại giá trị mới nhất từ database.

**Vì sao xoá:** hai lần xoá, lần nào trước sau, kết quả đều là "không còn key". Có hai tính chất: *không phụ thuộc thứ tự* (cứu ta khỏi race ở trên) và *lặp lại vô hại* (paper Facebook về Memcache gọi là idempotent; giúp thử lại an toàn khi `DEL` lỗi).

**Vì sao database trước, xoá sau:** nếu xoá key *trước* khi ghi database, một người đọc xen vào giữa sẽ miss, đọc database vẫn còn giá cũ rồi nạp giá cũ vào cache — cache lại cũ.
:::

Cách này giảm rủi ro chứ không xoá sạch. Còn một cửa sổ nhỏ ở luồng đọc: người đọc R miss và lấy giá cũ từ database; writer W ghi giá mới và xoá key; rồi R mới nạp giá cũ vào cache. Cửa sổ dài cỡ thời gian đọc database cộng nạp cache (~21 ms), và **TTL** chặn hậu quả: chọn TTL bằng *độ cũ tối đa chấp nhận được* (ví dụ 60 giây) làm lưới an toàn. Xoá key lần nữa sau một khoảng trễ ngắn (**delayed double delete**) giảm thêm xác suất nhưng không loại bỏ, nhất là khi đọc từ **replica** (bản sao database cập nhật chậm hơn bản chính — *replica lag*). Chi tiết ở bài `eviction-and-invalidation`.

:::example{id="ex-delete-cost"}
**Xoá cũng có giá.** Giả định một sản phẩm bán chạy nhận **2.000 lượt đọc/giây** (một phần của 10.000 lượt/giây toàn trang). Sau `DEL`, key trống cho đến khi lượt miss đầu tiên nạp xong, mất 22 ms: trong khoảng đó có 2.000 × 0,022 = **44 request** cùng miss và cùng đổ xuống database *một truy vấn giống nhau*. Một key thì chịu được; nhiều key nóng cùng lúc thì không. Hiện tượng này (stampede) được chặn bằng single-flight ở bài `cache-failure-modes`.
:::

:::checkpoint{id="cp-delete-vs-set" objective="4"}
**Câu hỏi.** Vì sao khi ghi dữ liệu với Cache-Aside, xoá key an toàn hơn `SET` giá trị mới? Và nếu ứng dụng xoá key *trước* rồi mới ghi database thì có thể xảy ra điều gì?

**Đáp án.** Với `SET`, thứ tự hoàn tất của hai writer đồng thời có thể đảo ngược so với thứ tự ghi vào database, để lại giá trị *cũ hơn* trong cache. Xoá thì thứ tự không quan trọng — kết quả luôn là "không còn key". Nếu xoá trước, một người đọc xen vào giữa lúc database chưa được ghi sẽ đọc giá cũ rồi nạp lại vào cache, nên phải **ghi database trước, xoá sau**.
:::

## Read-Through: nhờ lớp cache nạp giúp

Giống Cache-Aside đúng một điểm khác biệt: **ai gọi database khi miss**. Ở Read-Through, ứng dụng chỉ nói chuyện với cache; lớp cache tự đọc database nhờ một **loader** (hàm bạn đăng ký để cache biết cách lấy dữ liệu khi miss) rồi tự lưu. Code ứng dụng gọn hơn, nhưng cache trở thành thành phần *bắt buộc* trên đường đọc.

:::figure{id="fig-read-through" kind="sequence" caption="Read-Through: ứng dụng chỉ hỏi cache; lớp cache tự đọc database khi miss"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Lớp cache có loader
  participant DB as Database
  App->>C: GET product:42
  alt miss
    C->>DB: loader tải dữ liệu
    DB-->>C: dữ liệu
    C->>C: lưu vào cache
  end
  C-->>App: dữ liệu
```
:::

Lưu ý: Redis cơ bản chỉ lưu và trả key, không tự biết cách đọc database của bạn. Read-Through cần thư viện có loader (ví dụ `LoadingCache` của Caffeine — thư viện *trong tiến trình*, không phải cache dùng chung), lớp bọc tự viết, hoặc tính năng tích hợp của từng sản phẩm (kiểm tra tài liệu phiên bản bạn dùng).

## Write-Through: ghi xong khi cả hai đã ghi

Khi ghi, dữ liệu đi qua **lớp cache** — thư viện, data grid hoặc dịch vụ cache đặt trước database, nhận *mọi* lệnh ghi (Redis thuần không làm việc này). Lớp đó ghi cache rồi ghi database **đồng bộ**; chỉ khi cả hai xong mới báo thành công, nên đọc lại ngay sau khi ghi thành công sẽ thấy giá trị mới.

:::figure{id="fig-write-through" kind="sequence" caption="Write-Through: lệnh ghi chỉ trả về sau khi cả cache và database đã ghi xong"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Lớp cache
  participant DB as Database
  App->>C: ghi product:42
  C->>C: cập nhật cache
  C->>DB: ghi đồng bộ
  DB-->>C: ok
  C-->>App: ok sau khi cả hai xong
```
:::

**Khác "ghi database rồi `SET`" ở đâu?** Ở cách sai, hai server tự gọi `SET` riêng, không ai xếp thứ tự. Ở Write-Through mọi lần ghi đi qua *một* cửa, lớp cache có thể xếp các ghi của cùng một key theo một thứ tự rồi áp thứ tự đó cho cả cache và database. Điều này phụ thuộc cách cài đặt: lớp bọc nằm trong từng server mà không tuần tự hoá giữa các server thì vẫn đua nhau.

Ba giới hạn cần nhớ:
- **Chỉ nhất quán cho ghi đi qua lớp cache.** Job hay công cụ admin ghi thẳng database thì cache vẫn lệch.
- **Hỏng nửa chừng.** Cache và database thường không có giao dịch chung: một bên xong, bên kia lỗi thì hai nơi lệch. Phải quyết định: báo lỗi cho người ghi, hay chấp nhận cache cũ và dựa vào TTL.
- **Cái giá:** cache có thể chứa dữ liệu không bao giờ được đọc.

## Write-Around và Write-Behind: hai hướng ngược nhau

**Write-Around** bỏ qua cache khi ghi: dữ liệu đi thẳng vào database, cache chỉ được nạp khi có người đọc. Hợp với dữ liệu *ghi một lần, ít đọc lại* (nhật ký thao tác, bản ghi kiểm toán) vì không làm cache đầy key không ai đọc lại. Key chưa từng được cache thì lần đọc đầu là miss; key *đã* nằm trong cache thì vẫn phải xoá hoặc chờ TTL — lúc đó nó chính là "ghi database rồi xoá key"; khác biệt chỉ ở ý định: Write-Around dành cho dữ liệu bạn *không muốn* vào cache.

**Write-Behind** (còn gọi write-back) đi hướng ngược lại: ghi vào cache rồi trả về **ngay**, còn database được cập nhật *sau*, thường gộp nhiều lần ghi thành một lô. Ghi nhanh nhất và gom được tải ghi, nhưng đổi lại **độ bền**: nếu cache chết — hoặc đẩy mất key vì đầy (bài `eviction-and-invalidation`) — trước khi **flush** (đẩy xuống database), thay đổi chưa xuống sẽ **mất**. Hệ quả phụ: ai đọc thẳng database (báo cáo, service khác) thấy dữ liệu *tụt hậu*.

:::figure{id="fig-write-behind" kind="sequence" caption="Write-Behind: trả về ngay sau khi ghi cache; database nhận dữ liệu muộn hơn theo lô, nên cache chết trước flush là mất dữ liệu"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Cache
  participant DB as Database
  App->>C: ghi
  C-->>App: ok ngay
  Note over C,DB: cache chết ở đây thì mất ghi
  C->>DB: flush theo lô (sau)
```
:::

:::example{id="ex-write-cost"}
**Phía ghi, cùng giả định** (cache 1 ms, database 20 ms, ghi tuần tự):

| Pattern ghi | Các bước | Báo thành công sau |
|---|---|---|
| Ghi DB rồi xoá key | DB 20 ms + `DEL` 1 ms | **21 ms** |
| Write-Through | cache 1 ms + DB 20 ms | **21 ms** |
| Write-Around | DB 20 ms | **20 ms** |
| Write-Behind | chỉ cache 1 ms | **1 ms** |

Write-Through chỉ chậm hơn Write-Around khoảng 1 ms (+5%): cái giá chính là sự phụ thuộc và dữ liệu thừa, không phải mili-giây. Write-Behind nhanh gấp ~20 lần và gom tải: bộ đếm nhận 1.000 lần tăng/giây, flush mỗi giây thành một lệnh thì database nhận **1 lần ghi/giây thay vì 1.000**; đổi lại, cache chết ngay trước flush thì mất tối đa ~1.000 lượt đếm. (Mọi con số là giả định.)
:::

:::checkpoint{id="cp-flow" objective="1"}
**Câu hỏi.** Đồng nghiệp nói: "Code của tôi gọi `GET` vào Redis, nếu null thì tự `SELECT` database rồi `SET` lại — đó là Read-Through." Đúng hay sai? Và nếu lớp cache báo thành công cho lệnh ghi *trước khi* database nhận được dữ liệu thì đó là pattern nào?

**Đáp án.** Sai: *ứng dụng* gọi database khi miss nên đó là **Cache-Aside**; Read-Through là *lớp cache* tự gọi qua loader. Báo thành công trước khi database nhận dữ liệu là **Write-Behind** (Write-Through đợi cả hai).
:::

## So sánh các pattern

:::compare
| Pattern | Ghi báo xong sau | Dữ liệu cũ | Mất dữ liệu? | Độ phức tạp |
|---|---|---|---|---|
| Cache-Aside (+ ghi rồi xoá) | ~21 ms | có thể, đến khi xoá hoặc hết TTL | không | đơn giản, nhưng tự gánh race |
| Read-Through | tuỳ pattern ghi đi kèm | giống Cache-Aside | không | trung bình; cần loader |
| Write-Through | ~21 ms | thấp cho ghi qua cache | không | trung bình; phải tuần tự hoá |
| Write-Around | ~20 ms | key cũ phải xoá hoặc chờ TTL | không | đơn giản |
| Write-Behind | **~1 ms** | database tụt hậu so với cache | **có** | cao: flush, thứ tự, lỗi |

Không hàng nào thắng mọi cột: chọn pattern là chọn thứ bạn sẵn sàng đánh đổi.
:::

## Chọn pattern thế nào

:::decision
**Bước 0 — có nên đặt quyết định lên cache không?** Cần **đúng tuyệt đối** (số dư, tồn kho lúc thanh toán): đọc/ghi thẳng database, cache chỉ để hiển thị. Không đọc nhiều hơn ghi: có thể không cần cache.

**Bước 1 — phía đọc.** Ứng dụng tự nạp khi miss → **Cache-Aside** (mặc định). Thư viện/hạ tầng đã có loader và bạn muốn code gọn → **Read-Through**.

**Bước 2 — phía ghi.** Hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Ghi dồn dập và chịu được mất dữ liệu chưa flush (ví dụ ≤ 1 giây đếm)? | **Write-Behind** |
| 2 | Dữ liệu ghi ra rất ít khi được đọc lại? | **Write-Around** |
| 3 | Sau khi ghi thành công, lần đọc kế tiếp *bắt buộc* thấy giá trị mới (độ cũ chấp nhận ≈ 0 giây), và chịu thêm ~1 ms mỗi lần ghi? | **Write-Through** |
| 4 | Còn lại: chấp nhận cũ tối đa một khoảng T (đặt TTL = T) | **Ghi database rồi xoá key** |

**Ví dụ ghép:** danh mục sản phẩm = Cache-Aside + ghi rồi xoá key; hồ sơ khách qua dịch vụ cache có loader = Read-Through + Write-Through; bộ đếm lượt xem = Cache-Aside + Write-Behind (database chỉ cần tổng; ai đọc thẳng database thấy số tụt hậu). Đây là công cụ chứ không phải luật: bắt đầu từ yêu cầu về dữ liệu cũ và mất dữ liệu, rồi mới tới công nghệ.
:::

## Nếu cache chết thì sao

:::failure
"Cache chỉ là tăng tốc" chỉ đúng nếu **database tự đứng vững khi mất cache**. Mỗi pattern hỏng một kiểu:

| Pattern | Hành vi khi cache lỗi | Cần chuẩn bị |
|---|---|---|
| Cache-Aside | Đọc rơi về database; `DEL` có thể thất bại — database đúng nhưng cache giữ giá cũ | Database chịu tải dự phòng; TTL là lưới an toàn; thử lại việc xoá |
| Read-Through | Đường đọc hỏng nếu không có fallback | Fallback đọc thẳng database |
| Write-Through | Ghi thất bại, hoặc phải bỏ qua cache | Quyết định rõ: chặn ghi hay chấp nhận cache lệch |
| Write-Around | Ghi không bị ảnh hưởng; đọc rơi về database | Database chịu được tải đọc |
| Write-Behind | **Mất các ghi chưa flush** | Nhân bản hoặc lưu bền hàng đợi flush |

Cache sống lại có hai khả năng: khởi động **rỗng** (mọi request miss cho tới khi ấm lại) hoặc còn dữ liệu cũ (lưu bền, hay chuyển sang bản sao cũ) — khi đó các `DEL` bị lỡ lúc nó chết để lại giá cũ đến hết TTL. Với khả năng đầu: hit ratio 99% sụp về 0 thì tải database nhảy từ 100 lên 10.000 truy vấn/giây, vượt xa ngưỡng ~2.000 (giả định) mà database chịu được — chủ đề của bài `cache-failure-modes`.
:::

:::checkpoint{id="cp-failure" objective="3"}
**Câu hỏi.** Bộ đếm lượt xem dùng Write-Behind, flush mỗi 1 giây, nhận 1.000 lượt/giây; cache chết ngay trước một lần flush. Mất tối đa bao nhiêu lượt, và một cách giảm rủi ro mà vẫn giữ Write-Behind?

**Đáp án.** Tối đa khoảng **1.000 lượt** (cả một chu kỳ flush chưa xuống database). Cách giảm: rút ngắn chu kỳ flush (tải ghi tăng), nhân bản cache hoặc lưu bền hàng đợi ghi, hoặc chấp nhận sai số nếu chỉ là chỉ số hiển thị.
:::

## Quay lại trang sản phẩm

:::example{id="ex-product-page"}
Trước hết phát lại sự cố 10:00 (mọi con số là giả định; job bị khựng khoảng 50 ms giữa lúc ghi database và lúc đụng tới cache, nên bước cache của job rơi vào mốc .060):

| Mốc | Ghi DB rồi `SET` (sai) | Ghi DB rồi `DEL` |
|---|---|---|
| 10:00:00.000 | job ghi database = 100.000 | job ghi database = 100.000 |
| 10:00:00.010 | admin ghi database = 90.000 | admin ghi database = 90.000 |
| 10:00:00.012 | admin `SET` cache = 90.000 | admin `DEL` key |
| 10:00:00.060 | job `SET` cache = 100.000 | job `DEL` key (vô hại, kể cả khi vừa có người nạp lại 90.000) |
| Kết quả | database 90.000, cache **100.000 đến 11:00** (TTL 1 giờ) | cache trống hoặc đã nạp 90.000; lần đọc kế luôn lấy giá đúng |

Rồi chọn pattern theo *đặc điểm của dữ liệu*, không theo công nghệ:

| Dữ liệu | Pattern | Lý do |
|---|---|---|
| Giá hiển thị (chấp nhận cũ ≤ 60 giây) | Cache-Aside, ghi database rồi xoá key, **TTL 60 giây** (thay 1 giờ ở tình huống đầu) | Mặc định; TTL chọn theo độ cũ chấp nhận |
| Bộ đếm lượt xem | Write-Behind | Gộp lô; mất vài lượt đếm chấp nhận được |
| Nhật ký thao tác của đội giá | Write-Around | Ghi một lần, ít đọc lại |
| Ảnh sản phẩm (đọc rất nhiều) | Không qua cache ứng dụng | Nằm ở object storage và CDN (xem `caching-fundamentals`) |
| Tồn kho và giá **lúc thanh toán** | **Không dựa vào cache** | Database là nguồn thật cho quyết định |
:::

:::checkpoint{id="cp-choose" objective="2"}
**Câu hỏi.** Chọn pattern cho ba kịch bản và nêu một điều bạn chấp nhận đánh đổi: (a) danh mục sản phẩm (đọc 10.000/giây, đổi vài lần/ngày); (b) bộ đếm "đang có N người xem" cho livestream — chỉ để hiển thị, database chỉ cần tổng cuối buổi; (c) số dư ví điện tử.

**Đáp án.** (a) Cache-Aside + TTL, ghi database rồi xoá key; chấp nhận cũ tối đa bằng TTL. (b) Write-Behind; chấp nhận mất vài lượt đếm khi cache chết. (c) **Không đặt quyết định lên cache** (Bước 0): đọc và ghi thẳng database, vì sai số dư nghiêm trọng hơn chậm vài mili-giây.
:::

:::takeaway
1. **Không có pattern tốt nhất** — mỗi pattern đổi độ tươi của dữ liệu, độ trễ ghi, độ bền và độ phức tạp.
2. **Cache-Aside là mặc định** cho hệ thống đọc nhiều; khi ghi hãy **ghi database trước, rồi xoá key** — đừng `SET`, và giữ TTL làm lưới an toàn.
3. **Write-Behind đổi độ bền lấy tốc độ ghi** — chỉ dùng khi mất dữ liệu chưa flush là chấp nhận được; dữ liệu cần đúng tuyệt đối thì đừng đặt quyết định lên cache.
:::
