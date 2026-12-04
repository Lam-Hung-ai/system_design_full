---
lesson: hld/scale-and-performance/load-balancing/lb-algorithms
---

# Research — Chọn server nào: các thuật toán cân bằng tải

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Đã kiểm chứng ngày 2026-12-04 bằng cách mở nguồn thật (HAProxy và nginx được tải về/tìm chuỗi trực tiếp; các trang khác đọc qua công cụ đọc web). Các chỗ nguồn chỉ ủng hộ một phần hoặc chỉ là suy luận đã được sửa/gắn nhãn trong `content.md`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | NGINX — ngx_http_upstream_module | https://nginx.org/en/docs/http/ngx_http_upstream_module.html | Mặc định weighted round-robin; `weight`; `least_conn`; `ip_hash` (3 octet đầu IPv4); `hash ... consistent`; `random two`; `least_time` và `slow_start` (chi tiết bản/gói: xem ghi chú) | primary |
| S2 | nginx — commit "Upstream: smooth weighted round-robin balancing" | kho Mercurial nginx (commit c90801720a0c, tìm theo tiêu đề) | Thuật toán smooth weighted round-robin: weight {5,1,1} cho chuỗi a,a,b,a,c,a,a thay vì dồn | primary (mã nguồn) |
| S3 | HAProxy — Configuration Manual 3.0 (`balance`, `slowstart`, `cookie`) | https://docs.haproxy.org/3.0/configuration.html | `roundrobin`, `leastconn`, `source`, slowstart, cookie persistence | primary |
| S4 | Envoy — Load balancers; Outlier detection; least_request.proto | https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers ; https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/outlier ; https://www.envoyproxy.io/docs/envoy/latest/api-v3/extensions/load_balancing_policies/least_request/v3/least_request.proto | Least request dùng P2C (`choice_count` mặc định 2) khi cùng trọng số; ring hash, Maglev; outlier detection | primary |
| S5 | AWS — ALB target group attributes (thuật toán, sticky, slow start) | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html | Mặc định `round_robin`; `least_outstanding_requests`; `weighted_random` + Automatic Target Weights; sticky bằng cookie `AWSALB`; slow start 30–900 giây (không dùng chung với least outstanding/weighted random) | primary |
| S6 | Mitzenmacher, "The Power of Two Choices in Randomized Load Balancing", IEEE Trans. Parallel and Distributed Systems 12(10), 1094–1104, 10/2001 | https://www.eecs.harvard.edu/~michaelm/abstracts/tpds2001.html | Hai lựa chọn cải thiện theo cấp số mũ so với một lựa chọn | primary (paper; chỉ đọc abstract) |
| S7 | The Twelve-Factor App — VI. Processes | https://12factor.net/processes | Sticky session bị coi là vi phạm twelve-factor, "should never be used or relied upon" | primary |
| S8 | Karger et al., "Consistent Hashing and Random Trees", STOC 1997, 654–663 | DOI 10.1145/258533.258660 | Nguồn gốc của consistent hashing | primary (chỉ xác nhận qua bản ghi thư mục) |
| S9 | RFC 3022 — Traditional IP Network Address Translator | https://www.rfc-editor.org/rfc/rfc3022.html | NAPT: nhiều nút nội bộ dùng chung một địa chỉ, phân biệt bằng cổng | primary |
| S10 | System-Design_roadmap.md#L478-L492; System Design Course.txt#L455-L815 | repo gốc | Phạm vi khái niệm; transcript chỉ tham khảo thứ tự ý tưởng, không sao chép | secondary |

Ghi chú về `least_time`/`slow_start` của nginx: trang tài liệu hiện ghi `slow_start` chỉ thuộc NGINX Plus; `least_time` được ghi là "trước phiên bản 1.31.0 chỉ có ở gói thương mại" (tức đã vào bản mã nguồn mở từ 1.31.0), nhưng một mục khác trên cùng trang vẫn ghi thương mại — mâu thuẫn chưa được làm rõ bằng release note, nên nội dung chỉ nêu `least_time` làm *ví dụ* về cách làm, không khẳng định gói nào.

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Round Robin gửi request lần lượt, không đo gì (nginx, HAProxy mặc định/`roundrobin`; ALB mặc định `round_robin`) | ex-rr | S1, S3, S5 | verified |
| 2 | Weighted Round Robin chia theo trọng số; nginx dùng smooth weighted round-robin để không dồn liên tiếp (trang doc không dùng chữ "smooth"; có trong commit) | ex-wrr | S1, S2, S3 | verified (nội dung đã sửa) |
| 3 | Trọng số có thể dùng để chia canary theo tỉ lệ — suy luận từ cơ chế `weight`; nội dung nêu "theo tỉ lệ trung bình" | ex-wrr | S1, S3 | verified (suy luận hợp lý, đã làm nhẹ) |
| 4 | Least Connections chọn server ít kết nối đang mở nhất, có tính trọng số; hoà thì dùng weighted round-robin; HAProxy khuyến nghị cho phiên dài hơn là HTTP ngắn | ex-lc, decision | S1, S3 | verified |
| 5 | Slow start là cách giảm dồn vào server mới/vừa hồi phục (nginx Plus `slow_start`; HAProxy `slowstart`; ALB 30–900 giây, không dùng chung với least outstanding requests/weighted random). Liên hệ trực tiếp với least-conn là suy luận | ex-lc-new | S1, S3, S5 | verified (suy luận đã gắn nhãn) |
| 6 | Khi có nhiều LB, mỗi LB thường chỉ đếm kết nối do chính nó giao — suy luận từ cách hoạt động, nội dung đã gắn nhãn "suy luận" | sau ex-lc-new | — | giả định/suy luận (đã gắn nhãn trong nội dung) |
| 7 | P2C: chọn hai ngẫu nhiên rồi lấy cái ít hơn; Envoy dùng cho least request khi cùng trọng số, `choice_count` mặc định 2, nêu "resistance to herding"; nginx có `random two least_conn` | aside | S1, S4, S6 | verified (nội dung đã sửa: bỏ ý "không cần số liệu toàn cục") |
| 8 | Least Response Time chọn theo thời gian phản hồi trung bình và ít kết nối nhất (nginx `least_time header\|last_byte`) | ex-lrt | S1 | verified |
| 9 | Hiện tượng "hố đen" của server lỗi nhanh: **không có tài liệu chính thức nào nêu** — nội dung gắn nhãn là suy luận và nêu giả định "LB không tính lỗi vào thời gian" | ex-lrt, cp-lrt | — | giả định/suy luận (đã gắn nhãn trong nội dung) |
| 10 | Outlier detection (Envoy) loại host theo 5xx liên tiếp, success rate...; AWS ALB Automatic Target Weights giảm tải target lỗi (chỉ với `weighted_random`) | ex-lrt (cách giảm) | S4, S5 | verified |
| 11 | IP Hash: cùng IP cùng server khi tập server không đổi; nginx `ip_hash` dùng 3 octet đầu IPv4; HAProxy `source` chia theo tổng trọng số và cảnh báo nhiều client đổi server khi số server đổi; "mod N" là mô hình đơn giản hoá (đã ghi trong nội dung) | fig-remap | S1, S3 | verified |
| 12 | Đổi N → N+1 làm N/(N+1) khách đổi server (hash mod N): 3→4 là 75%, 4→5 là 80% | fig-remap, failure | tính toán (kiểm bằng chương trình trên chu kỳ N(N+1)) | verified |
| 13 | Consistent Hashing giảm xáo trộn khi đổi số server (nginx `hash ... consistent`, Envoy ring hash) | sau fig-remap | S4, S8 | verified |
| 14 | NAT khiến nhiều người dùng chung một IP công cộng | ex-nat | S9 | verified |
| 15 | Sticky bằng cookie: ALB tạo cookie `AWSALB`; HAProxy `cookie` (insert/rewrite/prefix) ở HTTP; cần LB hiểu HTTP. "Với HTTPS phải giải mã TLS" là suy luận hợp lý | fig-sticky | S3, S5 | verified |
| 16 | Sticky session: server chết mất phiên cả nhóm, tải lệch (ALB doc nêu rủi ro phân phối không đều khi scale up); Twelve-Factor coi là không nên dùng; bài theo hướng thực dụng hơn | đoạn sau fig-sticky, failure | S5, S7 | verified |
| 17 | ALB mặc định `round_robin`; có `least_outstanding_requests` | — (ngoài bài) | S5 | verified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo: 3 server sức chứa 150/150/300 request/giây; tải 450 và 540 request/giây; chuỗi chín request (thời lượng 1 s và 6 s, chu kỳ 3 trùng số server); 100 kết nối mỗi server và 30 kết nối/giây mới; thời gian phản hồi 120 ms và 5 ms; 2.000 nhân viên sau một IP, 0,5 request/giây mỗi người; 10.000 người online trên 4 server.

Các kết quả tính (đã kiểm tay; #12 kiểm thêm bằng chương trình):
- ex-wrr: RR 450/3 = 150 → 100%, 100%, 50%; WRR 450/4 = 112,5 → 112,5/112,5/225 → 75% mỗi server; RR 540/3 = 180 → 120%, 120%, 60%; WRR 540/4 = 135 → 135/135/270 → 90%.
- cp-wrr: RR 360/3 = 120 (120% với 100; 60% với 200); WRR 360/4 = 90 → 90/90/180 → 90%.
- ex-rr: công việc A = 6+6+6 = 18, B = C = 3; tổng 24 s. ex-lc: A = r1+r7 = 12, B = r2+r3+r4 = 8, C = r5+r6+r8+r9 = 4; tổng 24 s (quy tắc hoà chọn server đứng trước; "kết thúc đúng lúc request kế đến thì tính là xong").
- cp-lc: RR S1 = 20 s, S2 = 2 s; LC S1 = 11 s, S2 = 11 s.
- ex-lc-new: 100 / 30 ≈ 3,3 giây (bỏ qua kết nối kết thúc trong khoảng đó).
- fig-remap: giữ nguyên chỉ ở h = 0, 1, 2 → 25%; đổi 9/12 = 75%; tổng quát N/(N+1).
- ex-nat: 2.000 × 0,5 = 1.000 request/giây. Sticky: 10.000 / 4 = 2.500 phiên mỗi server.

## Câu hỏi còn mở

- Mặc định `balance` của HAProxy chưa được ghi lại trong nội dung (không cần cho bài).
- `least_time` có ở bản mã nguồn mở nginx từ 1.31.0 hay không cần release note để chốt; nội dung hiện không khẳng định.
- Cold read (2026-12-04) nhận xét bài 2 hơi nặng cho 40 phút (nhiều khối lặp ý ở compare/tradeoff/failure/pitfall); đã rút steps và các chú thích sản phẩm nhưng chưa cắt các khối này — cần người quyết định.
- Nên cân nhắc một ví dụ riêng cho hành vi `leastconn` với request HTTP rất ngắn (nơi HAProxy nói nó ít phù hợp) nếu cold read cho thấy người đọc hiểu nhầm Least Connections luôn tốt hơn Round Robin.
