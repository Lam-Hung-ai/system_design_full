---
lesson: hld/scale-and-performance/scalability/bottlenecks
---

# Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng

Ba bài trước cho bạn bộ công cụ mở rộng: scale up/out, thêm server ứng dụng, thêm replica hay shard. Bài này trả lời câu hỏi còn lại và khó hơn: **dùng công cụ nào, ở tầng nào, và khi nào thì thêm nữa cũng vô ích?**

:::scenario
Ứng dụng đặt món (xuyên suốt module) chạy khuyến mãi giờ trưa. **Giả định:** ở đỉnh có **1.500 đơn muốn đặt mỗi giây**, nhưng hệ thống chỉ hoàn tất khoảng **800 đơn mỗi giây**; phần còn lại phải chờ rồi báo lỗi.

Đội kỹ thuật quyết định tăng tầng ứng dụng từ **4 lên 8 server**. Hoá đơn của tầng này gấp đôi. Hôm sau, khuyến mãi lại diễn ra: số đơn hoàn tất **vẫn khoảng 800 mỗi giây**, khách vẫn thấy lỗi.

Lạ hơn nữa: CPU của 8 server ứng dụng chỉ khoảng **20%**. Server rảnh, tiền đã chi, mà hệ thống không nhanh hơn chút nào. Chuyện gì đang chặn?
:::

:::problem
Ba cách mà ai cũng nghĩ tới đầu tiên, và mỗi cách hỏng một kiểu:

1. **Thêm server cho tầng mình nghi ngờ nhất.** Đoán đúng thì may, đoán sai thì tiền mất mà không đổi gì. Chính là chuyện vừa xảy ra ở trên.
2. **Tối ưu mọi thứ một chút.** Tốn công khắp nơi, trong khi tầng thật sự chặn vẫn nguyên và được hưởng rất ít.
3. **Thêm tài nguyên đến khi hết lỗi.** Ngay cả khi đúng tầng, mỗi server thêm vào đóng góp ít hơn server trước. Đến một điểm, tiền bỏ ra vượt xa lợi ích, và có hệ thống còn *chậm đi* khi thêm nữa.

Cả ba cách bỏ qua cùng một câu hỏi: **tầng nào đang giới hạn cả hệ thống, và thêm vào đó đáng đến đâu?**
:::

:::analogy
Hãy nghĩ tới **một quán ăn giờ trưa**: bốn đầu bếp nấu rất nhanh, phục vụ bưng ra nhanh, nhưng cả quán chỉ có **một máy quẹt thẻ ở quầy thu ngân**.

Số khách ra về mỗi giờ không phải là tốc độ của đầu bếp, mà là tốc độ của máy quẹt thẻ. Gấp đôi số đầu bếp thì bếp rảnh hơn và hàng chờ trước quầy thu ngân vẫn dài như cũ. Chỉ khi đổi hoặc thêm máy quẹt thẻ thì quán mới phục vụ được nhiều hơn, và lúc đó chỗ chặn kế tiếp (có thể là bàn dọn chậm) mới lộ ra.

**Chỗ phép ví dụ sai:** quán có một đường đi cố định cho mọi khách. Hệ thống thật thì không: yêu cầu đọc thực đơn trúng cache không đụng tới database, đơn miễn phí không gọi cổng thanh toán. Vì vậy nút cổ chai **đổi chỗ theo loại tải và theo thời điểm**, và phải đo lại chứ không đoán một lần cho mãi mãi.
:::

:::terms
- **Sức chứa (capacity)** — lưu lượng tối đa một tầng xử lý được mỗi giây, ví dụ 500 đơn/s cho một server ứng dụng (giả định). Cùng nghĩa với "sức chứa" ở bài 1; không phải dung lượng lưu trữ dữ liệu.
- **Nút cổ chai (bottleneck)** — tầng có sức chứa nhỏ nhất trên đường đi của yêu cầu; nó quyết định throughput của cả hệ thống.
- **Mức sử dụng (utilization)** (bài 1 gọi là "độ sử dụng") — theo phương pháp USE: tỉ lệ thời gian tài nguyên đang bận. Vì bài này chưa có số đo thời gian, ta **xấp xỉ** bằng lưu lượng thực chạy qua ÷ sức chứa.
- **Bão hoà (saturation)** — mức độ tài nguyên có thêm việc mà không làm kịp, thường thể hiện bằng hàng chờ.
- **Lỗi (errors)** — số sự kiện lỗi của tài nguyên đó (từ chối, hết thời gian chờ…).
- **Headroom (khoảng dự phòng)** — phần sức chứa cố ý chừa trống để chịu đỉnh ngắn và sự cố; ví dụ "chạy tối đa 70%" nghĩa là chừa 30%.
- **Amdahl's law** — (đã học ở `fundamentals`) tăng tốc nhờ thêm tài nguyên bị chặn bởi phần việc không song song hoá được.
- **Backpressure** — khi một tầng quá tải thì các tầng phía trước, vì đứng chờ nó, phải chậm theo thay vì tiếp tục đẩy việc xuống.
- **Khoá (lock) và dòng nóng (hot row)** — khoá buộc các yêu cầu cùng sửa một dữ liệu phải làm lần lượt; dòng nóng là một dòng dữ liệu mà rất nhiều yêu cầu cùng muốn sửa (ví dụ tồn kho của một món khuyến mãi).
- **Tối ưu tài nguyên (resource optimization)** — làm cùng một việc với ít tài nguyên hơn (sẽ có thứ bậc ở phần sau).
:::

## Chuỗi xử lý: sức chứa cả hệ thống bằng tầng nhỏ nhất

:::concept
Một yêu cầu đặt đơn đi qua nhiều tầng nối tiếp. Mỗi giây chỉ có bấy nhiêu yêu cầu đi lọt qua tầng chật nhất, nên:

**throughput của hệ thống = min(sức chứa các tầng)**

Thêm sức chứa cho một tầng **không phải** nút cổ chai không làm throughput tăng.
:::

**Quy ước số liệu của bài (giả định minh hoạ, không phải số đo).** Để các tầng so sánh được, ta quy mọi tầng về **đơn đặt mỗi giây**: một đơn là một chuỗi vài request và vài truy vấn bên trong, đã được quy đổi. Đây là *một lát cắt riêng của luồng đặt đơn*, không phải toàn bộ tải của ứng dụng, nên không mâu thuẫn với các số ở ba bài trước:
- Ứng dụng: mỗi server ~**500 đơn/s** (cùng con số 500 của bài 1 cho dễ nhớ, nhưng đơn vị khác: một đơn nặng hơn một request xem thực đơn). Cũng đừng đặt cạnh "100 đơn/s mỗi worker" của bài 2: worker đó làm trọn việc xử lý một đơn (ghi database, gọi thanh toán), còn 500 ở đây là tốc độ *tiếp nhận* của tầng ứng dụng, hai việc khác nhau.
- Database: database chính chịu **10.000 thao tác/s** như bài 3. Giả định ~2.800 thao tác/s là phần *đọc còn lại* trên primary sau khi phần lớn lượt đọc (thực đơn, danh sách quán) đã chuyển sang replica và cache, nên còn **7.200 truy vấn/s** cho luồng đặt đơn. Mỗi đơn ≈ **6 truy vấn** (5 trong 6 là đọc; chi tiết ở ví dụ `ex-walk`), nên 7.200 ÷ 6 = **1.200 đơn/s**. Vì thế 24.000 lượt đọc/giây ở bài 3 không được tính lại ở đây: chúng đã đi qua replica và cache.
- Cổng thanh toán của đối tác: **800 đơn/s** (mỗi đơn gọi một lần). Load balancer: 50.000 đơn/s.

Hãy đọc hình từ trái sang phải và tìm ô có số nhỏ nhất.

:::figure{id="fig-chain" kind="flow" caption="Chuỗi bốn tầng với sức chứa từng tầng: cổng thanh toán 800 đơn/s là nhỏ nhất nên nó quyết định throughput của cả hệ thống"}
```mermaid
flowchart LR
  C([Khách hàng]) --> LB["Load balancer<br/>50.000 đơn/s"]
  LB --> APP["Ứng dụng: 4 server<br/>4 x 500 = 2.000 đơn/s"]
  APP --> DB["Database<br/>1.200 đơn/s"]
  DB --> PAY["Cổng thanh toán<br/>(đối tác)<br/>800 đơn/s"]
  classDef bn fill:#fecaca,stroke:#dc2626,stroke-width:2px;
  class PAY bn;
```
:::

Đọc hình: ba tầng đầu còn thừa sức. Tầng đỏ là **nút cổ chai**. Toàn bộ 1.500 đơn/giây của khuyến mãi dồn về một cửa 800/giây, nên khoảng 700 đơn mỗi giây phải chờ hoặc bị từ chối. (Sơ đồ đơn giản hoá: mỗi đơn đi qua cả hai tầng sau. Khi cổng thanh toán chặn ở 800, ứng dụng *đứng chờ* nó nên chỉ đẩy khoảng 800 đơn/giây xuống các tầng còn lại: nghẽn ở cuối kéo cả chuỗi chậm theo. Đây là mô hình đơn giản hoá, cùng tinh thần với *backpressure* (xem thuật ngữ): thành phần đang quá tải làm phía trước phải giảm tốc theo.)

:::example{id="ex-chain"}
**Giả định minh hoạ:** nhu cầu 1.500 đơn/giây; sức chứa như hình trên (đơn/giây); hệ thống chỉ cho đi lọt `min(50.000; 2.000; 1.200; 800) = 800` đơn/giây.

Mức sử dụng mỗi tầng = lưu lượng thực chạy qua ÷ sức chứa:

| Tầng | Lưu lượng thực | Sức chứa | Utilization |
|---|---|---|---|
| Load balancer | 800 | 50.000 | 800 ÷ 50.000 = **1,6%** |
| Ứng dụng (4 server) | 800 | 2.000 | 800 ÷ 2.000 = **40%** |
| Database | 800 | 1.200 | 800 ÷ 1.200 ≈ **67%** |
| Cổng thanh toán | 800 | 800 | 800 ÷ 800 = **100%** |

Đội ở phần mở đầu nhân đôi tầng ứng dụng lên 4.000 đơn/s: utilization của nó giảm xuống 800 ÷ 4.000 = **20%**, đúng con số CPU họ quan sát. Throughput của cả hệ thống vẫn là `min(50.000; 4.000; 1.200; 800) = 800`. Tiền đã chi cho một tầng không bị chặn.
:::

:::checkpoint{id="cp-find" objective="1"}
**Câu hỏi.** Giữ nguyên chuỗi ban đầu (50.000 / 2.000 / 1.200 / 800 đơn/s). Lần này đội nhân đôi **database** lên 2.400 đơn/s thay vì tầng ứng dụng. Throughput của hệ thống là bao nhiêu và mức sử dụng của database là bao nhiêu?

**Đáp án.** Throughput vẫn là `min(50.000; 2.000; 2.400; 800) = 800` đơn/giây, vì cổng thanh toán vẫn là tầng chật nhất. Utilization của database còn 800 ÷ 2.400 ≈ **33%**. Quy tắc: thêm sức chứa ở tầng nào không phải min thì throughput đứng nguyên, bất kể tầng đó "nghe có vẻ quan trọng" thế nào.
:::

## Cách tìm: hỏi ba câu cho mỗi tài nguyên

:::terms
- **Connection pool** — nhóm kết nối (tới database, dịch vụ ngoài) mở sẵn để dùng chung; hết kết nối rảnh thì request phải đứng chờ.
- **Trace** — bản ghi đường đi của *một* yêu cầu qua các tầng, kèm thời gian ở mỗi tầng; cho thấy nó đứng chờ ở đâu.
- **p99** — thời gian mà 99% yêu cầu nhanh hơn; 1% chậm nhất nằm ngoài. Nó phát hiện đỉnh ngắn mà trung bình che mất.
:::

Biết quy tắc "min" chưa đủ: ngoài đời không ai ghi sẵn sức chứa từng tầng. Ta phải *đo* để tìm tầng chật. Một khung đơn giản là phương pháp **USE** (Brendan Gregg): với **mỗi tài nguyên**, hỏi ba câu: **utilization** (bận bao nhiêu), **saturation** (có việc đang xếp hàng không), **errors** (có lỗi không).

:::steps
**Cách dùng USE cho một chuỗi xử lý:**

1. **Liệt kê tài nguyên** trên đường đi của yêu cầu: load balancer, CPU và connection pool của ứng dụng, CPU/đĩa/connection của database, hạn mức của dịch vụ bên ngoài.
2. **Với từng tài nguyên, lấy ba số:** utilization, saturation (độ dài hàng chờ, thời gian chờ), errors.
3. **Tài nguyên có saturation cao hoặc errors là nghi phạm hàng đầu**, kể cả khi utilization trung bình trông thấp.
4. **Xác nhận** bằng cách xem tầng đó có đang là chỗ làm chậm yêu cầu không (trace, thời gian chờ) trước khi bỏ tiền sửa.
:::

Áp vào tình huống của ta (số liệu như ví dụ trên, nhu cầu 1.500, thực chạy 800):

:::figure{id="fig-use" kind="table" caption="Bảng USE cho bốn tầng: CPU ứng dụng chỉ 40% nhưng luồng xử lý của nó đầy vì đứng chờ; nguồn gốc là cổng thanh toán ở 100% và có hàng chờ"}
| Tầng | Utilization | Saturation (hàng chờ) | Errors | Nhận xét |
|---|---|---|---|---|
| Load balancer | 1,6% | không có | 0 | còn rất thừa |
| Ứng dụng: CPU (4 server) | 40% | hàng chờ CPU bằng 0 | 0 | CPU dư, nhưng đó không phải điều ta cần biết |
| Ứng dụng: luồng/connection pool | cao (luồng gần hết) | **có**: nhiều luồng đứng chờ cổng thanh toán | timeout do chờ tầng sau | **nạn nhân**: hệ quả của nghẽn ở sau |
| Database | 67% | không có | 0 | còn dư |
| Cổng thanh toán | **100%** (chạm hạn mức 800) | **có**: khoảng 700 đơn/giây không được xử lý ngay | **có**: đơn bị từ chối hoặc hết thời gian | **nút cổ chai** |
:::

Đọc bảng theo cột *Saturation*: có **hai** hàng có hàng chờ. Muốn biết hàng nào là nguồn, nhìn *tầng đứng sau nó*: luồng ứng dụng đầy vì đang chờ cổng thanh toán, còn cổng thanh toán đầy mà tầng sau nó không còn gì để chờ. Quy tắc thô (heuristic của khoá học, không phải chuẩn): nút cổ chai thường là tầng bão hoà **nằm sâu nhất** trên đường đi.

## Sửa từng nút cổ chai: đo, sửa chỗ rẻ nhất, đo lại

Tìm ra nút cổ chai mới là nửa việc. Điều học viên hay bất ngờ: **sửa xong thì nút kế tiếp lộ ra**, và ta phải lặp lại.

:::figure{id="fig-loop" kind="flow" caption="Quy trình là một vòng lặp: sau mỗi lần sửa phải đo lại vì nút cổ chai đã dời sang chỗ khác"}
```mermaid
flowchart LR
  A["1. Đo<br/>(USE mọi tài nguyên)"] --> B["2. Tìm tầng<br/>chật nhất"]
  B --> C["3. Sửa chỗ<br/>rẻ nhất"]
  C --> D["4. Đo lại"]
  D -->|chưa đủ| B
  D -->|đủ + có headroom| E([Dừng])
```
:::

Vòng lặp này cùng tinh thần với "five focusing steps" của Theory of Constraints trong sản xuất: xác định ràng buộc, khai thác nó, rồi khi một ràng buộc đã bị phá thì quay lại bước đầu để tìm ràng buộc mới.

Hai quy tắc đi kèm. **Chỗ rẻ nhất** nghĩa là bậc rẻ nhất trong thứ bậc ở phần sau, chứ không phải lúc nào cũng "mua thêm máy". **Đủ** nghĩa là có **headroom**: chạy sát 100% thì một đỉnh ngắn hay một server hỏng là tràn. Brendan Gregg (tác giả USE) viết rằng mức sử dụng cao (ví dụ vượt khoảng 70%) có thể đã bắt đầu thành vấn đề, một lý do là trung bình trong khoảng dài che mất những đỉnh 100% ngắn. Bài này dùng **70%** làm mức mục tiêu *giả định*; ngoài đời con số phụ thuộc loại tài nguyên và yêu cầu về độ trễ.

Vì sao chừa chỗ chứ không chạy 99%? Gần đầy thì một đợt yêu cầu dồn dập nhỏ cũng tạo hàng chờ, mà hàng chờ chỉ tan khi tài nguyên có lúc rảnh, và sát 100% thì gần như không còn lúc rảnh. Vì thế thời gian chờ tăng rất nhanh ở vùng sát 100%: không chỉ throughput mà cả *latency của từng yêu cầu* xấu đi. Đây là chỗ mô hình "40 ms mỗi request" của bài 1 chỉ còn đúng khi máy chưa gần đầy, và là lý do mục tiêu có headroom. (Bài không đưa số cụ thể cho đường cong này vì chưa có nguồn đã kiểm chứng.)

Với nhu cầu 1.500 đơn/giây và mục tiêu chạy tối đa 70%, sức chứa cần có là `1.500 ÷ 0,7 ≈ 2.143` đơn/giây. Bây giờ đi qua từng bước.

:::example{id="ex-walk"}
**Giả định minh hoạ.** Phần database dành cho luồng đặt đơn chịu **7.200 truy vấn/giây** (quy ước ở trên). Mỗi đơn hiện gọi **6 truy vấn**: 1 ghi đơn, 1 đọc lại đơn, và **4 truy vấn lẻ** để lấy từng món trong đơn (4 món). Kiểu này gọi là **N+1 query**: một truy vấn lấy danh sách rồi N truy vấn riêng cho từng phần tử (đừng nhầm với "N+1 dự phòng" ở bài 1, là N máy cộng 1 máy dự phòng). Sức chứa tính theo đơn: 7.200 ÷ 6 = **1.200 đơn/giây**, khớp với con số ở trên.

Giả định ở đây là khuyến mãi **kéo dài** (hàng chục phút trở lên). Nếu đỉnh chỉ vài chục giây và việc chờ được, **hàng đợi** ở bài 2 (`scaling-the-app`) sẽ hấp thụ phần dư 700 đơn/s, khỏi mua sức chứa; còn với đỉnh kéo dài thì hàng đợi chỉ đầy dần, nên cần sức chứa thật.

- **Bước 0 (đo):** cổng thanh toán chật nhất (800). Sức chứa hệ thống 800.
- **Bước 1:** liên hệ đối tác để **nâng hạn mức** cổng thanh toán 800 → 1.600. Nút mới: database (1.200). Hệ thống: **1.200**.
- **Bước 2:** sửa N+1, lấy cả 4 món bằng **một** truy vấn: mỗi đơn còn 3 truy vấn (ghi đơn, đọc đơn, lấy món: 1 + 1 + 1). Sức chứa database = 7.200 ÷ 3 = **2.400** đơn/giây. Nút mới: cổng thanh toán (1.600). Hệ thống: **1.600**. Đã vượt nhu cầu 1.500 nhưng chỉ chừa khoảng 6%.
- **Bước 3:** nâng hạn mức thanh toán 1.600 → 2.400. Nút mới: **ứng dụng** (2.000). Hệ thống: **2.000** (chưa đạt mục tiêu 2.143).
- **Bước 4:** tăng ứng dụng từ 4 lên **6 server** (6 × 500 = 3.000). Nút mới: database và cổng thanh toán hoà nhau ở 2.400. Hệ thống: **2.400** ≥ 2.143. Ở nhu cầu 1.500, mức sử dụng: ứng dụng 50%, database 62,5%, cổng thanh toán 62,5%; đều dưới 70%.
- **Vì sao 6 server mà không phải 5?** 5 server cho 2.500 đơn/s, đã vượt 2.143 khi mọi thứ lành lặn, nhưng **một server hỏng** thì chỉ còn 4 × 500 = 2.000 < 2.143. Với 6 server, mất một còn 5 × 500 = 2.500 ≥ 2.143: đúng dự phòng N+1 của bài 1. Đây cũng là chỗ bài 1 hứa quay lại: *chạy sát 100% thì mất một máy là tràn*; headroom 70% và dự phòng N+1 là hai lớp bảo vệ cùng một việc.

So với hướng ban đầu (nhân đôi lên 8 server): bốn bước này chỉ thêm **2** server, cộng một lần sửa mã và hai lần nâng hạn mức, và hệ thống chịu được 2.400 thay vì mãi mãi 800.
:::

:::figure{id="fig-walk" kind="table" caption="Mỗi lần sửa một nút cổ chai, sức chứa hệ thống tăng theo bậc và nút cổ chai dời sang tầng khác; chỉ ở bước 4 mới vừa nhu cầu 1.500 và có headroom 30%"}
| Bước | Việc làm | Ứng dụng | Database | Cổng TT | **Hệ thống** | Nút cổ chai | Đủ 1.500? | Đủ 2.143 (headroom)? |
|---|---|---|---|---|---|---|---|---|
| 0 | ban đầu | 2.000 | 1.200 | 800 | **800** | cổng TT | không | không |
| (sai) | nhân đôi ứng dụng 4→8 | 4.000 | 1.200 | 800 | **800** | cổng TT | không | không |
| 1 | nâng hạn mức TT lên 1.600 | 2.000 | 1.200 | 1.600 | **1.200** | database | không | không |
| 2 | sửa N+1 (6→3 truy vấn/đơn: 4 truy vấn lẻ thành 1) | 2.000 | 2.400 | 1.600 | **1.600** | cổng TT | có, sát | không |
| 3 | nâng hạn mức TT lên 2.400 | 2.000 | 2.400 | 2.400 | **2.000** | ứng dụng | có | không |
| 4 | ứng dụng 4→6 server | 3.000 | 2.400 | 2.400 | **2.400** | database = cổng TT | có | **có** |
:::

Đọc bảng theo cột *Nút cổ chai*: nó đi **cổng TT → database → cổng TT → ứng dụng**. Nếu ngay từ bước 0 ta chỉ nhìn tầng ứng dụng (vì "đó là tầng mình điều khiển được"), ta sẽ không bao giờ thấy hai tầng còn lại.

:::interactive{id="calc-chain" kind="calculator"}
**Mục đích:** để học viên tự đổi sức chứa từng tầng và *thấy* throughput đứng yên cho tới khi chạm đúng nút cổ chai, rồi nút kế tiếp lộ ra.

**Đầu vào:** danh sách tầng (tên, sức chứa một đơn vị, số đơn vị; mặc định là chuỗi bốn tầng của bài); nhu cầu đỉnh (mặc định 1.500 đơn/giây); mức sử dụng mục tiêu (mặc định 70%).

**Đầu ra:** sức chứa hệ thống; tên nút cổ chai và **nút kế tiếp** (tầng nhỏ thứ hai); utilization từng tầng (thanh màu, vàng khi > mức mục tiêu, đỏ khi 100%); dòng kết luận "đạt/không đạt nhu cầu" và "đạt/không đạt nhu cầu có headroom"; gợi ý "thêm ở tầng khác không có tác dụng".

**Công thức:** `sức_chứa_hệ_thống = min(sức_chứa_tầng_i)`; `lưu_lượng_thực = min(nhu_cầu, sức_chứa_hệ_thống)`; `utilization_i = lưu_lượng_thực / sức_chứa_tầng_i`; `sức_chứa_cần = nhu_cầu / mức_mục_tiêu`.
:::

:::checkpoint{id="cp-walk" objective="3"}
**Câu hỏi.** Cấu hình sau bước 4 (ứng dụng 3.000; database 2.400; cổng thanh toán 2.400). Đợt khuyến mãi mới có nhu cầu đỉnh **2.000 đơn/giây** và vẫn muốn chạy tối đa 70%. (a) Sức chứa tối thiểu cần có là bao nhiêu? (b) Hệ thống hiện tại đã đủ chưa, và tầng nào cần sửa? (c) Có nên thêm server ứng dụng không?
**Đáp án.** (a) 2.000 ÷ 0,7 ≈ **2.857** đơn/giây. (b) Hệ thống hiện tại 2.400 < 2.857 nên **chưa đủ**; nút cổ chai là database **và** cổng thanh toán (hoà nhau ở 2.400), nên phải nâng *cả hai*: nâng một tầng thì tầng kia vẫn giữ 2.400. (c) **Không**: ứng dụng đã 3.000 > 2.857, thêm server chỉ làm tầng này nhàn hơn mà throughput không đổi.
:::

## Sửa thế nào: thứ bậc tối ưu tài nguyên

Ở bước 2, ta không mua database mạnh gấp đôi mà *sửa truy vấn*. Đó là một ví dụ của **tối ưu tài nguyên** (resource optimization): làm cùng một việc với ít tài nguyên hơn. Thứ tự cân nhắc từ rẻ và bền nhất tới đắt nhất:

:::compare
| Bậc | Ý chính | Áp vào bước database của ta | Được gì | Giá phải trả |
|---|---|---|---|---|
| 1. **Bớt việc** | đừng làm việc thừa | gộp 4 truy vấn lấy món thành 1 (6 → 3 truy vấn/đơn): sức chứa 1.200 → 2.400; gộp nhiều lượt ghi nhỏ thành một (bộ đếm, ghi theo lô, như bài 3) | lợi cho **mọi** tầng, mãi mãi, không tốn tiền chạy | phải sửa mã, kiểm thử; gộp ghi có thể mất số đang gộp nếu process chết |
| 2. **Dùng lại** | đã tính rồi thì đừng tính lại | cache thực đơn và giá món (đọc nhiều, ít đổi), xem module `caching` | giảm đọc xuống database nhiều lần | dữ liệu có thể cũ, thêm một thành phần phải vận hành |
| 3. **Làm rẻ hơn** | cùng việc, tốn ít hơn | thêm index cho truy vấn tìm đơn | mỗi truy vấn nhanh/nhẹ hơn | index làm ghi chậm đi, tốn bộ nhớ |
| 4. **Thêm sức hoặc đệm** | thêm tài nguyên, hoặc đệm cho đỉnh ngắn | replica đọc, nâng cấu hình, shard (bài 1 và 3); hàng đợi làm đệm cho việc chờ được (bài 2) | chắc ăn, nhanh triển khai | tiền lặp lại mỗi tháng; có trần (phần tiếp theo); đệm không phải sức chứa: tải trung bình vượt quá thì hàng đợi đầy mãi |
:::

Trong bậc 4 thứ tự thường là: replica nếu đọc áp đảo (bài 3), nâng cấu hình để cầm máu nhanh (bài 1), shard khi ghi hoặc dữ liệu vượt một máy, hàng đợi khi đỉnh ngắn và việc chờ được.

Vì sao bậc 1 đứng đầu: bớt một truy vấn thừa giúp database *và* mạng *và* ứng dụng, và không bao giờ phải trả tiền duy trì. Thứ bậc này là **thứ tự cân nhắc** do khoá học tổng hợp (heuristic về chi phí và độ bền, không phải chuẩn ngành), không phải luật: đang sự cố lúc 12:00 thì thêm sức trước để cầm máu, rồi quay lại sửa gốc. Một nửa của việc tối ưu tài nguyên còn là **thu nhỏ lại**: sau khi sửa, 8 server ở mức 20% CPU của đội ban đầu có thể trả về 4 hoặc 6 server, vì chạy máy rảnh là chi phí thuần tuý.

:::checkpoint{id="cp-order" objective="4"}
**Câu hỏi.** Trang danh sách quán của ứng dụng mất 3 giây để tải. Đo cho thấy 70% thời gian là **40 truy vấn nhỏ lặp lại** (trang có 40 quán và mỗi quán một truy vấn riêng, kiểu N+1), CPU database 90%. Đội đề xuất bốn việc: (A) mua database mạnh gấp đôi; (B) thêm 10 replica đọc; (C) gộp 40 truy vấn thành 2 (một truy vấn danh sách, một truy vấn lấy thông tin mọi quán cùng lúc); (D) cache kết quả trang. Hãy xếp thứ tự nên làm và giải thích.
**Đáp án.** **C trước** (bớt việc: 40 → 2 truy vấn). Nó nối thẳng với *latency*: 70% thời gian trang là 40 truy vấn nối đuôi nhau, mỗi cái lại chờ hàng ở database đang 90% CPU, nên bớt truy vấn vừa rút ngắn chuỗi chờ của trang vừa làm hàng chờ ở database ngắn đi. **D tiếp theo** nếu sau đó trang vẫn đọc nhiều và chấp nhận dữ liệu hơi cũ. **A và B cuối cùng**, chỉ khi đo lại vẫn thiếu: chúng đắt, lặp lại hằng tháng và để nguyên 38 truy vấn thừa. Giữa hai việc này, với trang **chỉ đọc**, **B (replica) hợp hơn khi tải còn lớn dần**: sức đọc tăng gần tuyến tính theo số replica (bài 3) và không có trần cỡ máy, đổi lại phải chấp nhận replication lag. **A** nhanh và ít đổi kiến trúc nên hợp để cầm máu một lần, nhưng đụng trần cỡ máy (bài 1). Ngoại lệ: nếu hệ thống đang sập, làm A hoặc B tạm để cầm máu trong khi sửa C.
:::

## Ngay cả đúng chỗ, thêm mãi vẫn có trần

:::problem
Giả sử ta đã làm đúng mọi thứ ở trên (6 server). Cuối năm có khuyến mãi lớn gấp nhiều lần, tầng ứng dụng đã phải mở tới 8 server; đội nghĩ đơn giản: "thêm tiếp lên 64 server ứng dụng là chịu được 8 lần". Nhưng với mỗi đơn, bước trừ tồn kho của **một món khuyến mãi duy nhất** buộc mọi đơn khoá cùng **một dòng dữ liệu ở database**, nên phần đó chạy **nối đuôi nhau**; thêm server ứng dụng chỉ thêm người xếp hàng trước cùng một cửa.

Hai cách nghĩ ngây thơ: "tăng gấp 8 server thì gấp 8 sức" (sai vì phần xếp hàng không co lại) và "thêm tới khi đủ, tiền không thành vấn đề" (sai vì có điểm mà thêm gần như không còn tác dụng, và có điểm còn làm hệ thống chậm đi). Cần một con số để thấy mình đang ở đâu.
:::

Nhắc lại một dòng: theo **Amdahl's law**, nếu một phần `s` của công việc không song song hoá được thì tăng tốc tối đa là `1 ÷ s`, và với `N` tài nguyên: `speedup = 1 ÷ (s + (1 − s) ÷ N)`.

:::figure{id="fig-amdahl" kind="table" caption="Với 10% công việc phải chạy tuần tự, 64 server chỉ đạt 8,8 lần và mỗi server thêm vào đóng góp ngày càng ít, trần cứng là 10 lần"}
| Số server N | Speedup | Hiệu suất (speedup ÷ N) | Tăng thêm / server (tính từ dòng trước) |
|---|---|---|---|
| 1 | 1,00× | 100% | — |
| 2 | 1,82× | 91% | 0,82 |
| 4 | 3,08× | 77% | 0,63 |
| 8 | 4,71× | 59% | 0,41 |
| 16 | 6,40× | 40% | 0,21 |
| 64 | 8,77× | 14% | 0,05 |
| ∞ | **10×** (trần = 1 ÷ 0,10) | → 0% | → 0 |
:::

Công thức: `speedup(8) = 1 ÷ (0,10 + 0,90 ÷ 8) = 1 ÷ 0,2125 ≈ 4,71`. Đọc cột cuối: từ 1 lên 2 mỗi server thêm đóng góp 0,82 "một server", từ 2 lên 4 còn 0,63; từ 16 lên 64 tức thêm **48 server** chỉ được thêm 2,37× (≈0,05 mỗi server). Và trả lời đúng câu của đội: **từ 8 lên 64 server là 4,71× → 8,77×, tức chỉ gấp 1,86 lần dù server gấp 8**. Đó là **diminishing returns**: đúng chỗ rồi mà mỗi đồng thêm vào mua được ít hơn đồng trước.

:::aside
**Giả định và giới hạn.** Amdahl nói về tăng tốc một khối công việc cố định. Ở đây ta dùng nó như mô hình thô: "phần tuần tự" `s` là phần mọi yêu cầu phải đi qua **một chỗ** (một dòng dữ liệu nóng, một khoá, một leader: node duy nhất nhận ghi, như ở bài 3). Con số 10% là **giả định minh hoạ**; ngoài đời `s` phải đo bằng *load test* (chạy thử với tải giả lập, tăng dần số server rồi xem đường cong). Đây cũng chính là bài học "nút cổ chai" ở dạng khác: phần không co lại được là một tầng có sức chứa cố định.
:::

**Đọc thêm (không cần cho checkpoint): khi thêm server còn làm chậm đi.** Amdahl cho rằng thêm server không bao giờ làm hại. Thực tế khi nhiều node phải phối hợp (đồng bộ dữ liệu, tranh khoá), chi phí phối hợp tăng nhanh theo số node. Neil Gunther thêm số hạng đó vào mô hình, gọi là **Universal Scalability Law (USL)**: `C(N) = N ÷ (1 + σ(N − 1) + κN(N − 1))`, với `σ` là phần tranh chấp/tuần tự (đóng vai `s` của Amdahl) và `κ` là hệ số chi phí phối hợp. Khi `κ > 0` đường cong có đỉnh tại `N* = √((1 − σ) ÷ κ)`; vượt đỉnh thì throughput **giảm**. (Bài báo gốc viết cho `p` bộ xử lý, nhưng Gunther nói mô hình dùng được từ multi-core tới multi-tier, kể cả node của cụm; ở đây ta đặt `N` là số server.)

:::figure{id="fig-usl" kind="table" caption="Khi có chi phí phối hợp, speedup đạt đỉnh quanh 44 node rồi giảm: thêm server quá điểm đó làm hệ thống chậm đi"}
| Số node N | Speedup theo USL | Hiệu suất (speedup ÷ N) |
|---|---|---|
| 1 | 1,00× | 100% |
| 16 | 8,56× | 53% |
| **44 (đỉnh)** | **10,74×** | 24% |
| 64 | 10,38× | 16% |
| 128 | 8,27× | 6% |
:::

**Giả định minh hoạ** `σ = 0,05` và `κ = 0,0005` (σ = 5%, khác `s` = 10% của bảng Amdahl: hai bảng chỉ so *hình dạng*, không so số). Điều đáng nhớ: tăng nhanh, chậm lại, đạt đỉnh rồi đi xuống; từ 64 lên 128 node tiền gấp đôi mà throughput **thấp hơn**.

:::interactive{id="calc-amdahl" kind="calculator"}
**Mục đích:** để học viên kéo phần tuần tự và số server rồi *thấy* trần Amdahl và, khi bật chi phí phối hợp, thấy đỉnh rồi dốc xuống.

**Đầu vào:** phần tuần tự `σ` (0–50%, mặc định 10%; chính là `s` của Amdahl khi `κ = 0`); hệ số phối hợp `κ` (0–0,002, mặc định 0 = chỉ Amdahl); số server `N` (1–128, thanh trượt).

**Đầu ra:** speedup; hiệu suất `speedup ÷ N`; trần `1 ÷ s`; đỉnh `N*` khi `κ > 0`; đường cong speedup theo `N` (đánh dấu điểm đang chọn); cảnh báo khi `N` vượt `N*`.

**Công thức:** Amdahl `1 ÷ (σ + (1 − σ) ÷ N)`; USL `N ÷ (1 + σ(N − 1) + κN(N − 1))`; `N* = √((1 − σ) ÷ κ)`.
:::

:::checkpoint{id="cp-amdahl" objective="5"}
**Câu hỏi.** Một dịch vụ có 20% công việc phải chạy tuần tự. (a) Tăng tốc tối đa là bao nhiêu dù thêm bao nhiêu server? (b) Với 16 server thì đạt mấy lần? (c) Nếu CFO hỏi "vì sao 16 server mà chưa được 16 lần?", bạn trả lời một câu thế nào?
**Đáp án.** (a) `1 ÷ 0,20 = 5` lần. (b) `1 ÷ (0,20 + 0,80 ÷ 16) = 1 ÷ 0,25 = 4,0` lần (hiệu suất 25%). (c) "Có một phần việc cứ xếp hàng đi qua một chỗ nên không co lại khi thêm server; thêm nữa gần như không mua được gì, nên tiền nên dồn vào việc làm phần đó nhỏ đi (rút ngắn thời gian giữ khoá, tách một dòng nóng thành nhiều ô, đặt hàng đợi trước nó), không phải vào thêm server. Chia dữ liệu (shard) chỉ giúp khi tải phân đều theo key; một dòng nóng vẫn kẹt ở đúng một shard (hot shard, bài 3)."
:::

## Khi nào nên dừng

:::tradeoff
- **Đo và phân tích tốn công**, nhưng rẻ hơn nhiều so với mua thêm tài nguyên sai chỗ rồi trả tiền hằng tháng. Đừng đo khi tải còn xa giới hạn và không có triệu chứng: "tối ưu sớm" thứ chưa đo cũng là một dạng đoán.
- **Headroom tốn tiền** (ví dụ ở bước 2 của ví dụ trên cổng thanh toán chạy tới 94%, còn ở bước 4 các tầng chỉ chạy 50–62,5%), nhưng đổi lại sống sót qua đỉnh ngắn, một server hỏng hoặc một đợt khuyến mãi lệch dự báo. Chọn mức headroom theo giá của một lần sập, không theo cảm giác.
- **Tối ưu mã làm mã phức tạp hơn.** Chỉ nên làm với chỗ đã đo là nút cổ chai, và dừng khi đạt mục tiêu có headroom. Điểm dừng hợp lý: khi chi phí của lần sửa kế tiếp lớn hơn giá trị của sức chứa nó mua thêm, hoặc khi bạn đang ở vùng "mỗi server thêm gần như không đổi gì".
:::

:::failure
**Khi chính việc tìm nút cổ chai bị làm sai:**

- **Trung bình dài che đỉnh ngắn.** Brendan Gregg kể một khách hàng gặp tình trạng nghẽn CPU dù công cụ giám sát báo CPU không bao giờ quá 80%: công cụ báo trung bình 5 phút, trong khi CPU chạm 100% từng vài giây. *Giảm thiểu:* xem số liệu độ phân giải ngắn và phân vị cao (p99), không chỉ trung bình.
- **Chỉ nhìn CPU.** Như hình `fig-use`: CPU ứng dụng thấp trong khi nút cổ chai là hạn mức bên ngoài. *Giảm thiểu:* USE cho **mọi** tài nguyên (connection pool, hạn mức dịch vụ ngoài, đĩa, khoá), không chỉ CPU.
- **Sửa nút cổ chai làm lộ, và có thể làm quá tải, tầng sau.** Khi cổng thanh toán chặn ở 800, backpressure khiến database chỉ nhận khoảng 800 đơn/giây (4.800 trên 7.200 truy vấn/giây): nó chưa bao giờ phải chịu hơn thế nên chưa ai biết giới hạn thật của nó. Bước 1 nâng hạn mức lên 1.600 mở van: dòng chảy tăng từ 800 lên **1.200** đơn/giây và database lên 100% (sức chứa 1.200). Nút cổ chai cũ đã *che* giới hạn của tầng sau. Nếu khi quá tải có thêm **retry** từ client hoặc không có đệm ở giữa, database có thể sập thay vì chỉ chậm. *Giảm thiểu:* trước khi mở van, kiểm tra sức chứa tầng kế tiếp, hoặc có giới hạn tốc độ và hàng đợi bảo vệ (module `rate-limiting`, bài 2 về queue); nâng từng bước và đo lại.
- **Đo ở điều kiện không giống thật.** Nút cổ chai khi load test (một loại yêu cầu, dữ liệu nhỏ) khác nút cổ chai ngày khuyến mãi. *Giảm thiểu:* đo trên tải thật hoặc mô phỏng đúng tỉ lệ loại yêu cầu, và đo lại sau mỗi thay đổi lớn.
:::

:::checkpoint{id="cp-bugs" objective="2"}
**Câu hỏi.** Báo cáo sau đã được gửi lên: "Giờ cao điểm, CPU trung bình 5 phút của database là 55%, của ứng dụng 30%; vậy hệ thống chưa chạm giới hạn và lỗi timeout là do mạng." Hãy chỉ ra ít nhất hai chỗ báo cáo có thể sai, và nói bạn muốn thêm số liệu nào.
**Đáp án.** (1) **Trung bình 5 phút che đỉnh ngắn:** CPU có thể chạm 100% từng vài giây rồi vẫn "55% trung bình". (2) **Chỉ có CPU:** không có số về hàng chờ (saturation) và lỗi, về connection pool của database hay hạn mức dịch vụ ngoài; ứng dụng CPU thấp là *dấu hiệu* của việc đang chờ, không phải của việc dư sức. (3) Kết luận "do mạng" chưa có bằng chứng. Cần thêm: số liệu độ phân giải giây hoặc p99, độ dài hàng chờ và thời gian chờ của từng tài nguyên, tỉ lệ lỗi theo tầng, và trace một yêu cầu bị timeout để xem nó đứng chờ ở đâu.
:::

## Cách chọn: từ triệu chứng đến việc làm trước

:::decision
Đi theo thứ tự; dừng ở dòng đầu tiên khớp.

| Thứ tự | Triệu chứng đo được | Nghi ngờ | Việc làm trước |
|---|---|---|---|
| 1 | Một tầng có utilization ≈ 100%, **có hàng chờ hoặc lỗi**; các tầng khác thấp | tầng đó là nút cổ chai | tìm bậc rẻ nhất để giảm tải tầng đó (bớt việc, dùng lại, làm rẻ hơn) rồi đo lại |
| 2 | CPU ứng dụng thấp nhưng độ trễ cao, nhiều luồng đang chờ | tầng bị gọi (database, dịch vụ ngoài, khoá) | USE cho tầng bị gọi; đừng thêm server ứng dụng |
| 3 | Mọi tầng đều trên ~70% và tăng đều theo tải | thiếu sức chứa chung | thêm sức ở tầng chật nhất (bài 1–3), giữ headroom |
| 4 | Thêm server mà speedup gần như đứng, hoặc throughput giảm | phần tuần tự lớn hoặc chi phí phối hợp | tìm chỗ xếp hàng (khoá, dòng nóng, leader) và làm nó nhỏ đi: giữ khoá ngắn hơn, tách dòng nóng thành nhiều ô, đặt hàng đợi trước nó. Shard chỉ giúp khi tải chia đều theo key; một dòng nóng vẫn kẹt ở một shard |
| 5 | Không có tầng nào bão hoà nhưng lỗi vẫn xuất hiện | nút cổ chai ngắn hạn hoặc lỗi logic | xem số liệu độ phân giải ngắn, p99, trace từng yêu cầu lỗi |
:::

## Tổng kết module: bốn bài là một bộ

:::aside
**Bốn bài là một bộ: ba bài đầu là công cụ mở rộng, bài 4 là cách quyết định dùng chúng ở đâu.** (Mỗi bài trước cũng có bảng chọn riêng cho phạm vi của nó; bài 4 là cái nhìn toàn chuỗi.)

| Bài | Trả lời câu hỏi | Dùng ở bài này khi... |
|---|---|---|
| 1. `scale-up-vs-out` | máy to hơn hay nhiều máy hơn, dự phòng N+1, Scale Cube | "thêm sức" (bậc 4) và số server dự phòng (bước 4 của `ex-walk`) |
| 2. `scaling-the-app` | thêm/bớt server ứng dụng thế nào, hàng đợi làm đệm | tầng ứng dụng chật; đỉnh ngắn của việc chờ được (bậc 4, đệm) |
| 3. `scaling-the-data` | replica cho đọc, shard cho ghi, hot shard; gộp ghi là "bớt việc" | database chật (bậc 1 và 4) |
| 4. `bottlenecks` | **nên làm ở đâu, và khi nào dừng?** | luôn là bước đầu và bước cuối: đo trước, đo lại sau |

Các module kế tiếp đi sâu từng công cụ: Load Balancing (chia request giữa các bản sao ở tầng ứng dụng), Caching (bậc "dùng lại"), Rate Limiting (bảo vệ tầng sau khỏi quá tải) và Database Scaling (tầng dữ liệu).
:::

:::pitfall
1. **"CPU còn rảnh nghĩa là hệ thống còn dư sức."** Người ta tin vì CPU dễ xem nhất; server có thể rảnh vì đang chờ tầng khác (xem `failure` và `cp-bugs`).
2. **"Thêm server luôn làm nhanh hơn."** Tin vì bài trước dạy scale out. Thêm server chỉ tăng sức chứa của *tầng đó*; nó không giúp nếu tầng khác chật hơn, và không làm một yêu cầu đơn lẻ nhanh hơn.
3. **"Sửa nút cổ chai xong là xong."** Nút kế tiếp lộ ra và có thể quá tải thật vì trước đó được nút cũ che chắn. Luôn đo lại.
:::

:::takeaway
1. **Throughput của chuỗi = tầng nhỏ nhất.** Thêm tài nguyên ở tầng không phải nút cổ chai là tiền mất; muốn biết tầng nào, phải đo (utilization, saturation, errors) trên mọi tài nguyên, không chỉ CPU.
2. **Đo → tìm → sửa chỗ rẻ nhất → đo lại.** Thứ tự rẻ nhất: bớt việc, dùng lại, làm rẻ hơn, rồi mới thêm sức (hoặc đệm cho đỉnh ngắn). Nút cổ chai sẽ dời chỗ, và hãy chừa headroom (bài này dùng 70% làm mức giả định).
3. **Thêm mãi cùng một chỗ có trần.** Phần tuần tự đặt trần speedup (Amdahl), chi phí phối hợp còn có thể làm throughput giảm (USL); khi gần trần, hãy làm chỗ xếp hàng nhỏ đi (giữ khoá ngắn, tách dòng nóng) thay vì thêm node; shard không tách được một dòng nóng.
:::
