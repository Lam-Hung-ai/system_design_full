---
lesson: hld/scale-and-performance/scalability/scaling-the-app
---

# Storyline — Mở rộng tầng ứng dụng: stateless, auto scaling và queue

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

Bài có ba chặng nối nhau bằng một câu hỏi: **(A)** trạng thái nằm ở đâu để thêm server không hỏng gì → **(B)** số server tự đổi theo tải thế nào, và vì sao nó luôn chậm → **(C)** khi cú sốc ngắn và việc chờ được thì đệm bằng hàng đợi.

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Thêm server thứ hai thì khách bị văng đăng nhập, log không có lỗi | lỗi chỉ có từ khi có ≥ 2 server | — | scale out (bài trước) |
| 2 | problem | Ba cách ngây thơ (quay lại 1 server, sticky, sao chép session) đều hỏng; câu hỏi thật: trạng thái nằm ở đâu? | trạng thái là gốc rễ | — | — |
| 3 | analogy | Nhân viên nhớ order trong đầu vs phiếu ở quầy chung | trạng thái dùng chung | — | — |
| 4 | terms | Session, stateful/stateless, sticky session, session store | — | — | — |
| 5 | figure | Hình của chính lỗi: login ở A, request sau tới B bị từ chối | lỗi nằm ở trạng thái trong server | fig-session-bug | terms |
| 6 | example | Xác suất sai server = (N−1)/N; server chết thì mất phiên của cả nhóm ghim | số hoá nỗi đau | ex-session | fig-session-bug |
| 6b | checkpoint | Tính tỉ lệ sai server khi N = 4 và 10 | — | — | beat 6 |
| 7 | concept | Application scaling = nhân bản server giống nhau (trục X); chỉ chạy được nếu stateless | điều kiện để nhân bản | — | ex-session |
| 8 | figure | Trước/sau: session ở RAM từng server vs ở store dùng chung | chuyển trạng thái ra ngoài | fig-stateless | concept |
| 9 | compare | Bốn nơi đặt session: sticky, sao chép, store dùng chung, token ở client | không cách nào miễn phí | bảng | fig-stateless |
| 10 | steps | Rà "bốn loại trạng thái cục bộ" và chuyển ra đâu | ngoài session còn tệp, cache, job | — | beat 9 |
| 11 | checkpoint | Bắt lỗi một thiết kế còn trạng thái cục bộ | — | — | beat 7–10 |
| 12 | failure | Session store chết/chậm thì sao | store thành phụ thuộc mới | — | beat 8 |
| 13 | terms | Scale out/in, auto scaling, metric, target, warm-up, cooldown, flapping, scheduled | — | — | — |
| 14 | figure | Vòng lặp auto scaling: đo → so mục tiêu → thêm → khởi động → nhận tải | vòng phản hồi | fig-autoscale-loop | terms |
| 15 | example | Công thức tỉ lệ: ceil(hiện có × đo / mục tiêu); CPU chạm trần thì phải đi nhiều bước | metric chạm trần che mức quá tải | ex-autoscale | fig-autoscale-loop |
| 16 | figure | Dòng thời gian cú sốc 12:00: khoảng trống ~180 s, ~360.000 request không phục vụ được | auto scaling chậm hơn cú sốc | fig-autoscale-gap | ex-autoscale |
| 17 | tradeoff | Bốn cách thu hẹp khoảng trống (headroom, theo lịch, khởi động nhanh, đệm) + cẩn thận khi scale in | scale in nguy hiểm hơn scale out | — | fig-autoscale-gap |
| 18 | checkpoint | Tính khoảng trống và chọn cách giảm cho push 12:00 biết trước | — | — | beat 15–17 |
| 19 | terms | Queue, producer, consumer (worker), backlog, drain, load leveling | — | — | — |
| 20 | figure | Có hàng đợi: App nhận đơn rất nhanh, worker xử lý theo tốc độ của mình | tách tiếp nhận khỏi xử lý | fig-queue-arch | terms |
| 21 | example | 600 đơn/s × 60 s: 1, 3, 6 worker → backlog, thời gian chờ, thời gian xả | đổi chờ lấy ít worker | ex-backlog | fig-queue-arch |
| 22 | figure | Độ sâu hàng đợi theo thời gian (3 worker): dâng 60 s rồi xả 72 s | backlog dâng rồi xả | fig-queue-depth | ex-backlog |
| 23 | interactive | Máy tính hàng đợi: kéo tốc độ đến, số worker | quy luật (đến − xử lý) × thời gian | calc-queue | fig-queue-depth |
| 24 | checkpoint | Tính backlog và thời gian chờ cho tham số mới | — | — | beat 21–23 |
| 25 | tradeoff | Queue đổi gì lấy gì (độ trễ, bất đồng bộ, trùng/sai thứ tự); khi nào không dùng | — | — | beat 21 |
| 26 | failure | Hàng đợi chỉ là đệm: tốc độ đến trung bình > xử lý thì tăng mãi; consumer scale vô hạn dồn xuống DB | đệm ≠ sức chứa | — | beat 22 |
| 27 | decision | Triệu chứng → công cụ (stateless / auto scaling / lịch / queue / module khác) | — | bảng quyết định | toàn bài |
| 28 | checkpoint | Chọn công cụ cho 3 kịch bản | — | — | beat 27 |
| 29 | pitfall | Bốn hiểu lầm | — | — | toàn bài |
| 30 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng lỗi "văng đăng nhập" xuất hiện *đúng lúc ta làm điều lẽ ra giúp ích* (thêm server) để học viên thấy scale out không miễn phí (chốt lại điều bài trước chỉ nói thoáng). Hình sequence của chính lỗi (5) và con số (N−1)/N (6) làm lỗi thành thứ tính được. Chỉ sau đó mới có tên "stateless" (7), để nó là lời giải, không phải định nghĩa treo. Bảng (9) chặn lối nghĩ "chỉ có một cách đúng": store dùng chung cũng có giá. Failure (12) khép chặng A bằng câu "stateless không xoá trạng thái, chỉ chuyển chỗ".

Chặng B mở bằng câu hỏi tự nhiên: giờ thêm server dễ rồi, ai thêm, lúc nào? Ví dụ công thức (15) dùng đúng công cụ thật (nguồn: tài liệu HPA) để học viên thấy auto scaling là *bộ điều khiển có độ trễ*; con số 180 s (16) là cú chốt: cú sốc 12:00 nhanh hơn vòng phản hồi. Chặng C bắt đầu từ chỗ auto scaling bất lực: nếu việc *chờ được*, đừng mua sức chứa — đặt đệm. Ví dụ backlog (21) tính tay trước, bảng thời gian (22) để nhìn, máy tính (23) để tự kéo. Failure (26) quan trọng nhất của chặng C: học viên không được ra khỏi bài với niềm tin "queue = thêm sức chứa". Bài kết bằng bảng quyết định (27) vì đó là thứ học viên mang đi.

Chỗ dễ lạc: chặng B có hai ý (công thức và độ trễ) — tách hẳn thành ex-autoscale rồi mới tới fig-autoscale-gap. Chặng C đừng sa vào broker/idempotency: chỉ nhắc một câu và trỏ module `messaging`.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-session-bug | sequence | Lỗi văng đăng nhập sinh ra vì session nằm trong RAM của một server mà request sau tới server khác | mermaid sequence (Người dùng – LB – Server A – Server B) | Người dùng đăng nhập qua server A, rồi request kế tiếp qua server B bị báo chưa đăng nhập |
| fig-stateless | architecture | Chuyển session ra store dùng chung làm mọi server thay thế được nhau | mermaid flowchart, hai nửa cùng bố cục | Trái: mỗi server có session riêng; phải: ba server cùng đọc một store session |
| fig-autoscale-loop | flow | Auto scaling là vòng phản hồi có độ trễ ở hai chỗ: đo và khởi động | mermaid flowchart vòng | Metric được so với mục tiêu, nếu vượt thì khởi động server, chờ warm-up rồi mới nhận tải, sau đó đo lại |
| fig-autoscale-gap | timeline | Từ lúc cú sốc bắt đầu đến lúc server mới nhận tải có khoảng trống ~180 s | mermaid timeline | Mốc 0 s tải tăng; 60 s đo thấy; 180 s server mới sẵn sàng |
| fig-queue-arch | architecture | Hàng đợi tách tốc độ tiếp nhận khỏi tốc độ xử lý | mermaid flowchart LR | Người dùng gửi đơn tới ứng dụng, ứng dụng đặt vào hàng đợi, worker lấy ra xử lý rồi ghi database |
| fig-queue-depth | table | Backlog dâng khi tốc độ đến > xử lý rồi xả khi đến < xử lý | bảng độ sâu theo thời gian | Bảng 6 mốc thời gian: độ sâu 0, 9.000, 18.000, 10.500, 3.000, 0 |

> Cập nhật sau cold read lần 2: thêm một mục riêng 'Bớt server êm' (steps: stateless, gỡ êm, giảm thận trọng) ngay trước phần Hàng đợi; bảng quyết định đổi thứ tự: hàng 1 job định kỳ, hàng 2 hàng đợi (đỉnh ngắn hoặc phía sau có trần), hàng 3–4 việc phải trả lời ngay.
