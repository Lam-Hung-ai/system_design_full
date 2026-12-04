---
lesson: hld/scale-and-performance/scalability/scaling-the-data
---

# Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào

Khi ứng dụng đã stateless (bài `scaling-the-app`), "cần thêm sức thì thêm máy" ở tầng ứng dụng gần như đúng nguyên xi. Ở tầng dữ liệu thì không, vì các bản sao phải **giống nhau**. Bài này trả lời một câu hỏi: vì sao thêm bản sao database giúp đọc được nhiều hơn mà không giúp ghi được nhiều hơn, và khi ghi quá tải thì muốn mở rộng phải trả giá gì.

:::scenario
App đặt món (giả định) đã scale out tầng ứng dụng: nhiều server chạy song song, thêm bớt dễ dàng. Nhưng tất cả đều đọc và ghi vào **một** database chính.

Ngày thường database gánh khoảng **5.000 lượt đọc** (xem thực đơn) và **300 lượt ghi** (đặt đơn) mỗi giây, trên một máy chịu được khoảng **10.000 thao tác/giây** (giả định) — tức chạy ở khoảng 53% sức. Sau đợt quảng cáo, lượt đọc tăng lên khoảng **24.000/giây** và lượt ghi lên **1.500/giây**: tổng **25.500 thao tác/giây**, gấp hơn hai lần rưỡi sức của máy. (Các con số ở bài này đếm *thao tác database mỗi giây*, là một lát cắt riêng của app; đừng quy đổi thẳng từ 3.000 request/giây ở bài `scale-up-vs-out`, nơi một request cần vài thao tác database.)

CPU database kẹt ở 100%, truy vấn xếp hàng dài rồi hết thời gian chờ. Đội kỹ thuật thêm 4 server ứng dụng. Không có gì khá hơn — thậm chí tệ hơn, vì bốn server mới chỉ gửi thêm việc đến *cùng một* database.
:::

:::problem
Hai cách ai cũng nghĩ tới đầu tiên, và mỗi cách hỏng một kiểu:

1. **Mua database to hơn (scale up).** Chạy được ngay, không đổi code. Nhưng như ở bài `scale-up-vs-out` (bài 01), nó có trần phần cứng và vẫn chỉ có *một* máy giữ mọi thứ (điểm lỗi đơn). Là bước đầu hợp lý, không phải lời giải cuối cùng.
2. **Dựng thêm một database thứ hai và chia tải ngẫu nhiên, không sao chép gì giữa hai máy.** Mỗi máy nhận một nửa lượt ghi, nên hai máy có **dữ liệu khác nhau**: khách đặt đơn ở máy A, lần sau trang "đơn của tôi" hỏi máy B và báo "chưa có đơn nào". Hỏng *tính đúng đắn*, không phải tốc độ. (Có kiến trúc cho nhiều máy cùng nhận ghi *và* đồng bộ với nhau, nhưng phải giải quyết xung đột khi hai máy sửa cùng một dữ liệu; đó là chủ đề của module `database-scaling`, không phải của bài này.) Cách sửa chỉ có hai hướng: nếu hai máy phải giữ *cùng* dữ liệu thì phải sao chép (replica, ngay dưới); nếu hai máy giữ dữ liệu *khác nhau* thì phải có quy tắc xác định khách nào ở máy nào (shard, ở phần cuối).

Cả hai đều né một câu hỏi: **làm sao có nhiều bản sao mà dữ liệu vẫn giống nhau — và bản sao giúp được phần nào của tải?** Câu trả lời tách thành hai nửa rất khác nhau: *đọc* và *ghi*.
:::

:::analogy
Hình dung một quán có **một cuốn sổ gốc** do một thu ngân giữ. Khách chỉ muốn xem thực đơn thì không cần chạm sổ gốc: ta **photo thực đơn thành nhiều bản** phát cho nhiều bàn. Càng nhiều bản photo, càng nhiều người xem cùng lúc.

Nhưng mỗi lần đổi giá, **mọi bản photo phải được sửa lại**. Người giữ bản photo nào cũng phải làm đủ mọi thay đổi. Photo thêm giúp người *đọc*, không giúp người *sửa*.

Muốn nhiều người sửa được cùng lúc thì phải **mở thêm quầy, mỗi quầy giữ một cuốn sổ riêng cho một nhóm khách**. Đổi lại, câu hỏi "tổng doanh thu hôm nay" phải hỏi mọi quầy.

**Chỗ phép ví dụ sai:** máy photo cho bản sao ngay lập tức, còn replica thật nhận thay đổi *trễ* một chút nên có lúc bản sao còn cũ. Và chia "nhóm khách" cho các quầy trong ví dụ là chuyện hiển nhiên; với dữ liệu thật, chọn cách chia là quyết định khó nhất của cả bài.
:::

:::terms
- **Primary** — node nhận mọi lượt ghi và giữ bản gốc; các node khác sao chép từ nó. (Còn gọi leader hoặc master.)
- **Replica (read replica)** — node giữ bản sao của primary, chỉ nhận đọc.
- **Replication (sao chép)** — quá trình primary gửi mọi thay đổi để replica áp dụng lại.
- **Replication lag** — khoảng trễ giữa lúc primary ghi xong và lúc replica thấy thay đổi đó.
- **Sao chép bất đồng bộ / đồng bộ** — *bất đồng bộ*: primary báo "đã lưu" ngay, replica nhận thay đổi sau (nên có lag); *đồng bộ*: primary chờ replica xác nhận rồi mới báo "đã lưu" (replica đồng bộ ít lag và ít mất dữ liệu hơn, nhưng ghi chậm hơn; thường chỉ một vài replica được đồng bộ, các replica khác vẫn bất đồng bộ nên vẫn có thể lag).
- **Read-your-writes** — bảo đảm một người dùng luôn thấy chính những gì họ vừa ghi.
- **Shard** — một phần dữ liệu được chia ra, nằm trên một node (hoặc nhóm node) riêng; mỗi shard có primary riêng.
- **Shard key** — thuộc tính dùng để quyết định một bản ghi nằm ở shard nào (ví dụ `user_id`).
- **Băm (hash)** — biến shard key thành một con số rồi lấy phần dư khi chia cho số shard để chọn shard; tải thường rải đều, nhưng các khoá "gần nhau" không còn nằm cạnh nhau (khác với chia theo khoảng, *range*).
- **Chia theo khoảng (range)** — mỗi shard giữ một dải giá trị liên tiếp của shard key (ví dụ shard 1 giữ ngày 1–10, shard 2 giữ ngày 11–20); truy vấn theo dải rất tiện, nhưng dễ dồn tải vào dải đang "nóng" (ví dụ ngày hôm nay).
- **Hot shard (hot spot)** — shard nhận tải nhiều hơn hẳn các shard còn lại.
- **Fan-out query (truy vấn xuyên shard)** — truy vấn phải hỏi nhiều shard rồi ghép kết quả.
:::

## Bản đồ ba loại công cụ

Trước khi đi vào chi tiết, hãy nhìn toàn cảnh: mở rộng dữ liệu có ba loại công cụ (gọi là A, B, C), mỗi loại giải quyết một phần khác nhau của tải và đòi một giá khác nhau.

:::figure{id="fig-map" kind="table" caption="Ba loại công cụ mở rộng tầng dữ liệu: mỗi loại giải quyết một phần khác nhau với giá khác nhau"}
| Loại | Giải quyết | **Không** giải quyết | Giá phải trả |
|---|---|---|---|
| A. Tối ưu và máy to hơn (scale up) | Cả đọc lẫn ghi, ở mức một máy | Trần phần cứng, điểm lỗi đơn | Chi phí; thường chưa phải đổi kiến trúc |
| B. Thêm replica | **Đọc** (chia đọc ra nhiều node) | **Ghi** (mọi node vẫn phải làm lại mọi lần ghi) và **dung lượng dữ liệu** (mỗi node giữ bản đầy đủ) | Thêm máy; replication lag |
| C. Shard | **Ghi** và dung lượng dữ liệu (mỗi shard nhận một phần) | Các truy vấn cần dữ liệu của nhiều shard trở nên đắt | Phức tạp; hot shard; shard key khó đổi |
:::

Ba loại này đắt dần về độ phức tạp, và nhiều hệ chỉ cần dừng ở A hoặc B (máy to hơn chỉ *mua thời gian* như ở bài `scale-up-vs-out`; xem thang ghi bên dưới). Thứ tự không cứng: nếu **đọc chiếm áp đảo tải** (ví dụ trên 90% — ngưỡng minh hoạ), công cụ cho đọc (cache, replica) thường đến trước vì rẻ và đúng chỗ; nếu **ghi** quá tải, hãy dùng thang ghi ở phần sau (nó có thêm vài việc rẻ trước khi tới shard).

## Read scaling: chia đọc ra nhiều replica

Với app đặt món, phần lớn là *xem thực đơn* — đọc chiếm áp đảo. Replica là cách tự nhiên: giữ vài bản sao và để chúng nhận phần đọc.

:::figure{id="fig-replica" kind="architecture" caption="Replica chia việc đọc ra nhiều node, trong khi mọi lượt ghi vẫn đi vào một primary"}
```mermaid
flowchart LR
  App[Ứng dụng] -->|ghi và một phần đọc| P[(Primary)]
  App -->|đọc| R1[(Replica 1)]
  App -->|đọc| R2[(Replica 2)]
  P -.->|sao chép thay đổi| R1
  P -.->|sao chép thay đổi| R2
```
:::

Đọc hình: nét liền là lưu lượng của ứng dụng — ghi chỉ đi đến primary, đọc được chia cho cả ba node. Nét đứt là việc nội bộ: primary gửi mọi thay đổi cho replica. Các nhà cung cấp dịch vụ database đều mô tả replica theo cách này: ứng dụng ghi vào primary, replica chỉ nhận đọc, và nhờ đó tổng lượng đọc tăng.

Vậy thêm replica có làm database chịu được *nhiều ghi hơn* không? Câu trả lời đi ngược trực giác của nhiều người, và hình sau cho thấy vì sao.

:::figure{id="fig-replay" kind="flow" caption="Một lần ghi vào primary thành một việc ghi trên mỗi node, nên thêm replica không chia nhỏ được việc ghi"}
```mermaid
flowchart LR
  W[1 đơn mới] --> P[(Primary: 1 việc ghi)]
  P --> R1[(Replica 1: làm lại 1 việc ghi)]
  P --> R2[(Replica 2: làm lại 1 việc ghi)]
```
:::

Đọc hình: một đơn mới vào primary, rồi *cùng thay đổi đó* được áp dụng lên từng replica. Với 3 node, một đơn thành **3 việc ghi**. Ghi không được chia nhỏ, nó được **nhân lên**: mỗi node đều phải làm đủ W lượt ghi mỗi giây, *bất kể có bao nhiêu node*. Vì vậy phần sức còn lại cho việc đọc của mỗi node luôn là `C − W`; thêm node không làm nó lớn lên, và chỉ khi ghi W tăng thì phần này mới co lại.

Hãy xem điều này bằng con số.

:::example{id="ex-capacity"}
**Giả định đơn giản hoá (không phải số đo):** mỗi node chịu được **C = 10.000 thao tác/giây**; một lần đọc hay một lần ghi đều tính là 1 thao tác; đọc được chia đều cho tất cả **n node** (n là *tổng* số node, kể cả primary; khác với "N + 1" ở bài 01, nơi N là số máy cần cho đủ tải); và mỗi node phải áp dụng **toàn bộ W lượt ghi/giây**. Khi đó mỗi node còn `C − W` sức cho việc đọc, nên:

`dung lượng đọc tối đa = n × (C − W)` (lượt đọc/giây)

| Tải ghi W | n = 1 | n = 2 | n = 3 | n = 4 |
|---|---|---|---|---|
| 300/giây (ngày thường) | 9.700 | 19.400 | 29.100 | 38.800 |
| 1.500/giây (sau quảng cáo) | 8.500 | 17.000 | **25.500** | 34.000 |
| 5.000/giây | 5.000 | 10.000 | 15.000 | 20.000 |
| 9.000/giây | 1.000 | 2.000 | 3.000 | 4.000 |

**Áp vào tình huống:** sau quảng cáo cần đọc 24.000/giây với W = 1.500. Với n = 2 chỉ được 2 × 8.500 = 17.000 (thiếu). Với n = 3 được 3 × 8.500 = **25.500** (đủ, còn dư 1.500). Vậy cần **3 node** (1 primary + 2 replica). (Số 25.500 ở đây là *dung lượng đọc* của 3 node, trùng ngẫu nhiên với tổng tải 25.500 ở tình huống mở đầu; hai đại lượng khác nhau.)

**Điều bảng nói thêm:** dung lượng *ghi* tối đa của cả hệ luôn chỉ bằng C = 10.000/giây dù có bao nhiêu node, vì mỗi node phải làm lại mọi lần ghi. Và khi W tiến gần C (hàng 9.000), thêm node gần như vô nghĩa: mỗi node chỉ còn 1.000 sức cho đọc.
:::

:::interactive{id="calc-replicas" kind="calculator"}
*Ghi chú cho người dựng web: đây là spec widget, không phải đoạn văn của bài.*

**Mục đích:** người học tự kéo và *thấy* thêm replica giúp đọc ít dần khi tải ghi tăng.

**Đầu vào:** số node n (1–10); sức chứa mỗi node C (mặc định 10.000/giây); tải ghi W (0–C, bước 100); tải đọc cần phục vụ R (mặc định 24.000/giây).

**Đầu ra:** dung lượng đọc tối đa `n × (C − W)`; số node tối thiểu để đạt R (`⌈R ÷ (C − W)⌉`, hoặc "không thể" nếu W ≥ C); phần sức bị dùng để làm lại việc ghi (`n × W` trên tổng `n × C`) hiển thị thành thanh xếp chồng "ghi lặp / đọc / còn dư". Cảnh báo đỏ khi R vượt dung lượng đọc.

**Công thức:** `dung_luong_doc = n × (C − W)`; `n_min = ceil(R / (C − W))`; `ti_le_ghi_lap = W / C`.

**Điều người học nên tự phát hiện:** kéo W lên thì đường dung lượng theo n dẹt dần; ở W gần C, thêm n không thêm được gì.
:::

:::checkpoint{id="cp-writes-bound" objective="1"}
**Câu hỏi.** Một database có CPU 95% vì **9.000 lượt ghi và 500 lượt đọc** mỗi giây (máy chịu 10.000 thao tác/giây). Đồng nghiệp đề nghị: "thêm 10 read replica để chia tải". Chuyện gì sẽ xảy ra với primary, và vì sao?

**Đáp án.** Gần như không đổi: primary vẫn nhận **9.000 lượt ghi/giây**, vì replica không nhận ghi, chúng chỉ sao chép lại từ primary. Replica chỉ lấy đi nhiều nhất 500 lượt đọc, tức khoảng 5% tải (từ 9.500 xuống khoảng 9.050 thao tác/giây nếu có 10 replica chia đọc). Và mỗi replica đều phải áp dụng lại 9.000 lượt ghi, nên chính chúng cũng gần đầy. Vấn đề ở đây là *ghi*, nên cần giảm hoặc chia nhỏ việc ghi (phần sau), không phải thêm bản sao.
:::

:::checkpoint{id="cp-capacity" objective="2"}
**Câu hỏi.** Giữ giả định C = 10.000/giây. Tải ghi là W = 3.000/giây và cần phục vụ 40.000 lượt đọc/giây. Cần tối thiểu bao nhiêu node (chưa tính node dự phòng)?

**Đáp án.** Mỗi node còn `10.000 − 3.000 = 7.000` sức cho đọc. `40.000 ÷ 7.000 ≈ 5,7`, làm tròn lên **6 node**. Kiểm tra: 6 × 7.000 = 42.000 ≥ 40.000, còn 5 × 7.000 = 35.000 < 40.000 nên 5 node không đủ. (Người nhầm "tải đọc ÷ C" sẽ ra 4 node — quên rằng mỗi node phải dành 3.000 để làm lại việc ghi.)
:::

## Hệ quả của sao chép bất đồng bộ: replication lag

Có một lưu ý quan trọng: với sao chép bất đồng bộ, replica nhận thay đổi từ primary *sau* khi primary ghi xong, nên có một khoảng trễ. Đây là **replication lag**. Tài liệu của các hệ database phổ biến đều nói rõ: dữ liệu trên replica đến muộn hơn primary một khoảng đo được, và chạy cùng một truy vấn trên primary và replica gần như cùng lúc có thể ra kết quả khác nhau.

Vì sao không chờ replica xong rồi mới báo "đã lưu" (sao chép đồng bộ) cho hết lag? Làm được, nhưng mỗi lần ghi phải chờ các replica đồng bộ xác nhận (tức replica chậm nhất trong nhóm đó), và một replica đồng bộ sập có thể làm ghi bị kẹt. Lại thường chỉ một vài replica được đồng bộ; các replica còn lại vẫn có thể lag, nên đọc từ một replica bất kỳ vẫn có thể thấy dữ liệu cũ. Nên nhiều hệ chọn bất đồng bộ và chấp nhận lag; các mức đồng bộ ở giữa thuộc module `database-scaling`.

:::figure{id="fig-lag" kind="sequence" caption="Đọc từ replica ngay sau khi ghi có thể thấy dữ liệu cũ, vì thay đổi chưa kịp sao chép"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant K as Khách (qua ứng dụng)
  participant P as Primary
  participant R as Replica
  K->>P: đặt đơn #901
  P-->>K: đã lưu
  Note over P,R: sao chép #901 đã bắt đầu, sẽ đến sau ~200 ms (giả định)
  K->>R: xem "đơn của tôi"
  R-->>K: danh sách chưa có #901
  P-->>R: #901 đến nơi (trễ ~200 ms)
```
:::

Đọc hình từ trên xuống: đơn #901 được lưu đúng ở primary. Nhưng trang "đơn của tôi" đọc từ replica *trước khi* thay đổi tới nơi, nên khách không thấy đơn vừa đặt. Đơn không mất; chỉ là bản sao chưa kịp cập nhật. (Với giả định lag 200 ms, lỗi này xảy ra nếu khách xem lại trong vòng 200 ms sau khi đặt — một app tự chuyển trang ngay sau khi đặt sẽ gặp lỗi này thường xuyên.)

Lag còn nối với bảng dung lượng ở trên. Replica chạy sát 100% sức thì áp dụng thay đổi không kịp: lag *tăng mãi*, giống hàng đợi ở bài `scaling-the-app` khi tốc độ đến lớn hơn tốc độ xử lý. Ví dụ 3 node ở tình huống sau quảng cáo: mỗi node gánh `8.000 đọc + 1.500 ghi = 9.500` thao tác (95% sức), nên chỉ cần tăng nhẹ là lag bắt đầu dâng. Vì vậy cần dư sức cho replica, không chạy sát trần.

:::steps
**Cách giảm tình huống trên — gọi là *read-your-writes* (người dùng luôn thấy chính cái mình vừa ghi), mức ý tưởng:**

1. Với dữ liệu **người dùng vừa tự ghi**, đọc từ **primary** trong một khoảng ngắn sau khi ghi (ví dụ vài giây — giả định), rồi mới quay lại replica.
2. Với dữ liệu mà người dùng **không** vừa sửa và chấp nhận hơi cũ (thực đơn), cứ đọc từ replica.
3. **Theo dõi** replication lag như một chỉ số; lag vượt ngưỡng thì đưa lượt đọc về primary hoặc giảm tải ghi.

Các kiểu sao chép và kỹ thuật bảo đảm read-your-writes chi tiết nằm ở module `hld/data/database-scaling`.
:::

:::checkpoint{id="cp-lag" objective="3"}
**Câu hỏi.** Sau khi đặt đơn, khách được chuyển thẳng đến trang "đơn của tôi" và thấy danh sách trống. Đội hỗ trợ kết luận "hệ thống làm mất đơn". Bạn nghi ngờ điều gì trước tiên, và kiểm tra thế nào?

**Đáp án.** Nghi **replication lag**: đơn có thể đã lưu ở primary nhưng trang đọc từ replica chưa nhận thay đổi. Kiểm tra bằng cách đọc cùng đơn trực tiếp từ primary: nếu có ở primary thì không mất đơn. Cách sửa là đọc dữ liệu vừa ghi của chính người dùng từ primary trong vài giây đầu (hoặc dùng khả năng read-your-writes của hệ). Không nên kết luận "mất đơn" nếu chưa so primary với replica.
:::

## Write scaling: thứ rẻ trước, shard cuối cùng

Giờ tới nửa còn lại. Khi primary quá tải vì **ghi**, replica không cứu được. Nhưng đừng vội chia database. Thang dưới đây là phần chi tiết của loại A (bước 1 và 3) cộng thêm hàng đợi (bước 2), đặt *trước* loại C (bước 4). Thứ tự xếp theo "mua được nhiều thời gian mà ít phải đổi cách làm hoặc ít để lại gánh nặng lâu dài": bớt việc và làm phẳng đỉnh thường rẻ nhất; máy to hơn làm được nhanh nhất nhưng chỉ *mua thời gian* (có trần, vẫn một điểm lỗi, như ở bài `scale-up-vs-out`); shard để lại gánh nặng lớn nhất. Nếu đang cháy cần cầm máu ngay trong ngày thì nâng máy trước rồi quay lại bước 1–2; thứ tự là kinh nghiệm, không cứng.

:::decision
Khi ghi quá tải, đi theo thứ tự từ rẻ đến đắt và dừng khi đã đủ:

| Thứ tự | Việc làm | Hiệu quả | Giá phải trả |
|---|---|---|---|
| 1 | **Bớt việc ghi:** bỏ index không dùng (mỗi index là thêm việc cho mỗi lần ghi), gom nhiều bản ghi vào một giao dịch, gộp bộ đếm (ví dụ lượt xem) trong bộ nhớ rồi ghi một lần | Giảm W mà không đổi kiến trúc | Phải sửa code; dữ liệu gộp có thể trễ, và số đang gộp trong bộ nhớ **mất nếu process chết** trước khi ghi |
| 2 | **Làm phẳng đỉnh:** đặt hàng đợi (nơi việc xếp hàng chờ xử lý, học ở bài `scaling-the-app` ngay trước bài này) trước database để đỉnh ngắn không cần máy cho đỉnh | Qua được cú sốc ngắn | Ghi hoàn tất *sau*; người dùng thấy trạng thái "đang xử lý" |
| 3 | **Máy to hơn cho primary** (scale up) | Tăng C | Có trần phần cứng; vẫn một điểm lỗi |
| 4 | **Shard** | Tổng sức ghi và dung lượng tăng theo số shard (nếu chia đều) | Truy vấn xuyên shard, hot shard, shard key khó đổi |
:::

Chỉ khi cả bốn bước không đủ — hoặc khi **dung lượng dữ liệu** vượt một máy — mới cần shard. Tài liệu hướng dẫn kiến trúc của các nhà cung cấp cloud cũng nói tương tự: nếu bottleneck là đọc thì replica và cache đủ mà không cần phức tạp của shard; shard dành cho trường hợp ghi hoặc dung lượng vượt một máy.

## Shard: chia dữ liệu để chia việc ghi

Shard giải đúng điều replica không làm được: mỗi shard là một nhóm riêng (có primary riêng) chỉ giữ một phần dữ liệu, nên mỗi lần ghi chỉ làm việc ở *một* shard thay vì ở mọi node.

:::figure{id="fig-shard" kind="architecture" caption="Shard chia dữ liệu: router chọn shard theo shard key nên mỗi shard chỉ nhận một phần lượt ghi"}
```mermaid
flowchart LR
  App[Ứng dụng] --> Rt[Router: chọn shard theo shard key]
  Rt -->|khoá thuộc nhóm 1| S1[(Shard 1)]
  Rt -->|khoá thuộc nhóm 2| S2[(Shard 2)]
  Rt -->|khoá thuộc nhóm 3| S3[(Shard 3)]
```
:::

Đọc hình: ứng dụng không còn nói chuyện với một database mà với một router. Router nhìn **shard key** của yêu cầu (ví dụ mã khách) rồi gửi đến đúng một shard. Mỗi shard vẫn có thể có replica riêng, nhưng bài này chỉ cần ý chính: **ghi được chia ra**, nên sức ghi tăng theo số shard khi chia đều.

Vấn đề là: "chia đều" phụ thuộc hoàn toàn vào việc chọn shard key. Hãy xem với bảng đơn hàng của app đặt món.

:::example{id="ex-shardkey"}
**Giả định (không phải số đo):** tổng tải ghi **W = 12.000 đơn/giây** (đã vượt một máy 10.000), chia thành **4 shard**, mỗi shard chịu được 10.000 ghi/giây. Trong lúc khuyến mãi, **một quán chiếm 50% số đơn**. Chỉ xét tải ghi cho đơn giản. (Đây là **giả định cực đoan**: tải ghi gấp 8 lần tình huống mở đầu và một quán nhận 6.000 đơn/giây; chọn để hiệu ứng lộ rõ, không phải số thật.)

Hai cách chọn shard key cho bảng đơn:

- **Key A: `user_id`** (băm theo mã khách). Mỗi khách chỉ có một vài đơn nên tải rải đều. Nhưng câu hỏi "đơn mới nhất của quán X" phải hỏi **cả 4 shard** (truy vấn xuyên shard, fan-out).
- **Key B: `restaurant_id`** (băm theo mã quán). "Đơn của quán X" nằm gọn một shard. Nhưng toàn bộ đơn của quán đang khuyến mãi dồn vào **một** shard.

:::

:::figure{id="fig-hot" kind="table" caption="Cùng 4 shard và cùng 12.000 ghi/giây, chọn shard key khác nhau cho tải mỗi shard rất khác nhau"}
| Shard | Key A: `user_id` — tải ghi/giây (% sức 10.000 của shard) | Key B: `restaurant_id`, quán hot chiếm 50% — tải ghi/giây (% sức 10.000 của shard) |
|---|---|---|
| Shard 1 (có quán hot) | 3.000 (30%) | **7.500 (75%)** = 6.000 của quán hot + 1.500 |
| Shard 2 | 3.000 (30%) | 1.500 (15%) |
| Shard 3 | 3.000 (30%) | 1.500 (15%) |
| Shard 4 | 3.000 (30%) | 1.500 (15%) |
| **Tổng ghi tối đa trước khi shard đầu tiên đầy** | `4 × 10.000 =` **40.000/giây** | `10.000 ÷ 0,625 =` **16.000/giây** |
:::

Cách tính hàng cuối với Key B: shard có quán hot nhận `50% + 50% ÷ 4 = 62,5%` của **tổng tải ghi** (khác với 75% ở bảng, vốn là phần trăm *sức chứa của shard đó* khi W = 12.000: 7.500 ÷ 10.000). Nó đầy khi `W × 0,625 = 10.000`, tức `W = 16.000`. Dù có 4 shard (lý thuyết chứa được 40.000), hệ chỉ chịu được **40%** vì **shard đông nhất quyết định sức chứa thực**. Đó là hot shard.

**Hỏi thêm:** nếu tải tăng lên W = 16.000? Với Key A mỗi shard nhận `16.000 ÷ 4 = 4.000` (40% sức); với Key B shard hot nhận `16.000 × 0,625 = 10.000` (100% sức) — đã đầy, trong khi ba shard kia mới 20% (`16.000 × 0,125 = 2.000`).

**Cách giảm hot shard** (ý tưởng, chi tiết ở module `database-scaling`): dùng *key ghép* (ví dụ `restaurant_id` kèm một số ngẫu nhiên nhỏ 0–3 cho quán hot, để đơn của quán rải ra 4 shard — đổi lại "đơn của quán X" phải hỏi 4 shard), hoặc tách riêng quán hot ra một shard/nhóm máy riêng.

**Về bài 01:** ví dụ trục Z ở bài `scale-up-vs-out` (nhà hàng 1–5.000 vào nhóm A) chỉ minh hoạ *chia theo nhóm*. Ví dụ ở đây cho thấy khi tải giữa các quán không đều thì chọn key và cách chia cần cẩn thận — hai bài không mâu thuẫn.

Với Key A, cái giá là truy vấn xuyên shard: "đơn mới nhất của quán X" phải hỏi cả 4 shard rồi ghép kết quả, và chậm theo shard chậm nhất.

:::aside
**Tuỳ chọn — vì sao xuyên shard chậm hơn:** nếu mỗi shard chậm hơn 50 ms trong 1% số lần (giả định, các shard độc lập), một truy vấn phải chờ cả 4 shard sẽ chậm trong `1 − 0,99⁴ ≈ 3,94%` số lần, so với 1% khi chỉ hỏi một shard; hỏi 10 shard thì khoảng 9,6%.
:::

:::interactive{id="calc-shard-skew" kind="calculator"}
*Ghi chú cho người dựng web: đây là spec widget, không phải đoạn văn của bài.*

**Mục đích:** người học tự kéo và *thấy* một quán chiếm nhiều đơn làm sức chứa thực của hệ shard tụt thế nào.

**Đầu vào:** số shard S (2–16); sức ghi mỗi shard C (mặc định 10.000/giây); tổng tải ghi W (mặc định 12.000/giây); tỉ lệ đơn của quán hot p (0–100%, mặc định 50%).

**Đầu ra:** tải trên shard hot và trên mỗi shard còn lại (số và % của C), vẽ thành các cột; sức chứa thực `C ÷ (p + (1 − p) ÷ S)` so với lý thuyết `S × C` (phần trăm); tô đỏ khi shard hot vượt C.

**Công thức:** `ti_le_shard_hot = p + (1 − p) / S`; `tai_hot = W × ti_le_shard_hot`; `tai_khac = W × (1 − p) / S`; `suc_chua_thuc = C / ti_le_shard_hot`.

**Điều người học nên tự phát hiện:** thêm shard khi p lớn gần như không nâng được sức chứa thực (khi p = 50%, S = 4 → 16.000; S = 16 → 18.824; trần tiệm cận 2C = 20.000), vì tải bị kẹt ở một shard.
:::

:::checkpoint{id="cp-shardkey" objective="5"}
**Câu hỏi.** Một đồng nghiệp đề xuất shard bảng đơn hàng theo **ngày đặt đơn** (đơn của mỗi ngày nằm ở một shard) để báo cáo theo ngày chạy nhanh. Chỉ ra vấn đề lớn nhất của đề xuất này với tải ghi.

**Đáp án.** Mọi đơn *mới* trong ngày hôm nay đều thuộc cùng một shard, nên **toàn bộ tải ghi dồn vào một shard** (hot shard) trong khi các shard ngày cũ gần như nhàn rỗi. Nghĩa là không hề chia được việc ghi — chính mục đích của shard. Hướng khắc phục là chọn key rải đều theo thời điểm ghi (ví dụ băm `user_id` hoặc mã đơn) và phục vụ báo cáo theo ngày bằng cách khác (ví dụ một kho dữ liệu riêng cho phân tích), đổi lại chấp nhận truy vấn theo ngày phải xuyên shard nếu làm trực tiếp.
:::

## So sánh, đánh đổi và khi hỏng

:::compare
| Tiêu chí | Replica (read scaling) | Shard (write scaling) |
|---|---|---|
| Mở rộng được | Đọc (không giúp dung lượng dữ liệu: mỗi node giữ bản đầy đủ) | Ghi và dung lượng dữ liệu |
| Có làm việc ghi nhẹ đi không | **Không** (mỗi node làm lại mọi lần ghi) | **Có** (mỗi shard nhận một phần) |
| Độ phức tạp ứng dụng | Thấp: chủ yếu tách đường đọc và đường ghi | Cao: router, shard key, truy vấn xuyên shard |
| Rủi ro dữ liệu | Đọc dữ liệu cũ (replication lag) | Giao dịch và truy vấn xuyên shard khó và chậm; hot shard |
| Khó đảo ngược | Dễ: thêm hoặc bớt replica | Khó: đổi shard key *hoặc đổi số shard* đều phải chia lại dữ liệu (chi tiết ở `database-scaling`) |
| Khi nào nên dùng | Đọc chiếm phần lớn tải; chấp nhận hơi cũ | Ghi hoặc dung lượng vượt một máy sau khi đã thử các bước rẻ |
| Khi nào **không** nên | Bottleneck là ghi | Bottleneck là đọc; một máy còn chịu được |
:::

:::tradeoff
- **Replica đổi tiền và độ tươi lấy sức đọc:** mỗi replica là thêm một máy (các nhà cung cấp tính tiền như một instance bình thường) và có thể đọc dữ liệu hơi cũ.
- **Shard đổi sự đơn giản lấy sức ghi:** ghi nhiều hơn một máy, nhưng mất khả năng hỏi "tất cả" rẻ, mất giao dịch đơn giản trên nhiều shard, và phải chọn key khó sửa. Thêm shard về sau cũng không miễn phí: với cách băm lấy phần dư, đổi số shard (ví dụ 4 lên 5) làm phần lớn khoá chuyển sang shard khác nên phải di chuyển dữ liệu; cách giảm thiệt hại thuộc module `database-scaling`. Mỗi bước đổi *một phần* đơn giản lấy *một phần* sức chứa; bước nào dừng lại được thì nên dừng (điều kiện chọn nằm ở bảng so sánh trên).
:::

:::failure
| Hỏng cái gì | Chuyện gì xảy ra | Giảm thiểu |
|---|---|---|
| **Một replica** | Mất bớt sức đọc. Với n = 3 (dung lượng 25.500) mất 1 node còn 2 × 8.500 = 17.000 < 24.000: các node còn lại quá tải, có thể dây chuyền | Dự phòng thêm một node (cách tính "N + 1" ở bài `scale-up-vs-out`) |
| **Primary** | Ghi dừng đến khi một replica được nâng lên làm primary (failover). Nếu sao chép là bất đồng bộ, những thay đổi cuối chưa kịp tới replica có thể **mất** | Thiết kế failover, chọn mức đồng bộ phù hợp (module `database-scaling`) |
| **Một shard** | Khách thuộc shard đó không đặt được đơn (khoảng 1/4 khách với 4 shard); truy vấn xuyên shard thiếu hoặc lỗi | Mỗi shard có replica riêng và failover riêng; truy vấn xuyên shard phải xử lý thiếu một shard |
| **Replication lag tăng vọt** | Replica phục vụ dữ liệu ngày càng cũ | Theo dõi lag; vượt ngưỡng thì đọc từ primary hoặc giảm tải ghi |
:::

:::pitfall
- **"Thêm replica thì database nhanh hơn nói chung."** Dễ tin vì replica "chia tải". Nhưng chỉ chia phần *đọc*; mỗi replica vẫn áp dụng mọi lần ghi (xem hàng W = 9.000 trong bảng dung lượng).
- **"Replica luôn có dữ liệu giống primary."** Dễ tin vì tên là "bản sao". Sao chép thường bất đồng bộ nên replica có thể trễ.
- **"Shard là cách mở rộng chuẩn khi database chậm."** Dễ tin vì các hệ lớn đều shard. Nhưng shard là loại công cụ đắt nhất và khó quay lại; nhiều hệ chạy tốt với một máy mạnh cộng replica và cache.
- **"Chia đều dữ liệu là chia đều tải."** Dễ tin vì số hàng mỗi shard bằng nhau. Tải tính theo *lượt truy cập*: một quán khuyến mãi dồn tải vào một shard (bảng `fig-hot`).
:::

:::checkpoint{id="cp-choose" objective="4"}
**Câu hỏi.** Chọn bước đầu tiên nên làm cho từng tình huống (giữ giả định C = 10.000/giây):

a. Primary 85% CPU, trong đó 8.000 là đọc thực đơn và 500 là ghi đơn (đọc chiếm ~94% tải).
b. Primary 90% CPU từ 9.000 lượt ghi/giây; trong đó 5.000 là cập nhật bộ đếm "số lượt xem quán" chạy mỗi lần có người xem.
c. Primary đầy 95% từ ghi đơn hàng thật (khoảng 9.500/giây) sau khi đã tối ưu, đã có hàng đợi, đã dùng máy lớn nhất có thể; dữ liệu cũng sắp hết ổ đĩa.

**Đáp án.**
a. **Replica (và/hoặc cache)** — đọc chiếm trên 90% tải nên công cụ cho đọc đến trước máy to hơn; ghi chỉ 500/giây nên shard là quá tay. Kiểm tra: với n = 2, mỗi node còn `4.000 đọc + 500 ghi = 4.500` (45%).
b. **Bớt việc ghi (bước 1 của thang ghi):** gộp bộ đếm trong bộ nhớ rồi ghi theo lô thay vì ghi mỗi lượt xem; có thể bớt được phần lớn 5.000 ghi/giây (giả định: nhiều lượt xem rơi vào cùng một quán trong mỗi lần gộp, nên gộp lại thành ít lần ghi hơn nhiều). Replica không giúp vì vấn đề là ghi.
c. **Shard** — mọi bước rẻ hơn đã dùng hết và dung lượng cũng sắp hết một máy; đây đúng là điều kiện shard. Khi đó dành nhiều công cho việc chọn shard key (phần trên).
:::

:::takeaway
1. Dữ liệu khó mở rộng hơn ứng dụng vì các bản sao phải **giống nhau**; vì vậy "đọc" và "ghi" phải được mở rộng bằng hai cách khác nhau.
2. **Replica mở rộng đọc, không mở rộng ghi**: mỗi replica phải làm lại mọi lần ghi. Trong mô hình đơn giản của bài (một đọc = một ghi = một lần làm lại trên mỗi node) thì `dung lượng đọc = n × (C − W)`. Thực tế một lần ghi thường tốn hơn một lần đọc, còn replica hay áp dụng thay đổi tuần tự nên khi chạy sát tải sẽ bị lag. Cái giá là máy thêm và replication lag.
3. Muốn mở rộng ghi: thử **bớt việc ghi, làm đệm, máy to hơn** trước, rồi mới **shard**; shard trả giá bằng truy vấn xuyên shard, nguy cơ hot shard và shard key khó đổi. Bài sau (`bottlenecks`) dạy cách *biết* bottleneck nằm ở đâu để chọn đúng bước.
:::
