---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Cache patterns: ai nạp và ai ghi cache?

Cache làm trang web nhanh hơn, nhưng cache là một **bản sao**, và bản sao thì có thể lệch khỏi bản gốc. Bài này trả lời một câu hỏi thiết kế: khi dữ liệu thay đổi hoặc chưa có trong cache, *ai* chịu trách nhiệm nạp và ghi cache — ứng dụng hay chính lớp cache — và mỗi cách đổi lấy điều gì.

:::scenario
Một sàn thương mại điện tử có trang chi tiết sản phẩm được xem rất nhiều — **giả định 10.000 lượt xem/giây** lúc cao điểm — trong khi giá chỉ đổi vài lần mỗi ngày. Lúc **10:00**, đội giá giảm một sản phẩm từ 100.000đ xuống 90.000đ.

Đến **10:05**, nhiều khách vẫn thấy 100.000đ trên trang. Khi thanh toán, họ lại bị tính 90.000đ. Chăm sóc khách hàng nhận hàng loạt khiếu nại: "trang nói một giá, hoá đơn một giá".

Đội kỹ thuật kiểm tra: hệ thống *có* Redis, và code *có* cập nhật cache khi đổi giá. Không ai quên. Vậy sai ở đâu?
:::

:::problem
Hãy thử ba cách mà ai cũng nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Không cache.** Mỗi lượt xem là một truy vấn database. Với 10.000 lượt/giây, database trở thành nút cổ chai: trang chậm, rồi quá tải.
2. **Cache và không bao giờ cập nhật** (hoặc để hết hạn rất lâu). Nhanh, nhưng giá cũ nằm lại hàng giờ — chính là lỗi lúc 10:05.
3. **Ghi database xong thì `SET` lại cache.** Nghe hợp lý, vì cache sẽ tươi ngay. Nhưng khi *hai người cùng sửa*, cache có thể kết thúc với giá trị **cũ hơn** database và giữ nguyên như vậy đến khi hết hạn (sẽ thấy ở phần Cache-Aside).

Cả ba cách đều tránh né cùng một câu hỏi: **ai chịu trách nhiệm đưa dữ liệu vào cache, và cập nhật nó theo thứ tự nào?** Năm "pattern" dưới đây là năm câu trả lời khác nhau.
:::

:::analogy
Hãy nghĩ cache là **cuốn sổ ghi nhớ trên bàn làm việc**, còn database là **tủ hồ sơ ở phòng bên**.

Cần một con số, bạn nhìn sổ trước vì nó ngay trước mặt. Không thấy trong sổ thì đi sang phòng bên lấy ở tủ rồi chép vào sổ cho lần sau. Nhưng nếu tủ hồ sơ được sửa mà sổ không được sửa theo, sổ sẽ **sai** — và bạn vẫn tin sổ vì nó nhanh.

Năm pattern là năm cách phân công: *tự bạn chép sổ*, *nhờ thư ký chép sổ*, *sửa cả sổ và tủ cùng lúc*, *chỉ sửa tủ, bỏ qua sổ*, *sửa sổ trước, ghi tủ sau*.

**Chỗ phép ví dụ sai:** cuốn sổ chỉ có một người sửa. Cache thật được dùng chung bởi *nhiều server ứng dụng chạy song song*, nên hai bên có thể sửa cùng lúc — chính là chỗ nảy sinh lỗi ở phần sau.
:::

:::terms
- **Cache** — bản sao dữ liệu đặt ở nơi truy cập nhanh hơn nguồn gốc (ở đây: Redis trước database).
- **Source of truth (nguồn sự thật)** — nơi giữ giá trị đúng cuối cùng; ở đây là database. Cache sai thì sửa cache; database sai thì mất dữ liệu.
- **Cache hit / cache miss** — hit: có dữ liệu trong cache, trả ngay; miss: không có, phải lấy từ nguồn.
- **TTL (time to live)** — thời gian sống của một key; hết TTL thì key tự bị xoá và lần đọc sau là miss.
- **Stale data (dữ liệu cũ)** — dữ liệu trong cache khác với source of truth.
- **Invalidate (làm mất hiệu lực)** — xoá key khỏi cache để lần đọc kế tiếp phải nạp lại giá trị mới.
- **Race condition** — kết quả phụ thuộc vào thứ tự xen kẽ của hai thao tác đồng thời (học kỹ ở LLD, module concurrency).
:::

## Hai câu hỏi tạo ra năm pattern

Mọi pattern trả lời hai câu hỏi độc lập: *khi **đọc** mà cache chưa có thì ai nạp?* và *khi **ghi** thì cache và database được cập nhật thế nào?*

:::figure{id="fig-map" kind="table" caption="Năm pattern chỉ là các câu trả lời cho hai câu hỏi: đọc và ghi"}
| | Câu hỏi | Ai chịu trách nhiệm | Pattern |
|---|---|---|---|
| **Đọc** | Miss thì ai nạp cache? | Ứng dụng tự nạp | **Cache-Aside** |
| | | Lớp cache tự nạp | **Read-Through** |
| **Ghi** | Ghi thế nào? | Ghi cache và DB cùng lúc, đồng bộ | **Write-Through** |
| | | Ghi thẳng DB, bỏ qua cache | **Write-Around** |
| | | Ghi cache trước, DB sau (bất đồng bộ) | **Write-Behind** |
:::

Trong thực tế người ta ghép một pattern đọc với một pattern ghi (ví dụ Cache-Aside + xoá key khi ghi, hoặc Read-Through + Write-Through).

## Cache-Aside: ứng dụng tự lo

Đây là pattern phổ biến nhất. Ứng dụng là bên điều phối: nó hỏi cache trước, nếu miss thì tự đọc database rồi tự nạp lại cache. Còn gọi là *lazy loading* vì chỉ dữ liệu thật sự được đọc mới vào cache.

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
    C-->>App: (không có)
    App->>DB: SELECT ... WHERE id = 42
    DB-->>App: dữ liệu
    App->>C: SET product:42 (kèm TTL)
  end
```
:::

Hãy xem một request đi qua với con số cụ thể, để thấy hit nhanh và miss chậm *chậm đến mức nào*.

:::example{id="ex-trace"}
**Giả định minh hoạ (không phải số đo):** một lần gọi cache mất **1 ms**, một truy vấn database mất **20 ms**.

| Tình huống | Các bước | Tổng thời gian |
|---|---|---|
| Cache hit | đọc cache (1 ms) | **1 ms** |
| Cache miss | đọc cache (1 ms) → đọc DB (20 ms) → ghi cache (1 ms) | **22 ms** |

Độ trễ trung bình phụ thuộc vào *tỉ lệ hit* (hit ratio) `h`:

`trung bình = h × 1 + (1 − h) × 22`  (ms)

| Hit ratio | Độ trễ trung bình | Truy vấn xuống DB (trên 10.000 lượt/giây) |
|---|---|---|
| 50% | 11,5 ms | 5.000 / giây |
| 90% | 3,1 ms | 1.000 / giây |
| 99% | 1,21 ms | 100 / giây |

Chú ý: tăng hit ratio từ 90% lên 99% chỉ giảm độ trễ trung bình hơn 2 lần, nhưng giảm tải database **10 lần**. Với database, mỗi phần trăm hit ratio ở vùng cao đều quý.
:::

:::interactive{id="calc-hit-ratio" kind="calculator"}
**Mục đích:** để học viên tự kéo và *thấy* hit ratio quyết định độ trễ và tải database.

**Đầu vào:** hit ratio (0–100%, bước 1%); độ trễ cache (mặc định 1 ms); độ trễ database (mặc định 20 ms); lượt xem/giây (mặc định 10.000).

**Đầu ra:** độ trễ trung bình; số truy vấn/giây xuống database; tỉ lệ giảm tải so với không cache. Tô màu cảnh báo khi tải xuống database vượt một ngưỡng người dùng đặt.

**Công thức:** `trung_bình = h × t_cache + (1 − h) × (t_cache + t_db + t_cache)`; `tải_db = lượt_xem × (1 − h)`.
:::

:::checkpoint{id="cp-hit-ratio" objective="5"}
**Câu hỏi.** Với giả định cache 1 ms, database 20 ms và 10.000 lượt xem/giây: nếu hit ratio rơi từ 99% xuống 90%, tải lên database tăng gấp mấy lần?

**Đáp án.** Gấp **10 lần** (từ 100 lên 1.000 truy vấn/giây). Độ trễ trung bình chỉ tăng từ khoảng 1,21 ms lên 3,1 ms — người dùng ít thấy, nhưng database thì rất thấy. Đó là lý do hit ratio được theo dõi như một chỉ số sức khoẻ.
:::

### Ghi dữ liệu: vì sao phải xoá, không phải cập nhật

Khi giá đổi, cache phải được làm cho đúng. Hai cách tự nhiên: **cập nhật** key bằng giá trị mới, hoặc **xoá** key. Đây chính là chỗ lỗi lúc 10:05 nảy sinh.

:::figure{id="fig-aside-race" kind="sequence" caption="Hai writer đồng thời: nếu SET đảo thứ tự, cache giữ giá cũ trong khi database đã có giá mới"}
```mermaid {scale: 0.6}
sequenceDiagram
  participant A as Writer A
  participant B as Writer B
  participant DB as Database
  participant C as Cache
  A->>DB: ghi giá = 100
  B->>DB: ghi giá = 90
  B->>C: SET giá = 90
  A->>C: SET giá = 100
  Note over DB,C: DB=90 nhưng Cache=100 (cũ)
```
:::

Đọc hình từ trên xuống: writer A và B cùng sửa giá. Database nhận A rồi B, nên giá cuối là 90 — đúng. Nhưng việc `SET` cache của hai người *xen kẽ ngược thứ tự*: B xong trước, A xong sau. Kết quả: cache nói 100 trong khi database nói 90, và cứ thế đến khi key hết TTL. Không có lỗi nào được báo; mọi thứ "chạy bình thường".

:::steps
**Cách an toàn cho Cache-Aside khi ghi:**

1. Ghi vào **database** (source of truth).
2. **Xoá** key trong cache (đừng `SET`).
3. Lần đọc kế tiếp sẽ miss và nạp lại giá trị mới nhất từ database.

Vì sao hiệu quả: xoá là thao tác **lặp lại được** — ai xoá trước hay sau cũng cho cùng kết quả (key không còn). Không còn "giá trị nào thắng" để đua nhau.

**Còn sót gì?** Vẫn có một cửa sổ race nhỏ ở *luồng đọc*: một request đọc database giá cũ, writer ghi và xoá key, rồi request đó nạp giá cũ vào cache. Hiếm, nhưng có. Cách giảm: đặt **TTL** hợp lý làm lưới an toàn, hoặc xoá lại sau một khoảng ngắn (delayed double delete). Phần này nâng cao hơn và sẽ gặp lại ở bài `eviction-and-invalidation`.
:::

:::checkpoint{id="cp-delete-vs-set" objective="4"}
**Câu hỏi.** Vì sao khi ghi dữ liệu với Cache-Aside, xoá key an toàn hơn `SET` giá trị mới?

**Đáp án.** Vì với `SET`, thứ tự hoàn tất của hai writer đồng thời có thể đảo ngược so với thứ tự ghi vào database, để lại giá trị *cũ hơn* trong cache. Xoá thì thứ tự không quan trọng — kết quả luôn là "không còn key", và lần đọc sau nạp lại từ database. (Các lý do như "xoá nhanh hơn" hay "tiết kiệm bộ nhớ" đúng một phần nhưng không phải lý do chính.)
:::

## Read-Through: nhờ lớp cache nạp giúp

Giống Cache-Aside đúng một điểm khác biệt: **ai gọi database khi miss**. Ở Read-Through, ứng dụng chỉ nói chuyện với cache; lớp cache (thường là một thư viện hoặc data grid) tự đọc database và tự lưu. Code ứng dụng gọn hơn, nhưng cache trở thành thành phần *bắt buộc* trên đường đọc.

:::figure{id="fig-read-through" kind="sequence" caption="Read-Through: ứng dụng chỉ hỏi cache; lớp cache tự đọc database khi miss"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Lớp cache (loader)
  participant DB as Database
  App->>C: GET product:42
  alt miss
    C->>DB: tải dữ liệu
    DB-->>C: dữ liệu
    C->>C: lưu vào cache
  end
  C-->>App: dữ liệu
```
:::

Lưu ý: Redis thuần không tự làm Read-Through; cần thư viện cache có "loader" (ví dụ `LoadingCache` của Caffeine) hoặc một data grid, hoặc tự viết lớp bọc.

## Write-Through: ghi xong khi cả hai đã ghi

Khi ghi, dữ liệu đi qua lớp cache xuống database **đồng bộ**; chỉ khi cả hai xong mới báo thành công. Nhờ vậy đọc lại ngay sau khi ghi luôn thấy giá trị mới. Cái giá: mỗi lần ghi chậm hơn (đi qua hai nơi) và cache có thể chứa cả dữ liệu không bao giờ được đọc.

:::figure{id="fig-write-through" kind="sequence" caption="Write-Through: lệnh ghi chỉ trả về sau khi cả cache và database đã ghi xong"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Lớp cache
  participant DB as Database
  App->>C: ghi product:42
  C->>DB: ghi đồng bộ
  DB-->>C: ok
  C-->>App: ok (sau khi cả hai xong)
```
:::

Giới hạn cần nhớ: Write-Through chỉ giữ nhất quán cho các ghi *đi qua lớp cache*. Nếu một job hay công cụ admin ghi thẳng vào database, cache vẫn lệch.

## Write-Around và Write-Behind: hai hướng ngược nhau

**Write-Around** bỏ qua cache khi ghi: dữ liệu đi thẳng vào database, cache chỉ được nạp khi có người đọc. Hợp với dữ liệu *ghi một lần, ít đọc lại* (log, tệp người dùng tải lên) vì không làm cache "ô nhiễm". Hệ quả: lần đọc đầu sau khi ghi luôn miss. Nếu key đó từng nằm trong cache thì vẫn phải xoá hoặc chờ TTL.

:::figure{id="fig-write-around" kind="sequence" caption="Write-Around: ghi đi thẳng vào database, cache không bị đụng tới"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Cache
  participant DB as Database
  App->>DB: ghi
  Note over C: không đụng tới cache
```
:::

**Write-Behind** (còn gọi write-back) đi hướng ngược lại: ghi vào cache rồi trả về **ngay**, còn database được cập nhật *sau*, thường gộp nhiều lần ghi thành một lô. Ghi nhanh nhất và gom được tải ghi, nhưng đổi lại **độ bền**: nếu cache chết trước khi flush, các thay đổi chưa kịp xuống database sẽ **mất**.

:::figure{id="fig-write-behind" kind="sequence" caption="Write-Behind: trả về ngay sau khi ghi cache; database nhận dữ liệu muộn hơn theo lô"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant App as Ứng dụng
  participant C as Cache
  participant DB as Database
  App->>C: ghi
  C-->>App: ok ngay
  C->>DB: flush theo lô (sau)
```
:::

## So sánh năm pattern

:::compare
| Pattern | Ai nạp/ghi | Độ trễ ghi | Dữ liệu cũ | Mất dữ liệu? | Độ phức tạp |
|---|---|---|---|---|---|
| Cache-Aside | Ứng dụng | không đổi | có thể (đến khi xoá/TTL) | không | thấp |
| Read-Through | Lớp cache | không đổi | giống Cache-Aside | không | trung bình |
| Write-Through | Lớp cache | **chậm hơn** | thấp (cho ghi qua cache) | không | trung bình |
| Write-Around | Ứng dụng → DB | không đổi | key cũ phải xoá/TTL | không | thấp |
| Write-Behind | Lớp cache (bất đồng bộ) | **nhanh nhất** | DB tụt hậu so với cache | **có** | cao |

Không hàng nào thắng mọi cột. Đó chính là thông điệp: chọn pattern là chọn thứ bạn sẵn sàng đánh đổi.
:::

## Chọn pattern thế nào

:::decision
**Trước hết:** dữ liệu có được đọc nhiều hơn ghi không? Nếu không, có thể bạn không cần cache.

Rồi hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Ghi dồn dập và chịu được mất dữ liệu chưa flush? | **Write-Behind** |
| 2 | Dữ liệu ghi ra ít khi được đọc lại? | **Write-Around** |
| 3 | Ghi xong phải đọc lại thấy ngay giá trị mới? | **Write-Through** |
| 4 | Còn lại (đọc nhiều, chấp nhận dữ liệu cũ ngắn) | **Cache-Aside** |

Read-Through là một cách *cài đặt* phía đọc — chọn khi hạ tầng hoặc thư viện hỗ trợ. Đây là công cụ ra quyết định chứ không phải luật: luôn bắt đầu từ yêu cầu về dữ liệu cũ và mất dữ liệu, rồi mới tới công nghệ.
:::

## Nếu cache chết thì sao

:::failure
"Cache chỉ là tăng tốc" chỉ đúng nếu **database tự đứng vững khi mất cache**. Mỗi pattern hỏng một kiểu:

| Pattern | Hành vi khi cache lỗi | Cần chuẩn bị |
|---|---|---|
| Cache-Aside | Đọc rơi về database; thao tác xoá key có thể thất bại | Database chịu được tải dự phòng; TTL dọn key cũ |
| Read-Through | Đường đọc hỏng nếu không có fallback | Fallback đọc thẳng database |
| Write-Through | Ghi thất bại, hoặc phải bỏ qua cache | Quyết định rõ: chặn ghi hay chấp nhận cache lệch |
| Write-Around | Ghi không bị ảnh hưởng; đọc rơi về database | Database chịu được tải đọc |
| Write-Behind | **Mất các ghi chưa flush** | Nhân bản hoặc lưu bền hàng đợi flush |

Ví dụ: ở ví dụ số trước, nếu cache chết lúc hit ratio là 99%, tải database nhảy từ khoảng 100 lên 10.000 truy vấn/giây — gấp 100 lần. Database không được thiết kế cho mức đó sẽ sập theo cache. Hiện tượng "cache sống lại đúng lúc đang rỗng" còn nguy hiểm hơn, và là chủ đề của bài `cache-failure-modes`.
:::

## Quay lại trang sản phẩm

:::example{id="ex-product-page"}
Một sản phẩm có nhiều loại dữ liệu, và mỗi loại một pattern — chọn theo *đặc điểm của dữ liệu*, không theo công nghệ.

| Dữ liệu | Pattern | Lý do |
|---|---|---|
| Thông tin sản phẩm (đọc nhiều, ít đổi) | Cache-Aside + TTL | Mặc định; ghi database xong thì **xoá** key — sửa đúng lỗi lúc 10:05 |
| Bộ đếm lượt xem (ghi dồn dập) | Write-Behind | Gộp lô; mất vài lượt đếm là chấp nhận được |
| Ảnh/tệp do người bán tải lên | Write-Around | Ghi một lần, ít đọc lại |
| Tồn kho và giá **lúc thanh toán** | **Không dựa vào cache** | Database là nguồn thật cho bước quyết định |

Một nguyên nhân rất có thể của lỗi lúc 10:05: nếu cache được cập nhật bằng `SET` thì hai người sửa giá gần nhau có thể để lại giá cũ; chuyển sang "ghi database rồi xoá key" thì lần đọc kế tiếp luôn nạp giá mới nhất. (Trong thực tế cần xem log để xác nhận nguyên nhân thật — đây là tình huống minh hoạ.)
:::

:::checkpoint{id="cp-choose" objective="2"}
**Câu hỏi.** Chọn pattern cho ba kịch bản và nêu một điều bạn chấp nhận đánh đổi: (a) danh mục sản phẩm (đọc 10.000/giây, đổi vài lần/ngày); (b) bộ đếm "đang có N người xem" cho livestream; (c) số dư ví điện tử.

**Đáp án.** (a) Cache-Aside + TTL, xoá key khi đổi; chấp nhận dữ liệu cũ ngắn. (b) Write-Behind; chấp nhận mất vài lượt đếm khi cache chết. (c) Không dùng pattern lỏng lẻo — database là nguồn thật; nếu bắt buộc cache thì Write-Through và chấp nhận ghi chậm hơn, vì sai số dư nghiêm trọng hơn chậm vài mili-giây.
:::

:::pitfall
- **"Read-Through và Cache-Aside là một."** Dễ nhầm vì cả hai đều "miss thì đọc database rồi nạp cache". Khác ở *ai* làm việc đó: ứng dụng hay lớp cache.
- **"Ghi database xong thì cập nhật cache cho nhanh."** Nghe hợp lý vì cache tươi ngay, nhưng hai writer đồng thời có thể để lại giá trị cũ. Hãy xoá key.
- **"Write-Through luôn nhất quán."** Chỉ với các ghi đi qua lớp cache; ghi trực tiếp vào database vẫn làm cache lệch.
- **"Có cache là database an toàn."** Nếu cache chết mà database không chịu nổi toàn bộ tải, hệ thống sập theo.
:::

:::takeaway
1. **Không có pattern tốt nhất** — mỗi pattern đổi độ tươi của dữ liệu, độ trễ ghi, độ bền và độ phức tạp.
2. **Cache-Aside là mặc định** cho hệ thống đọc nhiều; khi ghi hãy **xoá key**, đừng cập nhật.
3. **Write-Behind đổi độ bền lấy tốc độ ghi** — chỉ dùng khi mất dữ liệu chưa flush là chấp nhận được.
:::
