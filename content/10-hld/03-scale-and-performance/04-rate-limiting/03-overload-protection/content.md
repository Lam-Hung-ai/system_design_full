---
lesson: hld/scale-and-performance/rate-limiting/overload-protection
---

# Khi quá tải: load shedding, traffic shaping và ưu tiên request

Hai bài trước giới hạn tốc độ *theo từng khách*. Nhưng hệ thống còn một giới hạn khác, không thuộc về khách nào: **sức chứa của chính nó**. Bài này trả lời một câu hỏi thiết kế: khi tổng tải vượt khả năng xử lý dù mọi khách đều đúng hạn mức, hệ thống nên bỏ request nào, làm trơn lưu lượng ra sao, và ai được ưu tiên để phần còn lại vẫn được phục vụ tốt.

:::scenario
Một sàn thương mại điện tử mở đợt flash sale lúc **20:00**. Dịch vụ thanh toán xử lý được tối đa **1.000 request/giây** (giả định) và nhận request vào một hàng đợi theo thứ tự đến, không giới hạn độ dài. Client có timeout **5 giây**.

Đúng 20:00:00, lượng request nhảy lên **3.000/giây**: hàng trăm nghìn khách cùng bấm mua. Mỗi khách vẫn trong hạn mức cá nhân, nên limiter theo khách không chặn ai.

Chỉ vài giây sau, trang thanh toán đứng hình với hầu hết khách. Điều lạ hơn: khi lượng request thật sự giảm về 1.000/giây, hệ thống *vẫn* không hồi phục ngay. Dịch vụ thanh toán khoẻ, CPU kín, nhưng gần như không ai nhận được kết quả. Vì sao?
:::

:::problem
Hãy thử bốn cách mà ai cũng nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Thêm server (autoscale).** Instance mới mất vài phút để khởi động và nóng máy (giả định 3–5 phút), trong khi đợt tăng chỉ vài chục giây; và bạn phải trả tiền cho công suất mà chỉ cần trong vài chục giây. Quá chậm.
2. **Tăng timeout và độ dài hàng đợi.** Chỉ dời vấn đề: với timeout 30 giây thay vì 5, mốc quá hạn dời từ giây 2,5 lên giây 15 (chờ 2t = 30 giây) rồi sự cố vẫn xảy ra, kèm một hàng đợi khổng lồ trong bộ nhớ.
3. **Siết rate limit theo khách.** Vô ích: mỗi khách đều đúng hạn mức, tổng mới là vấn đề. Siết hơn thì chặn oan khi hệ thống đang rảnh.
4. **Cứ xử lý theo thứ tự đến cho tới khi hết.** Từ một thời điểm, mọi request server xử lý đều là request mà client đã bỏ đi. Server bận hết công suất nhưng thông lượng *hữu ích* về gần 0.

Bốn cách hỏng theo bốn kiểu: *chậm*, *dời vấn đề*, *sai đối tượng*, *vô ích*. Câu hỏi thật sự: **khi tải vượt sức chứa, ta chủ động bỏ phần nào, bảo vệ phần nào, và bỏ bằng cách nào cho rẻ?**
:::

:::analogy
Một nhà hàng có **20 bàn**. Nếu nhận mọi khách vào xếp hàng trong bếp, ai cũng chờ hai tiếng rồi bỏ về, mà bếp vẫn nấu món cho người đã đi. Nhà hàng thông minh nói **"hết bàn"** ngay ở cửa: người được nhận vẫn được phục vụ bình thường, người bị từ chối biết sớm để đi chỗ khác. Khách đã đặt bàn trước được giữ chỗ trước khách vãng lai.

**Chỗ phép ví dụ sai:** khách xếp hàng ngoài cửa không tốn tài nguyên của bếp, còn request đang chờ thì giữ kết nối, bộ nhớ và luồng xử lý của server. Và khách bị từ chối ngoài đời thường không quay lại ngay; client tự động thì thử lại tức thì nếu không được dặn khác (bài `retry-discipline`).
:::

:::terms
- **Sức chứa (capacity)** — lượng request tối đa hệ thống xử lý được mỗi giây với chất lượng chấp nhận được.
- **Quá tải** — tải vào vượt sức chứa trong một khoảng thời gian đủ lâu để hàng đợi dài ra.
- **Goodput (thông lượng hữu ích)** — số request được xử lý xong **trước khi client bỏ chờ**. Khác với throughput: server có thể bận hết công suất mà goodput gần 0.
- **Hàng đợi FIFO** — hàng đợi phục vụ theo thứ tự đến trước, ra trước.
- **Request đang xử lý (in-flight)** — request đã được nhận nhưng chưa trả lời.
- **Mức ưu tiên (criticality)** — nhãn cho biết request quan trọng đến đâu khi buộc phải chọn bỏ cái nào.
:::

## Vì sao hàng đợi dài giết thông lượng hữu ích

Hãy tính cho tình huống mở đầu. Tải vào 3.000/giây, sức chứa 1.000/giây, nên hàng đợi dài thêm **2.000 request mỗi giây**. Request đến lúc `t` đứng sau `2.000 × t` request, mà server xử lý 1.000/giây, nên phải chờ `2.000t / 1.000 = 2t` giây.

:::figure{id="fig-collapse" kind="table" caption="Với hàng đợi FIFO không giới hạn, thời gian chờ tăng 2 giây mỗi giây và chạm timeout 5 giây ở giây thứ 2,5"}
| Thời điểm t | Request đã tới (3.000 × t) | Đã xử lý (1.000 × t) | Hàng đợi | Request đến lúc t phải chờ | Với timeout 5 s |
|---|---|---|---|---|---|
| 0,5 s | 1.500 | 500 | 1.000 | 1 s | ổn |
| 1 s | 3.000 | 1.000 | 2.000 | 2 s | ổn |
| **2,5 s** | 7.500 | 2.500 | 5.000 | **5 s** | chạm timeout |
| 5 s | 15.000 | 5.000 | 10.000 | 10 s | **quá hạn** |
| **7,5 s** | 22.500 | 7.500 | 15.000 | 15 s | quá hạn; request "còn tốt" cuối cùng vừa được xử lý |
:::

Lưu ý cách đọc: các cột đầu mô tả tình trạng *tại* thời điểm t; cột "chờ" là thời gian chờ của request *đến* lúc t. Request đến lúc t được xử lý lúc 3t, nên ở hàng 7,5 s, request "còn tốt" cuối cùng vừa được xử lý là request đã đến từ giây 2,5.

:::example{id="ex-collapse"}
**Đọc bảng (giả định minh hoạ).** Request đến lúc t giây được xử lý lúc `t + 2t = 3t`.

- Request đến trước giây **2,5** chờ không quá 5 giây, nên còn kịp (xử lý xong trước 3 × 2,5 = 7,5 giây).
- Request đến **sau giây 2,5** chờ hơn 5 giây: client đã bỏ trước khi server chạm tới.
- Từ giây **7,5** trở đi, *mọi* request server lấy ra khỏi hàng đợi đều đã quá hạn: server chạy hết công suất 1.000/giây nhưng goodput bằng **0**.
- Nếu mỗi request đang chờ chiếm 10 KB bộ nhớ (giả định), hàng đợi 15.000 request chiếm khoảng 150 MB.

**Vì sao hệ thống không tự hồi phục khi tải giảm về 1.000/giây:**

- Khi tải *bằng* sức chứa, hàng đợi không co lại: nó chỉ co khi tải *thấp hơn* sức chứa. Hàng chục nghìn request cũ vẫn nằm đó, và request mới xếp sau chúng vẫn phải chờ quá timeout.
- Các client bị timeout thường thử lại, làm hàng đợi dài thêm.

**Giả định của mô hình:** server không biết client đã bỏ đi nên vẫn xử lý request quá hạn. Một cách giảm nhẹ là kiểm tra hạn chót (deadline) khi lấy request ra khỏi hàng đợi và bỏ qua request đã quá hạn. Cách này giúp, nhưng chưa đủ: server vẫn tốn công đọc và bỏ từng request (xem `ex-shed-cost` bên dưới), và hàng đợi vẫn chiếm bộ nhớ.
:::

:::checkpoint{id="cp-collapse" objective="1"}
**Câu hỏi.** Một dịch vụ xử lý 500 request/giây, nhận hàng đợi FIFO không giới hạn. Tải đột ngột lên 1.500 request/giây và client có timeout 4 giây. (a) Request đến lúc t giây phải chờ bao lâu? (b) Từ giây nào request mới chắc chắn quá hạn? (c) Từ giây nào server chỉ còn xử lý request vô ích?

**Đáp án.** (a) Hàng đợi dài thêm 1.500 − 500 = 1.000 mỗi giây; chờ = 1.000t / 500 = **2t** giây. (b) 2t = 4 → t = **2 giây**. (c) Request đến lúc t được xử lý lúc t + 2t = 3t; request cuối còn kịp đến lúc t = 2 được xử lý lúc **6 giây**; từ đó mọi request được lấy ra đều đã quá hạn. Sai thường gặp: nghĩ rằng sự cố chỉ bắt đầu khi hàng đợi "đầy"; thực tế hàng đợi không giới hạn không bao giờ đầy, nó chỉ làm mọi người chờ quá hạn.
:::

## Load shedding: từ chối sớm, có chủ đích

:::concept
**Load shedding** là chủ động **từ chối một phần request** khi hệ thống sắp hoặc đang quá tải, *trước khi* chúng tốn tài nguyên xử lý hoặc xếp hàng dài, để phần được nhận vẫn được phục vụ đúng hạn.
:::

Khác với rate limiting theo khách (bài trước), quyết định ở đây dựa trên **tình trạng của chính server** chứ không phải khách nào gửi. Tín hiệu hay dùng nhất, đơn giản nhất, là **số request đang xử lý**: đặt một giới hạn; đạt giới hạn thì từ chối ngay.

:::figure{id="fig-shed" kind="flow" caption="Cửa nhận của load shedding: đếm request đang xử lý, đạt giới hạn thì từ chối ngay thay vì xếp hàng"}
```mermaid
flowchart LR
  Q["Request đến"] --> A["Cửa nhận<br/>đếm request đang xử lý"]
  A -->|"dưới giới hạn"| W["Xử lý"]
  A -->|"đạt giới hạn"| X["Từ chối ngay<br/>503 + Retry-After"]
```
:::

Giới hạn nên là bao nhiêu? Có một quan hệ đơn giản (**Định luật Little**): số request đang xử lý trung bình (ở trạng thái ổn định) = thông lượng × thời gian xử lý mỗi request.

:::example{id="ex-little"}
**Giả định minh hoạ:** sức chứa 1.000 request/giây, mỗi request xử lý mất 0,1 giây.

`đang xử lý = 1.000 request/giây × 0,1 giây = 100 request`

Vậy server chịu tốt khoảng **100** request đồng thời (số luồng/kết nối đang làm việc cùng lúc; đây là tiền đề của ví dụ). Đặt giới hạn đang xử lý quanh 100, thêm một chút dư (ví dụ 120) cho dao động.

**Điều hay của giới hạn theo số đang xử lý:** nó tự điều chỉnh khi backend chậm đi. Giả sử database chậm làm thời gian xử lý tăng từ 0,1 lên **0,5 giây**:

- Với giới hạn đang xử lý 100: thông lượng tối đa tự giảm còn `100 / 0,5 = 200 request/giây`; phần thừa bị từ chối ngay, không xếp hàng.
- Với giới hạn *tốc độ* cố định 1.000 request/giây: server nhận 1.000 request/giây, mỗi cái xử lý 0,5 giây nên đang xử lý `1.000 × 0,5 = 500` request cùng lúc, gấp 5 lần mức chịu được tốt (giả định 100). Hệ thống chìm.
:::

Từ chối cũng không miễn phí. Server vẫn phải nhận kết nối, đọc request và trả lỗi:

:::example{id="ex-shed-cost"}
**Giả định minh hoạ:** từ chối một request tốn bằng **1/20 (5%)** công sức xử lý đầy đủ. Sức chứa là 1.000 đơn vị công mỗi giây, tải vào 3.000 request/giây. Gọi `a` là số request được nhận và xử lý:

`a × 1 + (3.000 − a) × 0,05 = 1.000`
`0,95 × a = 1.000 − 150 = 850`  →  `a ≈ 895 request/giây`

Tức là goodput khoảng **895**, không phải 1.000, vì khoảng 105 đơn vị công mỗi giây dùng để từ chối. So với **0** của hàng đợi không giới hạn, đây vẫn là cải thiện lớn. Nhưng nó cho thấy cửa nhận phải **rẻ**: nếu việc từ chối đắt gần bằng việc xử lý, load shedding mất tác dụng.
:::

:::checkpoint{id="cp-little" objective="2"}
**Câu hỏi.** Một dịch vụ xử lý 400 request/giây, mỗi request mất 50 ms. (a) Giới hạn số request đang xử lý nên khoảng bao nhiêu? (b) Backend chậm lại, mỗi request mất 250 ms. Nếu vẫn nhận 400 request/giây thì đang xử lý bao nhiêu? Nếu giới hạn đang xử lý đặt ở 30 thì thông lượng tối đa là bao nhiêu?

**Đáp án.** (a) 400 × 0,05 = **20**. (b) Không giới hạn: 400 × 0,25 = **100** request đang xử lý (gấp 5 lần). Với giới hạn 30: thông lượng tối đa = 30 / 0,25 = **120 request/giây**; phần còn lại bị từ chối ngay. Điểm chính: giới hạn theo số đang xử lý tự co lại khi backend chậm, còn giới hạn tốc độ cố định thì không.
:::

## Ưu tiên request: bỏ cái nào trước

Từ chối ngẫu nhiên đối xử như nhau với mọi request, nhưng không request nào giống nhau: mất một lượt thanh toán nghiêm trọng hơn mất một lượt cập nhật thống kê. **Ưu tiên** là gắn mức quan trọng cho request và bỏ mức thấp trước. Google SRE book mô tả bốn mức criticality (CRITICAL_PLUS, CRITICAL, SHEDDABLE_PLUS, SHEDDABLE) và nguyên tắc chỉ từ chối một mức sau khi đã từ chối mọi mức thấp hơn. Ví dụ dưới đây dùng ba mức cho đơn giản.

:::figure{id="fig-priority" kind="architecture" caption="Ưu tiên request: phân loại trước cửa nhận để khi thiếu công suất thì bỏ mức 3 trước, rồi mức 2"}
```mermaid
flowchart LR
  R["Request đến"] --> C["Phân loại<br/>theo endpoint, danh tính"]
  C -->|"quan trọng: thanh toán"| P1["Mức 1"]
  C -->|"thường: duyệt hàng"| P2["Mức 2"]
  C -->|"nền: phân tích, báo cáo"| P3["Mức 3"]
  P1 --> A["Cửa nhận<br/>còn công suất?"]
  P2 --> A
  P3 --> A
  A -->|"đủ công suất"| W["Xử lý"]
  A -->|"thiếu: bỏ mức 3, rồi mức 2"| X["Từ chối + Retry-After"]
```
:::

Cửa nhận quyết định theo mức bằng cách nào? Một cách đơn giản (giả định minh hoạ): mỗi mức có ngưỡng đang xử lý riêng. Mức 3 chỉ được nhận khi số đang xử lý dưới 70% giới hạn, mức 2 dưới 90%, mức 1 được nhận tới 100%. Khi tải tăng, mức 3 bị từ chối trước, rồi mức 2, còn mức 1 dùng được trọn vẹn giới hạn.

:::example{id="ex-priority"}
**Giả định minh hoạ:** sức chứa 1.000 request/giây. Nhu cầu: thanh toán **300**, duyệt hàng **500**, phân tích hành vi **700**; tổng 1.500, vượt 500.

| Cách bỏ | Thanh toán | Duyệt hàng | Phân tích | Tổng |
|---|---|---|---|---|
| **Ngẫu nhiên** (nhận 1.000/1.500 ≈ 66,7% mỗi loại) | 200 (**mất 100**) | 333 | 467 | 1.000 |
| **Ưu tiên** (bỏ mức thấp trước) | 300 (mất 0) | 500 | 200 | 1.000 |

Cùng công suất, cùng số request được phục vụ, nhưng ưu tiên bảo vệ đúng thứ quan trọng: không mất thanh toán nào, và chỉ "hy sinh" 500 request phân tích hành vi, những thứ có thể trễ hoặc bỏ.
:::

:::checkpoint{id="cp-priority" objective="3"}
**Câu hỏi.** Sức chứa 800 request/giây. Nhu cầu: thanh toán 200, duyệt hàng 400, gợi ý sản phẩm 500 (tổng 1.100). Nếu ưu tiên thanh toán > duyệt hàng > gợi ý thì mỗi loại được bao nhiêu? Nếu bỏ ngẫu nhiên thì mất khoảng bao nhiêu lượt thanh toán?

**Đáp án.** Ưu tiên: thanh toán **200**, duyệt hàng **400**, gợi ý 800 − 600 = **200** (bị bỏ 300). Ngẫu nhiên: nhận 800/1.100 ≈ 72,7% mỗi loại nên thanh toán được 200 × 0,727 ≈ 145, tức mất khoảng **55** lượt thanh toán (27%). Chú ý: thứ tự ưu tiên phải do server hoặc gateway quyết định từ endpoint và danh tính; nếu tin nhãn do client tự gắn thì ai cũng khai "quan trọng".
:::

## Traffic shaping: làm trơn thay vì bỏ

Cả load shedding lẫn rate limiting đều **từ chối**. Có những trường hợp ta không muốn bỏ gì, chỉ muốn lưu lượng đi **ra** với tốc độ bên nhận chịu được. **Traffic shaping** giữ lưu lượng vượt tốc độ trong một bộ đệm và thả ra đều đặn; chính là leaky bucket dạng hàng đợi ở bài đầu, áp cho lưu lượng đi ra (khi bộ đệm đầy thì phần vượt vẫn bị bỏ). Phân biệt với **policing**, tức rate limiting thông thường: policing *bỏ* phần vượt; shaping *giữ lại và làm chậm* phần vượt.

:::figure{id="fig-shaping" kind="flow" caption="Traffic shaping: burst được giữ trong bộ đệm và thả ra đều đặn theo tốc độ bên nhận chịu được"}
```mermaid
flowchart LR
  J["Job nội bộ<br/>burst 60.000 email"] --> B["Bộ đệm<br/>làm trơn"]
  B -->|"đều: 90 email/giây"| P["Đối tác<br/>chịu 100 email/giây"]
```
:::

:::example{id="ex-shaping"}
**Giả định minh hoạ:** job gửi **60.000 email** qua đối tác chỉ chấp nhận **100 email/giây**, vượt thì trả lỗi.

- **Không shaping:** job bắn cả 60.000 trong vài giây; giây đầu 100 email qua, **59.900** bị từ chối (hơn 99,8%). Job phải tự xử lý lỗi và thử lại.
- **Shaping ở 90 email/giây** (chừa 10% dư địa): `60.000 / 90 ≈ 667 giây ≈ 11 phút`. Không email nào bị từ chối; cái giá là chậm hơn và job phải giữ trạng thái trong lúc chờ.

Shaping hợp với công việc nền, nơi *tổng thời gian* quan trọng hơn *độ trễ từng request*. Với request của người dùng đang chờ trên màn hình, thêm 11 phút là không chấp nhận được.
:::

## Ba công cụ, ba câu hỏi khác nhau

:::compare
| | **Rate limiting** (theo khách) | **Load shedding** | **Traffic shaping** |
|---|---|---|---|
| Câu hỏi | Khách này có vượt phần của họ không? | Cả hệ thống còn sức không? | Làm sao thả lưu lượng ra đều? |
| Quyết định dựa trên | khoá (khách) và hạn mức | tình trạng server: số đang xử lý, độ trễ hàng đợi, CPU | tốc độ đầu ra mong muốn |
| Hành động | từ chối (429) | từ chối (thường 503), mức thấp trước | giữ lại, thả đều (chậm hơn) |
| Bảo vệ | công bằng, hợp đồng | sự sống còn của server | bên nhận (đối tác, mạng, database) |
| Thường đặt ở | lưu lượng vào | lưu lượng vào | lưu lượng ra |

Ba công cụ **bổ sung**, không thay thế nhau: limiter theo khách bảo đảm công bằng, load shedding bảo đảm sống sót khi tổng tải vượt sức, shaping bảo vệ bên nhận phía sau.
:::

:::checkpoint{id="cp-tool" objective="4"}
**Câu hỏi.** Chọn công cụ chính cho từng tình huống: (a) một đối tác gửi gấp 5 lần hạn mức hợp đồng trong khi hệ thống đang rảnh; (b) một bài đăng lan truyền làm lưu lượng gấp 3 lần sức chứa, mọi người dùng đều tử tế; (c) job đêm đẩy 1.000.000 bản ghi sang API đối tác cho phép 200 request/giây (mỗi request một bản ghi); bạn muốn không bị từ chối và chừa 10% dư địa.

**Đáp án.** (a) **Rate limiting theo khách**: vấn đề là một khách vượt phần của họ, không phải sức chứa. (b) **Load shedding + ưu tiên**: mọi khách đều đúng hạn mức nhưng tổng vượt sức; bỏ mức thấp trước. (c) **Traffic shaping**: chạy ở khoảng 90% hạn mức, tức 180/giây; `1.000.000 / 180 ≈ 5.556 giây ≈ 93 phút`, không bị từ chối nhưng chậm hơn. Sai thường gặp ở (b): chọn rate limiting theo khách rồi ngạc nhiên vì "đã giới hạn mà vẫn sập".
:::

## Khi chính cơ chế bảo vệ hỏng

:::failure
Cơ chế bảo vệ quá tải cũng có thể gây sự cố nếu cấu hình sai:

| Lỗi | Chuyện gì xảy ra | Giảm thiểu |
|---|---|---|
| **Ngưỡng quá thấp** | Từ chối thừa: ví dụ giới hạn 50 thay vì 100 đang xử lý bỏ khoảng một nửa công suất, tự gây sự cố một phần | Đo thực tế (tải thử), đặt ngưỡng theo `thông lượng × thời gian xử lý` kèm dư |
| **Ngưỡng quá cao / phát hiện muộn** | Hàng đợi đã dài, goodput đã sụp trước khi shedding bật | Giới hạn theo đang xử lý hoặc độ trễ hàng đợi, không đợi CPU chạm 100% |
| **Bỏ cả health check** | Từ chối mọi request, kể cả `/health`: load balancer coi instance chết và rút khỏi vòng, các instance còn lại gánh thêm tải và bị rút nốt (dây chuyền) | Loại health check và tín hiệu điều khiển khỏi shedding; giữ chúng luôn rẻ (AWS Builders' Library coi ping của load balancer là request quan trọng nhất) |
| **Client thử lại ngay khi bị từ chối** | Khuếch đại tải đúng lúc hệ thống đang yếu | Trả `Retry-After`; client dùng backoff và jitter (bài `retry-discipline`) |
| **Ưu tiên do client tự khai** | Ai cũng đánh dấu "quan trọng", ưu tiên vô nghĩa | Server/gateway quyết định mức từ endpoint và danh tính đã xác thực |
| **Đói mức thấp** | Quá tải kéo dài thì mức 3 không bao giờ được phục vụ | Dành một phần công suất tối thiểu cho mỗi mức, hoặc tăng mức theo thời gian chờ |
| **Từ chối đắt** | Việc từ chối tốn gần bằng xử lý: goodput thấp (xem 895 ở trên) | Từ chối sớm nhất có thể (ở cổng/ gateway), không qua đường xử lý đầy đủ |
:::

:::checkpoint{id="cp-misconfig" objective="5"}
**Câu hỏi.** Một đội cấu hình: "khi CPU > 80%, từ chối mọi request đến dịch vụ" và quên loại endpoint `/health`. Trong đợt tăng tải, chuyện gì xảy ra với toàn hệ thống? Sửa thế nào?

**Đáp án.** Khi CPU > 80%, `/health` cũng bị từ chối nên load balancer đánh dấu instance là hỏng và **rút nó khỏi vòng**. Các instance còn lại nhận thêm tải, vượt ngưỡng, cũng bị rút. Cuối cùng không còn instance nào trong vòng dù chúng đều chạy: một cơ chế bảo vệ trở thành nguyên nhân sập toàn bộ. Sửa: loại `/health` và tín hiệu điều khiển khỏi shedding; chỉ bỏ request mức thấp (không bỏ mọi request); dùng tín hiệu sớm hơn CPU như số đang xử lý; trả `Retry-After`.
:::

## Chọn thế nào

:::decision
Câu 1–3: hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có" để chọn công cụ chính. Câu 4–5: là phần **bổ sung**, áp dụng thêm nếu đúng:

| # | Triệu chứng | Công cụ |
|---|---|---|
| 1 | Một khách vượt hạn mức của họ, hệ thống chưa quá tải? | **Rate limiting theo khách** |
| 2 | Bên nhận phía sau (đối tác, database) chỉ chịu tốc độ cố định và chấp nhận trễ? | **Traffic shaping** (lưu lượng ra) |
| 3 | Tổng tải vượt sức chứa dù mọi khách đúng hạn mức? | **Load shedding** theo số đang xử lý hoặc độ trễ hàng đợi |
| 4 | Có loại request không được phép mất khi phải bỏ? | Thêm **ưu tiên**, và dành cho mỗi mức một phần công suất tối thiểu (mức thấp không bị đói hoàn toàn) |
| 5 | Đợt tăng ngắn hơn thời gian autoscale? | Shedding **trong lúc** autoscale lên; autoscale không thay thế shedding. Lưu ý shedding có thể giữ CPU thấp nên autoscaler không kích hoạt: cần thêm tín hiệu như số request bị từ chối |

Đây là công cụ ra quyết định chứ không phải luật. Luôn trả lời trước: "request nào mất thì chấp nhận được?" rồi mới chọn công cụ.
:::

:::interactive{id="sim-overload" kind="simulator"}
**Mục đích:** để học viên *thấy* hàng đợi không giới hạn làm goodput sụp, và load shedding giữ goodput ổn định.

**Đầu vào:** sức chứa (request/giây); tải vào (request/giây, kéo được); timeout của client (giây); bật/tắt load shedding; thời gian xử lý mỗi request; chi phí từ chối so với xử lý (phần trăm).

**Đầu ra:** đồ thị hàng đợi theo thời gian; thời gian chờ của request mới; goodput; số request bị từ chối.

**Công thức:** không shedding: `chờ(t) = (tải − sức chứa) × t / sức chứa`. Request mới bắt đầu quá hạn từ `t₁ = timeout × sức chứa / (tải − sức chứa)` (ví dụ 2,5 giây); goodput về 0 từ `t₂ = t₁ × tải / sức chứa` (ví dụ 7,5 giây), vì request đến lúc t được xử lý lúc `t × tải / sức chứa`. Có shedding: nhận `a` thoả `a + (tải − a) × chi_phí_từ_chối = sức chứa`, số đang xử lý ≈ `a × thời gian xử lý`.
:::

:::pitfall
- **"Đã có rate limit thì không thể quá tải."** Dễ tin vì limiter chặn "người dùng xấu". Nhưng 300.000 người dùng tử tế, mỗi người trong hạn mức, vẫn có thể cộng lại vượt sức chứa.
- **"Hàng đợi lớn hơn là an toàn hơn."** Hàng đợi chỉ dời vấn đề thành độ trễ: tải vượt sức chứa thì hàng đợi dài mãi và mỗi request chờ quá timeout.
- **"Từ chối request nghĩa là hệ thống đã hỏng."** Ngược lại: từ chối có kiểm soát là cách để phần còn lại *không* hỏng. Hỏng là khi mọi request đều quá hạn.
- **"Traffic shaping và rate limiting là một."** Đều giới hạn tốc độ, nhưng rate limiting *từ chối* phần vượt, shaping *giữ lại và thả đều*, và shaping thường áp cho lưu lượng đi ra.
:::

:::takeaway
1. **Xếp hàng dài là cách hỏng nhất khi quá tải:** thời gian chờ tăng theo thời gian, vượt timeout, và server xử lý toàn request vô ích; goodput về gần 0 dù CPU kín.
2. **Load shedding từ chối sớm và rẻ** dựa trên tình trạng server (giới hạn số đang xử lý ≈ thông lượng × thời gian xử lý), kèm **ưu tiên** để bỏ mức thấp trước; **traffic shaping** làm trơn lưu lượng *ra* thay vì bỏ.
3. **Ba công cụ trả lời ba câu hỏi khác nhau** (khách vượt phần? hệ thống còn sức không? bên nhận chịu tốc độ nào?) và bổ sung cho nhau; cơ chế bảo vệ phải rẻ, không được bỏ health check, và nên đi cùng `Retry-After`.
:::
