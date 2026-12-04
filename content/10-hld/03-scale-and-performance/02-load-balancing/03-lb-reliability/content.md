---
lesson: hld/scale-and-performance/load-balancing/lb-reliability
---

# Cân bằng tải đáng tin cậy: health check, HA và đa vùng

Hai bài trước giả định mọi server mà load balancer (LB) chọn đều đang chạy tốt, và bản thân LB không bao giờ hỏng. Bài này bỏ cả hai giả định. Câu hỏi thiết kế: **làm sao để tầng cân bằng tải không trở thành điểm lỗi đơn — khi một server hỏng, khi chính LB hỏng, và khi cả một vùng hỏng** — và mỗi lớp bảo vệ đổi lấy điều gì.

:::scenario
Cửa hàng online (**giả định**) chạy 3 server sau một LB, khoảng **900 request/giây**. Tuần khuyến mãi có ba sự cố:

1. **Thứ Ba 20:03** — Server 2 bị treo: vẫn nhận kết nối nhưng không trả lời. LB vẫn gửi 1/3 request (**300 request/giây**) tới nó, mỗi request chờ 30 giây rồi lỗi. On-call chỉ được báo sau **12 phút** và gỡ server thủ công.
2. **Thứ Năm** — triển khai bản mới bằng cách khởi động lại từng server; khách đang thanh toán bị đứt giữa chừng.
3. **Sáng Chủ nhật** — LB, vốn là **một máy duy nhất**, tự khởi động lại để vá; cả site sập 4 phút dù cả 3 server vẫn khoẻ.

Ba sự cố nằm ở ba tầng khác nhau — server, cách rút server, và chính LB — mà không sự cố nào có cơ chế tự xử lý.
:::

:::problem
Hãy thử ba cách mà đội sẽ nghĩ tới đầu tiên.

1. **Chờ khách báo rồi gỡ server bằng tay.** 12 phút × 300 request/giây = **216.000** request lỗi — hỏng vì **phát hiện chậm**.
2. **Để client tự thử lại khi lỗi.** Vẫn 1/3 lần trúng server chết, mỗi lần thêm 30 giây chờ, và mỗi lần thử lại sinh thêm tải — hỏng vì **che lỗi và tăng tải**.
3. **Thêm một LB thứ hai cạnh LB cũ.** Nhưng khách chỉ biết một địa chỉ — vậy *ai chọn* LB nào cho khách? — hỏng vì **chỉ đẩy câu hỏi lên một tầng**.

Câu hỏi thật sự: **làm sao phát hiện hỏng tự động, rút server mà không cắt khách, giữ LB khỏi là điểm lỗi đơn, và dẫn khách sang vùng khác khi cả vùng hỏng?**
:::

:::analogy
Hãy nghĩ LB là **tổng đài điều phối taxi**.

Tổng đài gọi hỏi từng xe định kỳ "còn chạy không?" (health check). Xe cần bảo dưỡng thì tổng đài ngừng giao chuyến mới nhưng để xe chở nốt khách đang ngồi (draining). Nếu cả hãng chỉ có một nhân viên tổng đài, nhân viên ốm là hãng đứng (điểm lỗi đơn), nên phải có hai người trực (HA). Có nhiều thành phố thì cần điều phối ở cấp vùng để chuyển khách sang thành phố khác khi một nơi mất điện (global).

**Chỗ phép ví dụ sai:** (a) tài xế biết tự nói "tôi hỏng", còn server treo thì im lặng — LB phải tự phát hiện; (b) hai nhân viên tổng đài có thể cùng giao một chuyến cho hai xe vì mất liên lạc nhau (split-brain); (c) tổng đài hai thành phố không đưa xe sang nhau được — dữ liệu của vùng này chưa chắc có ở vùng kia.
:::

:::terms
- **Health check** — LB tự kiểm tra server còn phục vụ được không, và chỉ gửi request cho server khoẻ.
- **Unhealthy / healthy threshold** — số lần kiểm tra thất bại liên tiếp để gỡ server (unhealthy), và số lần thành công liên tiếp để nhận server trở lại (healthy).
- **Connection draining** — khi rút một server có chủ ý, LB ngừng gửi request *mới* nhưng cho request đang dở chạy xong (trong một thời hạn) rồi mới tắt.
- **Single point of failure (SPOF, điểm lỗi đơn)** — thành phần mà nó hỏng thì cả hệ thống hỏng, dù mọi thứ khác đều tốt.
- **HA (high availability, tính sẵn sàng cao)** — thiết kế để hệ thống vẫn chạy khi một thành phần hỏng, thường bằng cách có nhiều bản của thành phần đó.
- **Heartbeat** — tín hiệu "tôi còn sống" mà một nút gửi định kỳ cho nút kia; im lặng đủ lâu nghĩa là nút đó coi như đã chết.
- **Virtual IP (VIP)** — địa chỉ IP không gắn với một máy cố định: nó thuộc về LB nào đang ở trạng thái "active"; khách luôn kết nối tới VIP.
:::

## Tầng 1: server hỏng — health check

Một health check có bốn tham số: **interval** (chu kỳ giữa hai lần kiểm), **timeout** (chờ tối đa mỗi lần), **unhealthy threshold** và **healthy threshold**. Có hai kiểu:

- **Chủ động (active):** LB tự gửi thăm dò định kỳ (ví dụ `GET /healthz` mỗi 5 giây). Thất bại nếu hết timeout hoặc mã trả về không phải thành công.
- **Thụ động (passive):** LB quan sát *request thật*; nếu một server liên tiếp lỗi hoặc timeout thì tạm loại nó. Không tốn thăm dò, nhưng khách thật chịu lỗi đầu tiên (request thật có thể phải chờ hết timeout của chính nó, nên không nhất thiết nhanh hơn), và server không có traffic thì không bị phát hiện.

Hai kiểu bổ sung nhau, và thường dùng cùng nhau. Hãy xem thời gian phát hiện bằng số.

:::figure{id="fig-probe" kind="sequence" caption="Server treo bị phát hiện sau ba lần thăm dò thất bại liên tiếp: thời gian phát hiện tối đa bằng chu kỳ nhân ngưỡng cộng timeout"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant LB
  participant S2 as Server2
  Note over LB,S2: lúc 0 s thăm dò còn thành công, sau đó server treo
  LB->>S2: thăm dò lúc 5 s
  S2--xLB: không trả lời, hết timeout 2 s
  LB->>S2: thăm dò lúc 10 s
  S2--xLB: không trả lời
  LB->>S2: thăm dò lúc 15 s
  S2--xLB: lần thứ 3 thất bại
  Note over LB: lúc 17 s đánh dấu unhealthy, ngừng gửi request
```
:::

:::example{id="ex-detect"}
**Giả định:** chu kỳ **5 giây**, timeout **2 giây**, unhealthy threshold **3**, healthy threshold **5**. Server treo ngay sau một lần thăm dò thành công. Ba lần thăm dò kế tiếp (5 s, 10 s, 15 s) đều thất bại; lần thứ ba có kết quả lúc 15 + 2 = 17 giây thì server bị gỡ.

`thời gian phát hiện tối đa ≈ chu kỳ × ngưỡng + timeout = 5 × 3 + 2 = 17 giây`

Số request lỗi: 300 request/giây × 17 giây = **5.100**, so với **216.000** khi gỡ bằng tay (12 phút = 720 giây × 300). Giảm hơn 40 lần.

Với server tắt hẳn (từ chối kết nối), thăm dò lỗi ngay nên phát hiện nhanh hơn; 17 giây là cận trên cho server *treo*.

Nhận lại thì nên *chậm hơn* gỡ ra: với healthy threshold 5, server hồi phục cần 5 × 5 = 25 giây thăm dò thành công mới được nhận lại. Lý do: server vừa sống lại thường chưa ổn định, và nếu nhận lại quá sớm nó dễ bị gỡ rồi nhận lại liên tục (hiện tượng **flapping**).
:::

:::checkpoint{id="cp-detect" objective="1"}
**Câu hỏi.** Health check có chu kỳ 10 giây, timeout 3 giây, unhealthy threshold 2. Hệ thống có 4 server, tải 800 request/giây chia đều. (a) Thời gian phát hiện tối đa là bao lâu? (b) Một server treo gây bao nhiêu request lỗi trước khi bị gỡ? (c) Nếu giảm chu kỳ xuống 5 giây (timeout vẫn 3 giây) thì đổi lại điều gì?

**Đáp án.** (a) 10 × 2 + 3 = **23 giây**. (b) Mỗi server nhận 800 / 4 = 200 request/giây, nên 200 × 23 = **4.600** request lỗi. (c) Chu kỳ 5 giây cho 5 × 2 + 3 = 13 giây, tức 200 × 13 = 2.600 request lỗi, nhưng đổi lại tải thăm dò tăng gấp đôi (10 / 5) và nguy cơ **gỡ nhầm** cao hơn khi server chỉ chậm thoáng qua.
:::

### Độ sâu của health check

Kiểm tra *cái gì* cũng quan trọng không kém kiểm tra *bao nhiêu lần*.

| Mức | Kiểm tra gì | Bắt được | Bỏ sót / rủi ro |
|---|---|---|---|
| **TCP** | cổng có mở được không | tiến trình đã chết | server treo vẫn có thể mở cổng: hệ điều hành vẫn hoàn tất bắt tay TCP cho tới khi hàng đợi chờ nhận kết nối (accept queue) đầy (suy luận từ cách hoạt động của TCP) |
| **HTTP nông** | `GET /healthz` trả thành công nếu tiến trình sống và chạy được | treo, lỗi nội bộ | phụ thuộc bên ngoài (database) hỏng mà tiến trình vẫn sống |
| **HTTP sâu** | thêm kiểm tra database, cache, dịch vụ phụ thuộc | phụ thuộc hỏng | phụ thuộc *chung* chậm làm **mọi** server fail cùng lúc |

Mức sâu nghe an toàn hơn nhưng có một cái bẫy dây chuyền.

:::example{id="ex-deep"}
**Giả định:** LB *không* có chế độ fail-open (xem ngay dưới); 10 server, mỗi server có `/healthz` kiểm tra bằng một truy vấn database (timeout 2 giây); health check dùng lại tham số của ví dụ trước (chu kỳ 5 giây, ngưỡng gỡ 3, ngưỡng nhận lại 5). Database quá tải, mỗi truy vấn mất 5 giây.

Cả 10 server đều **fail** health check; sau khoảng 17 giây LB coi **10/10 server unhealthy** và không còn nơi nào để gửi request — **100% request lỗi**, trong khi các server vẫn có thể phục vụ trang tĩnh và dữ liệu đã cache. Khi database hồi phục, 10 server cùng quay lại sau 25 giây và cùng dồn tải vào database vừa tỉnh.

Health check sâu biến một sự cố **một phần** (database chậm) thành một sự cố **toàn phần** (không có server nào nhận request).
:::

Hai cách giảm lỗi dây chuyền, và một thói quen chung:

1. Dùng health check **nông** để quyết định gỡ server; kiểm tra phụ thuộc chỉ để cảnh báo hoặc ở một điểm cuối riêng.
2. **Fail-open (chế độ hoảng loạn):** khi tỉ lệ server khoẻ xuống dưới một ngưỡng, LB bỏ qua trạng thái health và gửi request tới *tất cả* server thay vì không gửi gì — chấp nhận lỗi một phần hơn sập hoàn toàn. Cái giá: trong lúc fail-open, request cũng bị gửi tới cả server chết thật. Ví dụ Envoy có *panic threshold* mặc định 50%; AWS ALB mặc định chỉ fail-open khi không còn target nào khoẻ, và ngưỡng theo phần trăm phải tự cấu hình. Tên và mặc định khác nhau tuỳ LB.
3. **Thói quen chung — ngưỡng bất đối xứng (chống flapping, không phải chống gỡ cả cụm):** gỡ nhanh (ngưỡng thấp), nhận lại chậm (ngưỡng cao) để tránh flapping. Đây là mẫu thiết kế, không phải mặc định chung: ALB mặc định gỡ sau 2 lần lỗi và nhận lại sau 5 lần thành công, còn mặc định của HAProxy thì ngược lại (nhận lại sau 2, gỡ sau 3) — hãy tự đặt cho phù hợp.

:::checkpoint{id="cp-deep" objective="2"}
**Câu hỏi.** Điểm cuối `/healthz` của 8 server đều kiểm tra database. Database quá tải, mỗi truy vấn mất 5 giây trong khi timeout health check là 2 giây. Chuyện gì xảy ra với LB? Nêu hai cách giảm.

**Đáp án.** Cả 8 server fail health check nên LB gỡ cả 8 — không còn server nào nhận request, **100% lỗi**, dù server vẫn sống và có thể phục vụ phần không cần database; khi database hồi phục còn bị dồn tải. Cách giảm: (1) health check nông để quyết định gỡ, kiểm tra phụ thuộc tách riêng để cảnh báo; (2) fail-open khi tỉ lệ server khoẻ dưới ngưỡng. (Ngưỡng bất đối xứng giúp thêm cho flapping nhưng không sửa được lỗi dây chuyền này.)
:::

## Rút server mà không cắt khách: connection draining

Health check xử lý server *hỏng*. Còn khi ta *chủ động* rút server — triển khai bản mới, giảm số server, bảo trì — thì server vẫn khoẻ và đang giữ những request dở dang. Tắt ngay là cắt chúng. **Connection draining** (một số hệ thống gọi là deregistration delay) làm khác:

:::steps
**Quy trình rút một server có chủ ý:**

1. **Đánh dấu draining:** LB ngừng gửi request và kết nối **mới** tới server (cách xử lý request mới trên kết nối keep-alive đang mở tuỳ LB).
2. **Chờ** các request đang xử lý hoàn tất, tối đa đến một **thời hạn** (drain timeout).
3. Khi số request đang xử lý về 0 (hoặc hết thời hạn), mới **tắt** hoặc triển khai bản mới.
4. Khởi động bản mới; chỉ khi health check thành công đủ ngưỡng thì LB mới **nhận lại** nó.

**Thứ tự là cốt lõi:** gỡ khỏi LB *trước*, tắt *sau*. Nếu tắt trước, LB còn gửi request tới server đã chết cho đến khi health check kịp phát hiện.
:::

:::example{id="ex-drain"}
**Giả định:** 10 server, 1.000 request/giây (mỗi server 100 request/giây), mỗi request xử lý trung bình **0,2 giây**; health check như ví dụ trước (phát hiện tối đa 17 giây, nhận lại sau 25 giây). Số request đang dở trên một server ≈ tốc độ đến × thời gian xử lý = 100 × 0,2 = **20**.

| Cách rút từng server | Request lỗi mỗi lần | Cả đợt 10 server |
|---|---|---|
| **Tắt thẳng**, để health check tự phát hiện | ≈ 20 request bị cắt + 100 req/s × 17 s = 1.700 request gửi tới server đã tắt ≈ **1.720** | ≈ **17.200** |
| **Draining**, thời hạn 30 giây | ≈ 0 (trừ request kéo dài quá 30 giây) | ≈ 0 |

Cái giá của draining là **thời gian**: nếu mỗi server cần drain tối đa 30 giây, khởi động 60 giây và chờ health check nhận lại 25 giây, rút lần lượt từng server mất tối đa 10 × (30 + 60 + 25) = 1.150 giây (gần 19 phút), và trong lúc đó sức chứa là 9/10 = 90%.
:::

Với kết nối sống rất lâu (ví dụ WebSocket), thời hạn draining sẽ cắt chúng; client cần tự kết nối lại, và nên chờ một khoảng *ngẫu nhiên* để hàng nghìn client không cùng kết nối lại một lúc.

:::checkpoint{id="cp-drain" objective="3"}
**Câu hỏi.** Một đội triển khai bằng cách tắt server trước, rồi mới gỡ nó khỏi LB. Họ có health check chu kỳ 5 giây, timeout 2 giây, ngưỡng 3, mỗi server nhận 100 request/giây và mỗi request xử lý 0,2 giây. Vì sao khách vẫn thấy lỗi? Ước lượng số lỗi mỗi lần và nêu thứ tự đúng.

**Đáp án.** Sau khi server tắt, LB vẫn gửi request tới nó cho đến khi health check gỡ (tối đa 17 giây): 100 × 17 = 1.700 request gửi tới server đã tắt, cộng khoảng 100 × 0,2 = 20 request đang dở bị cắt: **≈ 1.720** request lỗi mỗi lần. Thứ tự đúng: **drain** (ngừng gửi mới) → chờ request dở hoàn tất hoặc hết thời hạn → tắt → khởi động bản mới → chờ health check thành công đủ ngưỡng → nhận lại. Health check chỉ là lưới an toàn cho server *hỏng bất ngờ*, không thay thế được việc báo trước cho LB.
:::

## Tầng 2: chính LB hỏng — HA

Sự cố thứ ba cho thấy LB là một **SPOF**: server nào cũng khoẻ mà một LB chết là cả site sập. Cách chung là có **hai hoặc nhiều LB**, nhưng như đã thấy ở phần vấn đề, nó đặt ra câu hỏi *ai chọn LB nào cho khách*. Có hai cách trả lời, cùng một bố cục để so sánh. (HA là viết tắt của *high availability*.)

:::figure{id="fig-ha-ap" kind="architecture" caption="Active-passive: hai LB dùng chung một VIP; chỉ LB active đang giữ VIP và nhận traffic, LB passive theo dõi bằng heartbeat và nhận VIP khi active im lặng"}
```mermaid {scale: 0.8}
flowchart LR
  K[Khách tới VIP] --> A["LB-A active (đang giữ VIP)"]
  K -. "khi A chết, VIP chuyển sang B" .-> B["LB-B passive"]
  A -. heartbeat .- B
  A --> S1[Server 1]
  A --> S2[Server 2]
  B -.-> S1
  B -.-> S2
```
:::

:::figure{id="fig-ha-aa" kind="architecture" caption="Active-active: nhiều LB cùng nhận traffic, nhờ một lớp phân phối ở phía trên (DNS trả nhiều IP, hoặc router chia luồng)"}
```mermaid {scale: 0.8}
flowchart LR
  K[Khách] --> D["Lớp phân phối: DNS hoặc router"]
  D --> A[LB-A]
  D --> B[LB-B]
  A --> S1[Server 1]
  A --> S2[Server 2]
  B --> S1
  B --> S2
```
:::

Đọc hai hình. Ở **active-passive**, VIP không phải một thiết bị riêng mà là một địa chỉ IP *gắn vào card mạng của máy đang active*; khách luôn kết nối tới địa chỉ đó. LB-B theo dõi A bằng heartbeat; khi A im lặng đủ lâu, B gắn địa chỉ đó vào card mạng của mình và báo cho mạng biết — đó là *failover*, khoảng 3–4 giây với tham số mặc định của **VRRP** (giao thức chuẩn cho việc này; Keepalived là phần mềm phổ biến cài nó). Vì B không có bảng kết nối của A, các kết nối đang mở lúc đó bị cắt.

Ở **active-active**, không có LB nào "nằm chờ": cả hai đều chia tải, nhưng cần một lớp ở phía trên chia khách cho chúng — câu hỏi "ai chọn" lặp lại và được đẩy lên một tầng. Lớp đó có thể là DNS trả nhiều địa chỉ IP, hoặc một router chia luồng theo băm của địa chỉ và cổng (kỹ thuật tên **ECMP**). Mất một LB thì kết nối đi qua nó bị cắt; thêm hoặc bớt LB còn có thể làm router băm lại và chuyển một số kết nối đang mở sang LB khác, cũng làm chúng đứt. Mỗi LB giữ bảng kết nối và số đếm riêng, không biết gì về LB còn lại.

Với dịch vụ cloud, LB do nhà cung cấp quản lý thường đã làm việc này với nhiều nút đặt ở nhiều **vùng khả dụng** (availability zone, AZ: các trung tâm dữ liệu tách biệt trong cùng một khu vực địa lý) — nên dùng thay vì tự dựng, trừ khi có lý do.

:::example{id="ex-ha"}
**Giả định:** một LB có độ sẵn sàng **99,9%** → không sẵn sàng 0,1% × 8.760 giờ = **8,76 giờ/năm**.

Hai LB *độc lập*, chỉ cần một cái chạy là đủ: không sẵn sàng khi cả hai cùng hỏng, xác suất 0,001 × 0,001 = 10⁻⁶ → 10⁻⁶ × 8.760 giờ ≈ 0,00876 giờ ≈ **32 giây/năm**.

Đây là con số **lý tưởng**: nó giả định hai LB hỏng độc lập và failover tức thì. Thực tế thấp hơn, vì hai LB thường chạy cùng cấu hình, cùng phiên bản, đôi khi cùng một rack (hỏng tương quan), và mỗi lần failover mất vài giây. Toán đầy đủ ở bài `availability-math`.
:::

Hai điều cần cẩn thận:

- **Split-brain.** Nếu đường heartbeat đứt do *mạng* (không phải A chết), B tưởng A đã chết và cũng nhận VIP: cả hai cùng trả lời cho một địa chỉ, khách chập chờn. Giảm bằng heartbeat qua nhiều đường, quy tắc ưu tiên rõ ràng, hoặc cơ chế "fencing" (một nút bị ngắt nguồn hoặc loại khỏi mạng qua một đường điều khiển riêng, không đi qua đường đã đứt) — đây là các kỹ thuật phổ biến trong vận hành chứ chưa được trích từ một nguồn riêng. Giải pháp chặt chẽ dựa vào đồng thuận, học ở bài `consensus-raft`.
- **Lỗi cấu hình chung.** HA bảo vệ khỏi hỏng *một nút*, không bảo vệ khỏi lỗi *dùng chung*: đẩy một cấu hình sai tới cả hai LB thì cả hai cùng hỏng. Giảm bằng triển khai dần (một LB trước), kiểm tra cấu hình trước khi áp dụng, và rollback nhanh.

:::compare
| Tiêu chí | Active-passive | Active-active |
|---|---|---|
| Ai nhận traffic | một LB (active) | tất cả LB |
| Máy dự phòng | nhàn rỗi | đều làm việc |
| Khi một LB chết | failover vài giây; kết nối đang mở bị cắt (nút dự phòng không có bảng kết nối) | các LB còn lại gánh tiếp; kết nối đi qua nút chết bị cắt, và một số kết nối khác có thể bị đổi chỗ khi router chia lại luồng |
| Dung lượng | một LB đủ cho cả tải | N LB, còn đủ khi mất một |
| Độ phức tạp | thấp (VIP + heartbeat) | cao hơn (cần lớp phân phối phía trên) |
| Rủi ro riêng | split-brain | lớp phân phối ở trên thành điểm cần bảo vệ; mỗi LB giữ bảng kết nối/số đếm riêng, không chia sẻ |
:::

:::checkpoint{id="cp-ha" objective="4"}
**Câu hỏi.** Chọn active-passive hay active-active cho: (a) LB nội bộ của một dịch vụ nhỏ, ngân sách hạn chế; (b) LB công khai chịu 100.000 request/giây, không chấp nhận giảm công suất khi mất một nút. Nêu một rủi ro bạn vẫn còn phải xử lý trong mỗi trường hợp.

**Đáp án.** (a) **Active-passive** (VIP + hai máy): đơn giản, rẻ; chấp nhận một máy nhàn rỗi và kết nối đang mở bị cắt khi failover; rủi ro còn lại: split-brain nếu heartbeat đứt. (b) **Active-active với dự phòng N+1**: ví dụ 3 nút, mỗi nút chịu được 50.000 request/giây (tổng 150.000); mất một nút còn 100.000 — vừa đủ, nên 4 nút để có dư. Rủi ro còn lại: lớp phân phối phía trên (DNS hoặc router) và lỗi cấu hình chung làm cả các nút cùng hỏng.
:::

## Tầng 3: cả vùng hỏng — global load balancing

Giờ cửa hàng có người dùng ở nhiều nơi và chạy ở hai **vùng** (region: một khu vực địa lý gồm nhiều trung tâm dữ liệu; ví dụ Singapore và Frankfurt — **giả định**). Hai mục tiêu: đưa khách tới vùng *gần và khoẻ*, và khi một vùng chết thì chuyển khách sang vùng kia. Đó là **Global Load Balancing (còn gọi GSLB, global server load balancing)**: phân phối traffic *giữa các vùng* theo vị trí khách, sức khoẻ vùng và trọng số. Hai cơ chế phổ biến là DNS-based load balancing và anycast.

### DNS-based: chọn vùng bằng câu trả lời DNS

Máy chủ DNS có kiểm tra sức khoẻ trả **địa chỉ IP khác nhau** tuỳ khách ở đâu (geo hoặc latency-based), tuỳ vùng nào đang khoẻ, hoặc theo trọng số.

:::figure{id="fig-dns-flow" kind="sequence" caption="DNS-based: máy chủ DNS trả IP của vùng gần và khoẻ; câu trả lời được cache theo TTL nên việc đổi vùng không tức thì"}
```mermaid {scale: 0.7}
sequenceDiagram
  participant K as Khách
  participant R as Resolver
  participant G as DNS có health check
  participant V as Vùng Singapore
  K->>R: shop.example là IP nào?
  R->>G: hỏi (nếu chưa có trong cache)
  Note over G: Singapore khoẻ và gần khách
  G-->>R: IP Singapore, TTL 60 s
  R-->>K: IP Singapore
  K->>V: kết nối tới vùng
```
:::

Đọc hình: **TTL** (time to live) là thời gian resolver được phép giữ câu trả lời. Trong TTL đó, khách tiếp tục đi tới IP cũ dù vùng đã chết — nên failover bị chặn bởi TTL.

:::example{id="ex-ttl"}
**Giả định:** vùng chết, health check ở tầng DNS phát hiện sau **15 giây** (tham số riêng của dịch vụ DNS, không liên quan ví dụ 17 giây ở trên). Resolver tuân thủ TTL.

| TTL | Thời gian tối đa khách còn bị gửi vào vùng chết | Số truy vấn DNS (so với TTL 300 s) |
|---|---|---|
| 300 s | 15 + 300 = **315 s** (≈ 5 phút 15 giây) | 1× |
| 60 s | 15 + 60 = **75 s** | 5× |
| 30 s | 15 + 30 = **45 s** | 10× |

TTL ngắn thì failover nhanh nhưng mỗi resolver hỏi lại DNS thường xuyên hơn (300 / 30 = 10 lần), tăng tải DNS và độ trễ tra cứu. Và đây là mức **tối đa lý tưởng**: một tỉ lệ nhỏ resolver (vài phần trăm trong các đo lường đã công bố) và một số ứng dụng giữ câu trả lời lâu hơn TTL, nên thực tế có thể chậm hơn.
:::

DNS còn một giới hạn: nó thấy địa chỉ của **resolver**, không hẳn của khách, nên "vị trí khách" chỉ là ước lượng (một số cơ chế mở rộng giúp cải thiện nhưng không phải lúc nào cũng có).

### Anycast: chọn vùng bằng định tuyến mạng

Với **anycast**, nhiều vùng cùng quảng bá **một địa chỉ IP duy nhất** vào mạng Internet. **BGP** là giao thức các nhà mạng dùng để báo cho nhau "địa chỉ IP này đi qua tôi"; *quảng bá (announce)* là báo như vậy, *thu hồi (withdraw)* là rút lại. Mạng tự đưa gói của khách tới vùng "gần nhất" theo tính toán định tuyến (gần về đường mạng, không hẳn gần về địa lý).

:::figure{id="fig-anycast" kind="architecture" caption="Anycast: hai vùng cùng quảng bá một địa chỉ IP, mạng đưa mỗi khách tới vùng gần nhất; khi Singapore ngừng quảng bá, khách châu Á tự chuyển sang Frankfurt"}
```mermaid {scale: 0.8}
flowchart LR
  KA["Khách châu Á"] -->|"vùng gần nhất"| SG["Singapore: quảng bá 203.0.113.10"]
  KE["Khách châu Âu"] -->|"vùng gần nhất"| FR["Frankfurt: quảng bá 203.0.113.10"]
  KA -. "nếu Singapore ngừng quảng bá" .-> FR
```
:::

Đọc hình: cả hai vùng dùng *cùng* địa chỉ `203.0.113.10` (địa chỉ minh hoạ), nên khách không cần biết có hai vùng. Đường liền là khi cả hai vùng khoẻ; đường đứt là khi Singapore mất quảng bá. Quảng bá biến mất khi hệ thống chủ động thu hồi (vùng còn sống nhưng dịch vụ hỏng), hoặc khi nhà mạng láng giềng phát hiện phiên BGP với vùng đã đứt (vùng mất điện hay mất mạng) và gỡ đường đó; mạng cần một lúc để *hội tụ* sang đường mới. Vì không dính cache DNS, thời gian đổi vùng chỉ phụ thuộc quá trình này và dao động rộng (một nghiên cứu cũ ghi trung bình khoảng 3 phút, có trường hợp tới 15 phút).

Cái giá: (1) **kết nối TCP đang mở có thể gãy** nếu đường đi đổi giữa chừng (trên thực tế hiếm, nhưng có thể), nên anycast hợp với kết nối ngắn (truy vấn DNS, HTTP ngắn, CDN) hơn kết nối rất dài; (2) **khó kiểm soát** chính xác khách nào vào vùng nào; (3) cần hạ tầng địa chỉ và BGP, thường dùng qua nhà cung cấp CDN hoặc cloud.

:::figure{id="fig-gslb-cmp" kind="table" caption="DNS-based chọn vùng bằng câu trả lời DNS (kiểm soát cao, chậm theo TTL); anycast chọn bằng định tuyến mạng (không dính cache DNS, ít kiểm soát, rủi ro với kết nối dài)"}
| Tiêu chí | DNS-based | Anycast |
|---|---|---|
| Cách chọn vùng | trả IP khác nhau theo vị trí, sức khoẻ, trọng số | một IP được quảng bá từ nhiều vùng; mạng định tuyến tới vùng gần nhất |
| Failover chậm vì | cache DNS: ≈ phát hiện + TTL (và resolver không tuân thủ) | định tuyến hội tụ (BGP): không dính TTL, nhưng thời gian biến thiên rộng tuỳ mạng (nghiên cứu cũ: trung bình khoảng 3 phút, có khi tới 15 phút) |
| Kiểm soát | cao (theo tải, trọng số, chính sách) | thấp (do định tuyến mạng quyết) |
| Kết nối đang mở khi đổi vùng | giữ nguyên (đã có IP cụ thể) | có thể gãy nếu đường đổi giữa chừng |
| Cần | nhà cung cấp DNS có GSLB | địa chỉ IP, BGP (thường qua CDN hoặc cloud) |
| Hợp với | cần kiểm soát; kết nối dài | kết nối ngắn (DNS, HTTP ngắn, CDN) |
:::

Trên thực tế hai cách này hay được dùng *cùng nhau* (ví dụ anycast cho chính máy chủ DNS và lớp biên, DNS-based để chọn vùng ứng dụng).

Còn một điều quyết định trước khi dựa vào global LB để chịu mất vùng: **vùng còn lại có đủ sức không**.

:::example{id="ex-capacity"}
**Giả định:** hai vùng, mỗi vùng chịu được **10.000 request/giây**; tổng tải **12.000** nên mỗi vùng chạy 6.000 (60%).

Mất một vùng, vùng còn lại phải gánh **12.000 > 10.000** → quá tải ở **120%**, lỗi dây chuyền ngay cả khi GSLB làm đúng việc của nó.

Để chịu được mất một trong hai vùng, tải tổng phải ≤ sức một vùng, tức mỗi vùng chỉ nên chạy **≤ 50%**. Với ba vùng, mất một thì hai vùng còn lại gánh nhau: mỗi vùng ≤ 2/3 ≈ 67%. Cái giá là trả tiền cho dung lượng nhàn rỗi — hoặc chấp nhận suy giảm có chủ ý (tắt tính năng phụ), học ở bài `failover-and-regions`.
:::

:::checkpoint{id="cp-global" objective="5"}
**Câu hỏi.** DNS-based GSLB với TTL 300 giây; health check phát hiện vùng chết sau 15 giây. (a) Ước lượng thời gian tối đa khách còn bị gửi vào vùng chết (resolver tuân thủ TTL). (b) Muốn dưới 1 phút thì làm gì, và đổi lại gì? (c) Vì sao global LB không đủ để chịu mất vùng?

**Đáp án.** (a) 15 + 300 = **315 giây** (≈ 5 phút 15 giây). (b) Giảm TTL xuống 30 giây → 45 giây (đổi lại truy vấn DNS tăng 10 lần và phụ thuộc DNS nhiều hơn), hoặc dùng anycast (đổi lại kiểm soát kém hơn và rủi ro với kết nối dài); resolver không tuân thủ TTL vẫn có thể chậm hơn. (c) Vì GSLB chỉ lái traffic: vùng còn lại phải **đủ sức** (mỗi vùng ≤ 50% với hai vùng) và phải **có dữ liệu** (sao chép dữ liệu giữa vùng, học ở module Database Scaling).
:::

## So sánh và đánh đổi

:::tradeoff
**Phát hiện nhanh ↔ báo động nhầm.** Chu kỳ ngắn và ngưỡng thấp gỡ server hỏng nhanh, nhưng tăng tải thăm dò và nguy cơ gỡ nhầm server chỉ chậm thoáng qua (flapping). Gỡ nhanh, nhận chậm là một điểm cân bằng thường được khuyên dùng.

**Health check sâu ↔ lỗi dây chuyền.** Càng kiểm nhiều phụ thuộc, càng thấy nhiều hỏng thật — và càng dễ gỡ cả cụm khi một phụ thuộc chung chậm. Fail-open đổi lỗi *toàn phần* lấy lỗi *một phần*.

**Draining dài ↔ triển khai chậm.** Thời hạn dài bảo vệ request dài nhưng kéo dài thời gian rút và triển khai.

**Active-passive ↔ active-active.** Đơn giản, một máy nhàn rỗi, failover có cắt kết nối ↔ tận dụng mọi máy, mất một nút ít đau, nhưng phức tạp và cần lớp phân phối phía trên.

**TTL ngắn ↔ tải DNS.** Failover nhanh hơn, đổi lấy nhiều truy vấn DNS hơn. **Dung lượng nhàn rỗi ↔ chi phí:** chịu mất một trong hai vùng nghĩa là mỗi vùng ≤ 50%.
:::

## Chọn thế nào

:::decision
Đây là các lớp bảo vệ **độc lập**, đi từ tầng thấp lên tầng cao; hệ thống thật có thể cần cả năm. Với mỗi tầng, hỏi:

| # | Vấn đề | Dùng |
|---|---|---|
| 1 | Server hỏng bất ngờ phải được loại tự động? | **Health check** chủ động (HTTP nông) + thụ động; **fail-open** khi tỉ lệ khoẻ thấp; ngưỡng gỡ nhanh, nhận chậm |
| 2 | Rút server có chủ ý (triển khai, giảm số server, bảo trì)? | **Connection draining**: gỡ khỏi LB trước, tắt sau |
| 3 | LB là điểm lỗi đơn và tải vừa phải? | LB **do cloud quản lý** (nhiều nút), hoặc cặp **active-passive** + VIP |
| 4 | LB cần công suất lớn, hoặc không chấp nhận giảm công suất khi mất một nút? | **Active-active** với dự phòng N+1 (kết nối đi qua nút chết vẫn bị cắt) |
| 5 | Khách ở nhiều nơi, hoặc phải chịu mất vùng? | **Global LB**: DNS-based khi cần kiểm soát; anycast khi kết nối ngắn và muốn không phụ thuộc cache DNS; kèm sao chép dữ liệu và dung lượng đủ |

Nếu một vùng đủ và chấp nhận downtime khi mất vùng, **đừng** thêm global LB — nó thêm phức tạp và chi phí cho một nhu cầu bạn không có. Đây là công cụ chọn, không phải luật.
:::

## Nếu các lớp bảo vệ hỏng thì sao

:::failure
Mỗi tầng có cách phát hiện, hành động, và thời gian mất riêng:

| Tầng | Điều hỏng | Phát hiện bởi | Hành động | Thời gian mất (đại lượng) |
|---|---|---|---|---|
| Server | treo, lỗi nội bộ | health check | gỡ khỏi nhóm | chu kỳ × ngưỡng + timeout (17 s trong ví dụ) |
| Server (có chủ ý) | triển khai, giảm số server | người vận hành | draining | ≈ 0 nếu dùng đúng thứ tự |
| Nút LB | máy LB chết | heartbeat (VIP) hoặc health check của lớp phía trên | failover VIP / rút khỏi lớp phân phối | vài giây (VIP) hoặc theo TTL (DNS) |
| LB (toàn bộ) | cấu hình chung sai, phần mềm lỗi | giám sát tỉ lệ lỗi | rollback; triển khai dần từ trước | tuỳ tốc độ rollback; HA không cứu được |
| Vùng | mất điện, mạng | health check toàn cục | GSLB đổi vùng | phát hiện + TTL (DNS) hoặc hội tụ BGP (anycast) |
| Nhà cung cấp DNS | DNS lỗi | giám sát ngoài | dùng nhiều nhà cung cấp DNS | nếu chỉ có một: mọi thứ phía sau không với tới được |

Ba cách hỏng đặc biệt cần nhớ: health check sâu **gỡ cả cụm** (dùng nông + fail-open); **split-brain** ở active-passive (heartbeat nhiều đường, fencing); và **vùng còn lại quá tải** khi mất một vùng (mỗi vùng ≤ 50% nếu có hai vùng). Không có lớp nào làm *mọi thứ* hết điểm lỗi đơn — chỉ đẩy nó lên tầng cao hơn, nên hãy hỏi đến khi tầng trên cùng không còn điểm lỗi đơn mà bạn không chấp nhận.
:::

:::interactive{id="calc-health-check" kind="calculator"}
**Mục đích:** để học viên tự đổi tham số health check và *thấy* thời gian phát hiện, số request lỗi và rủi ro flapping thay đổi thế nào.

**Đầu vào:** chu kỳ thăm dò (giây); timeout (giây); unhealthy threshold; healthy threshold; tải mỗi server (request/giây); số LB cùng thăm dò; thời gian một người gỡ bằng tay (phút, để so sánh).

**Đầu ra:** thời gian phát hiện tối đa; số request lỗi trước khi gỡ; thời gian cần để nhận lại một server hồi phục; tải thăm dò mỗi server (thăm dò/giây); gợi ý "nên đặt healthy threshold lớn hơn unhealthy threshold để tránh flapping" khi ngược lại (chỉ là gợi ý, không phải luật); tỉ lệ giảm lỗi so với gỡ bằng tay.

**Công thức:** `phát_hiện = chu_kỳ × unhealthy + timeout`; `request_lỗi = tải × phát_hiện`; `nhận_lại = chu_kỳ × healthy`; `tải_thăm_dò = số_LB / chu_kỳ` (mỗi LB thăm dò riêng); `giảm_lỗi = (tải × phút × 60) / request_lỗi`.
:::

## Quay lại ba sự cố

:::example{id="ex-back"}
Cửa hàng ở đầu bài (3 server, 900 request/giây), giờ với từng cơ chế (mọi số là **giả định**):

| Sự cố | Cơ chế | Kết quả |
|---|---|---|
| Server 2 treo | Health check chu kỳ 5 s, ngưỡng 3, timeout 2 s | ≤ 17 s; **5.100** request lỗi thay vì **216.000** |
| Triển khai cắt khách | Draining 30 s, gỡ khỏi LB trước khi tắt | ≈ 0 request bị cắt. Tắt thẳng thì mỗi server (300 request/giây) mất khoảng 300 × 17 + 300 × 0,2 = 5.100 + 60 ≈ 5.160 request (60 là số request đang dở, giả định xử lý 0,2 giây như ví dụ draining), cả đợt 3 server ≈ **15.480** |
| LB đơn tự khởi động lại | Cặp active-passive + VIP (hoặc LB cloud nhiều nút) | Failover vài giây thay vì sập 4 phút |
| **Cái giá** | Máy LB dự phòng; tải thăm dò và nguy cơ flapping; cấu hình phức tạp hơn | |

Nếu mở rộng ra hai vùng: thêm global LB, mỗi vùng chạy ≤ 50% sức chứa, và sao chép dữ liệu giữa vùng; chuyển vùng mất khoảng thời gian phát hiện cộng TTL (75 giây với TTL 60 giây). Cái giá thêm: trả tiền cho dung lượng nhàn rỗi.
:::

:::pitfall
- **"Health check càng sâu càng tốt."** Dễ tin vì kiểm tra nhiều thì biết nhiều. Nhưng khi một phụ thuộc chung chậm, mọi server cùng fail và LB gỡ cả cụm — 100% lỗi thay vì lỗi một phần.
- **"Có hai LB là hết điểm lỗi đơn."** Dễ tin vì "dự phòng". Nhưng ai chọn giữa hai LB (VIP, DNS)? Hai LB cùng cấu hình sai thì cùng hỏng; heartbeat đứt thì split-brain.
- **"Global LB nghĩa là hệ thống đã multi-region."** Dễ tin vì traffic đã chạy sang vùng khác. Nhưng LB chỉ lái traffic: vùng đích cần đủ sức (mỗi vùng ≤ 50% với hai vùng) và có dữ liệu của người dùng.
- **"TTL 60 giây nghĩa là failover trong 60 giây."** Dễ tin vì TTL là "thời gian sống". Nhưng cộng thêm thời gian phát hiện, và resolver có thể giữ lâu hơn TTL.
:::

:::takeaway
1. **Mỗi tầng hỏng cần cơ chế riêng**: health check cho server hỏng, draining cho rút server có chủ ý, HA cho chính LB, global LB cho cả vùng. Thời gian mất = thời gian phát hiện + thời gian chuyển.
2. **Health check phải đủ sâu để thấy hỏng nhưng không sâu đến mức gỡ cả cụm** (nông để quyết định gỡ, fail-open, gỡ nhanh nhận chậm); và luôn **gỡ khỏi LB trước, tắt server sau**.
3. **Mỗi lớp bảo vệ đẩy điểm lỗi đơn lên tầng trên** (VIP, DNS, anycast, dữ liệu, cấu hình chung) — hãy hỏi "ai theo dõi, ai chọn" đến khi tầng trên cùng chấp nhận được, và nhớ dung lượng phải đủ khi mất một đơn vị (mỗi vùng ≤ 50% nếu có hai vùng).
:::
