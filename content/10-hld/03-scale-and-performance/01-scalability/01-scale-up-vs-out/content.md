---
lesson: hld/scale-and-performance/scalability/scale-up-vs-out
---

# Scale up hay scale out: hai hướng mở rộng cơ bản

Mọi hệ thống rồi sẽ có lúc một server không đủ. Bài này trả lời câu hỏi thiết kế đầu tiên của cả module Scalability: khi một server không còn đủ tải, nên mua máy mạnh hơn hay thêm nhiều máy — và mỗi hướng đổi lấy điều gì. Cuối bài bạn sẽ có một cách *tính* để chọn, và một *bản đồ* (Scale Cube) để biết ba bài sau nằm ở đâu.

:::scenario
Một ứng dụng đặt món giao tận nơi (giả định) chạy trên **một server**. Server này xử lý được khoảng **500 request/giây**; ngày thường tải chỉ ~200 request/giây (khoảng 40% sức chứa) nên chưa ai lo.

Một hôm, **12:00** có chương trình khuyến mãi kèm thông báo đẩy. Tải nhảy lên **3.000 request/giây** — gấp **6 lần** sức chứa. Trang tải chậm dần, rồi phần lớn người dùng thấy lỗi hết thời gian chờ. Đây lại đúng là giờ cao điểm doanh thu của cả ngày.

Đội kỹ thuật phải quyết định ngay buổi chiều: mở rộng hệ thống bằng cách nào?
:::

:::problem
Hai phản xạ tự nhiên, và mỗi phản xạ hỏng một kiểu.

1. **Không làm gì, chờ tải giảm.** Mỗi giây có 3.000 request đến nhưng chỉ 500 được xử lý, nên hàng đợi tăng thêm **2.500 request mỗi giây**. Request mới phải chờ cả hàng phía trước:

   | Sau (giây) | Hàng đợi | Request mới phải chờ |
   |---|---|---|
   | 1 | 2.500 | 5 giây |
   | 5 | 12.500 | 25 giây |
   | 10 | 25.000 | 50 giây |

   (Giả định đơn giản: hàng đợi không giới hạn và không ai bỏ cuộc; thực tế người dùng bỏ đi rồi bấm thử lại, khiến tải còn tăng.) Chờ không phải một lựa chọn.

2. **Mua máy mạnh nhất có thể.** Giải được bài toán hôm nay, nhưng có ba cái giá: máy lớn buộc ta mua *dự phòng cỡ lớn* (và với một số loại phần cứng, giá có thể *tăng nhanh hơn sức chứa*, xem ví dụ dưới); nâng cấp thường phải *tạm dừng dịch vụ*; và nếu cái máy duy nhất hỏng thì **mất 100% sức chứa**. Tệ hơn, nếu tải tăng gấp 10 lần, có thể không còn cỡ máy nào đủ (trong giả định của bài, máy lớn nhất chỉ 4.000 request/giây).

Cả hai cách tránh né câu hỏi thật sự: **có những hướng nào để mở rộng, và mỗi hướng đổi lấy gì?** Ta cần một cách *tính* để chọn, thay vì chọn theo cảm giác.
:::

:::analogy
Hãy nghĩ ứng dụng là **bếp của một nhà hàng** đang quá tải phiếu món.

- **Cách 1 — bếp lớn hơn:** đổi sang bếp công nghiệp to, thuê đầu bếp giỏi nhất. Ít phải phối hợp, nhưng đắt, có cỡ bếp tối đa, và bếp hỏng là cả nhà hàng ngừng bán.
- **Cách 2 — nhiều bếp nhỏ giống nhau:** mở thêm bếp, mỗi bếp nấu được như nhau, có người chia phiếu món cho các bếp. Một bếp hỏng thì các bếp khác vẫn nấu. Nhưng cần người chia phiếu, và các bếp **không được tranh nhau một kho nguyên liệu chung**.

**Chỗ phép ví dụ sai:** sao chép *phần mềm* gần như miễn phí và tức thì, không như thuê thêm đầu bếp — nhưng *máy* thì vẫn tốn tiền và máy mới cần thời gian khởi động. Còn *dữ liệu và trạng thái* thì không nhân bản miễn phí được: hai bản của chương trình cùng cần biết "đơn này đã thanh toán chưa". Đó là lý do còn hai bài sau (tầng ứng dụng, tầng dữ liệu).
:::

:::terms
- **Sức chứa (capacity)** — số request/giây tối đa mà hệ thống xử lý được trước khi hàng đợi bắt đầu phình ra. Trong bài: một máy = 500 request/giây (giả định).
- **Scale up (vertical scaling)** — tăng tài nguyên của *một* máy (CPU, RAM, đĩa) hoặc thay bằng máy lớn hơn.
- **Scale out (horizontal scaling)** — thêm *nhiều* máy cùng loại và chia tải cho chúng.
- **Load balancer** — thành phần nhận request và chia cho các máy phía sau. Ở bài này chỉ cần biết nó tồn tại; cách chia học ở module Load Balancing.
- **N+1** — số máy cần để đủ tải (N) cộng thêm một máy dự phòng, để mất một máy vẫn đủ N. (Trong bài, **M** là *tổng số máy* đang chạy, kể cả dự phòng: M = N + 1.)
- **Độ sử dụng (utilization)** — phần trăm sức chứa đang dùng: tải ÷ sức chứa. 86% nghĩa là còn 14% dư địa.
- **Cổ chai (bottleneck)** — thành phần chạm giới hạn trước và quyết định sức chứa của cả hệ thống (bài `bottlenecks` sẽ đi sâu).
- **Trạng thái (state)** — thứ máy *nhớ giữa hai request*. Ví dụ: lần đăng nhập của An được lưu trong RAM của máy A; nếu request kế tiếp của An rơi vào máy B thì B không biết An đã đăng nhập. Máy giữ trạng thái riêng gọi là *stateful*, máy không giữ gọi là *stateless*.
- Nhắc lại từ Fundamentals: **throughput** (số việc xong mỗi giây), **latency** (thời gian làm xong một việc), **single point of failure** (một thành phần mà nó hỏng thì cả hệ thống hỏng).
:::

## Hai hướng, cùng một bố cục

:::figure{id="fig-two-ways" kind="architecture" caption="Cùng một tải, hai cách mở rộng: một máy lớn hoặc nhiều máy nhỏ sau load balancer"}
```mermaid
flowchart LR
  subgraph UP["Scale up: một máy lớn"]
    U1[Người dùng] --> BIG["Máy lớn<br/>4.000 req/s"]
  end
  subgraph OUT["Scale out: nhiều máy nhỏ"]
    U2[Người dùng] --> LB[Load balancer]
    LB --> S1["Máy nhỏ<br/>500 req/s"]
    LB --> S2["Máy nhỏ<br/>500 req/s"]
    LB --> S3["... thêm máy"]
  end
```
:::

Đọc hình: bên trái, sức chứa tăng bằng cách *làm to một máy*; không cần thành phần mới để *chia tải* (nhưng muốn chịu được máy hỏng thì vẫn phải có máy thứ hai và cách chuyển sang nó, xem ví dụ dưới). Bên phải, sức chứa là *tổng* các máy nhỏ, và có thêm một thành phần mới là load balancer — đây là cái giá về độ phức tạp của scale out.

## Tính số máy: dự phòng N+1

Bạn chỉ nên tin một lựa chọn khi tự tính lại được. Hãy tính cho tải đỉnh 3.000 request/giây, **với yêu cầu chịu được một máy hỏng mà vẫn đủ tải**.

:::example{id="ex-n-plus-1"}
**Giả định minh hoạ (không phải giá thị trường):**

- Máy nhỏ: **500 req/s**, giá **1 đơn vị**.
- Máy lớn: **4.000 req/s** (gấp 8 lần) — đây là *cỡ lớn nhất trong giả định của bài*, không phải trần thật của phần cứng: máy thật cực lớn cũng hiếm khi nhân sức chứa tuyến tính theo số vCPU (cổ chai khác xuất hiện), nhưng ta giữ số này cho dễ tính — giá **12 đơn vị** — tức giá *tăng nhanh hơn* sức chứa (12 đơn vị cho 8 lần, thay vì 8 đơn vị). Đây là giả định để tách các hiệu ứng ra cho dễ tính; giá cloud thật có thể không như vậy (xem ghi chú sau phép tính).
- Tải đỉnh: **3.000 req/s**.

**Scale out (máy nhỏ):**
1. Đủ tải: 3.000 ÷ 500 = **6 máy**.
2. Chịu được một máy hỏng (N+1): 6 + 1 = **7 máy**. Khi mất một máy còn 6 × 500 = 3.000 req/s — vừa đủ.
3. Chi phí: 7 × 1 = **7 đơn vị**.

**Máy lớn (cách làm của scale up):**
1. Đủ tải: một máy 4.000 req/s đã đủ (4.000 ≥ 3.000), nhưng chỉ khi *không* hỏng.
2. Chịu được một máy hỏng: phải có **2 máy lớn** — mất một máy vẫn còn 4.000 req/s ≥ 3.000. Hai máy này có thể là một chạy một dự phòng (cần cơ chế chuyển sang máy dự phòng, gọi là *failover*) hoặc cả hai chạy sau một load balancer. (Nếu phiên đăng nhập nằm trong RAM của máy chính thì chuyển sang máy dự phòng làm người dùng phải đăng nhập lại: vấn đề của bài `scaling-the-app`.)
3. Chi phí: 2 × 12 = **24 đơn vị**.

Cùng yêu cầu "chịu được một máy hỏng", máy lớn tốn **hơn 3,4 lần** (24 so với 7). Phép so sánh này thực chất đặt cạnh nhau *hai cỡ máy*, cả hai đều theo N+1; nó không nói "scale up tệ", và (giả định) chưa tính load balancer lẫn công vận hành ở cả hai cột. Chênh lệch gồm hai phần nhân với nhau: **giá không tuyến tính** — nếu giá tỉ lệ với sức chứa thì máy lớn giá 8 thay vì 12, tức hệ số 12 ÷ 8 = **1,5**; và **độ hạt (granularity)** — với giá tỉ lệ, 2 máy lớn tốn 2 × 8 = 16 so với 7, hệ số 16 ÷ 7 ≈ **2,3**, vì sức chứa tăng từng bước 500 thì dự phòng cũng chỉ tăng 500, còn bước 4.000 buộc ta mua dự phòng cỡ 4.000. Kiểm tra: 1,5 × 2,29 ≈ 3,43.

**Độ hạt chỉ nặng khi số máy ít.** Phần chi phí dự phòng luôn là một máy trên tổng; máy nhỏ thì dự phòng nhỏ, máy lớn thì dự phòng lớn, nhưng khi tải đỉnh lớn hơn nhiều so với một máy lớn, dự phòng chỉ là một phần nhỏ của cả hệ thống. Với giá tỉ lệ (máy nhỏ 1, máy lớn 8) và cùng yêu cầu N+1: tải 3.000 req/s tốn 16 so với 7 (**2,29 lần**); 8.000 req/s tốn 24 so với 17 (**1,41 lần**); 30.000 req/s tốn 72 so với 61 (**1,18 lần**). Vậy kết luận "dự phòng cỡ lớn tốn kém" đúng khi tải đỉnh còn gần một cỡ máy lớn, và yếu dần khi số máy nhiều lên.

**Ghi chú về giá thật.** Hệ số 1,5 chỉ là giả định. Khi tra bảng giá công khai của Azure (Retail Prices API, máy Linux trả theo giờ, vùng East US, truy cập 2026-12-04), trong cùng họ Dsv5 giá *tỉ lệ đúng* với số vCPU: D2s v5 (2 vCPU) 0,096 USD/giờ, D96s v5 (96 vCPU) 4,608 USD/giờ, tức gấp 48 lần cho 48 lần vCPU. Vậy với máy cloud cùng họ, phần chênh lệch chủ yếu đến từ **độ hạt** (và trần cỡ máy), không phải từ giá không tuyến tính; giá phi tuyến, nếu có, tuỳ loại phần cứng và nhà cung cấp, bài này chưa có số liệu.
:::

:::figure{id="fig-nplus1" kind="table" caption="Cùng đỉnh 3.000 req/s: 7 máy nhỏ và 2 máy lớn đều chịu được một máy hỏng nhưng khác chi phí và phần sức chứa mất; cột cuối là đường cơ sở một máy lớn không dự phòng"}
| | 7 máy nhỏ (N+1) | 2 máy lớn (N+1) | Đường cơ sở: 1 máy lớn, không dự phòng |
|---|---|---|---|
| Số máy | 7 | 2 | 1 |
| Sức chứa khi mọi máy chạy | 3.500 req/s | 8.000 req/s | 4.000 req/s |
| Chi phí (giả định) | 7 | 24 | 12 |
| Độ sử dụng ở đỉnh 3.000 req/s | 3.000 ÷ 3.500 ≈ **86%** | 3.000 ÷ 8.000 = **37,5%** | 75% |
| Sức chứa mất khi hỏng một máy | 500 ÷ 3.500 ≈ **14%** | 4.000 ÷ 8.000 = **50%** | **100%** |
| Còn đủ tải 3.000 req/s sau khi hỏng? | Có (đúng 3.000) | Có (4.000) | Không (0) |
:::

Đọc bảng theo hàng "Sức chứa mất khi hỏng một máy": từ trái sang phải, 14% → 50% → 100%. Hàng "Độ sử dụng" cho thấy mặt trái: với số máy ít như ở đây, dự phòng cỡ lớn nghĩa là phần lớn tiền nằm không. Lưu ý 7 máy nhỏ chạy ở 100% khi đã mất một máy — không còn chỗ cho biến động: chỉ cần tải nhích lên một chút là hàng đợi bắt đầu dài thêm mãi, như bảng ở phần vấn đề. Thực tế người ta chừa thêm dự phòng (xem bài `bottlenecks`). Đó cũng là lý do ngưỡng ~60–70% ở bước 0 của phần "Chọn hướng nào": 86% trong bảng là mức ở *đỉnh* đã tính N+1 và vẫn đủ tải, chứ không phải mức nên chạy thường ngày, vì ở gần 100% mọi biến động nhỏ đều thành hàng đợi.

:::interactive{id="calc-capacity" kind="calculator"}
**Mục đích:** để bạn tự kéo tải đỉnh, thay cỡ máy và thấy số máy, chi phí, độ sử dụng và phần sức chứa mất khi hỏng thay đổi ra sao ở hai hướng.

**Đầu vào:** tải đỉnh (req/s, mặc định 3.000); sức chứa máy nhỏ (mặc định 500) và giá (mặc định 1); sức chứa máy lớn (mặc định 4.000) và giá (mặc định 12); số máy hỏng cần chịu được `k` (mặc định 1).

**Đầu ra:** với mỗi hướng — số máy cần; chi phí; độ sử dụng ở đỉnh khi mọi máy chạy; phần sức chứa mất khi hỏng một máy; trạng thái "đủ tải khi hỏng k máy" (xanh/đỏ). Cảnh báo "một máy lớn không đủ, cần nhiều máy lớn" khi tải đỉnh vượt sức chứa một máy lớn.

**Công thức:** `N = ceil(đỉnh ÷ sức_chứa_máy)`; `số_máy = N + k`; `chi_phí = số_máy × giá`; `độ_sử_dụng = đỉnh ÷ (số_máy × sức_chứa)`; `mất_khi_hỏng_một = 1 ÷ số_máy`. Với máy lớn duy nhất và `k = 0`, mất khi hỏng là 100%.
:::

:::checkpoint{id="cp-nplus1" objective="1"}
**Câu hỏi.** Tải đỉnh tăng lên **4.200 req/s**. Dùng cùng giả định (máy nhỏ 500 req/s giá 1; máy lớn 4.000 req/s giá 12) và vẫn yêu cầu chịu được một máy hỏng. Mỗi hướng cần bao nhiêu máy và tốn bao nhiêu?

**Đáp án.** *Scale out:* 4.200 ÷ 500 = 8,4 nên cần **9 máy** (làm tròn lên), cộng 1 dự phòng = **10 máy**, chi phí **10**. *Scale up:* một máy lớn chỉ có 4.000 < 4.200 nên **không đủ cả khi máy chạy tốt**; cần 2 máy chỉ để đủ tải (8.000), và mất một máy thì còn 4.000 < 4.200 — không đạt yêu cầu. Phải có **3 máy lớn** (mất một vẫn còn 8.000 ≥ 4.200), chi phí **36**. Bẫy thường gặp: quên làm tròn lên (8,4 máy không tồn tại) và nghĩ "một máy lớn + một dự phòng" là đủ.
:::

## Scale out không làm một request nhanh hơn

Có một hiểu lầm rất phổ biến: "thêm máy thì ứng dụng nhanh hơn". Hãy tách hai thứ: **sức chứa** (bao nhiêu request mỗi giây) và **tốc độ một request** (latency).

:::figure{id="fig-capacity-latency" kind="table" caption="Thêm máy chỉ rút ngắn thời gian chờ khi hệ thống đang quá tải; dưới sức chứa thì một request vẫn mất 40 ms"}
Giả định minh hoạ: xử lý một request mất **40 ms** trên một máy. (Một máy làm nhiều request cùng lúc: 500 req/s × 0,04 s ≈ 20 request đang chạy đồng thời, nên 40 ms mỗi request vẫn khớp với 500 req/s.) Mô hình đơn giản bỏ qua việc latency thực tế tăng dần khi máy gần đầy, ví dụ ở 90% — bài `bottlenecks` quay lại điều này.

| Tải đến | 1 máy (sức chứa 500 req/s) | 7 máy (sức chứa 3.500 req/s) |
|---|---|---|
| 200 req/s (thấp) | ~40 ms | ~40 ms |
| 450 req/s (gần đầy) | ~40 ms | ~40 ms |
| 3.000 req/s (đỉnh) | quá tải: chờ 5 giây sau 1 giây, 50 giây sau 10 giây, và còn tăng | ~40 ms (7 máy đủ sức chứa) |
:::

Đọc bảng: hai hàng trên, hai cột giống nhau — thêm máy *không đổi* thời gian một request vì request vẫn chạy trọn trên **một** máy. Hàng cuối khác: ở một máy, thời gian chờ trong hàng đợi lấn át; ở bảy máy, hàng đợi biến mất. Nên scale out *chữa* tình trạng quá tải (chờ), chứ không *tăng tốc* xử lý. Muốn mỗi request nhanh hơn thì phải làm việc ít đi (tối ưu code, cache, query) hoặc scale up phần chậm; đó là chủ đề bài `bottlenecks`.

:::checkpoint{id="cp-latency" objective="2"}
**Câu hỏi.** Hệ thống đang chạy 200 req/s trên một máy 500 req/s. Đội thêm hai máy nữa sau load balancer, tải vẫn 200 req/s. Thời gian một request thay đổi thế nào? Xét riêng mục tiêu *chịu lỗi* và dư địa cho tải tăng, việc thêm máy có ích gì không?

**Đáp án.** Gần như **không đổi** (~40 ms): mỗi request vẫn do *một* máy xử lý, và hệ thống chưa quá tải nên không có hàng đợi để rút ngắn. Việc thêm máy vẫn có ích ở chỗ *khác*: tăng sức chứa dự phòng cho đợt tăng tải sau (từ 500 lên 1.500 req/s) và cho phép mất một máy mà vẫn phục vụ được (nếu không cần chịu lỗi cao ở mức đó thì máy thứ ba là chi phí thừa, như bước 0 ở phần "Chọn hướng nào"). Nói "thêm máy làm app nhanh hơn" là nhầm sức chứa với tốc độ.
:::

## So sánh hai hướng

:::compare
| Tiêu chí | Scale up | Scale out |
|---|---|---|
| Sức chứa tối đa | Có trần: cỡ máy lớn nhất mua được | Gần như không trần (thêm máy) — đến khi chạm thành phần dùng chung |
| Giá theo sức chứa | Tuỳ phần cứng: bảng giá Azure Dsv5 tỉ lệ theo vCPU; bài chỉ *giả định* đắt dần để minh hoạ, không phải số đo | Gần tuyến tính theo số máy (chưa tính load balancer và công vận hành) |
| Khi một máy hỏng | Mất toàn bộ nếu chỉ một máy; cần máy dự phòng cỡ lớn | Mất 1/M sức chứa (M = tổng số máy) |
| Mở rộng có làm ngừng dịch vụ? | Thường phải tạm dừng khi nâng cấp/đổi cỡ máy (theo tài liệu thiết kế của Azure Architecture Center) | Máy cũ vẫn phục vụ khi máy mới khởi động — nếu thiết kế cho phép |
| Độ phức tạp ứng dụng | Thấp: ứng dụng không phải đổi gì (một máy); muốn chịu lỗi thì thêm máy dự phòng và failover | Cao hơn: cần load balancer, ứng dụng không giữ trạng thái riêng, dữ liệu phân tán |
| Phù hợp | Giai đoạn đầu, ứng dụng khó chia, dữ liệu trên một nút | Tải lớn hoặc biến động, cần chịu lỗi |

Không cột nào thắng mọi hàng. Scale up mua *sự đơn giản*; scale out mua *sức chứa và khả năng chịu lỗi* bằng độ phức tạp. Trong thực tế hai hướng trộn lẫn: hai máy lớn sau một load balancer vừa là scale up (máy to) vừa là scale out (nhiều máy); điểm khác nhau chính là **cỡ** mỗi máy và **số** máy.
:::

:::tradeoff
Scale out không miễn phí: bạn đổi **độ phức tạp** lấy **sức chứa và chịu lỗi**. Ở 200 request/giây, một máy 500 req/s dư sức: dựng load balancer và cả đội máy chỉ để tránh một việc chưa xảy ra là chi phí dư thừa. Khi đó thiết kế đúng là chưa mở rộng gì ngoài một máy dự phòng (xem bước 0 ở phần "Chọn hướng nào"). Ngược lại, tải có thể tăng nhiều lần hoặc biến động mạnh thì scale up sớm muộn chạm trần hoặc bắt bạn trả tiền cho đỉnh cả ngày. Chọn theo *hình dạng của tải* và *mức chịu lỗi cần có*, không theo mốt.
:::

:::failure
Mỗi hướng hỏng một kiểu, và scale out còn tạo ra những điểm hỏng đơn **mới**:

| Điểm hỏng | Hậu quả | Giảm thiểu |
|---|---|---|
| Máy lớn duy nhất (scale up) | Mất 100% sức chứa | Hai máy lớn (N+1); nâng cấp ngoài giờ cao điểm |
| Một trong M máy nhỏ (scale out) | Mất 1/M sức chứa | Dự phòng N+1; load balancer loại máy lỗi ra |
| Load balancer (scale out) | Không ai vào được dù các máy phía sau vẫn khoẻ | Nhân đôi load balancer (module Load Balancing) |
| Kho dữ liệu dùng chung | Nghẽn hoặc hỏng thì mọi máy hỏng theo | Bản sao và chia dữ liệu (bài `scaling-the-data`) |
| Chạm trần cỡ máy (scale up) | Không còn đường nâng nữa | Chuyển sang scale out |

Bài học: **thêm máy không xoá điểm hỏng đơn, chỉ chuyển nó sang thành phần dùng chung.**
:::

## Shared Nothing: điều kiện để scale out thật sự hiệu quả

Ở phần bếp, ta nói các bếp "không được tranh nhau một kho chung". Kiến trúc sư gọi nguyên tắc đó là **Shared Nothing**.

:::concept
**Shared Nothing (SN)** là kiến trúc trong đó mỗi *nút* (máy: CPU, bộ nhớ và lưu trữ riêng) **không dùng chung** bộ nhớ hay đĩa với nút khác. Michael Stonebraker dùng thuật ngữ này trong bài "The Case for Shared Nothing" (đăng trong *Database Engineering*, tập 9 số 1, 1986), khi so sánh với *shared memory* (nhiều bộ xử lý dùng chung một bộ nhớ) và *shared disk* (mỗi bộ xử lý có bộ nhớ riêng nhưng dùng chung các đĩa), và lập luận SN là cách tiết kiệm nhất để mở rộng lên nhiều máy.

Lợi ích cốt lõi: vì không có tài nguyên dùng chung, các nút **không tranh nhau** và không phải phối hợp để mỗi lần xử lý một việc, nên thêm nút là thêm sức chứa gần như nguyên vẹn.
:::

:::figure{id="fig-shared-nothing" kind="architecture" caption="Dùng chung một database thì nó là cổ chai và điểm hỏng đơn; không dùng chung thì mỗi nút tự lo phần dữ liệu của mình"}
```mermaid
flowchart LR
  subgraph SH["Dùng chung: một database"]
    A1[Máy 1] --> K[("Database dùng chung")]
    A2[Máy 2] --> K
    A3[Máy 3] --> K
  end
  subgraph SN["Không dùng chung: dữ liệu chia theo nhóm"]
    B1[Máy 1] --> K1[("Dữ liệu nhóm 1")]
    B2[Máy 2] --> K2[("Dữ liệu nhóm 2")]
    B3[Máy 3] --> K3[("Dữ liệu nhóm 3")]
  end
```
:::

Đọc hình: bên trái, thêm máy thứ tư là thêm một mũi tên nữa vào *cùng một database* — nó phải gánh mọi máy. Bên phải, thêm máy là thêm cả phần dữ liệu của nó. Cái giá: **dữ liệu phải được đặt ở đâu đó**, tức phải quyết định máy nào giữ dữ liệu nào. (Hình này vẽ tầng dữ liệu; nhiều máy *ứng dụng* giống nhau thì chưa phải Shared Nothing khi chúng còn cùng dùng một database, như hình bên trái.)

Bài báo gốc nói về hệ cơ sở dữ liệu nhiều bộ xử lý. Còn đây là cách *bài này* áp tinh thần đó vào ứng dụng đặt món (suy luận của bài, không phải lời của bài báo): ở **tầng ứng dụng**, ta tiến gần Shared Nothing bằng cách *không giữ trạng thái trong máy* (bài `scaling-the-app`); ở **tầng dữ liệu**, bằng cách *chia dữ liệu* cho các nút (bài `scaling-the-data`).

:::tradeoff
Chính bài báo gốc cũng thừa nhận SN xếp **kém nhất** ở độ khó thiết kế cơ sở dữ liệu và cân bằng tải (phải di chuyển dữ liệu mới cân bằng được), đổi lại tốt nhất ở khả năng mở rộng lên nhiều máy. Với dữ liệu của ta: càng chia cho nhiều nút, truy vấn đụng nhiều nút càng khó — mở rộng được trả bằng *phức tạp về dữ liệu*.
:::

:::checkpoint{id="cp-shared" objective="4"}
**Câu hỏi.** Một đội "scale out" tầng ứng dụng lên 10 máy, mỗi máy chịu tối đa 500 req/s, và kỳ vọng sức chứa 5.000 req/s. Nhưng cả 10 máy cùng dùng **một** database chịu tối đa 10.000 thao tác/giây, và mỗi request cần 3 thao tác database (giả định). Sức chứa thật của hệ thống là bao nhiêu và thiết kế này vi phạm điều gì?

**Đáp án.** Database cho phép tối đa 10.000 ÷ 3 ≈ **3.333 req/s** — thấp hơn 5.000. Hệ thống chỉ chạy được khoảng 3.333 req/s, và từ máy ứng dụng thứ 7 trở đi (3.333 ÷ 500 ≈ 6,7) việc thêm máy **vô ích**. Thiết kế vi phạm tinh thần Shared Nothing: các máy ứng dụng *dùng chung một kho*, nên kho là cổ chai và là điểm hỏng đơn. Cách chữa nằm ở tầng dữ liệu (bản sao, chia dữ liệu), không phải thêm máy ứng dụng.
:::

## Scale Cube: ba cách mở rộng, không chỉ hai

"Scale up hay scale out" vẫn là cách nhìn hẹp. Cuốn *The Art of Scalability* mô tả một mô hình ba chiều gọi là **Scale Cube**, trong đó mỗi chiều (trục) là một cách khác nhau để chia công việc.

:::concept
**Scale Cube** gồm ba trục:

- **Trục X — nhân bản:** chạy nhiều bản *giống hệt* của ứng dụng sau load balancer; nếu có M bản thì mỗi bản gánh 1/M tải. Đây chính là *scale out cơ bản* ở phần trên.
- **Trục Y — tách theo chức năng:** chia ứng dụng thành nhiều *dịch vụ khác nhau*, mỗi dịch vụ lo một hoặc vài chức năng liên quan (ví dụ dịch vụ thanh toán).
- **Trục Z — tách theo dữ liệu:** mỗi máy chạy cùng một đoạn mã nhưng chỉ phụ trách **một phần dữ liệu**; một thành phần định tuyến mỗi request đến đúng máy (ví dụ theo khoá chính của thực thể được truy cập).
:::

:::figure{id="fig-scale-cube" kind="architecture" caption="Ba cách mở rộng của cùng ứng dụng đặt món: nhân bản (X), tách theo chức năng (Y), tách theo dữ liệu (Z)"}
```mermaid
flowchart LR
  subgraph X["Trục X: nhân bản"]
    LBX[Load balancer] --> X1[Bản sao 1]
    LBX --> X2[Bản sao 2]
    LBX --> X3[Bản sao 3]
  end
  subgraph Y["Trục Y: tách chức năng"]
    GW[Cổng vào] --> YM[Dịch vụ thực đơn]
    GW --> YO[Dịch vụ đơn hàng]
    GW --> YP[Dịch vụ thanh toán]
  end
  subgraph Z["Trục Z: tách dữ liệu"]
    RT[Bộ định tuyến] --> ZA["Nhóm A<br/>nhà hàng 1-5.000"]
    RT --> ZB["Nhóm B<br/>nhà hàng 5.001-10.000"]
  end
```
:::

Đọc hình: trục X và Z đều chạy *cùng một mã*; khác nhau ở chỗ X chia **tải** (mọi bản làm được mọi việc) còn Z chia **dữ liệu** (mỗi nhóm chỉ lo một phần, nên cần bộ định tuyến chọn nhóm theo một *khoá*, ở đây là mã nhà hàng; Z thường áp cho database nhưng cũng có thể áp cho cả máy ứng dụng). Trục Y là cái duy nhất tách mã thành các thứ *khác nhau*. Ba trục có thể dùng cùng lúc, ví dụ mỗi nhóm dữ liệu ở trục Z lại được nhân bản theo trục X.

:::figure{id="fig-axis-map" kind="table" caption="Mỗi trục chia thứ khác nhau, được gì, trả giá gì, và được dạy ở một chỗ riêng trong khoá học"}
| Trục | Chia cái gì | Ví dụ ở ứng dụng đặt món | Được gì | Cái giá | Học ở đâu |
|---|---|---|---|---|---|
| **X** | Tải (bản sao giống nhau) | 7 bản ứng dụng sau load balancer | Thêm sức chứa và chịu lỗi cho tầng ứng dụng; cách đơn giản, phổ biến | Cần load balancer; không làm code bớt phức tạp; mọi bản có thể chạm mọi dữ liệu nên cache cần nhiều bộ nhớ hơn | Bài `scaling-the-app` |
| **Y** | Chức năng (các dịch vụ khác nhau) | Tách dịch vụ thanh toán khỏi thực đơn | Mỗi dịch vụ gọn hơn, đội làm độc lập, tách theo đặc tính để cải thiện khả năng mở rộng | Thao tác trải qua nhiều dịch vụ phức tạp, khó gỡ lỗi, có thể kém hiệu quả; có thể phải chấp nhận nhất quán cuối cùng | Module `architecture-styles` |
| **Z** | Dữ liệu (mỗi nhóm một phần) | Nhà hàng 1–5.000 ở nhóm A, còn lại ở nhóm B | Mỗi nhóm nhận một phần dữ liệu và tải; cô lập lỗi; dùng cache tốt hơn, bớt bộ nhớ và I/O | Tăng độ phức tạp; phải tự xây cách chia, chia lại có thể rất rắc rối; *(suy luận của bài)* truy vấn đụng nhiều nhóm khó; chọn khoá kém gây quá tải một nhóm | Bài `scaling-the-data` |
:::

Tóm lại theo nguồn: trục X *không* giải quyết độ phức tạp phát triển ứng dụng; trục Z *cải thiện cách dùng cache và cô lập lỗi* (một nhóm hỏng chỉ làm mất một phần dữ liệu) nhưng buộc ta tự xây cách chia dữ liệu. Hai ý "truy vấn đụng nhiều nhóm" và "chọn khoá kém" trong cột "Cái giá" của trục Z là *suy luận của bài* (sẽ học kỹ ở bài `scaling-the-data`), không phải lời của nguồn. Cũng là suy luận của bài từ định nghĩa ba trục (nguồn không nói thẳng): **scale up không nằm trên trục nào**, vì nó không chia công việc, chỉ làm một máy to hơn.

:::checkpoint{id="cp-axis" objective="5"}
**Câu hỏi.** Mỗi thay đổi sau thuộc trục nào của Scale Cube (X, Y, Z, hoặc không trục nào)? (a) Chạy 5 bản ứng dụng giống nhau sau load balancer. (b) Tách chức năng thanh toán thành một dịch vụ riêng. (c) Đơn hàng của nhà hàng mã chẵn vào database A, mã lẻ vào database B. (d) Nâng RAM của máy ứng dụng lên gấp đôi.

**Đáp án.** (a) **X** — nhân bản giống hệt. (b) **Y** — tách theo chức năng. (c) **Z** — tách theo dữ liệu bằng thuộc tính (mã nhà hàng); lưu ý cần một bộ định tuyến biết mã chẵn/lẻ đi đâu. (d) **Không trục nào**: đó là scale up, không chia công việc nào cả. Cách phân biệt nhanh: *giống hệt nhau, chia tải* → X; *khác nhau, chia chức năng* → Y; *giống nhau nhưng mỗi nhóm giữ một phần dữ liệu* → Z.
:::

## Chọn hướng nào

:::decision
Hỏi **theo thứ tự**, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 0 | Tải **đỉnh** hiện tại *và* dự báo gần còn dưới khoảng 60–70% sức chứa một máy (ngưỡng này là **giả định**, không phải quy chuẩn; bài `bottlenecks` quay lại vì sao)? | **Chưa cần mở rộng** — chỉ giữ một máy dự phòng; mở rộng sớm chỉ thêm phức tạp |
| 1 | Ứng dụng còn giữ trạng thái trong RAM từng máy, và chưa kịp sửa? | **Scale up tạm** để qua đợt này; sửa trạng thái rồi mới scale out (bài `scaling-the-app`) |
| 2 | Phần cần mở rộng là kho dữ liệu một nút (vd database chính)? | **Scale up trước**, rồi tính bản sao/chia dữ liệu (bài `scaling-the-data`) |
| 3 | Cần vượt trần cỡ máy lớn nhất, hoặc yêu cầu mỗi máy hỏng chỉ được làm mất tối đa khoảng 1/4 sức chứa (giả định; tức cần từ 4 máy trở lên)? | **Scale out** (trục X ở tầng ứng dụng) |
| 4 | Tải biến động mạnh giữa đỉnh và thường? | **Scale out** — thêm/bớt từng máy theo nhu cầu |
| 5 | Còn lại: tải vừa phải, ổn định nhưng đã vượt ngưỡng, và mất khoảng một nửa sức chứa khi một máy hỏng (hai máy) là chấp nhận được | **Scale up** (một máy đủ mạnh + một máy dự phòng) — đơn giản nhất |

Đây là công cụ ra quyết định chứ không phải luật. Bắt đầu từ hình dạng của tải và yêu cầu chịu lỗi, rồi mới chọn.
:::

## Quay lại tình huống 12:00: khi tải còn tăng nữa

:::example{id="ex-growth"}
Giả sử mùa lễ tải đỉnh tăng gấp 10 lần: **30.000 req/s** (giả định). Dùng lại giả định cỡ máy và giá.

- **Scale up:** một máy lớn chỉ 4.000 req/s. Cần 30.000 ÷ 4.000 = 7,5 nên **8 máy lớn** — không còn là "một máy to nữa", tức đã **buộc phải scale out** cả máy lớn, và dự phòng N+1 là 9 máy (chi phí 108; nếu giá tỉ lệ thì chỉ 72, so với 61 của máy nhỏ: chênh còn 1,18 lần).
- **Scale out máy nhỏ:** 30.000 ÷ 500 = **60 máy**, cộng 1 dự phòng = **61 máy**, chi phí 61.

Nhưng 61 máy ứng dụng vừa thêm hầu như chắc chắn **chuyển cổ chai sang chỗ khác**. Giả sử mỗi request cần 3 thao tác database (cùng hệ số với checkpoint về Shared Nothing ở trên): 30.000 × 3 = 90.000 thao tác/giây, gấp **9 lần** sức chứa giả định của một database chính (10.000 thao tác/giây). Thêm máy ứng dụng chỉ đẩy tải xuống database. Đây là lý do ba bài tiếp theo của module tồn tại: tầng ứng dụng thật sự scale out thế nào (bài 02), tầng dữ liệu (bài 03), và làm sao biết cổ chai đang ở đâu (bài 04).
:::

:::checkpoint{id="cp-choose" objective="3"}
**Câu hỏi.** Chọn hướng (scale up, scale out, hoặc chưa cần) và nêu ít nhất hai lý do cho mỗi tình huống: (a) một startup có 20 req/s, ứng dụng một tiến trình giữ phiên đăng nhập trong RAM; (b) database chính của hệ thống đặt hàng đang dùng 80% CPU (vượt ngưỡng giả định 60–70% ở bước 0), tầng ứng dụng đã không giữ trạng thái; (c) tải đỉnh gấp 20 lần mức thường nhưng chỉ kéo dài 30 phút mỗi ngày, ứng dụng không giữ trạng thái trong máy.

**Đáp án.** (a) **Chưa cần mở rộng** (bước 0): 20 req/s chỉ bằng 4% sức chứa một máy nhỏ; thêm máy vào lúc ứng dụng còn giữ phiên trong RAM còn gây lỗi đăng nhập. Một máy cộng một máy dự phòng là đủ (lưu ý: chuyển sang máy dự phòng làm mất phiên nếu phiên nằm trong RAM). (b) **Scale up database trước** (nâng cấu hình máy chứa nó), vì dữ liệu một nút khó chia; đồng thời lên kế hoạch bản sao đọc và chia dữ liệu khi cần (bài 03). Thêm máy ứng dụng *không giúp*, cổ chai ở database. (c) **Scale out** (bước 4; bước 1 không chặn vì ứng dụng đã không giữ trạng thái): mua máy lớn cho đỉnh 30 phút nghĩa là trả tiền cả ngày cho thứ chỉ dùng 30 phút; nhiều máy nhỏ thêm bớt theo giờ rẻ hơn. Lưu ý máy mới cần thời gian khởi động (có thể vài phút), nên với đỉnh biết giờ trước phải bật máy *trước* đỉnh; cách làm nằm ở auto scaling, bài 02.
:::

:::pitfall
- **"Thêm máy thì mỗi request nhanh hơn."** Dễ tin vì "nhiều máy = nhanh hơn". Nhưng một request chạy trọn trên một máy; thêm máy chỉ giúp khi đang quá tải.
- **"Scale out luôn rẻ hơn scale up."** Dễ tin vì máy nhỏ rẻ. Nhưng ở tải nhỏ, một máy cộng một máy dự phòng đơn giản và rẻ hơn cả đội máy kèm load balancer; chi phí vận hành cũng tính.
- **"Scale out là cứ nhân bản ứng dụng."** Chỉ đúng khi máy không giữ trạng thái riêng và không cùng nghẽn một kho dùng chung (như ở checkpoint về database dùng chung).
- **"Chỉ có hai hướng."** Scale Cube cho thấy còn trục Y (tách chức năng) và Z (tách dữ liệu); scale up hay scale out thực ra chỉ nói về *cỡ* và *số lượng* máy, chưa nói chia *cái gì*.
:::

:::takeaway
1. **Scale up làm một máy mạnh hơn** (đơn giản, nhưng có trần, dự phòng cỡ lớn tốn kém khi số máy ít, một điểm hỏng nếu không có máy thứ hai); **scale out thêm nhiều máy** (chịu lỗi, gần như không trần, nhưng cần chia tải và không dùng chung trạng thái).
2. **Scale out tăng sức chứa, không làm một request nhanh hơn** — nó chữa quá tải (hàng đợi), không tăng tốc xử lý. Và hãy luôn tính cả dự phòng N+1.
3. **Scale Cube**: mở rộng có ba kiểu — nhân bản (X), tách chức năng (Y), tách dữ liệu (Z). Nguyên tắc **Shared Nothing** giải thích vì sao thêm bản sao (X) và chia dữ liệu (Z) chỉ hiệu quả khi các nút không tranh nhau tài nguyên dùng chung.
:::
