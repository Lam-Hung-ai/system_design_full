---
lesson: hld/scale-and-performance/load-balancing/lb-algorithms
---

# Chọn server nào: các thuật toán cân bằng tải

Có nhiều server sau load balancer (LB) thì mỗi request phải được giao cho một server. Cách đơn giản nhất là chia lần lượt — và nó thường chạy tốt cho đến khi không còn tốt. Bài này trả lời một câu hỏi thiết kế: **LB nên dựa vào thông tin gì để chọn server, và khi nào nên ghim một người dùng vào một server** — mỗi lựa chọn đổi lấy điều gì.

:::scenario
Cửa hàng online ở bài trước (**giả định**) chạy khuyến mãi với 3 server: hai máy cũ chịu được khoảng **150 request/giây** mỗi máy và một máy mới gấp đôi, **300 request/giây**. Tổng tải cao điểm là **450 request/giây**. LB chia luân phiên, nên bảng điều khiển của LB báo mỗi server nhận đúng 150 request/giây — "đều tuyệt đối".

Vậy mà hai máy cũ chạm **100% CPU** và độ trễ p99 (mức mà 99% request nhanh hơn) vọt lên, trong khi máy mới chỉ dùng khoảng **50%**. Tổng sức chứa là 150 + 150 + 300 = 600, tải 450 chỉ bằng 75% — hệ thống lẽ ra còn dư.

Lạ ở chỗ: LB làm đúng điều nó được cấu hình. Sai ở đâu?
:::

:::problem
Câu trả lời ngắn cho "sai ở đâu": LB chia đều *số request*, nhưng sức chứa của server và độ nặng của request thì không đều. Hãy thử ba cách mà đội sẽ nghĩ tới đầu tiên.

1. **Chia lần lượt (hoặc ngẫu nhiên) đều số request.** Đơn giản và rẻ, nhưng chỉ đều về **số lượng**, không đều về **công việc**: server khác sức, request khác nặng — hỏng vì **lệch tải**.
2. **Trước mỗi request, hỏi từng server "bạn đang rảnh không?"** Thông tin chính xác hơn, nhưng thêm một vòng mạng cho *mọi* request, và câu trả lời đã cũ ngay khi nhận (server khác có thể vừa nhận thêm việc) — hỏng vì **chậm và lỗi thời**.
3. **Ghim mỗi khách vào một server cố định** (ví dụ tính theo địa chỉ IP) để khỏi phải chọn lại. Nhưng nhiều người ngồi sau một IP sẽ đổ cả vào một server, và đổi số server làm xáo trộn gần hết — hỏng vì **cứng nhắc**.

Câu hỏi thật sự: **LB nên biết điều gì về server và khách, rẻ đến đâu, và nếu thông tin đó sai thì sao?** Mỗi thuật toán dưới đây là một câu trả lời khác nhau.
:::

:::analogy
Hãy nghĩ LB là **nhân viên dẫn khách vào các quầy thu ngân ở siêu thị**.

Dẫn lần lượt vào từng quầy (luân phiên); quầy có hai thu ngân thì dẫn gấp đôi (trọng số); dẫn vào hàng đang ngắn nhất (ít kết nối nhất); dẫn vào quầy gần đây phục vụ nhanh nhất (thời gian phản hồi); khách có thẻ thành viên luôn về đúng quầy quen (hash, ghim).

**Chỗ phép ví dụ sai:** (a) ở siêu thị khách *thấy* hàng và đổi hàng được; LB chọn một lần rồi không đổi giữa chừng; (b) có thể có *nhiều* nhân viên dẫn khách (nhiều LB), mỗi người chỉ đếm khách do mình dẫn (hệ quả sẽ thấy ở phần Least Connections); (c) LB không biết trước giỏ hàng của khách đầy hay vơi — tức là không biết request nặng hay nhẹ.
:::

:::terms
- **Request/kết nối đang xử lý (active, in-flight)** — đã được LB chuyển cho server nhưng chưa nhận xong phản hồi hoặc chưa đóng.
- **Trọng số (weight)** — một con số người vận hành đặt cho từng server; trọng số lớn thì nhận phần lớn hơn.
- **Hash** — hàm biến một giá trị (như địa chỉ IP) thành một số cố định; cùng đầu vào luôn cho cùng số.
- **Session (phiên)** — dữ liệu gắn với một người dùng qua nhiều request (đã đăng nhập, giỏ hàng).
- **Sticky session (session affinity)** — cấu hình khiến LB luôn gửi cùng một người dùng tới cùng một server.
:::

## Sáu cơ chế, ba cách trả lời

Sáu cơ chế chỉ khác nhau ở một điều: **thông tin nào LB dùng để chọn**.

:::figure{id="fig-map" kind="table" caption="Sáu cơ chế chỉ là ba cách trả lời câu hỏi: LB biết gì về server và khách khi chọn"}
| Nhóm | LB dùng thông tin gì | Cơ chế |
|---|---|---|
| **Theo cấu hình** | thứ tự, hoặc trọng số đặt tay; không đo gì | **Round Robin**, **Weighted Round Robin** |
| **Theo số đo thực tế** | đo thực tế đang diễn ra | **Least Connections** (số kết nối đang mở), **Least Response Time** (thời gian phản hồi gần đây) |
| **Theo danh tính khách** | ai đang gọi | **IP Hash** (theo địa chỉ IP), **Sticky Session** (theo cookie hoặc IP) |
:::

Nhóm đo thực tế thích nghi nhất nhưng thông tin vừa đắt vừa có thể *sai*; nhóm danh tính rẻ nhưng *cứng* (LB ít tự do chọn). Ba nhóm này là xương sống cho phần còn lại.

## Round Robin: lần lượt, không cần biết gì

**Round Robin** gửi request thứ nhất cho server 1, thứ hai cho server 2, … hết vòng thì quay lại server 1. LB không cần đo gì, không cần nhớ gì ngoài "đến lượt ai". Với server giống nhau và request nhẹ, tương tự nhau, đây là lựa chọn đơn giản đủ tốt.

Điểm yếu lộ ra khi request **không giống nhau**. Hãy chạy tay.

:::example{id="ex-rr"}
**Giả định minh hoạ:** mỗi server xử lý được nhiều request cùng lúc nhưng càng nhiều càng chậm (nên "hai request cùng lúc" là dấu hiệu tải dồn); mỗi request coi như một kết nối ngắn (không keep-alive) cho đơn giản. Có ba server A, B, C; cứ mỗi giây đến một request; cứ 3 request thì có một request **nặng** (6 giây), còn lại nhẹ (1 giây). Chu kỳ 3 trùng đúng với 3 server để dễ thấy (khi tải thật chu kỳ không đều thì lệch ít hơn, nhưng cùng cơ chế: RR đếm *request*, không đo *công việc*).

| Request | Đến lúc | Thời lượng | Round Robin giao cho |
|---|---|---|---|
| r1 | 0 s | **6 s** (nặng) | A |
| r2 | 1 s | 1 s | B |
| r3 | 2 s | 1 s | C |
| r4 | 3 s | **6 s** (nặng) | A |
| r5 | 4 s | 1 s | B |
| r6 | 5 s | 1 s | C |
| r7 | 6 s | **6 s** (nặng) | A |
| r8 | 7 s | 1 s | B |
| r9 | 8 s | 1 s | C |

Kết quả: mỗi server nhận đúng **3 request** — "đều". Nhưng **công việc** là A = 6 + 6 + 6 = **18 s**, B = 3 s, C = 3 s (tổng 24 s, lẽ ra mỗi server 8 s). Từ giây thứ 3 đến thứ 9, A luôn xử lý **2 request cùng lúc**, B và C tối đa 1.
:::

## Weighted Round Robin: khi server khác sức

Tình huống mở đầu có hai máy cũ và một máy mới gấp đôi. **Weighted Round Robin** vẫn lần lượt, nhưng mỗi server nhận phần tỉ lệ với **trọng số**. Ở đây đặt trọng số 1 : 1 : 2 theo sức chứa 150 : 150 : 300, nên trong mỗi 4 request, máy mới nhận 2. (Nhiều LB xếp lịch cho "mượt" thay vì dồn hai request liên tiếp vào cùng một server — nginx dùng thuật toán *smooth weighted round-robin*; chuỗi "máy mới, máy cũ 1, máy mới, máy cũ 2" chỉ là ví dụ minh hoạ.)

:::example{id="ex-wrr"}
Sức chứa 150 / 150 / 300 request/giây (tổng 600). So sánh Round Robin thường và trọng số 1 : 1 : 2 ở hai mức tải (**giả định**):

| Tải | Cách chia | Server 1 | Server 2 | Server 3 | Kết quả |
|---|---|---|---|---|---|
| 450 req/s | Round Robin | 150 (**100%**) | 150 (**100%**) | 150 (50%) | hai máy cũ chạm trần |
| 450 req/s | Weighted 1:1:2 | 112,5 (75%) | 112,5 (75%) | 225 (75%) | đều 75% |
| 540 req/s | Round Robin | 180 (**120%**) | 180 (**120%**) | 180 (60%) | hai máy cũ quá tải, trong khi tổng mới 90% |
| 540 req/s | Weighted 1:1:2 | 135 (90%) | 135 (90%) | 270 (90%) | đều 90% |

Phép tính: tổng trọng số = 1 + 1 + 2 = 4; ở 450 req/s mỗi đơn vị trọng số nhận 450 / 4 = 112,5. Round Robin thì 450 / 3 = 150 cho mỗi server.
:::

Trọng số còn có thể dùng cho **canary** (thử phiên bản mới trên một phần nhỏ request): đặt phiên bản mới trọng số 5 và bản cũ 95 thì khoảng 5% request thử bản mới (theo tỉ lệ trung bình, không đảm bảo từng request). Nhưng trọng số là con số đặt tay: nếu một máy chậm đi bất thường hoặc đổi cấu hình mà không ai cập nhật trọng số, LB không hay biết.

:::checkpoint{id="cp-wrr" objective="3"}
**Câu hỏi.** Ba server có sức chứa 100, 100 và 200 request/giây (tổng 400); tải hiện tại là 360 request/giây. Tính mức sử dụng mỗi server với (a) Round Robin, (b) Weighted Round Robin trọng số 1 : 1 : 2.

**Đáp án.** (a) Mỗi server nhận 360 / 3 = 120 request/giây: hai máy 100 req/s ở mức **120%** (quá tải), máy 200 req/s ở 60%. (b) Tổng trọng số 4, mỗi đơn vị 360 / 4 = 90: được 90, 90 và 180 request/giây, tức **90%** ở cả ba server. Sai lầm thường gặp: nghĩ rằng tổng sức chứa 400 ≥ 360 thì Round Robin chắc đủ — sức chứa chỉ dùng được khi tải được chia *tỉ lệ* với nó.
:::

## Least Connections: chia theo số việc đang dở

**Least Connections** gửi request mới tới server đang có **ít kết nối đang mở nhất**. LB phải theo dõi số kết nối của từng server (đếm tăng khi giao, giảm khi xong) — một thông tin trạng thái rẻ nhưng chính xác hơn thứ tự. Giả định: kết nối nặng thường mở lâu hơn, nên số kết nối là hình ảnh thô của "công việc đang dở". Đây cũng là lời giải cho cách ngây thơ số 2: thay vì hỏi từng server trước mỗi request, LB tự đếm.

Cùng chuỗi chín request như ở ví dụ trên, giờ qua Least Connections. Hai quy tắc để chạy tay: **hoà thì chọn server đứng trước**, và **request kết thúc đúng lúc request kế đến thì tính là đã xong**.

:::example{id="ex-lc"}
| Request | Đến lúc | Thời lượng | Đang mở (A, B, C) lúc đến | Least Connections giao cho |
|---|---|---|---|---|
| r1 | 0 s | **6 s** | 0, 0, 0 | A |
| r2 | 1 s | 1 s | 1, 0, 0 | B |
| r3 | 2 s | 1 s | 1, 0, 0 | B |
| r4 | 3 s | **6 s** | 1, 0, 0 | B |
| r5 | 4 s | 1 s | 1, 1, 0 | C |
| r6 | 5 s | 1 s | 1, 1, 0 | C |
| r7 | 6 s | **6 s** | 0, 1, 0 | A |
| r8 | 7 s | 1 s | 1, 1, 0 | C |
| r9 | 8 s | 1 s | 1, 1, 0 | C |

Kết quả: số request là A = 2, B = 3, C = 4 — **không còn đều về số lượng**, nhưng **công việc** là A = 12 s, B = 8 s, C = 4 s so với 18 / 3 / 3 của Round Robin; không server nào phải xử lý hai request cùng lúc.

Vẫn chưa hoàn hảo: A nhận hai request nặng (r1, r7) vì lúc r7 đến, A và C cùng có 0 kết nối và luật hoà chọn A. Least Connections chỉ biết *số* kết nối, không biết kết nối nào nặng.
:::

:::checkpoint{id="cp-lc" objective="2"}
**Câu hỏi.** Hai server S1, S2. Bốn request đến lần lượt lúc 0, 1, 2, 3 giây với thời lượng 10 s, 1 s, 10 s, 1 s. Tính tổng công việc mỗi server với (a) Round Robin (bắt đầu từ S1), (b) Least Connections (cùng quy tắc như ví dụ: hoà thì chọn S1; request kết thúc đúng lúc request kế đến thì tính là đã xong).

**Đáp án.** (a) Round Robin: r1 → S1, r2 → S2, r3 → S1, r4 → S2. S1 nhận hai request nặng: 10 + 10 = **20 s**; S2: 1 + 1 = **2 s**. (b) Least Connections: r1 → S1; r2 → S2 (S1 đang có 1); r3 lúc 2 s: S1 có 1, S2 đã xong r2 nên có 0 → S2; r4 lúc 3 s: S1 có 1 (r1 còn đến 10 s), S2 có 1 (r3 còn đến 12 s), hoà → S1. S1 = 10 + 1 = **11 s**; S2 = 1 + 10 = **11 s**. Round Robin đếm request nên gom hai request nặng về một chỗ; Least Connections nhìn thấy S1 đang bận.
:::

### Cách hỏng của Least Connections: server mới bị dồn

Server mới thêm vào có **0 kết nối**, nên với Least Connections trông như "rảnh nhất" trong mọi lần chọn.

:::example{id="ex-lc-new"}
**Giả định:** ba server hiện có mỗi cái 100 kết nối đang mở, kết nối sống lâu; tốc độ kết nối mới là **30 kết nối/giây**. Thêm server thứ 4 với 0 kết nối.

Phần "công bằng" cho mỗi server là 30 / 4 = 7,5 kết nối/giây. Nhưng Least Connections gửi **toàn bộ** 30 kết nối/giây mới — gấp 4 lần phần công bằng — vào server mới cho tới khi nó cũng có 100 kết nối: 100 / 30 ≈ **3,3 giây**. Trong thời gian đó ba server cũ gần như không nhận thêm gì, còn server mới — bộ nhớ đệm chưa nóng, chưa chạy ổn định — phải gánh cả luồng đến.

Cách giảm: **slow start** — tăng dần phần tải của server mới thay vì dồn ngay. Một số LB có sẵn tính năng này (nginx Plus `slow_start`, HAProxy `slowstart`, AWS ALB 30–900 giây); thời lượng thực tế tuỳ cấu hình, và có sản phẩm không cho dùng chung với mọi thuật toán (ALB không bật slow start cùng *least outstanding requests*).
:::

Server *từ chối kết nối ngay lập tức* cũng có 0 kết nối đang mở nên cũng trông "rảnh" — cùng kiểu cái bẫy với server mới. Còn một chuyện nữa: khi có **nhiều LB** cùng chia tải cho các server, mỗi LB thường chỉ đếm kết nối *do chính nó giao* (đây là suy luận từ cách hoạt động, không phải sản phẩm nào cũng vậy). Vì mỗi LB chỉ thấy phần kết nối của mình, không LB nào biết server mới đang bị LB khác dồn; cả hai cùng thấy nó "ít kết nối nhất" và có thể cùng dồn vào đó. Một cách giảm là *chọn ngẫu nhiên hai server rồi lấy cái ít kết nối hơn*:

:::aside
**"Power of two choices".** Thay vì tìm server ít kết nối nhất trong *tất cả*, chọn **hai** server ngẫu nhiên rồi lấy cái ít kết nối hơn. Cách này rẻ (không phải quét hết danh sách), kháng hiệu ứng "bầy đàn" — mọi LB cùng đổ vào một server (herding) — và theo nghiên cứu của Mitzenmacher thì tốt hơn hẳn chọn một server ngẫu nhiên. (Với 4 server, server mới vẫn nằm trong cặp được chọn khoảng 50% số lần và luôn thắng — cách này *giảm* chứ không *hết* việc dồn, nên vẫn cần slow start.) Envoy dùng nó cho thuật toán least request khi các server cùng trọng số (mặc định lấy mẫu 2 server); nginx có `random two least_conn`. Tên và mặc định khác nhau giữa các sản phẩm và phiên bản.
:::

## Least Response Time: nhanh là tốt — trừ khi nhanh vì hỏng

**Least Response Time** chọn server có **thời gian phản hồi gần đây thấp nhất** (thường kết hợp với số kết nối đang mở; ví dụ `least_time` của nginx chọn server có thời gian phản hồi trung bình thấp nhất và ít kết nối đang mở nhất). LB đo thời gian mỗi phản hồi và giữ một số trung bình. Thông tin này phản ánh trực tiếp thứ người dùng cảm nhận, nên phù hợp khi các server có độ trễ khác nhau (ở các vùng, cấu hình, hoặc bị chen tải khác nhau).

Nhưng "nhanh" có thể nghĩa là **đang hỏng**.

:::example{id="ex-lrt"}
**Giả định:** LB không tính lỗi vào thời gian phản hồi. S1 và S2 khoẻ, phản hồi trung bình **120 ms**. S3 bị lỗi cấu hình, **trả `500` sau 5 ms** cho mọi request.

| Server | Thời gian phản hồi trung bình | Thực tế |
|---|---|---|
| S1 | 120 ms | đúng |
| S2 | 120 ms | đúng |
| S3 | **5 ms** | toàn lỗi `500` |

Một thuật toán chỉ nhìn thời gian phản hồi (và số kết nối đang mở) sẽ thấy S3 là server **nhanh nhất và rảnh nhất** — vì lỗi trả về nhanh và không giữ kết nối lâu — nên ưu tiên gửi request tới S3. S3 càng nhận nhiều, khách càng gặp lỗi nhiều, mà thuật toán vẫn cho điểm cao.
:::

Đây là suy luận từ cách thuật toán hoạt động, không phải hành vi được ghi trong tài liệu của một sản phẩm cụ thể.

Hai cách giảm chính: (1) **loại hoặc giảm tải server có tỉ lệ lỗi cao** (Envoy gọi là *outlier detection*; AWS ALB có tính năng tự giảm tải target lỗi, gọi là Automatic Target Weights); (2) kết hợp **health check** (bài sau). Thêm vào đó, một ý tưởng thiết kế là tính lỗi như phản hồi rất chậm và làm mượt số đo để một con số nhiễu không đổi quyết định.

:::checkpoint{id="cp-lrt" objective="4"}
**Câu hỏi.** Vì sao một server trả `500` trong 5 ms có thể hút phần lớn traffic dưới Least Response Time? Nêu hai cách giảm thiểu.

**Đáp án.** Vì thuật toán chỉ thấy *thời gian* chứ không phân biệt thành công với lỗi; lỗi trả về nhanh nên server đó luôn có thời gian trung bình thấp nhất và ít kết nối mở nhất. Giảm thiểu: (1) dùng outlier detection để loại hoặc giảm tải server có tỉ lệ lỗi cao (hoặc tính phản hồi lỗi như rất chậm); (2) health check kiểm tra mức ứng dụng để gỡ server khỏi danh sách. Đáp án "đặt trọng số thấp cho S3" không đủ vì trọng số đặt tay không phản ứng kịp với server vừa hỏng.
:::

## IP Hash: cùng IP, cùng server

**IP Hash** tính hash của địa chỉ IP khách rồi lấy phần dư theo số server: `server = hash(IP) mod N`. Cùng IP luôn ra cùng server, và LB **không cần nhớ gì** — chỉ cần công thức. Nó chạy được ở Layer 4 vì chỉ cần địa chỉ IP. (Công thức là mô hình đơn giản hoá; nginx `ip_hash` còn băm chỉ ba octet đầu của IPv4, nên cả một dải /24 vào cùng server. Nguyên lý xáo trộn khi đổi số server vẫn như nhau.)

Cái giá lộ ra khi `N` đổi.

:::figure{id="fig-remap" kind="table" caption="IP Hash theo mod N: khi thêm một server (từ 3 lên 4), 9 trong 12 giá trị hash đổi server — 75% khách bị chuyển"}
| Giá trị hash h | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Server khi N = 3 (h mod 3) | 0 | 1 | 2 | 0 | 1 | 2 | 0 | 1 | 2 | 0 | 1 | 2 |
| Server khi N = 4 (h mod 4) | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 3 |
| Đổi server? | không | không | không | **có** | **có** | **có** | **có** | **có** | **có** | **có** | **có** | **có** |
:::

Đọc hình: chỉ 3 trong 12 cột (h = 0, 1, 2) giữ nguyên, còn 9 cột đổi. Dùng 12 giá trị vì 12 là bội chung nhỏ nhất của 3 và 4: kết quả của `h mod 3` và `h mod 4` lặp lại theo chu kỳ 12, nên tỉ lệ 3/12 đúng với mọi giá trị hash thật (rất lớn). Tổng quát, thêm một server vào `N` server làm `N / (N + 1)` khách đổi chỗ: 75% khi 3 → 4, 80% khi 4 → 5. Nếu server giữ cache hay phiên cục bộ của khách, mỗi lần đổi số server là mất gần hết. Cách giảm xáo trộn có tên là **Consistent Hashing**, học ở bài `partitioning` (module Membership & Partitioning).

Điểm yếu thứ hai là **NAT**: nhiều người dùng chung một địa chỉ IP công cộng.

:::example{id="ex-nat"}
**Giả định:** một công ty khách hàng có **2.000 nhân viên** dùng chung một địa chỉ IP công cộng và mỗi người gửi trung bình 0,5 request/giây, tức khoảng **1.000 request/giây** từ *một* IP. Với IP Hash, toàn bộ 1.000 request/giây đó vào **một** server có sức chứa 150–300 request/giây, trong khi các server khác rảnh. Thêm server cũng không giúp: IP đó vẫn hash ra cùng một chỗ.
:::

## Sticky session: ghim người dùng vào server

Sticky không phải một thuật toán ngang hàng với các cơ chế trên mà là một **lớp phủ**: lần đầu một thuật toán ở trên chọn server, rồi sticky ghim lại. Đôi khi ta *muốn* khách quay lại đúng server cũ — vì **session** nằm trong bộ nhớ của server đó, hoặc vì server giữ bộ nhớ đệm cục bộ của khách. **Sticky session** (còn gọi session affinity) làm điều đó. Có hai cách cài:

- **Theo IP (IP Hash):** đơn giản, chạy ở Layer 4, nhưng chịu hết điểm yếu ở trên (NAT, người dùng đổi IP khi chuyển Wi-Fi sang 4G).
- **Theo cookie:** LB gắn một cookie nói "bạn thuộc server 2" ở lần đầu, các lần sau đọc cookie. Chính xác hơn IP, nhưng **cần Layer 7** (phải đọc được cookie — và với HTTPS thì phải giải mã TLS; xem bài trước).

:::figure{id="fig-sticky" kind="sequence" caption="Ghim bằng cookie: lần đầu thuật toán chọn server rồi LB gắn cookie; các lần sau cookie quyết định, thuật toán bị bỏ qua"}
```mermaid {scale: 0.75}
sequenceDiagram
  participant K as Khách
  participant LB as LB Layer 7
  participant S2 as Server 2
  K->>LB: request đầu (chưa có cookie)
  Note over LB: thuật toán chọn Server 2
  LB->>S2: chuyển tiếp
  S2-->>LB: phản hồi
  LB-->>K: phản hồi + Set-Cookie srv=2
  K->>LB: request sau (kèm cookie srv=2)
  Note over LB: đọc cookie, bỏ qua thuật toán, gửi Server 2
```
:::

Nếu server trong cookie đã chết, LB chọn lại một server mới bằng thuật toán và gắn cookie mới — người dùng mất phiên đang nằm trên server cũ. Hãy tính cái giá: với **10.000 người đang online** (giả định) và 4 server, mỗi server giữ khoảng 2.500 phiên. Một server chết thì **2.500 người mất phiên cùng lúc** — họ bị đăng xuất hoặc mất giỏ hàng. Tải cũng lệch: người dùng "nặng" ở lại server của họ, và server mới thêm vào lúc cao điểm không nhận được người cũ. Vì vậy ở bài `scaling-the-app` ta đã thấy cách gốc: đưa session ra khỏi server (stateless). Twelve-Factor App còn đi xa hơn — coi sticky session là điều không nên dùng hay dựa vào; bài này theo hướng thực dụng hơn: biết khi nào buộc phải dùng và dùng sao cho ít hại.

:::steps
**Nếu vẫn phải dùng sticky session, dùng thế nào cho ít hại:**

1. **Đưa trạng thái ra ngoài trước** (cache dùng chung, database) nếu làm được; sticky chỉ là cầu nối tạm thời.
2. **Ưu tiên cookie hơn IP Hash** (nếu có L7), với thời hạn cookie ngắn để việc ghim tự hết và tải được cân bằng lại sau một lúc.
3. **Để dư sức chứa** (headroom) vì tải sẽ lệch, và **đo độ lệch** giữa các server.
4. **Thiết kế cho việc server chết:** người dùng đăng nhập lại mượt; dữ liệu quan trọng lưu ở nơi bền *khi có thể* (nếu chưa sửa được, chấp nhận mất và báo rõ cho người dùng). Khi gỡ server, dùng draining (bài sau) thay vì tắt đột ngột.
:::

:::checkpoint{id="cp-map" objective="1"}
**Câu hỏi.** Xếp từng cơ chế vào một trong ba nhóm (theo cấu hình / theo số đo thực tế / theo danh tính khách): Round Robin, Weighted Round Robin, Least Connections, Least Response Time, IP Hash, Sticky Session theo cookie. Cơ chế nào cần LB Layer 7?

**Đáp án.** Theo cấu hình: Round Robin, Weighted Round Robin (trọng số là cấu hình đặt tay, LB không đo gì). Theo số đo thực tế: Least Connections, Least Response Time. Theo danh tính khách: IP Hash, Sticky Session. Cần Layer 7: **sticky theo cookie** (phải đọc cookie). Least Response Time tuỳ cách đo (đo thời gian từng phản hồi HTTP thì cần L7). IP Hash chạy được ở Layer 4.
:::

## So sánh và đánh đổi

:::compare
| Cơ chế | LB biết gì | Hợp với | Điểm yếu | Cần L7? |
|---|---|---|---|---|
| Round Robin | thứ tự | server giống nhau, request tương tự | request nặng dồn; không tính sức server | không |
| Weighted Round Robin | trọng số đặt tay | server khác sức; canary | trọng số tĩnh, dễ lỗi thời | không |
| Least Connections | số kết nối đang mở | thời lượng request khác nhau, kết nối dài | server mới bị dồn; không biết nặng hay nhẹ; nhiều LB đếm riêng | không |
| Least Response Time | thời gian phản hồi gần đây | server có độ trễ khác nhau | "hố đen" với server lỗi nhanh; số đo nhiễu | tuỳ cách đo |
| IP Hash | địa chỉ IP khách | cần ghim đơn giản ở Layer 4 | đổi N xáo trộn; NAT gây lệch | không |
| Sticky (cookie) | cookie | trạng thái trong bộ nhớ server | lệch; mất phiên khi server chết; khó giảm server | có |

Không hàng nào thắng mọi cột: thông tin càng đúng và càng sát thực tế thì càng đắt và càng có thể sai theo kiểu riêng.
:::

:::tradeoff
**Round Robin / Weighted** đổi *khả năng thích nghi* lấy *đơn giản và dự đoán được*: không số liệu nào để sai, nhưng không phản ứng khi thực tế lệch khỏi giả định.

**Least Connections / Least Response Time** đổi *đơn giản* lấy *thích nghi*: tải đều hơn theo công việc thật, nhưng phụ thuộc số đo có thể trễ, nhiễu hoặc bị đánh lừa (server mới, server lỗi nhanh).

**IP Hash / Sticky** đổi *tự do cân bằng* lấy *gắn kết* (cache cục bộ, phiên trong bộ nhớ): đúng khi gắn kết thật sự cần, nhưng cái giá là tải lệch và mất phiên khi server hỏng — nên coi là khoản nợ cần trả dần bằng cách đưa trạng thái ra ngoài.
:::

## Chọn thế nào

:::decision
Hai việc độc lập. **Trước hết:** có bắt buộc gắn khách với server không (cache cục bộ, phiên trong bộ nhớ chưa đưa ra ngoài được)? Nếu có → **sticky** (cookie nếu có L7, IP Hash nếu chỉ L4) *chồng lên* thuật toán chọn lần đầu, kèm kế hoạch bỏ sticky. **Rồi chọn thuật toán** theo thứ tự, dừng ở câu đầu tiên trả lời "Có":

| # | Câu hỏi | Chọn |
|---|---|---|
| 1 | Server khác sức, hoặc muốn chia theo phần trăm (canary)? | **Weighted Round Robin** |
| 2 | Thời lượng request hoặc kết nối khác nhau nhiều (báo cáo nặng, WebSocket, tải lên)? | **Least Connections** (kèm slow start nếu LB hỗ trợ; một số tài liệu khuyến nghị nó cho phiên dài hơn là request HTTP rất ngắn) |
| 3 | Độ trễ giữa các server khác nhau rõ, và LB có cơ chế loại server lỗi? | **Least Response Time** (cẩn thận hố đen) |
| 4 | Còn lại: server giống nhau, request nhẹ và tương tự | **Round Robin** |

Dù chọn gì, thuật toán chỉ chọn *trong số server đang khoẻ*; việc phát hiện server hỏng thuộc về health check (bài sau). Đây là công cụ chọn, không phải luật.
:::

## Nếu thông tin sai thì sao

:::failure
Mỗi cơ chế hỏng theo đúng kiểu thông tin nó dựa vào:

| Cơ chế | Hỏng thế nào | Giảm thiểu |
|---|---|---|
| Round Robin | Request nặng dồn vào cùng server; server chậm vẫn nhận phần bằng nhau | Least Connections hoặc trọng số; health check |
| Weighted RR | Trọng số lỗi thời khi đổi máy hay máy chậm đi | Rà soát trọng số định kỳ; theo dõi mức sử dụng |
| Least Connections | Server mới bị dồn; server từ chối kết nối ngay (0 kết nối) trông như "rảnh"; nhiều LB mỗi cái đếm riêng | Slow start; chọn hai ngẫu nhiên; health check |
| Least Response Time | "Hố đen" với server lỗi nhanh; số đo nhiễu (một con số bất thường có thể đổi quyết định) | Tính lỗi như chậm; outlier detection; làm mượt số đo |
| IP Hash | Thêm một server vào N server làm `N / (N + 1)` khách đổi chỗ (với `mod N` đơn giản); NAT gây lệch | Consistent Hashing; dùng cookie thay IP |
| Sticky | Server chết mất phiên của cả nhóm (2.500 người trong ví dụ); tải lệch; khó giảm server | Đưa session ra ngoài; draining; để dư sức chứa |
:::

:::interactive{id="calc-lb-sim" kind="simulator"}
**Mục đích:** cho học viên đổi thuật toán và điều kiện rồi *thấy* phân bố tải thay đổi, thay vì chỉ đọc bảng.

**Đầu vào:** số server (2–6) và sức chứa (request/giây) hoặc trọng số của từng server; tải tổng (request/giây); tỉ lệ request nặng và độ nặng (gấp mấy lần request nhẹ); thuật toán (Round Robin, Weighted, Least Connections, Least Response Time, IP Hash); công tắc "một server trả lỗi nhanh"; công tắc "thêm server mới giữa chừng" (có/không slow start).

**Đầu ra:** biểu đồ cột tải và mức sử dụng của từng server (tô đỏ khi vượt 100%); số request lỗi/quá tải; đồ thị số kết nối theo thời gian.

**Công thức:** mô phỏng theo từng giây; Round Robin chia lần lượt, Weighted theo trọng số, Least Connections chọn server có số kết nối đang mở thấp nhất (hoà thì chọn server đứng trước), Least Response Time chọn theo trung bình trượt của thời gian phản hồi, IP Hash dùng `hash mod N` trên tập IP giả lập. Mức sử dụng = công việc được giao / sức chứa.
:::

## Quay lại cửa hàng online

:::example{id="ex-back"}
Cửa hàng có nhiều loại lưu lượng (giả định có LB Layer 7 định tuyến theo đường dẫn như bài trước), mỗi loại hợp một cách chọn khác nhau — chọn theo *đặc điểm của lưu lượng*, không theo tên thuật toán:

| Lưu lượng | Cơ chế | Vì sao |
|---|---|---|
| API thường (10–50 ms) trên 3 server 150/150/300 | **Weighted RR** 1:1:2 | Server khác sức, request tương tự: tải 450 req/s được 75% đều thay vì 100/100/50% |
| Xuất báo cáo (vài giây đến vài chục giây) | **Least Connections** trên cụm riêng, có slow start | Thời lượng khác nhau nhiều; server mới không bị dồn |
| Đăng nhập, giỏ hàng | **Không sticky**: đưa session ra cache dùng chung | Tránh mất phiên cả nhóm khi server chết |
| Thử bản mới | Weighted 95 : 5 giữa nhóm bản cũ và nhóm bản mới (canary) | Chia theo phần trăm, quay lui dễ |
| **Cái giá** | Trọng số phải cập nhật tay khi đổi máy; Least Connections cần slow start; sticky tạm thời (nếu buộc dùng) là nợ cần trả | |
:::

:::checkpoint{id="cp-choose" objective="5"}
**Câu hỏi.** Chọn thuật toán (và có dùng sticky không) cho ba kịch bản, kèm một thứ bạn chấp nhận đánh đổi: (a) API REST không trạng thái, 4 server giống hệt, request 10–30 ms; (b) dịch vụ chat WebSocket, mỗi kết nối kéo dài hàng giờ, 4 server giống nhau, thỉnh thoảng thêm server khi tải tăng; (c) ứng dụng web cũ lưu giỏ hàng trong bộ nhớ từng server, chưa sửa được trong quý này, 3 server giống nhau.

**Đáp án.** (a) **Round Robin**: server giống nhau, request ngắn và tương tự nên đơn giản là đủ (Least Connections cũng dùng được nhưng ít lợi hơn với request ngắn); chấp nhận lệch nhỏ. (b) **Least Connections + slow start**: kết nối dài nên số kết nối phản ánh tải; chấp nhận server mới mất một lúc mới nhận đủ vì kết nối cũ không tự chuyển sang. (c) **Round Robin hoặc Least Connections kèm sticky theo cookie tạm thời**, và lập kế hoạch đưa session ra ngoài; chấp nhận khi một server chết khoảng 1/3 người dùng mất giỏ hàng và tải lệch. Không chọn IP Hash cho (c) nếu có L7 vì người dùng đổi IP và NAT.
:::

:::pitfall
- **"Round Robin là công bằng nên luôn đủ tốt."** Dễ tin vì nó chia số request đều tăm tắp. Nhưng đều về số lượng không đảm bảo đều về công việc: ví dụ chạy tay cho A 18 giây việc, B và C 3 giây.
- **"Least Connections chọn server rảnh nhất."** Dễ tin vì tên gọi. Thực ra nó chọn server *ít kết nối đang mở nhất*, không biết kết nối đó nặng hay nhẹ, và mỗi LB chỉ đếm kết nối của riêng mình — server mới 0 kết nối bị dồn.
- **"Least Response Time chọn server nhanh nhất nên tốt nhất."** Dễ tin vì "nhanh" nghe là tốt. Nhưng server hỏng trả lỗi rất nhanh trông như nhanh nhất và hút thêm traffic nếu lỗi không bị tính.
- **"IP Hash giữ người dùng ổn định nên giải quyết được session."** Dễ tin vì cùng IP luôn về cùng server. Nhưng nhiều người chung IP (NAT), người dùng đổi IP, và đổi số server chuyển 75–80% khách — session vẫn mất.
:::

:::takeaway
1. **Mọi thuật toán là một lựa chọn về thông tin**: theo cấu hình (rẻ, mù), theo số đo thực tế (thích nghi, nhưng số đo có thể sai), hay theo danh tính khách (gắn kết, nhưng cứng và lệch).
2. **Chia đều số request không có nghĩa là đều tải**: dùng trọng số khi server khác sức và Least Connections khi thời lượng request khác nhau; mỗi thông tin động cần cách bảo vệ (slow start, tính lỗi như chậm).
3. **Sticky session là khoản nợ**: đổi cân bằng lấy gắn kết, và đau khi server chết hay đổi số server. Ưu tiên đưa trạng thái ra ngoài; nếu buộc dùng, ghim bằng cookie và chuẩn bị cho mất phiên.
:::
