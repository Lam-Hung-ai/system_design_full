---
lesson: hld/scale-and-performance/load-balancing/lb-layers
---

# Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination

Khi một server không đủ, ta thêm server và đặt một **load balancer** đứng trước để chia request. Nhưng "load balancer" không phải một thứ duy nhất: nó có thể chỉ nhìn địa chỉ và cổng, hoặc đọc cả nội dung HTTP. Bài này trả lời một câu hỏi thiết kế: **load balancer nên hiểu request đến đâu, và chứng chỉ TLS nên được giải mã ở đâu** — và mỗi lựa chọn đổi lấy điều gì.

:::scenario
Một cửa hàng online (**giả định**) chạy 3 app server sau một load balancer (LB), tổng khoảng **900 request/giây** lúc cao điểm. Ban đầu đội chọn LB "nhanh nhất có thể": nó chỉ chuyển tiếp gói tin theo địa chỉ và cổng, không đọc gì bên trong.

Vài tuần sau, ba yêu cầu nghe rất đơn giản xuất hiện: đưa `/api/*` sang cụm server có nhiều CPU và `/images/*` sang cụm phục vụ ảnh; chặn một số bot theo header `User-Agent`; và xử lý lỗi **chứng chỉ HTTPS hết hạn ở 1 trong 3 server** (LB hiện tại không giải mã HTTPS nên mỗi server tự giữ chứng chỉ riêng) — khoảng 1/3 khách (300 request/giây) đang thấy cảnh báo bảo mật của trình duyệt.

Lạ ở chỗ: LB nằm giữa *mọi* request, vậy mà không làm được việc nào trong ba việc trên.
:::

:::problem
Hãy thử ba cách mà đội sẽ nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Giữ LB chỉ chuyển gói, để từng server tự lo.** Rẻ và nhanh, nhưng LB "mù" nội dung: không thể định tuyến theo đường dẫn, và chứng chỉ vẫn nằm ở 3 nơi — hỏng vì **thiếu năng lực**.
2. **Để mỗi server nhận mọi request rồi tự chuyển tiếp request sai chỗ sang cụm đúng.** Mỗi request đi thêm một lượt mạng và ăn CPU của chính server ứng dụng — hỏng vì **chậm và đắt**.
3. **Bắt LB đọc mọi thứ ở mức HTTP, cho mọi loại traffic.** Linh hoạt, nhưng mỗi request thường tốn thêm tài nguyên, LB chỉ hiểu giao thức nó biết (database hay giao thức nhắn tin của thiết bị IoT như MQTT thì không), và để đọc được HTTPS nó phải **giữ khoá riêng TLS** (thứ chứng minh với trình duyệt rằng đây đúng là site của bạn) — hỏng vì **rủi ro tập trung**.

Hai câu hỏi thật sự cần trả lời: **LB nên hiểu request đến đâu? TLS nên được giải mã ở đâu?**
:::

:::analogy
Hãy nghĩ LB là **phòng thư của một toà nhà**.

Bảo vệ ở quầy chỉ nhìn *phong bì* — số phòng, tên người nhận — rồi chuyển thư đi mà không bóc. Nhanh, nhưng không biết bên trong viết gì. Thư ký thì *bóc thư*, đọc nội dung ("gửi phòng Kế toán, việc hoá đơn"), rồi chuyển đúng bộ phận và có thể ghi chú lên phong bì. Thư niêm phong (TLS) chỉ bóc được nếu có chìa.

**Chỗ phép ví dụ sai:** (a) LB Layer 4 không chỉ "ném thư qua cửa" — có loại vẫn nhận kết nối rồi gửi lại cho server (proxy TCP), chỉ là *không hiểu nội dung*; (b) chi phí thật nằm ở **CPU** bóc thư hàng nghìn lần mỗi giây, không phải ở việc "đọc"; (c) bóc xong, thư ký có thể niêm phong lại trước khi chuyển (re-encrypt, giải thích ở mục TLS).
:::

:::terms
- **Load balancer (LB)** — thành phần đứng trước một nhóm server, nhận request và chuyển mỗi request tới một server trong nhóm.
- **Backend pool (nhóm server phía sau, còn gọi upstream hay cụm)** — tập server mà LB chia tải cho.
- **Layer 4** — tầng thứ 4 (transport: TCP/UDP) trong mô hình các tầng mạng. Một LB Layer 4 chỉ dùng thông tin tới tầng này: địa chỉ IP (tầng 3), cổng và loại giao thức (tầng 4). Có hai kiểu: *chuyển tiếp gói* (giữ nguyên IP nguồn; một luồng TCP đi thẳng khách ↔ server) hoặc *proxy TCP* (hai kết nối nối đuôi nhau, server thấy IP của LB). Cả hai đều không đọc nội dung.
- **Layer 7** — tầng application. Với web, đó là HTTP: method, đường dẫn (path), tên miền (Host), header, cookie, mã trạng thái. Một LB Layer 7 đọc và dùng các thông tin này.
- **SNI** — tên miền mà khách muốn truy cập, gửi ở lời chào đầu tiên của TLS (chưa mã hoá), nên một số LB Layer 4 đọc được.
- **WAF (web application firewall)** — tường lửa lọc request độc hại dựa trên nội dung HTTP.
- **Reverse proxy** — máy đứng trước server, nhận request thay mặt rồi chuyển tiếp (đã học ở bài `dns-proxy`). Một LB Layer 7 về cơ bản là reverse proxy biết chia tải.
:::

## LB nhìn thấy gì

Điểm khác biệt đầu tiên là **thông tin** mỗi loại LB có trong tay khi phải quyết định gửi request đi đâu.

:::figure{id="fig-sees" kind="table" caption="Layer 4 chỉ thấy phong bì (địa chỉ, cổng); Layer 7 đọc được cả thư (method, path, header, cookie, mã trạng thái)"}
| Thông tin | LB Layer 4 | LB Layer 7 |
|---|---|---|
| IP nguồn và IP đích | thấy | thấy |
| Cổng, giao thức (TCP/UDP) | thấy | thấy |
| Method, đường dẫn, tên miền (`GET /api/orders/42`) | **không** | thấy |
| Header, cookie | **không** | thấy |
| Mã trạng thái trong phản hồi (200, 503) | **không** | thấy |
| Với HTTPS chưa giải mã | chỉ thấy luồng byte mã hoá (một số LB còn đọc được tên miền SNI ở lời chào TLS, chưa mã hoá) | chỉ đọc được **sau khi giải mã TLS** (chưa giải mã thì cũng mù như L4) |
:::

Dòng cuối là chìa khoá: với HTTPS, nội dung HTTP nằm *bên trong* lớp mã hoá. Muốn là L7, LB phải giải mã — đây là lý do TLS xuất hiện trong cùng bài.

## Hai luồng đi qua LB

Cùng một bố cục ba cột (Khách – LB – Server) để so sánh bằng mắt. Trước hết là Layer 4.

:::figure{id="fig-l4-flow" kind="sequence" caption="Layer 4: LB chỉ nhìn IP và cổng để chọn server, rồi chuyển tiếp luồng mà không đọc nội dung"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant K as Khách
  participant LB as LB Layer 4
  participant S as Server 2
  K->>LB: kết nối cổng 443 (TLS bắt tay thẳng với server)
  Note over LB: chỉ thấy IP và cổng, chọn Server 2
  LB->>S: chuyển tiếp luồng, không đọc nội dung
  S-->>LB: phản hồi
  LB-->>K: chuyển tiếp phản hồi
```
:::

Còn Layer 7:

:::figure{id="fig-l7-flow" kind="sequence" caption="Layer 7: LB kết thúc kết nối của khách, đọc đường dẫn, rồi mở một kết nối riêng tới cụm phù hợp"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant K as Khách
  participant LB as LB Layer 7
  participant A as Cụm API
  K->>LB: TLS + GET /api/orders/42
  Note over LB: giải mã, đọc path /api/, chọn cụm API
  LB->>A: kết nối riêng (HTTP thường hoặc TLS khác)
  A-->>LB: 200 OK
  LB-->>K: 200 OK (mã hoá cho khách)
```
:::

Đọc hình L7: có **hai kết nối** tách biệt — khách ↔ LB và LB ↔ server. LB giữa hai đầu nên có thể đọc, sửa, thử lại, hoặc trả lời thay server. Ở hình L4 chỉ có một luồng đi xuyên qua LB và LB không đụng vào nội dung.

Hãy lấy *một* request cụ thể và đi qua cả hai loại LB.

:::example{id="ex-route"}
Request: `GET /api/orders/42` với `Host: shop.example`, từ khách `203.0.113.7` tới LB `198.51.100.10` (địa chỉ minh hoạ).

| Bước | LB Layer 4 | LB Layer 7 |
|---|---|---|
| LB nhận được | gói TCP `203.0.113.7:51234 → 198.51.100.10:443` | cùng gói, rồi **giải mã TLS** |
| LB đọc được | địa chỉ và cổng | `GET /api/orders/42`, `Host`, cookie, header |
| Chọn server theo | quy tắc chia trên cả nhóm server (bài sau) | path `/api/` → cụm API, rồi quy tắc chia *trong cụm* |
| LB có thể làm thêm | không | thêm header, chuyển hướng, trả `403` ngay cho bot |
| Nếu server trả `503` | không biết, vì không đọc phản hồi | thấy `503`, có thể thử server khác (tuỳ cấu hình; chỉ an toàn với request lặp lại được, tức idempotent, như `GET`) |
:::

Khi chỉ có LB Layer 4, muốn tách lưu lượng thì có hai lối: để *khách tới những địa chỉ khác nhau* (tên miền, IP hoặc cổng riêng cho từng cụm), hoặc đặt thêm một LB Layer 7 để đọc nội dung.

:::checkpoint{id="cp-sees" objective="1"}
**Câu hỏi.** Khách mở `https://shop.example/images/logo.png`. LB Layer 4 không giải mã TLS. Nó có gửi riêng `/images/*` sang cụm ảnh được không? Nếu muốn tách cụm ảnh mà vẫn dùng LB này, bạn có cách nào?

**Đáp án.** Không: đường dẫn nằm trong phần mã hoá, LB Layer 4 chỉ thấy IP và cổng 443. Hai hướng: (1) dùng LB Layer 7 và giải mã TLS tại LB để đọc path; (2) đổi thiết kế sang tên miền riêng (ví dụ `images.shop.example` trỏ về cụm ảnh qua DNS) — khi đó việc tách nằm ở DNS chứ không cần đọc path. Đáp án "L4 đọc được path nếu cấu hình khéo" sai vì path không có trong tay LB (một số LB L4 chỉ đọc được *tên miền* ở lời chào TLS, nên tách theo tên miền riêng còn làm được ở L4).
:::

## Đơn vị cân bằng: kết nối hay request?

Một **kết nối** là một đường TCP; với keep-alive hoặc HTTP/2 nó có thể mang *rất nhiều* request liên tiếp (nhắc từ module Networking). LB Layer 4 chỉ thấy kết nối, nên quyết định chọn server **một lần khi kết nối mở**; mọi request sau trên kết nối đó đi cùng server. LB Layer 7 thấy từng request nên thường chọn lại cho **mỗi request**.

Khác biệt này nghe nhỏ, nhưng có hệ quả đo được.

:::example{id="ex-unit"}
**Giả định:** mỗi server chịu tối đa **500 request/giây**; LB chia luân phiên (giả định cho dễ tính; LB thật có thể dùng thuật toán khác, xem bài sau — kết luận "một kết nối dính một server" vẫn đúng). Có hai loại khách: một gateway của đối tác mở **một kết nối HTTP/2 duy nhất** và gửi **600 request/giây** qua đó; và **300 người dùng web**, mỗi người một kết nối, 1 request/giây. Tổng: 600 + 300 = **900 request/giây**, bằng 60% sức chứa 3 × 500 = 1.500.

Kết nối của đối tác đến trước nên rơi vào Server 1; 300 kết nối web chia luân phiên bắt đầu từ Server 2, được 100 kết nối mỗi server.

| | Server 1 | Server 2 | Server 3 | Tải cao nhất so với 500 |
|---|---|---|---|---|
| **L4** (chia theo kết nối) | 600 + 100 = **700** | 100 | 100 | **140%** — quá tải |
| **L7** (chia theo request) | 300 | 300 | 300 | 60% |

Phép tính L7: mỗi server nhận (600 + 300) / 3 = 300.

Tổng tải như nhau; hệ thống không thiếu sức, chỉ **chia lệch** vì đơn vị cân bằng.
:::

:::checkpoint{id="cp-unit" objective="2"}
**Câu hỏi.** Giữ giả định trên nhưng đối tác tăng lên 800 request/giây trên cùng một kết nối (người dùng web vẫn 300). (a) Với L4, Server 1 chịu bao nhiêu? (b) Với L7, mỗi server chịu bao nhiêu? (c) Thêm server thứ 4 có giúp L4 không?

**Đáp án.** (a) 800 + 100 = **900** request/giây = 180% sức chứa. (b) (800 + 300) / 3 ≈ **367** (khoảng 73%). (c) **Không**: kết nối đối tác vẫn dính một server suốt đời kết nối; thêm server chỉ chia bớt phần web. Muốn gỡ phải chia lưu lượng đối tác ra nhiều kết nối, hoặc dùng LB cân bằng theo request.
:::

## TLS: ai giải mã?

Như đã thấy, L7 chỉ đọc được HTTPS nếu giải mã. **TLS termination** là việc LB đóng vai đầu cuối của TLS: giữ chứng chỉ và khoá riêng, giải mã request của khách rồi chuyển tiếp đi tiếp. (Termination không chỉ có ở L7: một số LB Layer 4 cũng giải mã TLS rồi chuyển tiếp TCP thô; khi đó chúng vẫn không đọc được HTTP bên trong.) Có hai lựa chọn khác: **TLS passthrough** — LB không giải mã, chuyển byte mã hoá nguyên vẹn tới server; và **re-encryption** — LB giải mã để đọc, rồi mã hoá lại bằng một kết nối TLS khác tới server.

:::figure{id="fig-tls" kind="table" caption="Ba kiểu xử lý TLS: mỗi kiểu đổi một thứ lấy một thứ — ai giữ khoá và khả năng đọc nội dung của LB"}
| Kiểu | Ai giải mã | LB đọc được HTTP? | Đoạn LB → server | Chứng chỉ và khoá nằm ở | Hợp khi |
|---|---|---|---|---|---|
| **Passthrough** | Server | Không (chỉ L4) | vẫn mã hoá nguyên vẹn | từng server | cần mã hoá đầu-cuối, LB không được giữ khoá |
| **Termination** | LB | Có | HTTP thường | LB (một nơi) | mạng nội bộ tin cậy; cần L7; muốn gọn chứng chỉ |
| **Re-encryption** | LB, rồi mã hoá lại | Có | mã hoá bằng TLS riêng | LB và từng server | cần L7 nhưng không chấp nhận chữ thường trong mạng nội bộ |
:::

Một lý do rất thực tế để chọn termination là **quản lý chứng chỉ**.

:::example{id="ex-cert"}
**Giả định:** 20 server; mỗi lần gia hạn, chứng chỉ phải được cài ở mọi nơi giữ khoá; mỗi nơi có **1%** khả năng cài sót hoặc sai.

| Cách | Số nơi cần cài | Xác suất ít nhất một nơi sai | Khách bị ảnh hưởng nếu sai |
|---|---|---|---|
| Passthrough | 20 | 1 − 0,99²⁰ ≈ **18%** | khoảng 1/20 = **5%** |
| Termination ở LB | 1 | **1%** | **100%** |

Nếu một trong 20 server bị sót, khoảng 5% khách (45 trong 900 request/giây) thấy cảnh báo. Ví dụ dùng 20 server cho dễ thấy xu hướng; sự cố mở đầu chỉ có 3 server, nên 1 server sót ảnh hưởng 1/3 khách (300 request/giây).

Đọc bảng cho đúng: termination làm sai sót **ít xảy ra hơn** nhưng **hậu quả lớn hơn** — kỳ vọng thiệt hại hai bên tương đương (20 × 1% × 5% = 1% so với 1% × 100% = 1%). Cái lợi thật là *ít việc thủ công và dễ tự động hoá* ở một nơi; đổi lại phải gia hạn tự động và cảnh báo sớm (xem mục "Nếu LB hỏng"). (Phép tính giả định các lần cài độc lập nhau.)
:::

Bắt tay TLS là phần tốn CPU nhất của HTTPS (theo tài liệu nginx), và termination chuyển việc đó sang LB. Chi phí này đáng kể nhất khi có rất nhiều kết nối *mới* mỗi giây; với đa số hệ thống nó chỉ là lợi ích phụ so với việc gom chứng chỉ — nhưng LB phải gánh nó. Và cái giá là LB giờ **đọc được dữ liệu của khách** và **giữ khoá riêng**.

:::checkpoint{id="cp-tls" objective="4"}
**Câu hỏi.** Một công ty thanh toán bị yêu cầu: dữ liệu phải mã hoá từ trình duyệt đến tận ứng dụng, không thành phần trung gian nào được giải mã. LB phải cân bằng 10.000 kết nối. Chọn kiểu TLS và tầng LB nào? Mất gì?

**Đáp án.** **Passthrough ở Layer 4.** Termination và re-encryption đều giải mã ở LB, dù re-encryption mã hoá lại sau đó, nên vi phạm yêu cầu. Cái giá: LB không định tuyến theo path, không thử lại theo mã lỗi, không có log URL; chứng chỉ nằm ở từng server nên quản lý rải rác (ví dụ trên: 18% rủi ro sót với 20 server) — cần quy trình tự động.
:::

## Hệ quả của proxy ở giữa: server không thấy IP khách

LB Layer 7 mở một kết nối **mới** tới server, nên với server, nguồn kết nối là **LB**, không phải khách.

:::example{id="ex-ip"}
**Giả định:** ứng dụng giới hạn **100 request/phút cho mỗi IP**. Sau LB, mọi request đều mang IP của LB (`10.0.1.5` — địa chỉ nội bộ của LB phía server, khác địa chỉ công khai `198.51.100.10` phía khách). Mỗi server nhận khoảng 300 request/giây từ cùng một IP đó, nên chạm giới hạn sau 100 / 300 ≈ **0,33 giây**, từ đó gần như *mọi* khách đều bị chặn — dù mỗi khách chỉ gửi vài request.

Log cũng vô dụng: toàn dòng `10.0.1.5`, không điều tra được ai làm gì.
:::

Cách khôi phục tuỳ tầng. Ở **Layer 7**, LB thêm header `X-Forwarded-For: 203.0.113.7` và ứng dụng đọc IP ở đó. Cần cẩn thận: khách có thể tự gửi sẵn header giả, nên nhiều LB **nối thêm** IP thật vào *cuối* danh sách thay vì xoá phần khách gửi. Ví dụ ứng dụng nhận `X-Forwarded-For: 1.2.3.4, 203.0.113.7`: `1.2.3.4` do khách tự bịa, `203.0.113.7` do LB của mình thêm — vì vậy chỉ tin entry do *LB của mình* thêm (thường là entry cuối), không tin cả danh sách.

Ở **Layer 4** (hoặc khi dùng passthrough) LB không đọc được HTTP nên không thêm được header; cách khôi phục là **PROXY protocol** (dùng được cả ở Layer 7): LB chèn một đoạn tiêu đề chứa địa chỉ gốc ở đầu mỗi kết nối. Phía nhận phải được cấu hình để chờ nó, nếu không sẽ coi đó là dữ liệu lạ và thường lỗi (ví dụ trả HTTP 400). Riêng LB Layer 4 kiểu *chuyển tiếp gói* thì giữ nguyên IP nguồn nên server thấy IP khách; kiểu proxy TCP thì không.

:::checkpoint{id="cp-ip" objective="5"}
**Câu hỏi.** Sau khi đặt LB Layer 7, log của server toàn ghi `10.0.1.5`. Nêu hai hệ quả, một cách sửa, và vì sao không nên tin vô điều kiện header `X-Forwarded-For`.

**Đáp án.** Hệ quả: giới hạn tốc độ theo IP coi cả thế giới là một khách (chặn tất cả); log và điều tra sự cố mất IP thật. Cách sửa: LB thêm `X-Forwarded-For` và ứng dụng đọc ở đó (hoặc PROXY protocol ở L4). Không tin vô điều kiện vì khách có thể tự gửi header giả để lách giới hạn; chỉ tin phần do LB của mình thêm.
:::

## So sánh và đánh đổi

:::compare
| Tiêu chí | Layer 4 | Layer 7 |
|---|---|---|
| LB hiểu | IP, cổng, TCP/UDP | HTTP: method, path, header, cookie, status |
| Đơn vị cân bằng | kết nối | request (thường) |
| Định tuyến theo path/host/header | không | có |
| Chi phí CPU và độ trễ thêm | thấp | thường cao hơn (phân tích HTTP, thường kèm giải mã TLS) |
| Giao thức hỗ trợ | mọi thứ chạy trên TCP/UDP | chỉ giao thức nó hiểu (HTTP, gRPC, WebSocket…) |
| TLS | thường passthrough | thường termination hoặc re-encryption |
| Quan sát | số kết nối, byte | URL, mã trạng thái, thời gian từng request |
| Thấy lỗi ứng dụng | không | có, và có thể thử lại |

Không bên nào thắng mọi hàng: L4 thắng ở chi phí và độ phổ quát; L7 thắng ở mọi thứ còn lại liên quan đến *hiểu nội dung*.
:::

:::tradeoff
**Chọn L7** khi bạn cần LB *làm thông minh*: định tuyến theo nội dung, thử lại theo mã lỗi, chặn bot, cân bằng theo request. Cái giá: thường tốn thêm CPU và độ trễ; LB **đọc được dữ liệu** và **giữ khoá riêng**; và nó chỉ hiểu những giao thức nó biết.

**Chọn L4** khi bạn cần LB *đơn giản, nhanh, và không quan tâm nội dung* — nhiều kết nối, giao thức không phải HTTP, yêu cầu mã hoá đầu-cuối. Cái giá: mất mọi khả năng dựa trên nội dung, và cân bằng theo kết nối có thể lệch.

**Gom chứng chỉ vào LB** đổi *nhiều nơi dễ sót* lấy *một nơi rất quan trọng*: ít việc vận hành hơn, nhưng LB trở thành mục tiêu đáng giá và là điểm hỏng chung.
:::

## Chọn thế nào

:::decision
Hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Giao thức không phải HTTP (database, MQTT, UDP…)? | **Layer 4** |
| 2 | Có yêu cầu *không thành phần trung gian nào được giải mã* dữ liệu? | **Layer 4 + TLS passthrough** |
| 3 | Cần định tuyến theo path/host/header, thử lại theo mã lỗi, WAF, hoặc có kết nối dài mang nhiều request? | **Layer 7** |
| 4 | Còn lại: cần throughput tối đa, nội dung không quan trọng | **Layer 4** |

Nếu đã chọn L7, hỏi thêm: có yêu cầu *bắt buộc* mã hoá cả đoạn LB → server (do quy định, hoặc mạng nội bộ không tin cậy) không? Có → **re-encryption**. Không (mạng riêng tin cậy) → **termination** với HTTP thường.

Mặc định hợp lý cho web/API là **L7 với termination**. Hai lớp cũng có thể xếp chồng; ví dụ AWS cho đăng ký một ALB (L7) làm đích của một NLB (L4) để có địa chỉ IP cố định của L4 (hữu ích khi đối tác cần đưa địa chỉ vào danh sách cho phép) cùng định tuyến L7. Đây là công cụ chọn, không phải luật.
:::

## Nếu LB hỏng thì sao

:::failure
LB nằm trên đường đi của *mọi* request nên hỏng của nó rộng hơn hỏng của một server:

| Điều hỏng | Chuyện gì xảy ra | Giảm thiểu |
|---|---|---|
| LB L7 quá tải CPU (nhất là nhiều kết nối TLS mới) | Độ trễ tăng cho mọi khách, kể cả khi server ứng dụng còn rảnh | Chạy nhiều LB (bài sau nói ai chia tải cho chúng); tái sử dụng kết nối; theo dõi CPU và số kết nối mới mỗi giây |
| Chứng chỉ ở LB hết hạn | **Mọi** khách lỗi cùng lúc — gom một nơi nghĩa là hỏng một lần là hỏng tất cả | Gia hạn tự động; cảnh báo sớm trước hạn |
| Khoá riêng ở LB bị lộ | Kẻ tấn công có thể giả mạo site; nếu chen được vào đường đi thì đọc được traffic của các kết nối mới | Hạn chế quyền truy cập, lưu khoá an toàn, xoay khoá |
| Cấu hình route sai (ví dụ `/api/` trỏ về cụm rỗng) | `503` cho cả một nhóm đường dẫn | Kiểm tra cấu hình trước khi áp dụng; triển khai từ từ |
| LB L4, cổng còn mở nhưng ứng dụng đã trả lỗi | LB vẫn gửi khách tới server hỏng vì không thấy `5xx` | Health check ở mức ứng dụng — LB tự kiểm tra server còn phục vụ được thật không (bài `lb-reliability`) |

Bản thân LB cũng là một điểm lỗi đơn nếu chỉ có một bản — chủ đề của bài `lb-reliability`.
:::

## Quay lại cửa hàng online

:::example{id="ex-back"}
Cùng ba yêu cầu mở đầu, giờ mỗi yêu cầu có một quyết định có lý do:

| Việc cần làm | Quyết định | Vì sao |
|---|---|---|
| `/api/*` và `/images/*` sang hai cụm | LB **Layer 7**, định tuyến theo path | Chỉ L7 đọc được path |
| Chặn bot theo `User-Agent` | Luật ở LB L7 (hoặc WAF phía trước) | Cần đọc header |
| Chứng chỉ HTTPS gọn | **TLS termination** ở LB | Một nơi thay vì 3: hết lỗi 1/3 khách |
| Đoạn LB → server | HTTP thường nếu mạng riêng tin cậy (**giả định**); re-encryption nếu có yêu cầu tuân thủ | Cân bằng hiệu năng và rủi ro |
| Giữ IP khách | LB thêm `X-Forwarded-For`; ứng dụng chỉ tin header từ LB | Tránh chặn nhầm cả thế giới |
| Truy cập database đọc | LB **Layer 4** riêng, không đi qua LB web | Giao thức không phải HTTP |
| **Cái giá** | LB tốn thêm CPU, giữ khoá riêng, trở thành điểm cần bảo vệ | Xem `lb-reliability` |
:::

:::checkpoint{id="cp-choose" objective="3"}
**Câu hỏi.** Chọn tầng LB (và kiểu TLS nếu có) cho ba kịch bản, kèm một thứ bạn chấp nhận đánh đổi: (a) web và API REST cần định tuyến theo `/v1` và `/v2` và có WAF; (b) ba bản sao đọc của PostgreSQL; (c) 500.000 thiết bị IoT giữ kết nối MQTT dài.

**Đáp án.** (a) **L7 + termination**: cần đọc path và áp WAF; chấp nhận LB giữ khoá và tốn thêm CPU. (b) **L4**: giao thức PostgreSQL không phải HTTP; chấp nhận LB không biết câu lệnh nào là đọc hay ghi (nên chỉ trỏ vào các bản sao đọc). (c) **L4**: giao thức không phải HTTP, số kết nối rất lớn, cần nhẹ; chấp nhận không định tuyến theo nội dung, và vì kết nối sống lâu nên tải có thể lệch dần theo thời gian.
:::

:::pitfall
- **"L7 luôn tốt hơn vì thông minh hơn."** Dễ tin vì L7 làm được nhiều việc hơn. Nhưng L7 thường tốn thêm CPU, chỉ hiểu giao thức nó biết, và với giao thức không phải HTTP hay lượng kết nối rất lớn thì L4 rẻ và phù hợp hơn.
- **"TLS termination nghĩa là không an toàn."** Dễ tin vì đoạn LB → server đi chữ thường. Nhưng có thể re-encrypt, hoặc đặt LB và server trong mạng riêng tin cậy. Câu hỏi đúng là *ai giữ khoá và ai đọc được dữ liệu*, không phải "có mã hoá hay không".
- **"Thêm LB là tải tự đều."** Dễ tin vì tên "cân bằng". Nhưng L4 chia theo kết nối: vài kết nối dài mang nhiều request có thể dồn một server (700 so với 100 trong ví dụ).
- **"Sau LB, server vẫn thấy IP của khách."** Dễ tin vì ứng dụng quen đọc "IP của request". Thực tế server thường chỉ thấy IP của LB, trừ khi LB chuyển thông tin qua header hoặc PROXY protocol.
:::

:::takeaway
1. **Layer 4 hay Layer 7 là câu hỏi LB hiểu request đến đâu**: L4 chỉ thấy địa chỉ và cổng (nhanh, mù nội dung, cân bằng theo kết nối); L7 đọc được HTTP (định tuyến theo nội dung, cân bằng theo request, nhưng thường tốn thêm CPU).
2. **Muốn là L7 với HTTPS, LB phải giải mã TLS** — đổi việc quản lý chứng chỉ gọn lấy việc LB giữ khoá và đọc được dữ liệu; yêu cầu mã hoá đầu-cuối thì dùng passthrough và chấp nhận mất khả năng L7.
3. **Proxy ở giữa có hệ quả**: server mất IP khách (dùng `X-Forwarded-For` hoặc PROXY protocol) và LB trở thành điểm hỏng mới cần được thiết kế để không gục (bài sau).
:::
