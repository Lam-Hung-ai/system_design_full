---
lesson: hld/scale-and-performance/rate-limiting/limiter-in-practice
---

# Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi

Bài trước dạy cách đếm, với một giả định ngầm: chỉ có **một** bộ đếm. Hệ thống thật có nhiều server, nhiều tầng và nhiều loại khách hàng. Bài này trả lời một câu hỏi thiết kế: khi API chạy trên nhiều server, limiter nên đặt ở tầng nào, bộ đếm nên nằm ở đâu để mọi server cùng thấy một con số, và nên từ chối request thế nào để client biết cách xử lý tiếp.

:::scenario
Một công ty có API chạy trên **4 instance** sau một load balancer (giả định). Đội thêm limiter vào code với quy tắc "**100 request/phút** cho mỗi khách", bộ đếm lưu trong RAM của từng instance.

Họ kiểm thử: một khách gửi **400 request** trong một phút; kỳ vọng thấy khoảng 300 lỗi. Kết quả: **cả 400 request đều qua**. Vài tuần sau, đội scale lên **20 instance** cho đợt khuyến mãi, và cùng khách đó giờ có thể gửi **2.000 request/phút** mà không ai bị chặn.

Không có dòng lỗi nào, không có cảnh báo. Trên từng máy, limiter chạy đúng. Vậy sai ở đâu?
:::

:::problem
Hãy thử ba cách mà ai cũng nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Mỗi instance giữ bộ đếm riêng với limit 100.** Quá lỏng: limit hiệu dụng là N × 100 và thay đổi mỗi khi autoscale.
2. **Chia limit cho N: mỗi instance cho 100/N.** Quá cứng và không ổn định: load balancer không chia đều tuyệt đối nên khách *chưa vượt* limit vẫn bị chặn oan; và N đổi khi scale.
3. **Một bộ đếm chung ở store trung tâm, dùng "đọc rồi ghi".** Hai instance cùng đọc 99, cùng cho qua, bộ đếm thành 100 nhưng đã có 101 request. Thêm nữa, mỗi request tốn một lần gọi store, và store trở thành nút cổ chai mới.

Ba cách hỏng theo ba kiểu: *lỏng*, *cứng*, *race và điểm nghẽn*. Câu hỏi thật sự: **đếm ở đâu, theo cách nào, đặt limiter ở tầng nào — và khi từ chối thì client nhận được gì?**
:::

:::analogy
Một chuỗi cửa hàng có chương trình "mỗi khách được giảm giá tối đa **3 lần mỗi ngày**". Nếu mỗi chi nhánh tự ghi sổ riêng, khách đi 4 chi nhánh sẽ được giảm 12 lần. Muốn đúng, mọi chi nhánh phải hỏi **một sổ chung ở trụ sở**.

Nhưng gọi điện về trụ sở cho mỗi lần tính tiền thì chậm. Và nếu đường dây tới trụ sở bị đứt, chi nhánh phải tự quyết: cho giảm hay không?

**Chỗ phép ví dụ sai:** gọi trụ sở mất vài phút, còn gọi store như Redis mất cỡ một mili-giây (giả định). Và phép ví dụ không nói tới chuyện hai chi nhánh gọi trụ sở cùng một lúc: ngoài đời, nhân viên trụ sở nghe từng cuộc một; trong hệ thống, ta phải *bảo đảm* điều đó bằng thao tác nguyên tử.
:::

:::terms
- **Instance** — một bản chạy của dịch vụ (một process/container); nhiều instance chạy song song sau load balancer.
- **Bộ đếm cục bộ / bộ đếm chung** — cục bộ: nằm trong RAM của một instance; chung: nằm ở một store (ví dụ Redis) mà mọi instance cùng truy cập.
- **Thao tác nguyên tử (atomic)** — thao tác được thực hiện trọn vẹn như một bước duy nhất: không ai chen vào giữa chừng.
- **Race condition** — kết quả phụ thuộc thứ tự xen kẽ của hai thao tác đồng thời.
- **API gateway** — cổng vào chung đứng trước các service; xử lý việc dùng chung như xác thực, giới hạn tốc độ, định tuyến.
- **Tenant** — một khách hàng (tổ chức/tài khoản) dùng chung hệ thống với các tenant khác.
- **Quota** — ngân sách dài hạn của một khách (ví dụ 1.000.000 request/tháng), khác với *rate limit* là tốc độ trong thời gian ngắn.
:::

## Bộ đếm cục bộ: limit thành N lần

Hãy dựng lại tình huống mở đầu thành sơ đồ.

:::figure{id="fig-local" kind="architecture" caption="Bộ đếm cục bộ: mỗi instance chỉ thấy 100 request nên cả 400 request đều qua, limit hiệu dụng là 4 lần"}
```mermaid
flowchart LR
  K["Khách<br/>400 request/phút"] --> LB["Load balancer"]
  LB -->|"100"| I1["Instance 1<br/>đếm riêng: 100"]
  LB -->|"100"| I2["Instance 2<br/>đếm riêng: 100"]
  LB -->|"100"| I3["Instance 3<br/>đếm riêng: 100"]
  LB -->|"100"| I4["Instance 4<br/>đếm riêng: 100"]
```
:::

Đọc hình: load balancer chia 400 request thành 4 phần 100. Mỗi instance thấy đúng 100, không vượt limit 100 của riêng nó, và cho qua hết. Không instance nào có thông tin về tổng. Với N instance, limit hiệu dụng là **N × limit**.

Còn cách "chia limit cho N" thì sao? Nghe hợp lý, nhưng load balancer không chia *đều tuyệt đối*:

:::example{id="ex-split"}
**Giả định minh hoạ:** limit 100 request/phút, 4 instance, mỗi instance cho tối đa 100/4 = **25** request/phút. Load balancer chọn instance **ngẫu nhiên đều** cho mỗi request. Cả ba trường hợp dưới đây đều *dưới* limit 100. Xác suất (tính bằng phân phối đa thức) để *ít nhất một* instance nhận quá 25 request trong một phút:

| Khách gửi (trong phút) | Xác suất bị từ chối oan ít nhất một request |
|---|---|
| 40 request | ≈ 0% |
| 60 request | ≈ 0,6% |
| **80 request** | **≈ 31,6%** |

Một khách chỉ dùng 80% limit vẫn có gần một phần ba số phút bị từ chối vì một instance "không may" nhận nhiều hơn phần của nó.

Nếu load balancer chia *round-robin* (lần lượt từng instance) hoàn hảo thì mỗi instance nhận đúng 20 và không sao. Nhưng khi có nhiều load balancer, hoặc kết nối giữ lâu (keep-alive: nhiều request đi chung một kết nối), phân phối thường không còn đều tuyệt đối. Và khi autoscale đổi N, con số 100/N cũng phải đổi theo.

**Chỗ mô hình này đơn giản:** nó giả định mỗi request chọn instance độc lập, ngẫu nhiên đều; thực tế phân phối có thể lệch theo cách khác. Điều cần nhớ là hướng của kết luận: chia cứng limit/N không bao giờ chính xác.
:::

:::checkpoint{id="cp-local" objective="1"}
**Câu hỏi.** API có limit 60 request/phút, 6 instance, mỗi instance giữ bộ đếm cục bộ với limit 60. Khách gửi 300 request/phút, load balancer round-robin hoàn hảo. Bao nhiêu request qua? Nếu đổi sang "mỗi instance cho 10 request" (60/6) và khách chỉ gửi 40 request/phút với load balancer chọn ngẫu nhiên, vì sao vẫn có thể bị chặn oan? (Chỉ cần giải thích hướng của hiện tượng, không cần tính xác suất.)

**Đáp án.** Mỗi instance thấy 300/6 = 50 < 60 nên **cả 300 request qua** — gấp 5 lần limit. Với cách chia 10/instance: trung bình mỗi instance nhận 40/6 ≈ 6,7 request, nhưng ngẫu nhiên có instance nhận 11 trở lên; xác suất ít nhất một instance vượt 10 là khoảng **33,6%** mỗi phút (tính theo phân phối đa thức; con số chỉ để tham khảo, câu hỏi không đòi tính) — dù tổng 40 chưa chạm 60.
:::

## Bộ đếm chung: mọi instance nhìn cùng một con số

Giải pháp tự nhiên: đưa bộ đếm ra ngoài instance, vào một store mà tất cả cùng hỏi.

:::figure{id="fig-shared" kind="architecture" caption="Bộ đếm chung: bốn instance cùng hỏi một bộ đếm ở store nên tổng bị giới hạn đúng 100, bất kể số instance"}
```mermaid
flowchart LR
  K["Khách<br/>400 request/phút"] --> LB["Load balancer"]
  LB --> I1["Instance 1"]
  LB --> I2["Instance 2"]
  LB --> I3["Instance 3"]
  LB --> I4["Instance 4"]
  I1 --> S[("Bộ đếm chung<br/>Redis: 100/phút")]
  I2 --> S
  I3 --> S
  I4 --> S
```
:::

So với hình trước, chỉ có một thay đổi: bốn mũi tên nối tới một bộ đếm chung. Thêm instance không làm thay đổi limit. Nhưng cách *cập nhật* bộ đếm quyết định đúng hay sai.

:::figure{id="fig-race" kind="sequence" caption="Đọc rồi ghi không nguyên tử: hai instance cùng thấy 99, cùng cho qua, nên có 101 request qua dù limit là 100"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant A as Instance A
  participant S as Store
  participant B as Instance B
  A->>S: GET count
  S-->>A: 99
  B->>S: GET count
  S-->>B: 99
  A->>S: SET count = 100 (cho qua)
  B->>S: SET count = 100 (cho qua)
  Note over S: 2 request qua, đếm chỉ +1
```
:::

Đọc hình từ trên xuống: A và B hỏi gần như cùng lúc, cả hai nhận 99, cả hai kết luận "còn chỗ" và cả hai cho qua. Bộ đếm cuối chỉ là 100 trong khi đã có thêm hai request, tức tổng 101. Đây là race condition đã gặp ở bài cache. Sửa bằng cách gộp "đọc, kiểm tra, tăng" thành **một** thao tác nguyên tử ở phía store.

:::steps
**Cách làm đúng cho bộ đếm chung:**

1. **Fixed window:** đặt tên key theo số cửa sổ (ví dụ `rl:khach-7:12345`) và dùng một lệnh tăng nguyên tử (ví dụ `INCR` của Redis): lệnh trả về giá trị *sau khi tăng*. A nhận 100 (qua), B nhận 101 (từ chối) — không còn chỗ cho hai bên cùng thấy 99.
2. **Token bucket và các thuật toán nhiều bước:** đọc trạng thái, tính nạp lười, trừ token, ghi lại phải chạy trong **một script nguyên tử** ở store (ví dụ script Lua, một ngôn ngữ script chạy ngay trong Redis), hoặc dùng giao dịch có kiểm tra điều kiện.
3. **Đặt thời hạn (TTL) cho key trong cùng thao tác tạo** (trong một script, hoặc bọc `INCR` và `EXPIRE` trong một giao dịch `MULTI/EXEC`). Nếu `INCR` rồi mới `EXPIRE` bằng hai lệnh rời nhau, process sập giữa chừng sẽ để lại key không bao giờ hết hạn: bộ đếm không bao giờ về 0 và khách bị chặn vĩnh viễn.
4. **Đặt thời gian chờ ngắn cho lời gọi limiter** (giá trị cụ thể tuỳ hệ thống) để limiter chậm không kéo cả API chậm theo (xem phần "Nếu limiter hỏng").
:::

Cái giá của bộ đếm chung là **một lần gọi store cho mỗi request**. Với giả định 1 ms mỗi lần, một API có độ trễ 50 ms sẽ thêm khoảng 2%; nhưng 10.000 request/giây nghĩa là 10.000 thao tác/giây lên store, và store phải đủ sức. Có một cách giảm tải đổi lấy độ chính xác:

:::example{id="ex-lease"}
**Giả định minh hoạ:** 4 instance, mỗi instance không hỏi store cho từng request mà **lấy trước một lô 10 lượt cho phép** (gọi là lease), dùng hết mới hỏi lô tiếp.

- **Khách lớn:** limit 6.000 request/phút, gửi sát limit, tức khoảng 100 request/giây. Hỏi từng request: ~100 thao tác/giây lên store cho khách này; lấy lô 10: **~10 thao tác/giây** (giảm 10 lần).
- **Cái giá:** lượt đã lấy mà chưa dùng nằm "kẹt" ở instance khác (và mất đi khi cửa sổ kết thúc). Trong trường hợp xấu nhất, 3 instance còn lại giữ 3 × 10 = **30** lượt chưa dùng. Với limit 6.000, mất tối đa 30/6.000 = **0,5%**; với một khách limit 100/phút, mất tối đa 30/100 = **30%** — khách bị chặn khi mới dùng khoảng 70 request.

Quy tắc rút ra: lô phải **rất nhỏ so với limit**. Lô lấy từ bộ đếm chung nên sai theo hướng *chặn dư*, không cho lọt quá limit.
:::

:::checkpoint{id="cp-race" objective="2"}
**Câu hỏi.** Một limiter dùng Redis theo kiểu: `n = GET key; if n < 100 { SET key n+1; cho qua }`. Hai request đến cùng lúc khi `key = 99`. Chuyện gì xảy ra, và sửa thế nào cho fixed window?

**Đáp án.** Cả hai đều đọc 99 (< 100), cả hai cho qua và cùng ghi 100: **hai** request qua trong khi chỉ còn chỗ cho một, nên tổng là 101. Sửa bằng một lệnh nguyên tử: `INCR key` trả về giá trị mới; request nào nhận giá trị ≤ 100 thì qua (A nhận 100: qua; B nhận 101: từ chối). Không nên sửa bằng "đọc lại sau khi ghi" hay "ngủ ngẫu nhiên vài mili-giây" vì chúng chỉ làm race hiếm hơn chứ không loại bỏ nó.
:::

## Đặt limiter ở tầng nào

Bộ đếm đã đúng, câu hỏi tiếp theo: limiter chạy ở *đâu* trên đường đi của request.

:::figure{id="fig-place" kind="architecture" caption="Ba tầng đặt limiter: mỗi tầng biết một loại thông tin khác nhau nên chặn ở độ chi tiết khác nhau"}
```mermaid
flowchart LR
  C["Client / SDK<br/>tự kiềm chế"] --> G["API gateway<br/>theo IP, API key"]
  G --> S["Service<br/>theo tenant, endpoint"]
  S --> D[("Database")]
```
:::

:::compare
| Tầng | Biết gì | Bảo vệ gì | Bỏ lọt gì |
|---|---|---|---|
| **Client / SDK** | chỉ biết chính nó | tiết kiệm request vô ích; tôn trọng `Retry-After` | **không tin được**: kẻ xấu bỏ qua SDK; chỉ có tác dụng với client tử tế |
| **API gateway** | IP, API key, đường dẫn, kích thước request | chặn sớm, trước khi tốn tài nguyên service; một nơi cho mọi service | thiếu ngữ cảnh nghiệp vụ (gói cước, chi phí thật của endpoint); không thấy lưu lượng giữa các service nội bộ |
| **Service** | tenant, gói cước, thao tác đắt hay rẻ | giới hạn theo chi phí thật, theo từng tài nguyên (database, hàng đợi) | request đã tới service nên đã tốn một phần tài nguyên; mỗi service tự cài thì lặp và lệch nhau |

Thực tế thường dùng **nhiều lớp**: lớp ngoài thô và rẻ (gateway), lớp trong tinh và biết ngữ cảnh (service).
:::

:::example{id="ex-layers"}
**Giả định minh hoạ:** endpoint "tạo báo cáo" tốn **5 giây CPU** mỗi lần gọi; gateway giới hạn **1.000 request/phút cho mỗi API key**; gói free chỉ nên được **10 báo cáo/phút**.

Một khách free gửi **800** yêu cầu tạo báo cáo trong một phút. Gateway không chặn (800 < 1.000). Tải lên server: 800 × 5 = 4.000 giây CPU, tức khoảng **4.000/60 ≈ 67 lõi CPU** chạy hết công suất trong cả phút.

Nếu service có limiter theo tenant và endpoint với limit 10/phút, tải chỉ còn 10 × 5 = 50 giây CPU, tức khoảng **0,83 lõi**. **Chỗ mô hình này đơn giản:** nó bỏ qua hàng đợi và việc server sẽ chậm lại khi quá tải (bài `overload-protection`), nên 67 lõi là mức *nhu cầu*, không phải mức hệ thống thật sự chạy được.

Gateway chỉ thấy "một request"; nó không biết "tạo báo cáo" đắt hơn nhiều so với một request đọc thông thường. Service thì biết.
:::

:::checkpoint{id="cp-place" objective="3"}
**Câu hỏi.** Chọn tầng đặt limiter chính cho từng kịch bản và nêu điều tầng đó bỏ lọt: (a) chặn một bot quét 5.000 request/giây vào API công khai trước khi nó tốn tài nguyên xác thực; (b) mỗi tenant gói free chỉ được tạo 10 báo cáo đắt mỗi phút; (c) app di động chính chủ của bạn muốn không gửi thừa request khi biết mình đang bị giới hạn.

**Đáp án.** (a) **Gateway**, khoá theo IP/API key: chặn sớm, rẻ. Bỏ lọt: bot xoay vòng nhiều IP và nhiều key; không phân biệt endpoint đắt rẻ. (b) **Service** (hoặc gateway sau khi xác thực biết tenant) với khoá tenant + endpoint: có ngữ cảnh gói cước và chi phí. Bỏ lọt: request đã vào tới service nên đã tốn một phần xử lý. (c) **Client/SDK**: tiết kiệm băng thông và tránh tăng tải. Bỏ lọt: không bảo vệ gì trước client độc hại, nên không được là tầng duy nhất.
:::

## Khi từ chối: nói cho client biết

Từ chối mà không nói gì khiến client đoán mò, và client đoán thường là thử lại ngay (xem bài `retry-discipline`). Một phản hồi tốt cho client biết **chuyện gì xảy ra** và **bao giờ thử lại**.

:::steps
**Phản hồi từ chối chuẩn:**

1. **Mã trạng thái `429 Too Many Requests`:** "bạn gửi quá nhiều request" (mã này được định nghĩa ở RFC 6585).
2. **Header `Retry-After`:** số giây nên chờ (hoặc một mốc thời gian HTTP), cho biết khi nào thử lại có ý nghĩa.
3. **Thông tin giới hạn** (tuỳ chọn): một số API công khai trả thêm các header như `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` để client tự điều chỉnh. Tên header không thống nhất giữa các nhà cung cấp; bản thảo của IETF đề xuất chuẩn hoá bằng các header `RateLimit-Policy` và `RateLimit` (chưa phải chuẩn chính thức).
4. **Thân phản hồi** có mã lỗi máy đọc được và thông điệp cho người đọc.
:::

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 18
Content-Type: application/json

{"error": "rate_limited", "message": "Vượt 100 request/phút", "retry_after_seconds": 18}
```

Giá trị `Retry-After` nên **tính từ trạng thái limiter**, không phải một con số cố định:

:::example{id="ex-retry-after"}
**Giả định minh hoạ.**

- **Fixed window theo phút:** lúc 12:00:42 bị từ chối. Cửa sổ hết lúc 12:01:00, nên `Retry-After = 60 − 42 = 18` giây.
- **Token bucket** với r = 0,5 token/giây, mỗi request tốn 1 token: lúc từ chối xô có 0,25 token. Cần thêm `1 − 0,25 = 0,75` token, mất `0,75 / 0,5 = 1,5` giây; vì `Retry-After` là số giây nguyên nên làm tròn lên: `Retry-After: 2`.

**Cẩn thận:** nếu mọi client bị từ chối trong cùng một cửa sổ đều nhận `Retry-After: 18`, tất cả sẽ quay lại *đúng cùng một khoảnh khắc* 12:01:00 và tạo ra một đợt sóng mới. Đó là lý do bài `retry-discipline` bàn đến jitter (độ ngẫu nhiên thêm vào thời gian chờ), kể cả phía server cộng thêm độ lệch ngẫu nhiên vào `Retry-After`.
:::

**429 khác 503 thế nào?** `429` nói "*bạn* đang gửi quá nhiều so với hạn mức của bạn": client nên giảm tốc độ của chính mình. `503 Service Unavailable` nói "*server* đang không phục vụ được" (quá tải, bảo trì), bất kể ai gửi: client nên chờ và thử lại có kiểm soát. Dùng 503 cho giới hạn theo khách làm client hiểu lầm rằng lỗi là của server.

:::checkpoint{id="cp-429" objective="4"}
**Câu hỏi.** Limiter dùng token bucket với r = 2 token/giây. Một request bị từ chối khi xô có 0,5 token. Nên trả `Retry-After` bao nhiêu? Và vì sao không nên trả `Retry-After: 30` cho mọi request bị từ chối cho "chắc ăn"?

**Đáp án.** Cần thêm 1 − 0,5 = 0,5 token, mất 0,5 / 2 = 0,25 giây, làm tròn lên thành **1 giây** (`Retry-After` là số nguyên giây). Trả 30 cho mọi request bắt khách chờ lâu hơn cần thiết gấp 30 lần (vô cớ làm họ chậm), và vì mọi client cùng nhận một số nên chúng cùng quay lại một lúc, tạo đợt sóng mới.
:::

## Công bằng giữa các tenant

Một bộ đếm chung đúng vẫn chưa đủ nếu *khoá* sai. Hãy chọn khoá đếm theo câu hỏi "ai phải được bảo vệ khỏi ai":

:::compare
| Khoá | Ưu | Nhược |
|---|---|---|
| **IP** | có ngay từ đầu, không cần xác thực | nhiều người sau một NAT (cùng dùng chung một IP công khai) bị chặn oan; kẻ xấu đổi IP dễ |
| **User id** | công bằng giữa người dùng | chỉ có sau xác thực; một tenant có thể có nghìn user |
| **API key** | gắn với ứng dụng/khách | một khách có nhiều key thì né được |
| **Tenant (+ endpoint)** | khớp với hợp đồng và chi phí | cần biết tenant khi quyết định, nên thường nằm ở service |

Hai thuật ngữ hay bị lẫn: **rate limit** là tốc độ trong thời gian ngắn (100 request/giây); **quota** là ngân sách dài hạn (1.000.000 request/tháng). Hệ thống thường dùng cả hai.
:::

Công bằng còn là câu hỏi *chia thế nào khi tổng nhu cầu vượt sức chứa*:

:::example{id="ex-fair"}
**Giả định minh hoạ:** hệ thống xử lý được **1.000 request/giây**. Ba tenant đang có nhu cầu: A = **900**, B = **100**, C = **50** (tổng 1.050, vượt 50).

| Chính sách | A được | B được | C được | Tổng dùng | Công suất bỏ phí |
|---|---|---|---|---|---|
| Chia đều cứng: mỗi tenant tối đa 1.000/3 ≈ 333 | 333 | 100 | 50 | 483 | **517** |
| Chia công bằng kiểu max-min: ai cần ít thì được đủ, phần dư chia cho ai cần nhiều | 850 | 100 | 50 | 1.000 | 0 |

- **Chia đều cứng** chặn A ở 333 (từ chối 567 request của A) trong khi 517 công suất để không.
- **Max-min** thoả mãn B và C trước (100 và 50), phần còn lại 1.000 − 150 = 850 thuộc về A. (Cách mô tả tương đương: nâng mọi tenant cùng nhịp cho tới khi ai đó đạt nhu cầu của mình, rồi chia tiếp phần dư cho những người còn lại.)
- **Khi hai tenant cùng cần nhiều:** công suất 600, nhu cầu 400, 400 và 50 → tenant nhỏ được đủ 50, hai tenant lớn chia đều phần còn lại: (600 − 50) / 2 = **275** mỗi bên.
- **Đánh đổi:** phần dư cho A *mượn* có thể cần thu hồi ngay khi B hoặc C tăng nhu cầu, nên cần một cơ chế bảo vệ phía sau (bài `overload-protection`). Tenant trả tiền nhiều hơn có thể có trọng số lớn hơn khi chia phần dư.
:::

## Từ chối hay làm chậm

Từ chối ngay không phải phản ứng duy nhất. **Throttling** trong khoá này nghĩa là **làm chậm**: giữ request lại và xử lý sau (hoặc với tốc độ thấp hơn) thay vì trả lỗi. Nhiều tài liệu dùng chữ "throttling" cho cả việc từ chối, nên hãy luôn kiểm tra tác giả muốn nói hành vi nào.

:::compare
| Phản ứng | Client thấy gì | Server tốn gì | Hợp với |
|---|---|---|---|
| **Từ chối** (429) | lỗi ngay, biết bao giờ thử lại | gần như không tốn gì | API tương tác, client có thể tự thử lại |
| **Làm chậm** (throttling) | chậm hơn nhưng thành công | **giữ kết nối và bộ nhớ** trong lúc chờ | công việc nền, batch, nơi độ trễ không quan trọng |
| **Giảm chất lượng** | kết quả kém hơn nhưng nhanh | ít hơn xử lý đầy đủ | tìm kiếm, gợi ý, trang có thể bỏ bớt phần phụ |

Ví dụ giá của làm chậm: nếu 500 request/giây đến và mỗi request bị giữ tối đa 2 giây thì có tới 500 × 2 = **1.000** request đang treo cùng lúc, mỗi cái giữ một kết nối.
:::

## Nếu limiter hỏng

Limiter cũng là một thành phần có thể hỏng, nhất là khi nó phụ thuộc vào store chung.

:::failure
| Sự cố | Chuyện gì xảy ra | Giảm thiểu |
|---|---|---|
| **Store chết hoặc chậm, và limiter fail open** (cho qua khi không hỏi được) | API chạy tiếp nhưng **mất bảo vệ** trong lúc store chết | Hợp với API thường. Đặt thời gian chờ ngắn cho lời gọi limiter để limiter chậm không kéo cả API chậm; có bộ đếm cục bộ dự phòng với limit thận trọng |
| **Store chết hoặc chậm, và limiter fail closed** (từ chối khi không hỏi được) | **Mọi** request bị chặn: limiter tự gây sự cố | Hợp với đăng nhập, OTP, thao tác tốn tiền, nhưng nên kèm giới hạn cục bộ chặt: ví dụ khi Redis chết, mỗi instance tự cho tối đa 5 lần thử đăng nhập mỗi phút cho mỗi tài khoản thay vì chặn hết |
| **Hot key** (một key bị truy cập dồn dập) | Một khách rất lớn dồn mọi lệnh vào một key, tức một node của store, làm node đó quá tải | Chia bộ đếm của khách đó thành vài key con rồi cộng lại; hoặc lấy lượt cho phép theo lô |
| **`INCR` rồi `EXPIRE` rời nhau** | Process sập giữa hai lệnh: key không có TTL, bộ đếm không về 0, khách bị chặn mãi | Tạo key và TTL trong một thao tác/ script nguyên tử |
| **Đồng hồ lệch giữa instance** | Nếu mỗi instance tự đưa thời gian của mình vào thuật toán cửa sổ, hai instance có thể nghĩ đang ở hai cửa sổ khác nhau | Dùng thời gian của chính store, hoặc chấp nhận sai số nhỏ |

Với giả định store chết 10 phút: fail open nghĩa là 10 phút không giới hạn (một khách lỗi có thể dồn tải lên backend); fail closed nghĩa là 10 phút mọi khách nhận 429 dù backend hoàn toàn khoẻ.
:::

:::checkpoint{id="cp-fair" objective="5"}
**Câu hỏi.** (a) Hệ thống xử lý được 600 request/giây. Ba tenant cần X = 500, Y = 80, Z = 40 (tổng 620). Chia theo max-min thì mỗi tenant được bao nhiêu? So với chia đều cứng mỗi tenant tối đa 200, công suất bỏ phí là bao nhiêu? (b) Hai hệ thống: API tìm kiếm công khai và endpoint đăng nhập. Mỗi hệ thống nên fail open hay fail closed khi store của limiter chết?

**Đáp án.** (a) Y và Z được đủ (80 và 40); X được 600 − 120 = **480**. Chia đều cứng: X bị chặn ở 200, tổng dùng 200 + 80 + 40 = 320, công suất bỏ phí 600 − 320 = **280**. (b) API tìm kiếm: **fail open** (mất giới hạn tạm thời dễ chịu hơn chặn toàn bộ khách) và nên có giới hạn cục bộ dự phòng; endpoint đăng nhập: **fail closed hoặc giới hạn cục bộ chặt**, vì không giới hạn cho phép thử mật khẩu vô hạn. Cả hai đều là lựa chọn tuỳ hậu quả, không có đáp án đúng tuyệt đối.
:::

## Chọn thế nào

:::decision
**Nơi đếm** — hỏi theo thứ tự, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Vượt limit gây hậu quả nặng (đăng nhập, OTP, tiền) và cần chính xác? | **Store chung + thao tác nguyên tử**, fail closed hoặc giới hạn cục bộ chặt |
| 2 | Tần suất rất cao trên mỗi key và chấp nhận sai số nhỏ? | **Lấy lượt cho phép theo lô** (lô ≪ limit) |
| 3 | Chỉ cần bảo vệ từng instance khỏi quá tải, không cần công bằng theo khách? | **Bộ đếm cục bộ** |
| 4 | Còn lại | **Store chung** (ví dụ Redis) + token bucket nguyên tử + fail open + thời gian chờ ngắn + dự phòng cục bộ |

**Tầng đặt:** bắt đầu thô ở gateway (IP, API key); thêm lớp tinh ở service khi cần biết tenant, gói cước, chi phí endpoint; client chỉ để tiết kiệm và lịch sự, không bao giờ là tầng duy nhất. Luôn trả `429` kèm `Retry-After` tính từ trạng thái limiter.
:::

:::pitfall
- **"Thêm limiter vào code là xong."** Dễ tin vì chạy đúng khi thử trên một instance. Nhưng bộ đếm trong RAM chỉ đếm request tới instance đó; limit hiệu dụng là N × limit.
- **"429 và 503 là một."** Cả hai là từ chối tạm thời, nhưng 429 nói *bạn* gửi quá nhiều, 503 nói *server* đang quá tải. Client phản ứng khác nhau.
- **"Giới hạn theo IP là công bằng."** Nhiều người sau một NAT dùng chung một IP (bị chặn oan), còn kẻ xấu đổi IP rất dễ.
- **"Limiter phải chính xác tuyệt đối."** Với đa số API, sai số vài phần trăm đổi lấy ít lần gọi store là đáng; chỉ cần chính xác tuyệt đối cho thứ như đăng nhập hay OTP.
:::

:::takeaway
1. **Limiter trên nhiều server chỉ đúng khi mọi server cùng thấy một bộ đếm** và cập nhật nó **nguyên tử**; cái giá là một lần gọi store mỗi request (giảm bằng cách lấy lượt cho phép theo lô, đổi lấy chút chính xác) và một thành phần mới có thể hỏng.
2. **Đặt limiter nhiều lớp:** gateway thô và rẻ, service tinh và biết ngữ cảnh; client không bao giờ là tầng duy nhất. Khoá đếm theo tenant/API key, chia phần dư công bằng.
3. **Khi từ chối, nói cho client biết:** `429` kèm `Retry-After` tính từ trạng thái limiter; và quyết định trước limiter sẽ fail open hay fail closed khi store chết.
:::
