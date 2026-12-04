---
lesson: hld/scale-and-performance/scalability/scaling-the-app
---

# Research — Mở rộng tầng ứng dụng: stateless, auto scaling và queue

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Các nguồn S1–S6 và S8–S11 đã được mở và đọc ngày 2026-12-04 (tải bằng `curl`, đối chiếu văn bản); các dòng không có nguồn mở được ghi `unverified`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | The Twelve-Factor App — VI. Processes | https://12factor.net/processes | Stateless và share-nothing; sticky session là vi phạm; session nên nằm ở datastore có hết hạn (Memcached/Redis) | primary |
| S2 | Microsoft Azure Architecture Center — Queue-Based Load Leveling pattern | https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling | Hàng đợi làm đệm; khi dùng/không dùng; queue tăng mãi nếu tốc độ đến > xử lý; autoscale consumer chuyển quá tải xuống downstream; at-least-once và idempotent; độ bền; thứ tự | primary |
| S3 | AWS — Target tracking scaling policies for Amazon EC2 Auto Scaling | https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html | Phép so sánh bộ điều nhiệt; ví dụ mục tiêu CPU 50% "extra capacity to handle spikes"; instance warmup; scale in dần; metric mặc định 5 phút/1 phút; metric hàng đợi theo từng instance | primary |
| S4 | Kubernetes — Horizontal Pod Autoscaling | https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/ | Công thức `desiredReplicas = ceil(currentReplicas × currentMetricValue / desiredMetricValue)`; scale down stabilization 300 s; scale up không có stabilization window; thrashing/flapping | primary |
| S5 | Microsoft Azure Monitor — Autoscale best practices | https://learn.microsoft.com/en-us/azure/azure-monitor/autoscale/autoscale-best-practices | Quy tắc scale out/in mâu thuẫn gây flapping; engine phát hiện flapping | primary |
| S6 | AWS — Scheduled scaling for Amazon EC2 Auto Scaling | https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-scheduled-scaling.html | Scale theo lịch cho tải dự đoán được; kết hợp với scaling policy | primary |
| S7 | System-Design_roadmap.md#L465-L476 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |
| S8 | Apache Tomcat — Clustering/Session Replication How-To | https://tomcat.apache.org/tomcat-10.1-doc/cluster-howto.html | DeltaManager sao chép mọi session tới mọi node (all-to-all); chỉ hiệu quả với cụm nhỏ; BackupManager là phương án cho cụm lớn | primary |
| S9 | OWASP — JSON Web Token Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html | JWT cho session "stateless" cần giải pháp vô hiệu hoá (deny list làm mất tính stateless); Token Status List | primary |
| S10 | RFC 7519 — JSON Web Token (JWT) | https://www.rfc-editor.org/rfc/rfc7519 | `exp`: JWT không được chấp nhận sau thời điểm hết hạn; JWT nhỏ gọn, dành cho môi trường hạn chế dung lượng như header Authorization | primary |
| S11 | AWS — Edit target group attributes for your ALB (mục Sticky sessions) | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/sticky-sessions.html | Sticky session ghim phiên người dùng vào một target; mất cân bằng tải khi scale up; target lỗi/bị gỡ thì chọn target mới | primary |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Process kiểu twelve-factor là stateless và share-nothing; dữ liệu cần giữ nằm ở backing service | concept (sau `fig-session-bug`) | S1 | verified |
| 2 | Sticky session (cache session trong RAM của process và định tuyến cùng người về cùng process) là vi phạm twelve-factor | compare (sticky) | S1 | verified — S1: "should never be used or relied upon" |
| 3 | Dữ liệu session phù hợp với datastore có hết hạn theo thời gian như Memcached hoặc Redis | compare (store dùng chung), terms | S1 | verified |
| 4 | Một lần restart (deploy, đổi cấu hình, dời process) thường xoá sạch trạng thái cục bộ (RAM, đĩa) | steps (bước 2) | S1 | verified |
| 5 | Sao chép session làm bộ nhớ và lưu lượng đồng bộ tăng theo số server | problem, compare | S8 | verified 2026-12-04 — S8: mỗi session được sao chép tới mọi node khác (all-to-all), "only efficient when the clusters are small", không khuyến nghị cụm quá ~4 node; tài liệu chỉ nêu giới hạn lưu lượng/số node, phần "mỗi server giữ mọi session" (bộ nhớ) là hệ quả trực tiếp của định nghĩa all-to-all |
| 6 | Token do client giữ thường khó thu hồi sớm hơn hạn; token lớn | compare (token) | S9, S10 | verified 2026-12-04 — S9: dùng JWT cho session thì "need a solution for managing session invalidation", deny list làm session không còn stateless; S10: `exp` là mốc hết hạn, JWT thiết kế nhỏ gọn cho HTTP header (kích thước là mối bận tâm, token gửi kèm mỗi request). Chi tiết ở module `identity-and-access` |
| 7 | Auto scaling hoạt động như bộ điều nhiệt: so metric với mục tiêu rồi scale out khi vượt, scale in khi dưới | fig-autoscale-loop (đoạn đọc hình) | S3 | verified — S3 dùng chính phép so sánh "thermostat" |
| 8 | Mục tiêu CPU 50% để có thêm sức chứa cho đợt tăng tải mà không giữ quá nhiều tài nguyên rảnh (nguyên tắc headroom) | tradeoff (headroom) | S3 | verified |
| 9 | Instance đang warm-up không được tính vào metric tổng hợp của nhóm; scale in bị chặn khi scale out đang diễn ra | fig-autoscale-loop, tradeoff | S3 | verified (nội dung chỉ dùng ý "server mới chưa nhận tải thật trong thời gian warm-up") |
| 10 | Target tracking giảm dần (thận trọng) khi tải giảm | tradeoff (scale in) | S3 | verified |
| 11 | Công thức HPA `ceil(currentReplicas × currentMetricValue / desiredMetricValue)` | ex-autoscale | S4 | verified |
| 12 | HPA: cửa sổ ổn định khi scale down mặc định 300 giây; khi scale up không có cửa sổ ổn định | tradeoff (scale in) | S4 | verified |
| 13 | Quy tắc scale out và scale in dùng metric khác nhau/mâu thuẫn có thể gây flapping; engine phát hiện flapping | terms, tradeoff | S5, S4 | verified |
| 14 | Metric lấy từ EC2 mặc định cách 5 phút, có thể 1 phút khi bật detailed monitoring (chu kỳ đo là một nguồn trễ) | fig-autoscale-loop, ex phép tính 60 s | S3 | verified — nội dung chỉ dùng "chu kỳ đo ~1 phút" như giả định |
| 15 | Scale theo lịch dùng cho tải thay đổi dự đoán được và có thể dùng cùng scaling policy | tradeoff (theo lịch), decision | S6 | verified |
| 16 | CPU "chạm trần" 100% nên che mức quá tải thật, khiến bộ điều khiển tỉ lệ phải đi nhiều vòng | ex-autoscale | suy luận số học từ công thức S4 (CPU không vượt 100%) | inference — phép tính minh hoạ dưới giả định nêu trong ví dụ (CPU cả máy tối đa 100%), không phải mô tả hành vi của một sản phẩm cụ thể; S4 tính utilization của pod theo phần trăm *resource request* nên HPA thật không nhất thiết bị chặn ở 100% — nội dung đã gắn "trong mô hình này" |
| 17 | Metric kiểu "số request đang đến mỗi server" (không chạm trần) phản ánh nhu cầu tốt hơn CPU khi quá tải | ex-autoscale (đoạn cuối) | S3 (có metric số request mỗi target) + suy luận | inference — S3 xác nhận có metric `ALBRequestCountPerTarget` và yêu cầu metric tỉ lệ với số instance (đã mở 2026-12-04); ý "không chạm trần nên đúng ngay một vòng" là phép tính của tác giả trong mô hình đơn giản hoá, nguồn không nói; nội dung gắn "trong mô hình này" |
| 18 | Queue-Based Load Leveling: queue làm đệm giữa tác vụ và dịch vụ, san phẳng tải gián đoạn; chỉ cần đủ instance cho tải trung bình thay vì tải đỉnh | fig-queue-arch, terms | S2 | verified |
| 19 | Không phù hợp khi người gọi cần phản hồi đồng bộ độ trễ thấp, hoặc tải thấp và ổn định | tradeoff (queue) | S2 | verified |
| 20 | Nếu tốc độ đến trung bình vượt tốc độ consumer, hàng đợi tăng mãi và độ trễ tăng; nên theo dõi độ sâu và scale consumer trong giới hạn an toàn hoặc từ chối bớt ở producer | failure (queue) | S2 | verified |
| 21 | Autoscale consumer mà không giới hạn tốc độ downstream chỉ chuyển quá tải xuống phụ thuộc phía sau | failure (queue) | S2 | verified |
| 22 | Hàng đợi cần ghi bền để không mất thông điệp khi crash | failure (queue) | S2 | verified |
| 23 | Phần lớn dịch vụ hàng đợi giao at-least-once nên consumer cần idempotent; nhiều consumer song song không bảo đảm thứ tự | tradeoff (queue) | S2 | verified |
| 24 | Scale worker theo số thông điệp trong queue trên mỗi instance là metric dùng được (metric tổng số thông điệp thì không tỉ lệ với số instance) | failure (giảm thiểu) | S3 | verified |
| 25 | Ba cách ngây thơ (sticky lệch tải; server mới không nhận người cũ; server chết mất phiên cả nhóm) | problem | S11, S1 | verified 2026-12-04 — S11: sticky ghim phiên vào một target; "potential for unequal distribution of load due to stickiness" khi scale up (lệch tải; target mới không nhận được người cũ, phải rebalance thủ công); target lỗi/bị gỡ thì ALB chọn target mới. S11 không nói về dữ liệu session; ý "mất phiên" suy ra từ việc state nằm trong RAM server đã mất (S1: restart xoá state cục bộ) |
| 26 | Thời gian khởi động server mới ~2 phút; chu kỳ đo ~1 phút | fig-autoscale-gap | giả định minh hoạ (không có số "chuẩn"; phụ thuộc ảnh, cấu hình, nền tảng) | assumption |
| 27 | Gỡ server êm: ngừng giao request mới cho server đang bị gỡ, để request đang chạy xong rồi mới hoàn tất (connection draining / deregistration delay) | đoạn 'Bớt server êm' | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html (mục Deregistration delay): ELB "stops sending requests to targets that are deregistering", mặc định chờ 300 s cho request đang chạy hoàn tất; truy cập 2026-12-04 | verified (một nhà cung cấp; nguyên lý chung, tên gọi tuỳ sản phẩm) |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung). `partial` = nguồn xác nhận một phần, phần còn lại là suy luận được nêu rõ trong nội dung. `inference` = suy luận/phép tính của tác giả mà nguồn không nói; được diễn đạt trong nội dung như suy luận hoặc "trong mô hình này", không cần nguồn. `assumption` = giả định minh hoạ, ghi nhãn "giả định" trong nội dung.

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo; chúng được gắn nhãn "giả định" tại chỗ dùng. Các kết quả tính đều đã kiểm bằng Python:

- Một server 500 req/s; 2 server = 1.000 req/s; đỉnh 3.000 req/s (bộ số chung của module `scalability`).
- Xác suất rơi sai server `(N−1)/N`: N=2 → 50%, N=4 → 75%, N=10 → 90%.
- Khoảng trống: (3.000 − 1.000) × 180 s = 360.000 request; với 360 s: 720.000.
- Công thức HPA với CPU chạm trần: 2 → 4 → 7 → 10 server (vòng 3: 7 × 85,714 ÷ 60 = 10,0); với metric req/s đang đến: ceil(2 × 1.500 ÷ 300) = 10. Mục tiêu 60% ⇒ 300 req/s/server ⇒ 3.000 ÷ 300 = 10 server (so với 6 server ở 100%: đắt hơn 66,7%).
- Hàng đợi: đỉnh 600/s × 60 s; worker 100/s; đơn thường 50/s. 1 worker: backlog 30.000, chờ 300 s, xả 600 s. 3 worker: 18.000, 60 s, 72 s. 6 worker: 0. Bảng `fig-queue-depth`: 0 → 9.000 → 18.000 → 10.500 → 3.000 → 0 tại t = 0, 30, 60, 90, 120, 132 s.
- cp-queue: (900 − 400) × 40 = 20.000; 20.000 ÷ 400 = 50 s; 20.000 ÷ 350 = 57,14 s.
- failure: 20/s × 3.600 s = 72.000 đơn; 72.000 ÷ 100 = 720 s.
- cp-choose (a): (5.000 − 1.000) × 10 = 40.000; sau đỉnh xả 40.000 ÷ (1.000 − 200) = 50 phút.
- Khoảng trống với CPU chạm trần: 0–180 s thiếu 2.000 req/s (360.000), 180–360 s còn 4 server nên thiếu 1.000 req/s (180.000); tổng 540.000 trong ~6 phút (7 server × 500 = 3.500 > 3.000 sau ~6 phút).

Giả định mô hình đơn giản hoá: tốc độ đến hằng số trong mỗi pha; worker xử lý đều; FIFO; CPU tỉ lệ tuyến tính với request/giây tới 100%; mỗi vòng auto scaling ≈ 3 phút (1 phút đo + 2 phút khởi động). Thực tế có biến động, nhiều giới hạn khác (kết nối database, thread pool…) và các nhà cung cấp cloud có thêm cơ chế (warm pool, predictive scaling) không bàn ở đây.

## Câu hỏi còn mở

- Dòng 6 đã verified ở mức tổng quát (thu hồi, kích thước); các kỹ thuật thu hồi cụ thể (Token Status List, deny list, access token ngắn hạn + refresh token) thuộc module `identity-and-access`.
- Thời gian khởi động thực tế của server mới và chu kỳ đo thay đổi nhiều theo nền tảng; nếu cần số liệu thật cho slide, nên đo trên hạ tầng mục tiêu hoặc trích số công khai có nguồn.
- Connection draining khi scale in (hoàn tất request đang chạy trước khi tắt server) *không* được dùng trong nội dung hiện tại; nếu thêm, cần nguồn.
