---
lesson: hld/scale-and-performance/rate-limiting/retry-discipline
---

# Phía client: retry thế nào để không gây retry storm

Ba bài trước nhìn từ phía server: đếm, đặt limiter, bỏ request khi quá tải. Bài này đứng ở phía **client**, nơi nhận 429 hoặc 503 hoặc timeout và phải quyết định: thử lại hay bỏ? Bài trả lời một câu hỏi thiết kế: khi request bị từ chối hoặc lỗi tạm thời, client nên chờ bao lâu rồi thử lại, và làm sao để hàng nghìn client thử lại không biến thành một đợt tấn công thứ hai lên server vừa gượng dậy.

:::scenario
Một API được **10.000 app di động** gọi (giả định). Lúc **12:00:00**, server khởi động lại và ngừng phục vụ **20 giây**; mọi kết nối đứt cùng một khoảnh khắc. Mỗi app được lập trình: "lỗi thì thử lại sau đúng 1 giây".

Server hồi phục lúc **12:00:20** với sức chứa **1.000 request/giây**. Nhưng cả 10.000 app đang thử lại *đồng bộ*, mỗi giây một lần. Giây đầu tiên sau khi server dậy, nó nhận **10.000 request**, gấp 10 lần sức chứa. Phần bị từ chối thử lại giây sau, và cứ thế.

Server vừa dậy đã bị dìm. Mỗi app đều "làm đúng": lỗi thì thử lại. Vậy sai ở đâu?
:::

:::problem
Hãy thử bốn cách mà ai cũng nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Không thử lại.** Một lỗi chớp nhoáng (mất kết nối 200 ms, server vừa chuyển nút) trở thành lỗi người dùng nhìn thấy. Nếu 1% request gặp lỗi tạm thời độc lập (giả định), 1% người dùng thấy lỗi; chỉ cần một lần thử lại, tỉ lệ còn khoảng 0,01% (0,01 × 0,01). Quá mong manh.
2. **Thử lại ngay lập tức, không giới hạn số lần.** Khi lỗi do quá tải, mỗi client biến một request thành hàng chục. Nếu mỗi lần lỗi trả về sau 50 ms (giả định) thì mỗi client gửi 20 request/giây; 10.000 client là 200.000 request/giây lên server chỉ chịu được 1.000. *Khuếch đại*.
3. **Thử lại sau khoảng cố định 1 giây.** Tải thấp hơn, nhưng mọi client bắt đầu từ cùng một sự cố nên thử lại cùng một khoảnh khắc: 10.000 request mỗi giây. *Đồng bộ*.
4. **Chờ tăng gấp đôi sau mỗi lần (1, 2, 4, 8 giây…) nhưng ai cũng giống ai.** Sóng thưa hơn nhưng vẫn nguyên khối: 10.000 request đến cùng một lúc ở giây 1, 3, 7, 15… *Đồng bộ, nhưng thưa*.

Bốn cách hỏng theo bốn kiểu: *mong manh*, *khuếch đại*, *đồng bộ*, *đồng bộ thưa*. Câu hỏi thật sự: **chờ bao lâu, và làm sao để các client không thử lại cùng một khoảnh khắc?**
:::

:::analogy
Một **tổng đài chăm sóc khách hàng** bận đường dây. Nếu mọi người bấm gọi lại ngay, đường dây không bao giờ thông. Nếu cả nhóm hẹn "gọi lại đúng 9:00", đúng 9:00 lại nghẽn. Cách tốt: mỗi người chờ *lâu hơn* sau mỗi lần không gọi được (vài giây, rồi chục giây, rồi vài phút) **và** tự chọn khoảng chờ ngẫu nhiên để không ai trùng giờ với ai.

**Chỗ phép ví dụ sai:** tín hiệu bận gần như không tốn gì của tổng đài, còn mỗi request thử lại đều tốn tài nguyên server (nhận kết nối, xác thực, đọc nội dung). Và app tự thử lại chứ không phải người bấm lại, nên số lượt thử có thể nhiều hơn rất nhiều so với người thật.
:::

:::terms
- **Lỗi tạm thời (transient failure)** — lỗi có khả năng tự hết nếu chờ: timeout, ngắt kết nối, `503`, `429`. Khác lỗi vĩnh viễn như `404` hay `400`.
- **Retry (thử lại)** — gửi lại cùng một request sau khi thất bại.
- **Idempotent** — thao tác gọi nhiều lần cho cùng kết quả như gọi một lần (đọc dữ liệu, đặt giá trị bằng X). Trái lại, "trừ 100.000đ" gọi hai lần là trừ hai lần. **Idempotency key** là mã duy nhất client gửi kèm để server nhận ra request trùng và không làm lại.
- **Exponential backoff** — mỗi lần thất bại, thời gian chờ trước lần thử kế tiếp tăng gấp đôi. Hai tham số: `base` là khoảng chờ ban đầu, `cap` là trần của khoảng chờ.
- **Jitter** — độ ngẫu nhiên thêm vào thời gian chờ để các client không thử lại cùng lúc.
:::

## Exponential backoff: một client lịch sự

Ý tưởng: mỗi lần thất bại là bằng chứng rằng server chưa hồi phục, nên client nên *thưa dần* các lần thử. Công thức với `base` (chờ ban đầu) và `cap` (chặn trên) cho lần thử lại thứ `i` (`i = 1, 2, …`):

`chờ_i = min(cap, base × 2^(i−1))`

:::figure{id="fig-backoff" kind="table" caption="Backoff mũ với base 0,1 giây và cap 10 giây: khoảng chờ gấp đôi mỗi lần rồi dừng ở cap; tổng chờ sau 8 lần là 22,7 giây"}
| Lần thử lại thứ | Công thức | Chờ trước lần này | Tổng chờ tích luỹ |
|---|---|---|---|
| 1 | 0,1 × 2⁰ | 0,1 s | 0,1 s |
| 2 | 0,1 × 2¹ | 0,2 s | 0,3 s |
| 3 | 0,1 × 2² | 0,4 s | 0,7 s |
| 4 | 0,1 × 2³ | 0,8 s | 1,5 s |
| 5 | 0,1 × 2⁴ | 1,6 s | 3,1 s |
| 6 | 0,1 × 2⁵ | 3,2 s | 6,3 s |
| 7 | 0,1 × 2⁶ | 6,4 s | 12,7 s |
| 8 | min(10; 0,1 × 2⁷ = 12,8) | **10 s** (bị chặn ở cap) | 22,7 s |
:::

:::example{id="ex-backoff"}
**Giả định minh hoạ:** base = 0,1 giây, cap = 10 giây (bảng trên).

Lần thử lại đầu tiên đến sau 0,1 giây, tức nếu cứ thất bại liên tục, tốc độ thử ban đầu tương đương 10 lần/giây. Đến khi chạm cap, client chỉ thử **1 lần mỗi 10 giây**, tức 0,1 lần/giây: tải của mỗi client giảm khoảng **100 lần**.

So với khoảng cố định 1 giây: trong 22,7 giây, backoff mũ gửi 8 lần thử lại, còn cố định gửi khoảng 22 lần, và tốc độ cố định đó không bao giờ giảm. Cap quan trọng: không có cap, lần thử thứ 20 sẽ phải chờ `0,1 × 2¹⁹ ≈ 52.429 giây ≈ 14,6 giờ`, vô nghĩa với người dùng.
:::

:::checkpoint{id="cp-backoff" objective="1"}
**Câu hỏi.** Một client dùng backoff mũ với base = 0,5 giây và cap = 8 giây. Hãy liệt kê khoảng chờ của 6 lần thử lại đầu tiên và tổng thời gian chờ.

**Đáp án.** `min(8, 0,5 × 2^(i−1))`: 0,5 · 1 · 2 · 4 · **8** · **8** giây (lần 5 là 0,5 × 16 = 8 vừa chạm cap; lần 6 là 16 bị chặn ở 8). Tổng = 0,5 + 1 + 2 + 4 + 8 + 8 = **23,5 giây**. Lỗi thường gặp: quên cap nên tính lần 6 là 16 giây (tổng 31,5).
:::

## Backoff chưa đủ: các client đồng bộ

Backoff làm *mỗi client* thưa dần, nhưng nếu mọi client bắt đầu cùng một lúc (như khi server sập, mọi kết nối đứt cùng khoảnh khắc) và dùng cùng công thức thì chúng cũng thử lại **cùng các mốc**.

:::example{id="ex-sync"}
**Giả định minh hoạ:** 10.000 client cùng thất bại lúc t = 0; backoff mũ không ngẫu nhiên với base = 1 giây, cap = 60 giây.

Lịch thử lại của *mỗi* client là tổng tích luỹ của 1, 2, 4, 8, 16, 32… giây: **t = 1, 3, 7, 15, 31, 63 giây**. Cả 10.000 client thử lại *đúng* ở các mốc đó. Nếu server hồi phục lúc t = 20, sóng tiếp theo ở t = 31 gồm 10.000 request đến trong cùng một giây: đỉnh vẫn gấp 10 lần sức chứa 1.000/giây. Backoff chỉ làm các sóng *thưa* ra, không làm chúng *tan*.
:::

:::concept
**Jitter** là độ ngẫu nhiên thêm vào khoảng chờ để các client lệch pha nhau. Biến thể phổ biến nhất, **full jitter**, chọn khoảng chờ ngẫu nhiên đều trong cả khoảng của backoff:

`chờ_i = ngẫu_nhiên(0, min(cap, base × 2^(i−1)))`

Vì mỗi client bốc ngẫu nhiên độc lập, sau vài lần thử thời điểm thử lại của các client đã *khác nhau hoàn toàn*; tải gộp trở nên mịn thay vì thành từng sóng.
:::

:::aside
Bài viết của AWS về chủ đề này mô tả thêm hai biến thể: *equal jitter* (giữ cố định một nửa khoảng chờ và chỉ ngẫu nhiên nửa còn lại, để không có lần chờ quá ngắn) và *decorrelated jitter* (khoảng chờ tối đa phụ thuộc giá trị ngẫu nhiên của lần trước). Theo bài đó, mọi biến thể có jitter đều giảm mạnh số cuộc gọi so với backoff không jitter; full jitter là lựa chọn đơn giản và hiệu quả để bắt đầu.
:::

Hãy xem bốn chiến lược này khác nhau bao nhiêu với cùng một sự cố.

:::figure{id="fig-sim" kind="table" caption="Cùng 10.000 client và sức chứa 1.000 request/giây, chỉ backoff mũ có khoảng ngẫu nhiên rộng (full jitter) hạ đỉnh tải sau hồi phục xuống khoảng 800 request/giây; ba chiến lược còn lại vẫn ở gần 10.000"}
| Chiến lược | Chờ giữa các lần | Đỉnh request/giây sau khi server hồi phục | Lần thử sau khi hồi phục | Tổng lần thử (kể cả lúc server sập) | Mọi client xong lúc |
|---|---|---|---|---|---|
| Cố định 1 giây | 1 s | **10.000** | 55.000 | 255.000 | 29 s |
| Cố định 1 giây + lệch ngẫu nhiên ±50% | ngẫu nhiên trong [0,5; 1,5] s | **9.737** | 53.676 | 250.427 | 30 s |
| Mũ, không jitter (base 1 s, cap 60 s) | 1, 2, 4, …, 60 s | **10.000** | 55.000 | 105.000 | 543 s (≈ 9 phút) |
| Mũ + full jitter (base 1 s, cap 60 s) | ngẫu nhiên trong [0, min(60, 2^(i−1))] | **≈ 800** | 10.000 | ≈ 69.500 | 79 s |
:::

Chú thích: "lần thử" đếm mọi request gửi đi, kể cả lần gửi đầu tiên; "xong lúc" là giây mà client cuối cùng thành công; `i` là số thứ tự lần thử lại như ở công thức phía trên.

:::example{id="ex-sim"}
**Cách đọc bảng (mô phỏng, giả định minh hoạ).** Mô hình: 10.000 client cùng thất bại lúc t = 0; server ngừng 20 giây; sau đó xử lý tối đa 1.000 request mỗi giây và từ chối phần thừa; client thử lại tới khi thành công; thời gian chia theo giây (khoảng chờ dưới 1 giây được làm tròn lên giây kế tiếp). Mô hình **không** cho server sập thêm vì quá tải. Số liệu từ `assets/retry-sim.py` (có thể chạy lại).

- **Cố định 1 giây:** đỉnh 10.000/giây (gấp 10 lần sức chứa) và 55.000 lần thử sau hồi phục (10.000 + 9.000 + … + 1.000). Hoàn tất sớm nhất (29 giây) *chỉ vì mô hình cho server chịu được*. Thực tế, tải gấp 10 lần sức chứa có thể làm server sập lần nữa (bài `overload-protection`), và khi đó không có số 29 giây.
- **Mũ không jitter:** tổng lần thử ít hơn nhiều (105.000 so với 255.000) nhưng **đỉnh vẫn 10.000**, vì các sóng nguyên khối ở t = 31, 63, 123, 183, …, 543 giây; mỗi sóng server chỉ phục vụ được 1.000, nên cần 10 sóng và hoàn tất sau khoảng 9 phút. Backoff không jitter vừa vẫn gây đỉnh, vừa chậm nhất.
- **Cố định 1 giây + lệch ngẫu nhiên ±50%:** đỉnh vẫn **9.737**. Ngẫu nhiên đơn lẻ không đủ: nếu khoảng ngẫu nhiên hẹp (chỉ rộng 1 giây) thì 10.000 client vẫn dồn vào cùng một giây.
- **Mũ + full jitter:** đỉnh khoảng 800 (200 hạt giống ngẫu nhiên cho 745–889), **dưới** sức chứa nên trong bộ tham số này không client nào bị từ chối sau khi server dậy: đúng 10.000 lần thử sau hồi phục, mỗi client một lần.
- **Trực giác cho con số 800:** lúc t = 20 mỗi client đang ở giữa một khoảng chờ dài cỡ chục giây (khoảng chờ tối đa đã tăng lên 16–32 giây), nên 10.000 client trải ra trên cỡ chục giây, tức cỡ vài trăm đến khoảng một nghìn request mỗi giây, cùng bậc độ lớn với kết quả mô phỏng. Ngẫu nhiên có hiệu quả vì nó đi cùng khoảng chờ *rộng dần*.
- **Cái giá và giới hạn:** hoàn tất lúc 79 giây. Con số 29 giây của khoảng cố định là cận dưới của mọi chiến lược (server cần 10.000/1.000 = 10 giây để phục vụ hết sau khi dậy). So với mũ không jitter (543 giây) thì full jitter nhanh hơn nhiều; phần đuôi 79 giây đến từ `cap` = 60 giây (với cap = 10 giây, full jitter xong lúc 36 giây nhưng đỉnh tăng lên khoảng 1.990). Kết quả cũng phụ thuộc thời gian server ngừng: nếu chỉ ngừng 5 giây, đỉnh của full jitter là khoảng 2.640, **vượt** sức chứa, và một số client bị từ chối rồi thử lại.
:::

:::checkpoint{id="cp-sync" objective="2"}
**Câu hỏi.** 1.000 client cùng thất bại lúc t = 0 và dùng backoff mũ base = 1 giây, không jitter. Các client thử lại ở những giây nào trong 5 lần đầu, và bao nhiêu request đến mỗi lần? Thêm full jitter thay đổi điều gì?

**Đáp án.** Chờ 1, 2, 4, 8, 16 giây nên mốc tích luỹ là **t = 1, 3, 7, 15, 31 giây**; mỗi mốc có **cả 1.000** request đến cùng lúc vì mọi client chạy cùng công thức từ cùng điểm xuất phát. Với full jitter, mỗi lần mỗi client bốc ngẫu nhiên độc lập trong [0, 1], [0, 2], [0, 4], … nên thời điểm tích luỹ của các client khác nhau và trải dần; sau vài lần các client lệch pha hẳn và tải gộp mịn. Điểm mấu chốt: ngẫu nhiên phá *đồng bộ*, còn backoff chỉ giảm *tốc độ*; và ngẫu nhiên chỉ hiệu quả khi khoảng ngẫu nhiên đủ rộng (một lệch ±50% quanh khoảng chờ 1 giây cố định gần như không giúp: đỉnh vẫn khoảng 9.700).
:::

## Retry storm: khi thử lại tự nuôi lỗi

Tới đây ta thấy retry có thể gây hại. **Retry storm** là hiện tượng thử lại tạo ra một **vòng phản hồi dương**: lỗi gây retry, retry thêm tải, thêm tải gây thêm lỗi.

:::figure{id="fig-loop" kind="flow" caption="Retry storm là vòng phản hồi dương: lỗi do quá tải gây retry, retry thêm tải, thêm tải gây thêm lỗi"}
```mermaid
flowchart LR
  A["Server quá tải<br/>trả lỗi / timeout"] --> B["Client thử lại"]
  B --> C["Tải tăng thêm"]
  C --> A
```
:::

Vòng này nguy hiểm nhất khi retry xảy ra **ở nhiều tầng** của một chuỗi gọi:

:::figure{id="fig-amplify" kind="architecture" caption="Retry ở mỗi tầng nhân tải: với 3 lần thử mỗi tầng, một request của người dùng thành 27 lần gọi xuống database khi database luôn lỗi"}
```mermaid
flowchart LR
  C["Client<br/>gửi 1 request, thử tối đa 3 lần"] --> G["Gateway nhận 3<br/>mỗi cái thử tối đa 3 lần"]
  G --> S["Service nhận 9<br/>mỗi cái thử tối đa 3 lần"]
  S --> D[("Database nhận 27")]
```
:::

Đọc hình từ trái sang phải: client thử 3 lần, mỗi lần gateway lại thử service 3 lần (9), mỗi lần service lại thử database 3 lần (27). Gọi `n` là số bên gọi nối tiếp có retry (ở hình: client, gateway, service, tức n = 3) và `k` là số lần thử tối đa của mỗi bên; khi nơi cuối chuỗi luôn lỗi, tải xấu nhất ở đó là **k^n**. Nếu database đang yếu, nó chịu 27 lần tải bình thường đúng lúc nó yếu nhất.

:::steps
**Cách chặn khuếch đại:**

1. **Retry ở một tầng**, thường là tầng sát người dùng hoặc tầng biên; các tầng dưới *trả lỗi ngay* (fail fast) thay vì tự thử.
2. **Giới hạn số lần** (ví dụ tối đa 3 lần thử) và **tổng thời gian** (deadline).
3. **Retry budget:** cho phép retry chỉ trong một tỉ lệ nhỏ của lưu lượng bình thường (Google SRE nêu mức dưới 10% mỗi client và tối đa 3 lần thử mỗi request). Với 1.000 request/giây bình thường, budget 10% cho tối đa 100 retry/giây: tổng ≤ 1.100/giây, thay vì tới 3.000/giây nếu mỗi request được thử 3 lần. Cài bằng token: mỗi lần lỗi trừ 1 token, mỗi lần thành công cộng một phần token (ví dụ 0,1); token xuống dưới ngưỡng thì ngừng retry (cơ chế mà gRPC gọi là retry throttling). Khi lỗi kéo dài thì không còn thành công để nạp token, nên budget **tự thắt lại**.
4. **Tôn trọng `Retry-After`** và dừng khi nhận tín hiệu rõ ràng "đừng thử".
:::

:::checkpoint{id="cp-amplify" objective="3"}
**Câu hỏi.** Một chuỗi gọi client → A → B → C → database, trong đó cả bốn bên gọi (client, A, B, C) đều có retry, mỗi bên thử tối đa 4 lần. Tải gốc 200 request/giây. Khi database luôn lỗi, nó nhận bao nhiêu request/giây? Nếu chỉ client retry và A, B, C fail fast, còn bao nhiêu? Nếu thêm retry budget 10% thì sao?

**Đáp án.** 4⁴ = **256** lần khuếch đại: 200 × 256 = **51.200** request/giây. Retry một tầng: 4 lần thử → 200 × 4 = **800**. Thêm retry budget 10% (retry ≤ 10% của tải gốc): tối đa 200 × 1,1 = **220** (cận trên; khi lỗi kéo dài còn thấp hơn vì không có thành công nào để nạp lại token). Mỗi biện pháp giảm một bậc; budget là biện pháp duy nhất *tự thắt lại* khi lỗi lan rộng.
:::

## Thundering herd: cùng hành động một khoảnh khắc

**Thundering herd** (đàn trâu lao đến) là nhiều bên cùng hành động vào *một khoảnh khắc* vì cùng một sự kiện chung: cache hết hạn đồng loạt, cron chạy đúng 00:00, thông báo đẩy làm mọi app thức dậy, server vừa khởi động lại. Khác với retry storm: herd là **một lần bùng nổ** do đồng bộ, còn storm là **vòng phản hồi** kéo dài. Herd có thể châm ngòi storm: server quá tải vì herd trả lỗi, các client thử lại, và storm bắt đầu.

:::example{id="ex-herd"}
**Giả định minh hoạ:** 10.000 thiết bị đặt lịch đồng bộ dữ liệu lúc **00:00:00** mỗi đêm. Toàn bộ 10.000 request đến trong khoảng 1 giây.

Thêm độ lệch ngẫu nhiên đều trong 15 phút (900 giây) vào giờ chạy của từng thiết bị: tải trải ra thành `10.000 / 900 ≈ 11 request/giây`, giảm khoảng **900 lần** đỉnh. Cùng công cụ với jitter của retry: *đừng để mọi người làm cùng một việc ở cùng một giờ*. Cũng áp dụng cho TTL cache (đặt TTL ngẫu nhiên thay vì cùng một giá trị) và `Retry-After` do server trả (cộng độ lệch ngẫu nhiên theo từng client).
:::

:::checkpoint{id="cp-herd" objective="4"}
**Câu hỏi.** 50.000 thiết bị thăm dò server đúng 09:00:00 mỗi sáng, request đến trong khoảng 1 giây; server chịu 2.000 request/giây. (a) Đỉnh tải là bao nhiêu và gấp mấy lần sức chứa? (b) Thêm độ lệch ngẫu nhiên đều trong 10 phút thì còn bao nhiêu? (c) Đây là herd hay storm?

**Đáp án.** (a) 50.000 request/giây, gấp **25** lần. (b) 50.000 / 600 ≈ **83** request/giây, thấp hơn nhiều so với 2.000. (c) **Herd** (một sự kiện chung làm mọi thiết bị hành động cùng lúc). Nó chỉ thành storm nếu server quá tải và các thiết bị bắt đầu thử lại đồng bộ.
:::

## Quy tắc retry đúng

:::steps
**Chính sách retry cho client:**

1. **Phân loại lỗi trước.** Chỉ retry lỗi tạm thời: timeout, ngắt kết nối, `503`, `429` (cộng `408` nếu có). Không retry `400`, `401`, `403`, `404`, `422`: thử lại cũng sai y như cũ.
2. **Chỉ retry thao tác idempotent**, hoặc thao tác có **idempotency key** để server nhận diện trùng. Không retry mù quáng `POST` tạo giao dịch.
3. **Backoff mũ + full jitter**, có `cap`.
4. **Tôn trọng `Retry-After`:** chờ ít nhất bằng giá trị đó (cộng jitter).
5. **Giới hạn số lần và tổng thời gian** (deadline), và dùng retry budget.
6. **Retry ở một tầng**; các tầng dưới fail fast.
:::

```python
def call_with_retry(op, base=0.1, cap=10.0, max_attempts=5, deadline_s=30.0):
    start = now()
    for attempt in range(max_attempts):
        try:
            return op()
        except RetryableError as err:                  # chỉ lỗi tạm thời
            if attempt == max_attempts - 1:
                raise
            window = min(cap, base * 2 ** attempt)     # backoff mũ có cap
            wait = random.uniform(0, window)           # full jitter
            wait = (err.retry_after or 0) + wait       # chờ ít nhất Retry-After, rồi cộng jitter
            if now() - start + wait > deadline_s:      # hết deadline thì thôi
                raise
            sleep(wait)
```

:::decision
Hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Quyết định |
|---|---|---|
| 1 | Lỗi do request sai (4xx trừ 408, 429)? | **Không retry** |
| 2 | Thao tác không idempotent và không có idempotency key? | **Không retry tự động** (có thể đã thành công) |
| 3 | Server trả `Retry-After`? | Chờ **ít nhất** giá trị đó, cộng jitter (và vẫn áp dụng giới hạn lần, deadline, budget của hàng 4) |
| 4 | Còn lại: lỗi tạm thời, thao tác an toàn | **Backoff mũ + full jitter**, giới hạn lần và deadline, retry budget, một tầng |
:::

:::tradeoff
**Chọn vế nào khi nào, và đổi lại mất gì:**

- **Ít lần thử, backoff ngắn** (giao diện tương tác): người dùng thấy lỗi sớm và server ít chịu tải thêm, đổi lại mất một số lỗi tạm thời lẽ ra tự hết.
- **Nhiều lần thử, backoff dài** (job nền): bền hơn trước sự cố kéo dài, đổi lại độ trễ hoàn tất cao.
- **Backoff dài và jitter rộng:** đổi *đuôi* lấy *đỉnh*. Trong mô phỏng, full jitter với cap 60 giây hoàn tất lúc 79 giây (nhanh hơn nhiều so với 543 giây của mũ không jitter, nhưng chậm hơn 29 giây của khoảng cố định, vốn chỉ đạt được nếu server chịu nổi 10 lần sức chứa); đổi lại đỉnh tải thấp hơn sức chứa. Cap nhỏ hơn rút ngắn đuôi nhưng đỉnh tăng trở lại.
- **Retry budget:** bảo vệ server khi lỗi lan rộng, đổi lại một số request hợp lệ bị bỏ khi budget cạn.
:::

:::failure
| Sự cố | Chuyện gì xảy ra | Giảm thiểu |
|---|---|---|
| **Retry che giấu suy giảm** | Tỉ lệ thành công vẫn 99,9% nhưng 30% request cần retry: độ trễ và tải tăng ngầm, tới khi sập mới thấy | Đo **tỉ lệ retry** và số lần thử trung bình; cảnh báo khi vượt ngưỡng |
| **Retry lỗi vĩnh viễn** | Lãng phí tải và pin; không bao giờ thành công | Phân loại lỗi (bảng quyết định) |
| **Retry thao tác không idempotent** | Trừ tiền hai lần, tạo hai đơn | Idempotency key; không retry nếu không chắc |
| **Client cũ không backoff, không jitter** | App di động đã phát hành không sửa từ xa được; chúng thử lại đồng bộ | Phía server: limiter, load shedding, `Retry-After` có độ lệch ngẫu nhiên; chặn phiên bản cũ nếu cần |
| **Hết lượt retry** | Người dùng thấy lỗi | Thông báo rõ, cho phép thử lại thủ công, hàng đợi ngoại tuyến cho thao tác quan trọng |
| **Timeout chồng timeout** | Tầng trên bỏ cuộc sau 5 giây nhưng tầng dưới vẫn retry tới 30 giây: làm việc vô ích | Truyền deadline xuống các tầng dưới; tầng dưới dừng khi hết deadline |
:::

:::checkpoint{id="cp-rules" objective="5"}
**Câu hỏi.** Quyết định retry hay không, và nếu có thì chờ thế nào, cho từng tình huống (giả sử (b) và (d) là thao tác đọc, idempotent): (a) `400 Bad Request` do thiếu trường bắt buộc; (b) `503` kèm `Retry-After: 5`; (c) timeout khi `POST /payments` không có idempotency key; (d) `429` kèm `Retry-After: 2`.

**Đáp án.** (a) **Không retry**: request sai, thử lại vẫn sai. (b) **Retry** sau *ít nhất* 5 giây cộng jitter (không dùng backoff nhỏ hơn 5). (c) **Không retry tự động**: timeout không cho biết request đã thành công chưa; retry có thể trừ tiền hai lần. Chỉ retry nếu có idempotency key hoặc kiểm tra trạng thái trước. (d) **Retry** sau ít nhất 2 giây cộng jitter; nếu để mọi client chờ đúng 2 giây thì lại đồng bộ.
:::

:::interactive{id="sim-retry" kind="simulator"}
**Mục đích:** để học viên *thấy* backoff không jitter vẫn tạo sóng và jitter làm tải mịn.

**Đầu vào:** số client (100–100.000); sức chứa server (request/giây); thời gian server ngừng; chiến lược (cố định / mũ không jitter / mũ + full jitter); base và cap; bật/tắt retry budget.

**Đầu ra:** biểu đồ số request/giây theo thời gian với đường sức chứa; đỉnh tải; tổng lần thử; thời điểm mọi client thành công.

**Công thức:** lịch chờ theo từng chiến lược ở phần trên; server xử lý tối đa `sức_chứa` request mỗi giây sau khi hồi phục, thừa bị từ chối. Mặc định lấy các số trong bảng `fig-sim`.
:::

:::pitfall
- **"Retry luôn làm hệ thống đáng tin hơn."** Dễ tin vì với lỗi độc lập, một lần thử lại giảm xác suất lỗi theo luỹ thừa (1% xuống 0,01%). Nhưng khi lỗi do quá tải, retry *thêm* tải và làm lỗi nhiều hơn.
- **"Exponential backoff là đủ."** Backoff làm sóng thưa hơn chứ không làm chúng tan: nếu mọi client bắt đầu cùng lúc, chúng vẫn thử lại đúng cùng các mốc 1, 3, 7, 15 giây (bảng `fig-sim`: đỉnh vẫn 10.000/giây).
- **"Chỉ cần thêm chút ngẫu nhiên là đủ."** Dễ tin vì jitter được nhắc như một phép màu. Nhưng nếu khoảng ngẫu nhiên hẹp (±50% quanh 1 giây) thì 10.000 client vẫn dồn vào cùng một giây (đỉnh 9.737 trong bảng `fig-sim`). Cần khoảng ngẫu nhiên đủ rộng, như full jitter trên khoảng chờ tăng dần.
- **"Jitter là ngẫu nhiên nên khó dự đoán, không nên dùng."** Ở mức tổng thể jitter làm tải *dễ dự đoán hơn*: mịn thay vì thành từng sóng.
- **"Thundering herd và retry storm là một."** Herd: nhiều bên hành động cùng khoảnh khắc vì một sự kiện chung. Storm: vòng phản hồi lỗi → retry → thêm tải → thêm lỗi. Herd có thể châm ngòi storm.
:::

:::takeaway
1. **Thử lại vừa là công cụ phục hồi vừa là nguồn tải.** Exponential backoff có cap làm tải mỗi client giảm dần; nhưng nếu mọi client giống nhau thì chúng vẫn đồng bộ (đỉnh vẫn 10.000/giây trong ví dụ), nên cần **jitter** trên khoảng chờ đủ rộng để phá đồng bộ (đỉnh còn khoảng 800 với bộ tham số của ví dụ).
2. **Chặn retry storm:** retry ở **một tầng** (tránh k^n), giới hạn số lần và deadline, dùng **retry budget**, tôn trọng `Retry-After`; thundering herd thì sửa bằng độ lệch ngẫu nhiên ở lịch chạy và TTL.
3. **Chỉ retry lỗi tạm thời của thao tác idempotent**; đo tỉ lệ retry để không để nó che giấu suy giảm.
:::
