---
lesson: hld/scale-and-performance/scalability/scaling-the-app
---

# Mở rộng tầng ứng dụng: stateless, auto scaling và queue

Thêm server ứng dụng nghe có vẻ là việc dễ nhất của scale out: chạy thêm một bản sao rồi cho load balancer chia request. Bài này trả lời một câu hỏi thiết kế: **làm sao thêm hoặc bớt server ứng dụng mà người dùng không nhận ra, kể cả khi tải tăng đột ngột?** Câu trả lời có ba chặng: trạng thái nằm ở đâu, số server tự đổi thế nào, và việc gì có thể chờ thay vì phải phục vụ ngay.

:::scenario
Một ứng dụng đặt món giao tận nơi (**giả định**) chạy trên **một server**; mỗi server xử lý được khoảng **500 request/giây** (giả định). Cao điểm trưa **tăng vọt** lên khoảng **3.000 request/giây** (theo bài `scale-up-vs-out`: cần 6 server cho đủ tải, 7 nếu có một server dự phòng). Một server không đủ nữa, nên đội thêm server thứ hai sau load balancer — bước đầu đúng như sách dạy, chưa đủ cho đỉnh nhưng đủ để lộ lỗi dưới đây.

Ngay hôm đó chăm sóc khách hàng nhận khiếu nại: khách vừa đăng nhập xong, bấm vào giỏ hàng thì bị yêu cầu **đăng nhập lại**; có lúc giỏ hàng **trống rỗng**, bấm lại thì hàng quay về. Đội kiểm tra log: không có lỗi nào, không server nào chết, load balancer chạy bình thường.

Lỗi chỉ xuất hiện **từ khi có hai server**. Vì sao việc thêm tài nguyên lại làm hệ thống tệ đi?
:::

:::problem
Hãy thử những cách mà ai cũng nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Quay lại một server to hơn.** Hết lỗi, nhưng ta lại đụng trần phần cứng và có điểm hỏng đơn (bài `scale-up-vs-out`). Đây là lùi, không phải giải.
2. **Sticky session — ghim mỗi người dùng vào một server.** Hết lỗi văng, nhưng: tải bị **lệch** (người dùng nặng dồn vào một server); server chết thì **mọi người bị ghim vào nó mất phiên**; và server mới thêm vào lúc cao điểm **không nhận được người cũ**, nên gánh gần như không được gì.
3. **Sao chép session giữa mọi server.** Hết lỗi, nhưng mỗi server giữ phiên của *mọi người*: bộ nhớ và lưu lượng đồng bộ tăng theo số server — càng mở rộng càng nặng.

Cả ba cách né cùng một câu hỏi: **trạng thái của người dùng nên nằm ở đâu để server nào phục vụ cũng được?** Khi đã trả lời, còn một câu hỏi nữa: số server nên *tự đổi* thế nào theo tải, và điều gì xảy ra khi tải tăng nhanh hơn thời gian khởi động một server.
:::

:::analogy
Hãy nghĩ tới **một nhà hàng nhiều nhân viên phục vụ**.

Nếu mỗi nhân viên **nhớ order trong đầu**, khách phải gọi đúng người đã nhận order của mình; nhân viên nghỉ giữa ca thì order biến mất. Nếu mọi order được ghi vào **phiếu ở quầy chung**, nhân viên nào cũng nhận bàn tiếp theo được, và nhà hàng thêm hoặc cho nghỉ bớt người mà khách không hề để ý.

**Chỗ phép ví dụ sai:** quầy phiếu chung là một thứ *mới* mà mọi nhân viên đều phụ thuộc; nó quá tải hay hỏng thì cả nhà hàng đứng. (Ở phần hàng đợi, ta sẽ dùng thêm một hình ảnh cùng nhà hàng ấy: giá phiếu chờ bếp.)
:::

:::terms
- **Session (phiên)** — thông tin hệ thống nhớ về một người dùng đang đăng nhập: họ là ai, giỏ hàng có gì.
- **Stateful / stateless** — server *stateful* giữ dữ liệu giữa hai request của cùng một người trong bộ nhớ hoặc đĩa của chính nó; server *stateless* thì không: mọi thứ cần nhớ nằm ở nơi khác (đã giới thiệu ở module `fundamentals`).
- **Sticky session** — cấu hình khiến load balancer luôn gửi cùng một người dùng tới cùng một server.
- **Scale out / scale in** — thêm / bớt số server (bản sao); khác *scale up* là đổi cấu hình một server.
- **Session store** — nơi lưu session dùng chung cho mọi server (ví dụ một dịch vụ kiểu Redis hay Memcached); đưa session ra đó gọi là *session externalization*.
:::

## Lỗi "văng đăng nhập" nhìn từ bên trong

Hãy xem chính lỗi ấy diễn ra thế nào, từng bước.

:::figure{id="fig-session-bug" kind="sequence" caption="Session nằm trong RAM của server A nên request tiếp theo tới server B bị coi là chưa đăng nhập"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant U as Người dùng
  participant LB as Load balancer
  participant A as Server A
  participant B as Server B
  U->>LB: đăng nhập
  LB->>A: chuyển request
  A-->>U: ok (session lưu trong RAM của A)
  U->>LB: xem giỏ hàng
  LB->>B: chuyển request
  B-->>U: chưa đăng nhập
```
:::

Đọc hình từ trên xuống: server A nhớ người dùng *trong bộ nhớ của riêng nó*. Load balancer không làm gì sai — nó chia đều request, đúng như được yêu cầu. Request thứ hai tình cờ tới B, và B không biết gì về phiên ấy. **Lỗi nằm ở chỗ trạng thái được đặt trong server**, không phải ở load balancer.

:::example{id="ex-session"}
**Giả định minh hoạ:** load balancer chia request tựa ngẫu nhiên đều cho `N` server (nhiều người dùng xen kẽ nhau nên coi như vậy), mỗi session nằm trong RAM của đúng một server (server đã xử lý lần đăng nhập).

Khi người dùng gửi request kế tiếp, xác suất nó rơi đúng server giữ phiên là `1/N`, nên xác suất rơi **sai** là `(N − 1) / N`:

| Số server N | Rơi đúng server | Rơi sai server (bị văng hoặc mất giỏ) |
|---|---|---|
| 1 | 100% | 0% |
| 2 | 50% | **50%** |
| 4 | 25% | **75%** |
| 10 | 10% | **90%** |

Càng thêm server để mở rộng, lỗi càng nặng — đúng nghịch lý của tình huống mở đầu.

Còn nếu dùng sticky session với 2 server và **10.000 người đang online** (giả định), mỗi server giữ khoảng 5.000 phiên: khi server A chết hoặc bị gỡ đi lúc giảm số server (*scale in*), **5.000 người cùng mất phiên** một lúc.
:::

:::checkpoint{id="cp-session-math" objective="1"}
**Câu hỏi.** Hệ thống có 4 server, load balancer chia luân phiên, session nằm trong RAM của từng server. Bao nhiêu phần trăm request *sau lần đăng nhập* tới đúng server giữ phiên? Nếu đội "xử lý" lỗi bằng cách thêm 6 server nữa (tổng 10) thì tỉ lệ này đổi thế nào?

**Đáp án.** Với 4 server: 1/4 = **25%** đúng (75% sai). Với 10 server: 1/10 = **10%** đúng (90% sai). Thêm server làm lỗi **nặng hơn**, không nhẹ hơn, vì phiên vẫn chỉ nằm ở một server trong ngày càng nhiều server. Cách sửa nằm ở việc *chuyển trạng thái ra ngoài server*, không phải ở số server.
:::

## Stateless: để server nào cũng thay được server nào

:::concept
**Application scaling (mở rộng tầng ứng dụng)** là tăng sức chứa của tầng chạy code nghiệp vụ bằng cách chạy **nhiều bản sao giống hệt nhau** của ứng dụng sau load balancer — chính là trục X của Scale Cube ở bài trước.

Nó chỉ hoạt động khi bản sao nào cũng **thay thế được** bản sao nào, nghĩa là ứng dụng **stateless**: không có dữ liệu nào của người dùng *chỉ tồn tại* trong bộ nhớ hay đĩa của một server. Muốn vậy, ta **chuyển trạng thái ra ngoài** (session externalization): đặt nó ở một nơi dùng chung mà mọi server cùng đọc và ghi.
:::

Một nguồn tham khảo kinh điển cho ý này là *The Twelve-Factor App*: các process "stateless và share-nothing", dữ liệu cần giữ phải nằm ở một dịch vụ lưu trữ bên ngoài, và sticky session bị xem là vi phạm nguyên tắc.

:::figure{id="fig-stateless" kind="architecture" caption="Chuyển session ra store dùng chung: ba server giống hệt nhau, server nào phục vụ cũng được"}
```mermaid {scale: 0.7}
flowchart LR
  subgraph T["Trước: session trong RAM từng server"]
    direction LR
    U1[Người dùng] --> L1[Load balancer]
    L1 --> A1["Server A<br/>(có session của An)"]
    L1 --> B1["Server B<br/>(không có)"]
  end
  subgraph S["Sau: session ở store dùng chung"]
    direction LR
    U2[Người dùng] --> L2[Load balancer]
    L2 --> A2[Server A]
    L2 --> B2[Server B]
    L2 --> C2[Server C]
    A2 --> R[("Session store")]
    B2 --> R
    C2 --> R
  end
```
:::

Đọc hình: nửa trái là tình huống mở đầu — chỉ A biết An là ai. Nửa phải cùng bố cục nhưng mọi server đều hỏi *session store*; thêm server C chỉ là thêm một mũi tên, không phải sao chép gì cả, và gỡ B đi cũng không ai mất phiên.

Đặt session ở đâu không phải chỉ có một cách. Mỗi cách trả một giá khác nhau.

:::compare
| Cách | Session nằm ở | Thêm/bớt server | Server chết | Tải | Giá phải trả |
|---|---|---|---|---|---|
| **Sticky session** | RAM từng server | khó: người cũ không chuyển sang server mới | mất phiên của cả nhóm bị ghim | lệch | vi phạm stateless; không nên dựa vào |
| **Sao chép session** | RAM của mọi server | thêm server phải nhận bản sao toàn bộ | không mất (còn bản sao) | đều | bộ nhớ và lưu lượng đồng bộ tăng theo N |
| **Store dùng chung** | dịch vụ ngoài (kiểu Redis) | tự do | không mất (store giữ) | đều | thêm một phụ thuộc và một lần gọi mạng mỗi request |
| **Token do client giữ** (một chuỗi đã ký, ví dụ JWT, gửi kèm mỗi request) | chính token đó | tự do | không mất | đều | thường khó thu hồi sớm hơn hạn; token lớn; chi tiết ở module `identity-and-access` |

Không hàng nào thắng mọi cột. Với hầu hết ứng dụng web có đăng nhập, **store dùng chung** là mặc định hợp lý; token hợp khi muốn server không phải tra cứu gì.
:::

Nhưng session chỉ là một loại trạng thái. Trước khi scale out, hãy rà *toàn bộ* những thứ server đang nhớ.

:::steps
**Cách rà một dịch vụ trước khi scale out:**

1. Liệt kê mọi thứ server **ghi nhớ giữa hai request**: bộ nhớ, đĩa cục bộ, tiến trình nền.
2. Với mỗi thứ, hỏi: *nếu server này biến mất ngay bây giờ, người dùng có thấy không?* Nếu có, đó là trạng thái cần chuyển ra.
3. Chuyển ra đúng nơi — bốn loại hay gặp:

   | Trạng thái cục bộ | Dấu hiệu lỗi khi có ≥ 2 server | Chuyển ra đâu |
   |---|---|---|
   | Session, giỏ hàng trong RAM | bị văng, giỏ trống | session store dùng chung (hoặc token) |
   | Tệp người dùng tải lên ghi vào đĩa server | ảnh/tệp khi có khi 404 | lưu trữ đối tượng dùng chung (module `storage-systems`) |
   | Cache trong RAM từng server | mỗi server trả một giá trị khác nhau | cache dùng chung, hoặc chấp nhận TTL ngắn (module `caching`) |
   | Tác vụ định kỳ chạy trong mỗi server | cùng một việc chạy N lần (gửi trùng email) | chạy ở đúng một nơi (bộ lập lịch hoặc khoá) |

4. **Thử thật:** tắt một server ngẫu nhiên giữa lúc đang chạy. Nếu không ai nhận ra, dịch vụ đã stateless.
:::

:::checkpoint{id="cp-state" objective="2"}
**Câu hỏi.** Một đội lưu ảnh đại diện mà người dùng tải lên vào thư mục `/uploads` trên đĩa của server, và ghi đường dẫn vào database. Sau khi thêm server thứ hai, khoảng một nửa lượt xem ảnh trả về lỗi 404. Vì sao? Đội đề nghị "bật sticky session cho chắc" — cách đó có sửa được không? Cách đúng là gì?

**Đáp án.** Tệp chỉ tồn tại trên đĩa của server đã nhận nó; database trỏ tới đường dẫn cục bộ, nên request tới server kia không tìm thấy (với 2 server, khoảng 50% request rơi sai). Sticky session **không sửa được**: nó chỉ ghim *người đang xem* vào một server, nhưng ảnh của người *khác* vẫn nằm trên server khác. Cách đúng: lưu tệp vào **lưu trữ đối tượng dùng chung** để server nào cũng đọc được, và lưu địa chỉ ở đó vào database.
:::

:::failure
Stateless **không xoá trạng thái, chỉ chuyển chỗ** — và nơi mới trở thành một phụ thuộc mà *mọi* server cùng dựa vào.

- **Session store chết hoặc chậm:** mọi request cần đăng nhập đều lỗi hoặc chờ; tệ hơn sticky session ở chỗ hỏng **toàn bộ**, không chỉ một nhóm.
- **Giảm thiểu:** chạy store có bản sao dự phòng (xem `caching`, `database-scaling`); đặt timeout ngắn cho lần gọi store; cho phép tính năng không cần đăng nhập (xem thực đơn) vẫn chạy khi store lỗi; đặt thời gian sống (TTL) cho session để dọn dẹp.
- **Chi phí thường trực:** mỗi request thêm một lần gọi mạng tới store. Với dịch vụ đã có sẵn một database dùng chung, đây là cái giá nhỏ so với lợi ích scale out tự do.
:::

## Auto scaling: để số server tự đổi theo tải

Bây giờ thêm hoặc bớt server là việc dễ — nhưng ai làm, và lúc nào? Nếu một người trực và bấm nút, ta chậm và tốn công. Ngược lại, giữ sẵn đủ server cho đỉnh trưa cả ngày thì phí tiền suốt các giờ rảnh.

:::terms
- **Auto scaling** — hệ thống tự scale out/in theo một quy tắc, thay vì người bấm.
- **Metric và target (mục tiêu)** — metric là số đo hệ thống (CPU trung bình, số request mỗi server, độ sâu hàng đợi); target là giá trị ta muốn metric giữ quanh đó (ví dụ CPU 60%).
- **Warm-up (thời gian khởi động)** — thời gian từ lúc yêu cầu server mới đến lúc nó nhận request thật được.
- **Cooldown / stabilization** — khoảng chờ sau mỗi lần đổi, trước khi đổi tiếp, để tránh phản ứng quá đà.
- **Flapping** — số server cứ tăng rồi giảm liên tục vì quy tắc phản ứng quá nhạy hoặc mâu thuẫn nhau.
- **Scheduled scaling (theo lịch)** — đặt trước số server vào những giờ biết trước, thay vì chờ metric.
:::

:::figure{id="fig-autoscale-loop" kind="flow" caption="Auto scaling là một vòng phản hồi có độ trễ ở hai chỗ: chu kỳ đo và thời gian khởi động server"}
```mermaid {scale: 0.75}
flowchart LR
  M["1. Đo metric<br/>(vd mỗi phút)"] -->|"trễ 1: chu kỳ đo"| D["2. So với mục tiêu<br/>tính số server cần"]
  D --> L["3. Yêu cầu<br/>khởi động server mới"]
  L -->|"trễ 2: warm-up"| N["4. Server mới<br/>nhận request"]
  N --> M
```
:::

Đọc hình: giống bộ điều nhiệt (tài liệu AWS dùng chính phép so sánh này), nhưng có **hai độ trễ**. Metric chỉ cho ta biết tải *đã qua* (trễ 1), và server mới chỉ giúp được sau khi khởi động xong (trễ 2). Cả vòng không phản ứng tức thời.

Thử một ví dụ để thấy cách nó tính.

:::example{id="ex-autoscale"}
**Giả định minh hoạ:** mỗi server chịu 500 request/giây; CPU của server ≈ (request/giây ÷ 500) × 100%, **tối đa 100%**; mục tiêu CPU **60%** (tức khoảng 300 request/giây mỗi server). Sau cú sốc, tổng tải là 3.000 request/giây, đang có 2 server.

Một bộ điều khiển tỉ lệ (công thức của Horizontal Pod Autoscaler, HPA, trong Kubernetes) tính:

`số server mong muốn = ceil( số server hiện có × metric hiện tại ÷ metric mục tiêu )`

| Vòng | Server | CPU đo được | Tính | Số server mong muốn |
|---|---|---|---|---|
| 1 | 2 | **100%** (thực tế quá tải ~300%, nhưng CPU không vượt trần) | ceil(2 × 100 ÷ 60) | 4 |
| 2 | 4 | **100%** (mỗi server nhận 750 req/s, vẫn quá tải) | ceil(4 × 100 ÷ 60) | 7 |
| 3 | 7 | 85,7% | ceil(7 × 85,7 ÷ 60) | 10 |
| 4 | 10 | 60% | ceil(10 × 60 ÷ 60) | 10 (ổn định) |

Vì (trong mô hình này) CPU **chạm trần** nên nó che mất mức quá tải thật; hệ thống phải đi **ba bước**, mỗi bước chịu cả hai độ trễ. Bộ điều khiển chỉ tính lại **sau khi** server của vòng trước đã khởi động xong (đó là vai trò của *cooldown*), nên với ~3 phút mỗi vòng (giả định): 4 server sau ~3 phút (vẫn thiếu: 4 × 500 = 2.000 < 3.000), **7 server sau ~6 phút (đã đủ tải: 3.500 > 3.000)**, 10 server sau ~9 phút (đủ cả headroom 60%). Nói cách khác: **7 = mức đủ tải tối thiểu** (6 máy cho 3.000 req/s cộng 1 dự phòng, như bài `scale-up-vs-out`), **10 = mức đủ headroom** ở mục tiêu CPU 60%.

Nếu (vẫn trong mô hình này) thay metric bằng thứ **không chạm trần** — ví dụ số request *đang đến* mỗi server (2 server, mỗi server nhận 1.500 req/s, mục tiêu 300): `ceil(2 × 1.500 ÷ 300) = 10` — đúng ngay **một** vòng. Chọn metric phản ánh được nhu cầu thật quan trọng ngang chọn mục tiêu.
:::

Giờ cộng hai độ trễ lại cho đợt khuyến mãi 12:00.

:::figure{id="fig-autoscale-gap" kind="timeline" caption="Với một vòng điều chỉnh (metric không chạm trần), từ cú sốc 12:00 đến lúc server mới nhận tải là khoảng 180 giây hệ thống chịu một mình"}
```mermaid
timeline
  title Cú sốc 12:00 (giả định)
  0 s : Push gửi đi, tải nhảy từ 200 lên 3.000 req/s : 2 server chỉ chịu được 1.000 req/s
  60 s : Metric phút đầu tiên vượt mục tiêu : Yêu cầu thêm server
  60 đến 180 s : Server mới khởi động mất khoảng 2 phút : Vẫn chỉ có 2 server phục vụ
  180 s : Server mới nhận request : Khoảng trống kết thúc (nếu một vòng là đủ)
```
:::

Phép tính (trường hợp một vòng là đủ, ví dụ metric đếm request đến): trong ~180 giây, tải 3.000 req/s so với năng lực 2 × 500 = 1.000 req/s → thiếu **2.000 req/s**. Tức khoảng `2.000 × 180 = 360.000` request **bị chậm, timeout hoặc từ chối** (giả định: tải giữ nguyên 3.000 req/s suốt thời gian đó, phát hiện ~60 giây, khởi động ~2 phút). Ở bài trước ta để request xếp hàng chờ mãi cho dễ tính; thực tế phần lớn request quá tải hết thời gian chờ rồi bị bỏ.

Nếu dùng CPU chạm trần như ở ví dụ trên thì tệ hơn: 0–180 s thiếu 2.000 req/s (360.000 request), 180–360 s mới có 4 server nên còn thiếu 1.000 req/s (180.000 request) — tổng khoảng **540.000 request trong ~6 phút**. Auto scaling dựa trên metric **luôn chậm hơn một cú sốc đủ nhanh** — đó không phải lỗi cấu hình mà là bản chất của vòng phản hồi.

:::tradeoff
Có bốn cách thu hẹp khoảng trống, mỗi cách trả một giá:

| Cách | Hiệu quả | Giá phải trả |
|---|---|---|
| **Headroom** — đặt mục tiêu thấp (60% thay vì 90%) để luôn có dư | cú sốc nhỏ không cần chờ | chạy dư: ví dụ 3.000 req/s cần 6 server ở 100% nhưng **10 server** ở mục tiêu 60% (đắt hơn ~67%) |
| **Theo lịch** — tăng trước giờ đã biết | xoá khoảng trống cho sự kiện biết trước (push 12:00) | không giúp gì cho cú sốc *không báo trước*; phải nhớ cập nhật lịch |
| **Khởi động nhanh hơn** — ảnh server dựng sẵn, ứng dụng nhẹ | rút ngắn trễ 2 | công sức kỹ thuật; không rút được chu kỳ đo |
| **Đệm** — hàng đợi cho công việc chờ được | không cần phục vụ ngay | độ trễ xử lý, trải nghiệm bất đồng bộ (chặng tiếp theo) |

Chiều **scale in** (bớt server) cần cẩn trọng hơn nhiều: xem đoạn riêng ngay dưới.
:::

:::checkpoint{id="cp-gap" objective="3"}
**Câu hỏi.** Đợt push 12:00 là **biết trước** (đội marketing lên lịch). Hôm nay ứng dụng chậm khởi động hơn: mất **5 phút** thay vì 2 phút, cộng ~1 phút phát hiện. Giả sử metric đếm request nên chỉ cần **một vòng** là đủ server. Với 2 server đang chạy và tải 3.000 req/s: (a) nếu đội **không làm gì trước đó** (chỉ chờ auto scaling), khoảng trống kéo dài bao lâu và bao nhiêu request bị ảnh hưởng? (b) Đội bàn việc hạ mục tiêu CPU từ 60% xuống 40% để "dư nhiều hơn". Cách nào phù hợp hơn với một cú sốc biết trước, vì sao?

**Đáp án.** (a) 1 + 5 = **6 phút = 360 giây**; thiếu 3.000 − 1.000 = 2.000 req/s, nên ảnh hưởng khoảng `2.000 × 360 = 720.000` request — gấp đôi trường hợp 2 phút. (b) **Scale theo lịch** (tăng số server trước 12:00, ví dụ từ 11:50 để kịp khởi động) phù hợp hơn, vì ta *biết giờ* nên không cần trả tiền cho headroom cả ngày. Hạ mục tiêu xuống 40% chỉ làm cú sốc nhỏ dễ chịu hơn, không xoá khoảng trống nếu tải nhảy gấp 15 lần (từ 200 lên 3.000 req/s), mà còn đắt hơn nhiều.
:::

## Bớt server êm: scale in mà không ai nhận ra

Câu hỏi của bài có hai nửa: thêm server không ai nhận ra, và **bớt** server cũng không ai nhận ra. Nửa sau cần ba điều cùng lúc.

:::steps
**Ba điều kiện để bớt server êm:**

1. **Server phải stateless** (phần trên): gỡ server nào cũng không làm ai mất phiên, giỏ hàng hay tệp.
2. **Gỡ êm (connection draining):** ngừng giao request *mới* cho server sắp gỡ, để request đang chạy xong rồi mới tắt (xem module `load-balancing`). Nếu tắt ngay, người dùng đang giữa một request sẽ gặp lỗi.
3. **Giảm thận trọng:** bớt server quá nhanh rồi tải quay lại thì lại mắc đúng khoảng trống ở trên. Vì thế hệ thống thường chờ ổn định trước khi giảm: Horizontal Pod Autoscaler (HPA) của Kubernetes mặc định chờ **300 giây**, còn khi tăng thì không chờ; dịch vụ auto scaling của AWS (kiểu *target tracking*: giữ metric quanh một mục tiêu) cũng giảm dần khi tải giảm. Hai quy tắc scale out/in mâu thuẫn nhau gây flapping.
:::

## Hàng đợi: khi việc có thể chờ

Auto scaling bất lực khi cú sốc ngắn hơn thời gian khởi động. Trong đợt khuyến mãi, riêng **đặt đơn** nhảy từ 50 lên **600 đơn/giây trong 60 giây** (giả định) — đỉnh kết thúc trước cả lúc server mới sẵn sàng. Ngay cả khi biết giờ trước, scale theo lịch vẫn phải bật server từ vài phút trước và trả tiền cho cả đoạn đó, chỉ để phục vụ 60 giây. (Lưu ý: 600 đơn/giây chỉ là phần *đặt đơn* của đợt 12:00 và kéo dài 60 giây; lượt *xem thực đơn* sau push kéo dài lâu hơn, như ở phần auto scaling — hai loại việc cần hai công cụ khác nhau.) Nhưng hãy hỏi lại: người đặt đơn có cần đơn được *xử lý xong* ngay trong tích tắc không? Hay chỉ cần biết "đã nhận đơn"?

:::terms
- **Queue (hàng đợi)** — nơi các công việc xếp hàng chờ được xử lý, thường theo thứ tự vào trước ra trước.
- **Producer / consumer (worker)** — producer đặt việc vào hàng đợi (ở đây: ứng dụng nhận đơn); consumer lấy việc ra xử lý (ở đây: worker xử lý đơn).
- **Backlog** — số việc đang nằm chờ trong hàng đợi.
- **Drain (xả)** — worker xử lý dần cho đến khi backlog về 0.
- **Queue-based load leveling** — dùng hàng đợi làm đệm để *san phẳng* tải: tiếp nhận nhanh theo tốc độ đến, xử lý đều theo tốc độ của worker.
:::

:::figure{id="fig-queue-arch" kind="architecture" caption="Hàng đợi tách tốc độ tiếp nhận khỏi tốc độ xử lý: ứng dụng trả lời ngay, worker xử lý theo tốc độ của mình"}
```mermaid {scale: 0.75}
flowchart LR
  U[Người dùng] -->|"gửi đơn"| A[Ứng dụng]
  A -->|"đã nhận đơn #123"| U
  A -->|"đặt việc"| Q[("Hàng đợi")]
  Q -->|"lấy việc"| W["Worker x N"]
  W --> DB[("Database")]
```
:::

Đọc hình: ứng dụng chỉ làm việc *rẻ và nhanh* — kiểm tra đơn hợp lệ rồi đặt vào hàng đợi và trả "đã nhận". Việc *nặng* (ghi database, gọi thanh toán) nằm ở worker, và số worker quyết định tốc độ xả. Đây là cách nhà hàng dùng giá phiếu chờ: khách gọi theo nhịp của khách, bếp làm theo nhịp của bếp.

Tính tay một ví dụ để thấy hàng đợi đổi gì lấy gì.

:::example{id="ex-backlog"}
**Giả định minh hoạ:** đỉnh **600 đơn/giây** kéo dài **60 giây** (tổng 36.000 đơn); sau đỉnh đơn quay về **50 đơn/giây**; mỗi worker xử lý **100 đơn/giây**; hàng đợi vào trước ra trước.

Công thức:
- `backlog đỉnh = (tốc độ đến − tốc độ xử lý) × thời gian đỉnh` (nếu dương)
- `đơn cuối của đỉnh chờ = backlog ÷ tốc độ xử lý`
- `thời gian xả sau đỉnh = backlog ÷ (tốc độ xử lý − 50)`

| Số worker | Tốc độ xử lý | Backlog đỉnh | Đơn cuối chờ | Xả hết sau khi đỉnh qua |
|---|---|---|---|---|
| 1 | 100/s | 30.000 | 300 s (5 phút) | 600 s (10 phút) |
| **3** | 300/s | 18.000 | **60 s** | **72 s** |
| 6 | 600/s | 0 | 0 s | không cần xả |

Sáu worker phục vụ ngay không cần hàng đợi — nhưng đó là mua sức chứa cho đỉnh 60 giây. Ba worker chỉ bằng *một nửa* mà đơn cuối chỉ chờ một phút. Một worker rẻ nhất, nhưng đơn cuối chờ 5 phút. **Ta đổi thời gian chờ lấy tiền.**
:::

:::figure{id="fig-queue-depth" kind="table" caption="Với 3 worker, backlog dâng suốt 60 giây của đỉnh rồi xả hết sau thêm 72 giây"}
| Thời điểm (giây) | Đang ở pha | Tốc độ đến | Tốc độ xử lý | Độ sâu hàng đợi (đơn) |
|---|---|---|---|---|
| 0 | đỉnh bắt đầu | 600/s | 300/s | 0 |
| 30 | đỉnh | 600/s | 300/s | 9.000 |
| 60 | đỉnh kết thúc | 600/s → 50/s | 300/s | **18.000** (cao nhất) |
| 90 | xả | 50/s | 300/s | 10.500 |
| 120 | xả | 50/s | 300/s | 3.000 |
| 132 | xả xong | 50/s | 300/s | 0 |
:::

Đọc bảng: trong đỉnh, hàng đợi dâng `600 − 300 = 300` đơn mỗi giây. Sau đỉnh, worker xử lý 300/s trong khi chỉ 50/s đến thêm, nên backlog giảm `300 − 50 = 250` đơn mỗi giây: 18.000 ÷ 250 = 72 giây.

:::interactive{id="calc-queue" kind="calculator"}
**Mục đích:** để học viên tự kéo và *thấy* backlog được quyết định bởi chênh lệch tốc độ đến và tốc độ xử lý nhân với thời gian — và thấy điểm "không bao giờ xả hết".

**Đầu vào:** tốc độ đến lúc đỉnh (mặc định 600 đơn/s); thời gian đỉnh (mặc định 60 s); tốc độ đến bình thường (mặc định 50 đơn/s); số worker (mặc định 3); tốc độ mỗi worker (mặc định 100 đơn/s).

**Đầu ra:** backlog đỉnh; thời gian chờ của đơn cuối trong đỉnh; thời gian xả sau đỉnh; biểu đồ độ sâu hàng đợi theo thời gian. **Cảnh báo đỏ** khi tốc độ xử lý ≤ tốc độ đến bình thường ("hàng đợi không bao giờ xả hết").

**Công thức:** như ở ví dụ `ex-backlog`; thêm điều kiện `xả` chỉ hữu hạn khi `xử_lý > đến_thường`, ngược lại hàng đợi không bao giờ xả hết.
:::

:::checkpoint{id="cp-queue" objective="4"}
**Câu hỏi.** Đợt khuyến mãi mới: **900 đơn/giây trong 40 giây**, sau đó về 50 đơn/giây. Có **4 worker**, mỗi worker 100 đơn/giây. Tính backlog đỉnh, thời gian chờ của đơn cuối trong đỉnh, và thời gian xả sau đỉnh.

**Đáp án.** Tốc độ xử lý = 4 × 100 = 400/s. Backlog đỉnh = (900 − 400) × 40 = **20.000 đơn**. Đơn cuối chờ = 20.000 ÷ 400 = **50 giây**. Xả: 20.000 ÷ (400 − 50) ≈ **57 giây** sau khi đỉnh qua. Nếu bạn quên trừ 50 đơn/giây đến thêm trong lúc xả, bạn sẽ ra 50 giây thay vì 57 — hàng đợi vẫn nhận đơn mới khi đang xả.
:::

:::tradeoff
Hàng đợi **không miễn phí**; nó đổi sức chứa lấy các thứ sau:

- **Độ trễ xử lý:** đơn không được xử lý ngay (ví dụ chờ tới 60 giây). Người dùng nhận "đã nhận đơn", kết quả cuối đến sau (thông báo hoặc hỏi lại trạng thái).
- **Trải nghiệm bất đồng bộ:** giao diện và các thành phần khác phải chấp nhận câu trả lời "đang xử lý".
- **Xử lý trùng và sai thứ tự:** phần lớn dịch vụ hàng đợi giao thông điệp *ít nhất một lần* (có thể giao hai lần) nên consumer cần xử lý được việc lặp, và nhiều consumer song song thì thứ tự không được bảo đảm. Chi tiết ở module `messaging`.

**Khi nào không dùng:** khi người gọi cần câu trả lời **đồng bộ tức thì** (ví dụ *đọc* thực đơn — không ai đợi hàng đợi để xem món ăn), hoặc khi tải thấp và ổn định thì thêm hàng đợi chỉ thêm phức tạp. Hàng đợi hợp với **việc ghi/xử lý có thể trì hoãn**, không phải với việc đọc cần ngay.
:::

:::failure
Hàng đợi chỉ là **đệm**, không phải **sức chứa**. Nó chịu được một *đỉnh ngắn*, không chịu được *tải trung bình lâu dài vượt khả năng xử lý*.

- **Tốc độ đến trung bình > tốc độ xử lý:** hàng đợi tăng mãi. Ví dụ đơn đến 120/s nhưng worker chỉ xử lý 100/s: backlog tăng 20/s, sau 1 giờ là `20 × 3.600 = 72.000` đơn và đơn mới phải chờ `72.000 ÷ 100 = 720 giây` (12 phút) — và vẫn tăng. Dấu hiệu cần theo dõi: *độ sâu hàng đợi* và *tuổi của việc cũ nhất*, không chỉ số worker.
- **Scale worker vô hạn:** nhiều worker hơn xả nhanh hơn, nhưng dồn tải xuống database hoặc cổng thanh toán và chuyển quá tải sang đó (tài liệu của Azure cảnh báo đúng điều này). Cần giới hạn tổng tốc độ downstream.
- **Hàng đợi không bền:** nếu thông điệp chỉ nằm trong RAM và hàng đợi chết, các đơn đã báo "đã nhận" **biến mất**. Dùng hàng đợi ghi bền.
- **Giảm thiểu:** theo dõi độ sâu hàng đợi và scale worker theo *backlog trên mỗi worker* (trong giới hạn an toàn); khi vượt khả năng thật sự, **từ chối bớt ở đầu vào** (trả "hệ thống đang bận") thay vì nhận vô hạn — chủ đề của module `rate-limiting`.
:::

## Chọn công cụ nào cho triệu chứng nào

:::decision
**Luôn làm trước:** dịch vụ có stateless không (bước rà ở trên)? Nếu chưa, mọi công cụ dưới đây hoặc không dùng được hoặc hỏng theo cách khó thấy.

Rồi hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Triệu chứng | Công cụ |
|---|---|---|
| 1 | **Job nặng định kỳ** (báo cáo 23:00) — không phải tải của người dùng | Chạy ở **một nơi riêng** ngoài tầng phục vụ, hoặc dời sang giờ thấp tải |
| 2 | Tải **của người dùng** mà việc **chờ được** (đặt đơn, gửi email, xử lý ảnh), và đỉnh **ngắn hơn thời gian khởi động** *hoặc* nơi phía sau (nhà cung cấp email, cổng thanh toán) có **trần thấp hơn tải đỉnh** — biết giờ trước hay không đều vậy | **Hàng đợi + worker** |
| 3 | Việc **phải trả lời ngay** (đọc thực đơn) và cú sốc **biết giờ chính xác** (push 12:00) | **Scale theo lịch** trước đỉnh; dữ liệu đọc thì thêm cache/replica (module `caching`, bài `scaling-the-data`) |
| 4 | Việc **phải trả lời ngay** và cú sốc **không báo trước** | Không dùng queue: headroom, cache, replica, giới hạn tốc độ (module `caching`, `rate-limiting`) |
| 5 | Tải **tăng giảm thoải theo giờ**, không có mốc chính xác | **Auto scaling theo metric**, mục tiêu có headroom |
| 6 | Tải trung bình lâu dài **vượt** khả năng | Thêm sức chứa thật hoặc bớt việc phải làm — đệm không cứu được (xem bài `bottlenecks`) |

Mỗi lần **bớt** server: gỡ êm (đoạn scale in ở trên) — điều kiện của mọi công cụ có scale in.

Đọc cả bài thành một câu: **stateless (cộng gỡ êm khi bớt) là điều kiện để thêm bớt server không ai nhận ra; lịch lo đỉnh biết giờ; hàng đợi lo đỉnh ngắn hoặc nơi phía sau có trần của việc chờ được; auto scaling lo dốc thoải.** Đây là công cụ ra quyết định chứ không phải luật: các công cụ thường được **ghép** (stateless + auto scaling + hàng đợi cho việc nặng).
:::

:::checkpoint{id="cp-choose" objective="5"}
**Câu hỏi.** Chọn công cụ cho ba kịch bản: (a) sau mỗi đơn hệ thống gửi email xác nhận; bình thường 200 email/phút, đợt khuyến mãi làm 5.000 email/phút đổ về trong 10 phút, trong khi nhà cung cấp email chỉ nhận 1.000 email/phút; (b) báo cáo doanh thu chạy nặng lúc 23:00 mỗi đêm, đúng giờ ấy mỗi ngày; (c) trang thực đơn chậm lúc 12:00 vì 3.000 req/s đổ vào sau đợt push **đã lên lịch từ trước**.

**Đáp án.** (a) **Hàng đợi + worker** (hàng 2): email chờ được, và đỉnh 5.000/phút vượt trần 1.000/phút của nhà cung cấp (đỉnh dài 10 phút, dài hơn thời gian khởi động server — nên lý do chọn queue là *trần phía sau*, không phải độ ngắn của đỉnh). Backlog đỉnh `(5.000 − 1.000) × 10 = 40.000` email; sau đỉnh nhà cung cấp xử lý 1.000/phút trong khi 200/phút đến thêm, nên xả mất `40.000 ÷ (1.000 − 200) = 50` phút — chấp nhận được với email, nhưng nếu 5.000/phút kéo dài *mãi* thì queue không cứu được; thêm worker cũng không giúp vì nghẽn nằm ở nhà cung cấp. (b) Đây là **job định kỳ** (hàng 1): chạy ở một nơi riêng ngoài các server phục vụ hoặc dời sang giờ thấp tải; không cần auto scaling cho nó. (c) Việc **đọc cần ngay**, giờ biết trước (hàng 3): không dùng queue; **scale theo lịch** cho tầng ứng dụng và cache/replica cho dữ liệu đọc. Nếu cú sốc không báo trước thì rơi vào hàng 4.
:::

:::pitfall
- **"Stateless nghĩa là hệ thống không có trạng thái."** Dễ tin vì cái tên. Thực ra trạng thái được **chuyển chỗ** (store dùng chung, database, token), không biến mất. Hãy luôn hỏi: *trạng thái này giờ nằm ở đâu và ai phụ thuộc vào nó?*
- **"Sticky session là cách rẻ nhất để scale out."** Dễ tin vì chỉ cần một dòng cấu hình. Nhưng server chết hoặc scale in làm mất phiên của cả nhóm bị ghim, và tải lệch. Hãy tính: server giữ 5.000 phiên chết thì 5.000 người bị văng.
- **"Có auto scaling là cú sốc nào cũng chịu được."** Dễ tin vì cái tên "auto". Nhưng giữa lúc tải nhảy và lúc server mới nhận tải có một khoảng trống (ở ví dụ: từ ~180 giây, ~360.000 request, đến ~6 phút, ~540.000 request nếu metric chạm trần). Hãy tính khoảng trống đó trước khi tin vào cấu hình.
- **"Hàng đợi làm hệ thống nhanh hơn."** Dễ tin vì API trả lời tức thì. Nhưng tổng công việc không đổi; hàng đợi chỉ **dời chỗ chờ** (đơn cuối chờ 60 giây ở ví dụ 3 worker). Nó làm việc *tiếp nhận* nhanh, không làm việc *xử lý* nhanh.
:::

:::takeaway
1. **Tầng ứng dụng mở rộng dễ nếu stateless**: đặt trạng thái ở nơi dùng chung thì server nào cũng thay thế được server nào. Stateless chuyển trạng thái chỗ khác, nên nơi đó là phụ thuộc mới cần được bảo vệ.
2. **Auto scaling luôn chậm hơn cú sốc nhanh, và bớt server phải êm**: tính khoảng trống (trễ đo + trễ khởi động của từng vòng, rồi cộng các vòng lại) bằng số; dùng headroom, scale theo lịch hoặc đệm cho phần còn lại; khi bớt server thì gỡ êm và giảm thận trọng.
3. **Hàng đợi đổi độ trễ lấy việc không phải mua sức chứa cho đỉnh ngắn** — nhưng chỉ là đệm: tải trung bình lâu dài vượt khả năng xử lý thì nó đầy mãi, và nó không dùng được cho việc cần trả lời ngay.
:::
