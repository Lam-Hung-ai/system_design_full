---
lesson: hld/scale-and-performance/rate-limiting/limit-algorithms
---

# Thuật toán rate limiting: bucket và window

Giới hạn tốc độ nghe như chuyện đếm đơn giản, nhưng *đếm theo thời gian* có nhiều cách, và mỗi cách quyết định ai bị chặn oan, ai lọt lưới, và tốn bao nhiêu bộ nhớ. Bài này trả lời một câu hỏi thiết kế: làm sao đếm và giới hạn số request theo thời gian, và năm thuật toán phổ biến đổi lấy điều gì về độ chính xác, khả năng chịu burst (một cụm request dồn dập trong thời gian ngắn) và bộ nhớ.

:::scenario
Một dịch vụ API tìm kiếm có tải bình thường khoảng **1.000 request/giây** (giả định). Một khách hàng chạy script lỗi, vòng lặp gửi **2.000 request/giây** liên tục; các khách còn lại bắt đầu thấy timeout.

Đội kỹ thuật thêm quy tắc "mỗi khách tối đa **100 request/phút**": đếm số request trong từng phút đồng hồ, sang phút mới thì xoá bộ đếm. Script lỗi bị chặn, mọi người thở phào.

Nhưng khi nhìn kỹ log, họ thấy một khách vẫn gửi được **200 request trong chưa đầy 2 giây**, đúng lúc chuyển phút — gấp đôi mức cho phép — dù bộ đếm chưa bao giờ báo vượt 100. Quy tắc "đúng" mà vẫn lọt. Vì sao?
:::

:::problem
Hãy thử bốn cách mà ai cũng nghĩ tới đầu tiên, và xem mỗi cách hỏng ra sao.

1. **Không giới hạn.** Một khách lỗi hoặc xấu ngốn hết năng lực; mọi khách khác chịu thiệt (chính là sự cố ở trên).
2. **Đếm theo từng phút đồng hồ, xoá khi sang phút mới.** Rẻ, nhưng cho lọt tới gấp đôi mức cho phép ở ranh giới giữa hai phút.
3. **Lưu mốc thời gian của từng request để đếm chính xác trong 60 giây gần nhất.** Chính xác, nhưng bộ nhớ tăng theo (limit × số khách): mỗi khách giữ tới 100 mốc.
4. **Ép đều: tối đa 1 request mỗi 0,6 giây** (100/phút chia đều). Chặn oan người dùng thật: một trang web gọi 10 API cùng lúc khi tải trang sẽ bị từ chối chín lần dù cả phút đó họ chỉ dùng rất ít.

Bốn cách hỏng theo bốn kiểu: *quá lỏng*, *không chính xác ở biên*, *quá đắt*, *quá cứng*. Câu hỏi thật sự: **đếm theo thời gian thế nào để vừa đủ chính xác, vừa cho phép burst hợp lý, vừa rẻ?** Năm thuật toán dưới đây là các câu trả lời khác nhau.
:::

:::analogy
Hãy nghĩ tới **hộp vé ở cổng công viên**. Cứ mỗi giây, nhân viên bỏ thêm một vé vào hộp; hộp chứa tối đa 5 vé. Khách muốn vào phải lấy một vé; hộp trống thì phải chờ hoặc bị từ chối. Hộp đầy cho phép một nhóm 5 người vào cùng lúc, nhưng về lâu dài chỉ khoảng 1 người mỗi giây.

Các thuật toán còn lại (sẽ học ở các mục sau) là cách quản lý cổng khác: *cổng xoay chỉ cho đúng 1 người/giây, người thừa xếp hàng* (leaky bucket); *tờ giấy đếm theo từng giờ đồng hồ, sang giờ mới thì xoá số* (fixed window); *sổ ghi giờ vào của từng người* (sliding window log).

**Chỗ phép ví dụ sai (1):** trong hệ thống thật không có nhân viên nào bỏ vé. Số vé được tính "lười" mỗi khi có request, dựa vào thời điểm lần tính trước (sẽ thấy ở ví dụ chạy tay).

**Chỗ phép ví dụ sai (2):** cổng công viên chỉ có một nhân viên đếm, còn API thường chạy trên nhiều server cùng lúc — chuyện của bài sau.
:::

:::terms
- **Rate limiting** — giới hạn số request một đối tượng được gửi trong một khoảng thời gian.
- **Rate limiter** — thành phần quyết định, với mỗi request, cho qua hay từ chối.
- **Key** — đối tượng bị giới hạn: user id, API key, địa chỉ IP… Mỗi key có bộ đếm riêng.
- **Limit** — mức tối đa cho phép, ví dụ 100 request/phút.
- **Burst** — một cụm request đến dồn dập trong thời gian ngắn, vượt tốc độ trung bình.
- **Window (cửa sổ thời gian)** — khoảng thời gian dùng để đếm, ví dụ "mỗi phút".
- **Capacity (B) và refill rate (r)** — với kiểu "xô": dung lượng tối đa của xô và tốc độ xô được nạp thêm mỗi giây.
:::

:::concept
Một **rate limiter** là một hàm `cho_qua(key, bây_giờ) → có / không`, giữ một ít trạng thái cho mỗi key. Năm thuật toán khác nhau ở đúng hai điều: *trạng thái nào được giữ* và *cách cập nhật nó theo thời gian*.
:::

## Năm thuật toán, hai họ

:::figure{id="fig-map" kind="table" caption="Năm thuật toán thuộc hai họ: họ xô theo dõi một lượng 'còn được dùng', họ cửa sổ đếm request trong một khoảng thời gian"}
| Họ | Câu hỏi nó trả lời | Thuật toán | Trạng thái mỗi key |
|---|---|---|---|
| **Xô** | Còn bao nhiêu "quota" đang tích sẵn? | **Token Bucket** | 2 số: số token, thời điểm cập nhật |
| | Hàng đợi đang chứa bao nhiêu? | **Leaky Bucket** | hàng đợi tối đa B request |
| **Cửa sổ** | Trong cửa sổ cố định này đã có mấy request? | **Fixed Window Counter** | 1 bộ đếm |
| | Trong 60 giây gần nhất có mấy request? (chính xác) | **Sliding Window Log** | tối đa `limit` mốc thời gian |
| | Trong 60 giây gần nhất có khoảng mấy request? (xấp xỉ) | **Sliding Window Counter** | 2 bộ đếm |
:::

## Token Bucket: xô vé nạp đều

Mỗi key có một xô chứa tối đa **B** token. Xô được nạp **r** token mỗi giây (không vượt B). Mỗi request lấy 1 token để được qua; xô không còn đủ 1 token thì request bị từ chối. Xô đầy cho phép burst tới B request; sau đó tốc độ bền vững bị giới hạn ở r.

:::figure{id="fig-token-flow" kind="flow" caption="Token Bucket: token được nạp đều vào xô, mỗi request lấy một token để qua, hết token thì bị từ chối"}
```mermaid
flowchart LR
  R["Vòi: thêm r token mỗi giây"] --> B[("Xô token<br/>chứa tối đa B")]
  Q["Request đến"] --> B
  B -->|"còn ≥ 1 token: lấy 1"| P["Cho qua"]
  B -->|"hết token"| X["Từ chối"]
```
:::

Hệ thống thường không chạy tiến trình nền để bỏ token. Nó **tính lười**: mỗi khi có request, tính xô đã được nạp bao nhiêu kể từ lần cập nhật trước:

`token = min(B, token_cũ + (bây_giờ − lần_cập_nhật_trước) × r)`

Chỉ hai số cần lưu mỗi key: `token` và `lần_cập_nhật_trước`.

:::example{id="ex-token-trace"}
**Giả định minh hoạ:** B = 5 token, r = 1 token/giây, xô đầy lúc t = 0. Mỗi request lấy 1 token.

| Thời điểm | Request đến | Token sau khi nạp | Kết quả | Token còn lại |
|---|---|---|---|---|
| t = 0 | 6 cùng lúc | 5 | 5 qua, **1 từ chối** | 0 |
| t = 0,5 s | 1 | 0 + 0,5×1 = 0,5 | **từ chối** (0,5 < 1) | 0,5 |
| t = 1,0 s | 1 | 0,5 + 0,5×1 = 1,0 | qua | 0 |
| t = 4,0 s | 1 | 0 + 3×1 = 3 | qua | 2 |
| t = 14,0 s | 1 | min(5, 2 + 10×1) = **5** (bị chặn ở B, không phải 12) | qua | 4 |

Lưu ý hàng t = 0,5 s: request bị từ chối vẫn cập nhật `token` và `lần_cập_nhật_trước`, nên lần tính kế tiếp luôn dựa vào mốc gần nhất. Dòng cuối cho thấy xô *không tích vô hạn*: khách im lặng 10 giây cũng chỉ tích tối đa 5 token. Từ đó có công thức: trong một khoảng T giây, số request tối đa qua được là **B + r × T**. Kiểm tra ở hàng 1–3: trong 1 giây đầu, 5 request lúc t = 0 và 1 request lúc t = 1,0 giây, tổng 6 = 5 + 1×1.
:::

:::checkpoint{id="cp-token" objective="1"}
**Câu hỏi.** Một token bucket có B = 10 và r = 2 token/giây, xô đầy lúc bắt đầu. Client gửi request nhanh hết mức liên tục trong 5 giây đầu tiên (tính cả request đến đúng t = 5 s). Tối đa bao nhiêu request qua được? Và sau khi xô cạn, tốc độ bền vững là bao nhiêu?

**Đáp án.** Tối đa B + r × T = 10 + 2 × 5 = **20** request: 10 qua ngay lập tức, rồi mỗi giây thêm 2. Sau khi xô cạn, tốc độ bền vững là **2 request/giây** (= r). Nhầm thường gặp: nghĩ chỉ r × T = 10; quên rằng xô đầy ban đầu cho phép thêm B request.
:::

## Leaky Bucket: xô thủng, đầu ra đều

Bản phổ biến nhất của leaky bucket là một **hàng đợi** dung lượng B: request mới được xếp vào hàng đợi nếu còn chỗ (hết chỗ thì bị bỏ), và được lấy ra xử lý **đều đặn** r request mỗi giây, như nước rỉ đều từ đáy xô. Khác với token bucket, burst không được cho qua ngay mà **xếp hàng chờ**.

:::figure{id="fig-leaky" kind="flow" caption="Leaky Bucket: request dồn dập được xếp vào hàng đợi và đi ra đều đặn; hàng đợi đầy thì request bị bỏ"}
```mermaid
flowchart LR
  Q["Request đến<br/>(dồn dập)"] --> B["Hàng đợi<br/>chứa tối đa B"]
  B -->|"1 request mỗi 1/r giây"| S["Xử lý đều đặn"]
  Q -.->|"hàng đợi đầy"| X["Bỏ request"]
```
:::

:::example{id="ex-leaky"}
**Giả định minh hoạ:** hàng đợi B = 5, xử lý r = 1 request/giây (request đầu ra khỏi hàng đợi lúc t = 1 s). Lúc t = 0, **8 request** đến cùng lúc.

| Request | Số thứ tự đến | Kết quả | Được xử lý lúc | Thời gian chờ |
|---|---|---|---|---|
| 1 → 5 | 1–5 | xếp vào hàng đợi | t = 1, 2, 3, 4, 5 s | 1 → 5 s |
| 6 → 8 | 6–8 | **bỏ** (hàng đợi đầy) | — | — |

Đầu ra luôn đều, đúng 1 request/giây, nên hệ thống phía sau không bao giờ thấy burst. Cái giá: request thứ 5 phải chờ **5 giây**. Nếu client chỉ chịu chờ 3 giây thì hai request cuối đã bị client bỏ trước khi được xử lý, nhưng hệ thống vẫn mất công xử lý chúng (vấn đề này quay lại ở bài `overload-protection`).
:::

:::aside
Leaky bucket còn được mô tả như một **bộ đếm** tăng khi có request và giảm đều theo thời gian, từ chối khi đầy (không có hàng đợi). Cách mô tả này tương đương token bucket nhìn từ phía ngược lại: gọi mức nước trong xô là `c` thì `token = B − c`, cùng một trạng thái và hai cách đọc. Bản hàng đợi chính là một trường hợp đặc biệt của bản bộ đếm. Khi đọc tài liệu, hãy xem tác giả nói về *hàng đợi* (làm trơn, có trễ) hay *bộ đếm* (cho qua hoặc từ chối ngay), vì hành vi khác nhau.
:::

## Fixed Window Counter: đơn giản nhất, sai ở ranh giới

Chia thời gian thành các cửa sổ cố định (ví dụ mỗi phút đồng hồ). Mỗi key có **một bộ đếm** cho cửa sổ hiện tại; mỗi request tăng bộ đếm; vượt limit thì từ chối; sang cửa sổ mới bộ đếm về 0.

```
cửa_sổ = floor(bây_giờ / 60)
đếm = INCR  rl:{key}:{cửa_sổ}     # INCR: tăng bộ đếm trong store (ví dụ Redis) thêm 1 và trả về giá trị mới;
                                  # khoá lưu này cần hết hạn sau 60 giây (TTL đặt riêng, xem bài `limiter-in-practice`)
cho_qua = (đếm <= 100)
```

Đây chính là quy tắc đội kỹ thuật dùng ở tình huống mở đầu. Hãy xem nó lọt ở đâu.

:::figure{id="fig-fixed-boundary" kind="table" caption="Hai cửa sổ đều đúng limit 100 nhưng 200 request dồn trong chưa đầy 2 giây quanh ranh giới 12:01:00"}
| Mốc thời gian | Cửa sổ 1 (12:00:00–12:00:59) | Cửa sổ 2 (12:01:00–12:01:59) | Ghi chú |
|---|---|---|---|
| 12:00:59 | +100 request → bộ đếm = 100 | — | đúng limit, không bị chặn |
| 12:01:00 | — | bộ đếm về 0, +100 request → 100 | đúng limit, không bị chặn |
| **Thực tế** | 100 | 100 | **200 request trong chưa đầy 2 giây** (gấp 2 lần limit/phút) |
:::

Đọc hình: mỗi cột đếm đúng và không vượt 100, nhưng *ranh giới* giữa hai cột là chỗ mù. Bất kỳ khoảng 60 giây nào trải qua ranh giới (ví dụ 12:00:30–12:01:30) đều chứa tới 200 request. Trường hợp xấu nhất là gấp đôi limit.

:::checkpoint{id="cp-fixed" objective="2"}
**Câu hỏi.** Một fixed window có limit 60 request/phút. Một client biết chính xác thời điểm chuyển cửa sổ. Tối đa bao nhiêu request nó gửi được trong 2 giây liền nhau mà không bị từ chối? Vì sao?

**Đáp án.** **120** request: 60 request ở giây cuối của cửa sổ này (bộ đếm vừa chạm 60) và 60 request ở giây đầu của cửa sổ kế (bộ đếm vừa được xoá). Tức 2× limit, dù tốc độ trung bình theo phút vẫn "đúng". Lý do: fixed window chỉ nhớ *cửa sổ hiện tại*, không nhớ request ngay trước ranh giới.
:::

## Sliding Window Log: chính xác, nhưng đắt

Sửa lỗi ranh giới bằng cách nhớ **từng request**: mỗi key lưu danh sách mốc thời gian của các request gần đây. Mỗi request mới: xoá các mốc cũ hơn 60 giây, đếm số mốc còn lại; nếu nhỏ hơn limit thì thêm mốc hiện tại và cho qua, ngược lại từ chối. Kết quả: **mọi** khoảng 60 giây trượt đều không vượt limit — không còn chỗ mù.

:::example{id="ex-log-memory"}
**Giả định minh hoạ:** limit = 100 request/phút, **1.000.000 key đang hoạt động**, mỗi mốc thời gian 8 byte (chưa tính chi phí của cấu trúc dữ liệu, thực tế sẽ lớn hơn).

Trường hợp xấu nhất: mỗi key lưu 100 mốc.

`100 mốc × 1.000.000 key × 8 byte = 800.000.000 byte ≈ 800 MB`

So sánh: fixed window chỉ cần 1 bộ đếm mỗi key, khoảng `1.000.000 × 8 byte = 8 MB` (cũng chưa tính chi phí lưu key). Log tốn gấp **100 lần** — đúng bằng limit. Limit càng lớn, log càng đắt.
:::

## Sliding Window Counter: rẻ và gần đúng

Ý tưởng: giữ **hai bộ đếm** như fixed window (cửa sổ trước và cửa sổ hiện tại), rồi *ước lượng* số request trong 60 giây gần nhất bằng cách tính phần cửa sổ trước còn nằm trong khung trượt:

`ước_lượng = đếm_trước × (1 − f) + đếm_hiện_tại`, với `f` là phần cửa sổ hiện tại đã trôi qua (0 đến 1).

Ngầm giả định: request ở cửa sổ trước được phân bố **đều**. Cho qua nếu `ước_lượng + 1 ≤ limit`.

:::figure{id="fig-sliding-counter" kind="table" caption="Sliding Window Counter: ước lượng bằng 84 × 0,75 + 36 = 99 request trong 60 giây gần nhất lúc 12:01:15"}
| Đại lượng | Giá trị | Ý nghĩa |
|---|---|---|
| Limit | 100 request/phút | mức cho phép |
| Thời điểm | 12:01:15 | đã trôi 15 giây của cửa sổ hiện tại |
| f | 15 / 60 = 0,25 | phần cửa sổ hiện tại đã qua |
| Cửa sổ trước (12:00) | 84 request | bộ đếm 1 |
| Cửa sổ hiện tại (12:01) | 36 request, tính tới giờ | bộ đếm 2 |
| Trọng số cửa sổ trước | 1 − 0,25 = 0,75 | khung 60 giây gần nhất còn phủ 75% cửa sổ trước |
| **Ước lượng** | 84 × 0,75 + 36 = 63 + 36 = **99** | gần limit |
:::

:::example{id="ex-sliding"}
**Tiếp tục ví dụ trên (giả định minh hoạ):** ước lượng là 99.

- Request tiếp theo: 99 + 1 = 100 ≤ 100 → **qua**. Bộ đếm hiện tại thành 37.
- Request sau đó (cùng lúc): ước lượng 63 + 37 = 100; 100 + 1 = 101 > 100 → **từ chối**.

**Khi nào ước lượng sai?** Nếu cả 84 request của cửa sổ trước đều dồn vào giây cuối cùng (12:00:59), thì số request *thật* trong 60 giây gần nhất lúc 12:01:15 là 84 + 36 = **120**, nhưng ước lượng chỉ báo 99. Ước lượng thấp hơn thực tế 21 request, và số thật (120) vượt limit 20 request. Sai số xảy ra khi request ở cửa sổ trước *không* phân bố đều; với lưu lượng "bình thường" sai số thường nhỏ, nhưng đây là sự đánh đổi có thật.
:::

:::checkpoint{id="cp-sliding" objective="3"}
**Câu hỏi.** Limit 100 request/phút, sliding window counter. Cửa sổ trước có 60 request. Hiện đã trôi 40 giây của cửa sổ hiện tại, đã có 50 request. Ước lượng là bao nhiêu? Nếu 40 request nữa đến cùng lúc, bao nhiêu được qua?

**Đáp án.** f = 40/60 = 2/3, nên trọng số cửa sổ trước = 1/3. Ước lượng = 60 × (1/3) + 50 = 20 + 50 = **70**. Mỗi request qua cộng 1 vào bộ đếm hiện tại; request thứ k được qua khi ước lượng + 1 ≤ limit, tức 70 + (k − 1) + 1 ≤ 100, hay k ≤ 30. Vậy **30** request qua, **10** bị từ chối (request thứ 31 trở đi). Nếu tính nhầm bằng cách bỏ trọng số (60 + 50 = 110) sẽ từ chối ngay cả những request nên qua.
:::

:::interactive{id="sim-token" kind="simulator"}
**Mục đích:** để học viên tự kéo tham số và *thấy* token bucket chịu burst thế nào, so với fixed window ở ranh giới.

**Đầu vào:** B (1–20), r (0,5–10 token/giây), kiểu đến của request (đều / burst 10 request mỗi 5 giây / tuỳ vẽ), có hay không so sánh với fixed window cùng tốc độ trung bình.

**Đầu ra:** dòng thời gian từng request tô xanh (qua) hoặc đỏ (từ chối); đồ thị số token theo thời gian; số request qua trong cửa sổ trượt 1 phút, đánh dấu khi vượt limit.

**Công thức:** `token = min(B, token_cũ + Δt × r)`; qua nếu `token ≥ 1`, sau đó `token −= 1`. Tối đa qua trong T giây: `B + r × T`.
:::

## So sánh năm thuật toán

:::compare
| Tiêu chí | Token Bucket | Leaky Bucket (hàng đợi) | Fixed Window | Sliding Log | Sliding Counter |
|---|---|---|---|---|---|
| Trạng thái mỗi key | 2 số | hàng đợi ≤ B request | 1 bộ đếm | ≤ `limit` mốc thời gian | 2 bộ đếm |
| Burst | cho phép tới B (có kiểm soát) | **không**; làm trơn bằng cách chờ | tới 2× limit ở ranh giới | **không** vượt limit trong mọi cửa sổ trượt | xấp xỉ; sai nhỏ khi request phân bố đều, nhưng có thể vượt đáng kể nếu request dồn cuối cửa sổ trước (ví dụ 120 so với limit 100) |
| Độ chính xác | tốc độ dài hạn đúng | đầu ra đều | thấp ở ranh giới | **chính xác nhất** | xấp xỉ |
| Độ trễ thêm | không | **có** (tối đa B/r giây) | không | không | không |
| Bộ nhớ | rất nhỏ | nhỏ đến vừa | rất nhỏ | **lớn** (tỉ lệ với limit) | nhỏ |

Không cột nào có thuật toán thắng mọi hàng. Đó là thông điệp: chọn thuật toán là chọn thứ bạn sẵn sàng đánh đổi.
:::

:::checkpoint{id="cp-memory" objective="4"}
**Câu hỏi.** Một API có limit 1.000 request/giờ và 200.000 key đang hoạt động. Ước lượng bộ nhớ *tối thiểu* (8 byte mỗi giá trị, bỏ qua chi phí cấu trúc dữ liệu) cho sliding window log trong trường hợp xấu nhất, và cho fixed window counter. Chênh nhau bao nhiêu lần?

**Đáp án.** Log: 1.000 × 200.000 × 8 = 1.600.000.000 byte ≈ **1,6 GB**. Fixed window: 200.000 × 8 = 1.600.000 byte ≈ **1,6 MB**. Chênh **1.000 lần** — đúng bằng limit. Bài học: bộ nhớ của log tỉ lệ với `limit × số key`, nên với limit lớn và nhiều key, log hiếm khi là lựa chọn hợp lý.
:::

## Chọn thuật toán thế nào

:::decision
Hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Giới hạn nhỏ (vài chục) và vượt dù ít cũng nguy hiểm — ví dụ đăng nhập sai, gửi OTP? | **Sliding Window Log** |
| 2 | Hệ thống phía sau không chịu nổi burst và client chấp nhận chờ — ví dụ cổng gửi SMS tới nhà mạng? | **Leaky Bucket** (hàng đợi) |
| 3 | Có rất nhiều key, không cần cho phép burst, cần rẻ và chấp nhận sai số khi lưu lượng không đều (nhỏ nếu request phân bố đều)? | **Sliding Window Counter** |
| 4 | Quota thô theo giờ/ngày, chấp nhận 2× ở biên, cần đơn giản nhất? | **Fixed Window Counter** |
| 5 | Còn lại — API công khai cho phép burst hợp lý | **Token Bucket** (mặc định) |

Đây là công cụ ra quyết định chứ không phải luật. Hãy bắt đầu từ câu hỏi "hệ thống phía sau chịu burst thế nào, và vượt limit gây thiệt hại ra sao", rồi mới tới thuật toán. Trong thực tế, tài liệu của AWS API Gateway và bài viết kỹ thuật của Stripe đều mô tả việc giới hạn bằng token bucket.
:::

## Chúng hỏng thế nào

:::failure
Mọi thuật toán trên đều hỏng ở một số tình huống. Biết trước để cấu hình đúng:

| Thuật toán | Hỏng thế nào | Giảm thiểu |
|---|---|---|
| Token Bucket | B quá lớn: B = 1.000 nghĩa là 1.000 request ập xuống backend cùng lúc, vô hiệu hoá mục đích bảo vệ. Đồng hồ nhảy lùi (đồng bộ NTP) làm `bây_giờ − lần_trước` âm | Chọn B theo sức chịu burst của backend; kẹp khoảng thời gian trôi qua ≥ 0 |
| Leaky Bucket | Request nằm trong hàng đợi quá lâu (B/r giây) đã quá hạn với client; B lớn làm trễ tăng | Giữ B nhỏ; bỏ request đã quá hạn khi lấy ra khỏi hàng đợi |
| Fixed Window | Gấp đôi limit ở ranh giới cửa sổ | Chuyển sang sliding counter nếu 2× không chấp nhận được |
| Sliding Log | Bộ nhớ phình theo `limit × số key`; bộ nhớ của limiter trở thành vấn đề khi bị tấn công bằng nhiều key | Giới hạn kích thước log; dùng cho limit nhỏ |
| Sliding Counter | Sai khi request cửa sổ trước dồn vào cuối (ví dụ: ước 99 thay vì 120 thật) | Chấp nhận sai số, hoặc dùng log cho key nhạy cảm |

Lưu ý chung: mọi ví dụ trong bài giả định **một bộ đếm duy nhất**. Khi API chạy trên nhiều server, mỗi server giữ bộ đếm riêng sẽ làm sai các tính toán trên — đây là chủ đề của bài `limiter-in-practice`.
:::

:::checkpoint{id="cp-choose" objective="5"}
**Câu hỏi.** Chọn thuật toán cho ba kịch bản và nêu một điều bạn chấp nhận đánh đổi: (a) API công khai của một sàn thương mại điện tử, client là web app hay gọi nhiều API cùng lúc khi tải trang nên burst ngắn phải được phép, bộ nhớ không phải mối lo chính; (b) giới hạn 5 lần đăng nhập sai mỗi 15 phút cho mỗi tài khoản; (c) job gửi 50.000 SMS tới nhà mạng chỉ chịu được 100 SMS/giây đều đặn.

**Đáp án.** (a) **Token Bucket**: cho phép burst khi tải trang, tốc độ dài hạn bị giới hạn; đánh đổi: B lớn lọt burst lớn xuống backend. (b) **Sliding Window Log**: limit rất nhỏ (5 mốc mỗi key) nên bộ nhớ không đáng kể, và không muốn lọt 10 lần ở ranh giới; đánh đổi: tốn bộ nhớ hơn counter. (c) **Leaky Bucket** (hàng đợi): đầu ra đều 100/giây; đánh đổi: 50.000 SMS mất 500 giây (≈ 8 phút 20 giây) để gửi hết và phải giữ hàng đợi. Lưu ý hàng đợi ở đây phải đủ chỗ cho cả lô (hoặc job tự đẩy dần), nên nên đặt nó ở một hàng đợi bền riêng thay vì RAM của limiter; quy tắc "giữ B nhỏ" ở phần *Chúng hỏng thế nào* áp dụng cho API tương tác cần phản hồi nhanh. Phương án sai thường gặp: dùng fixed window cho (b) — kẻ tấn công thử 5 mật khẩu ở cuối cửa sổ và 5 ở đầu cửa sổ kế, tức 10 lần trong vài giây.
:::

:::pitfall
- **"Token bucket giới hạn cứng N request/giây."** Dễ nghĩ vậy vì tên gọi là "tốc độ". Thực ra r là tốc độ *trung bình dài hạn*; xô đầy cho phép qua B request ngay. Tối đa trong T giây là B + r×T, không phải r×T.
- **"Leaky bucket và token bucket là một."** Giống ở tốc độ trung bình nhưng khác ở burst: bản hàng đợi của leaky bucket làm trơn đầu ra và thêm độ trễ; token bucket cho qua ngay.
- **"Sliding window luôn tốn bộ nhớ."** Đúng với *log*; *counter* chỉ cần hai bộ đếm mỗi key.
- **"Fixed window sai nên đừng dùng."** Nó sai ở ranh giới, nhưng với quota thô theo giờ/ngày thì 2× ở biên thường chấp nhận được và nó rẻ nhất. Tuỳ hậu quả của việc vượt limit.
:::

:::takeaway
1. **Năm thuật toán trả lời cùng một câu hỏi** — đếm request theo thời gian — nhưng đổi *burst*, *độ chính xác*, *bộ nhớ* và *độ trễ* lấy nhau; không có thuật toán nào thắng mọi cột.
2. **Token bucket là mặc định cho API công khai** (burst có kiểm soát; tối đa B + r×T). Fixed window rẻ nhất nhưng cho lọt tới 2× ở biên; sliding counter rẻ và gần đúng; sliding log chính xác nhưng bộ nhớ tỉ lệ với limit.
3. **Chọn theo hệ thống phía sau chịu burst thế nào** và vượt limit gây thiệt hại ra sao, không theo "thuật toán nào hay hơn".
:::
