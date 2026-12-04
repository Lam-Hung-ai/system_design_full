---
lesson: hld/scale-and-performance/load-balancing/lb-reliability
---

# Research — Cân bằng tải đáng tin cậy: health check, HA và đa vùng

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Đã kiểm chứng ngày 2026-12-04 bằng cách mở nguồn thật (HAProxy, nginx và bài báo Labovitz được tải về đọc trực tiếp; các trang khác đọc qua công cụ đọc web). Các chỗ nguồn chỉ ủng hộ một phần hoặc chỉ là suy luận đã được sửa/gắn nhãn trong `content.md`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | AWS — Health checks for ALB target groups | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html | Mặc định instance/ip: interval 30 s, timeout 5 s, healthy 5, unhealthy 2; khi mọi target unhealthy ALB fail-open; `unhealthy_state_routing.minimum_healthy_targets` | primary |
| S2 | AWS — ALB target group attributes; target groups | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html ; https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html | Deregistration delay mặc định 300 s: ngừng gửi request mới, request đang xử lý chạy tiếp; đóng sớm thì client nhận 5xx | primary |
| S3 | Envoy — Health checking; Panic threshold; Outlier detection | https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/health_checking ; https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/panic_threshold ; https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/outlier | Health check chủ động và thụ động (outlier detection); panic threshold mặc định 50%; mặc định outlier: 5 lỗi 5xx liên tiếp, ejection 30 s, tối đa 10% host | primary |
| S4 | NGINX — ngx_http_upstream_module | https://nginx.org/en/docs/http/ngx_http_upstream_module.html | Health check thụ động `max_fails` (mặc định 1) / `fail_timeout` (mặc định 10 s); active `health_check` là tính năng thương mại; `drain` chỉ cho request đã gắn sticky | primary |
| S5 | HAProxy — Configuration Manual 3.0 (`inter`, `rise` 2, `fall` 3; drain) | https://docs.haproxy.org/3.0/configuration.html | Tham số health check và mặc định; chế độ drain | primary |
| S6 | RFC 5798 — VRRP version 3 | https://datatracker.ietf.org/doc/html/rfc5798 | Advertisement_Interval mặc định 1 s; Master_Down_Interval = 3 × Adver + Skew (khoảng 3,6 s với priority 100); "khoảng ba giây" với tham số mặc định | primary |
| S7 | Keepalived — Introduction | https://keepalived.readthedocs.io/en/latest/introduction.html | Triển khai active-passive bằng VRRP (mô tả VRRPv2) | secondary |
| S8 | AWS — How Elastic Load Balancing works | https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html | Mỗi AZ bật có một node LB; ALB cần ≥ 2 AZ; DNS trả IP các node, TTL 60 s | primary |
| S9 | RFC 1034 mục 3.6 (TTL của bản ghi) | https://datatracker.ietf.org/doc/html/rfc1034 | TTL là giới hạn thời gian cache bản ghi | primary |
| S10 | RIPE Labs — DNS TTL violations in the wild with RIPE Atlas; Bhowmick & Chung 2023 (Virginia Tech) | https://labs.ripe.net/Members/giovane_moura/dns-ttl-violations-in-the-wild-with-ripe-atlas-2 ; https://taejoong.github.io/pubs/publications/bhowmick-2023-dns.pdf | Một tỉ lệ nhỏ resolver kéo dài TTL (≈ 4,17% tăng TTL ở RIPE Atlas; ≈ 8,74% ở khảo sát Virginia Tech) | secondary (đo lường) |
| S11 | RFC 7871 — EDNS Client Subnet | https://datatracker.ietf.org/doc/html/rfc7871 | Địa chỉ nguồn thấy ở DNS là của resolver; ECS truyền một phần subnet client, tuỳ chọn, khuyến nghị tắt mặc định vì riêng tư | primary |
| S12 | RFC 4786 — Operation of Anycast Services | https://datatracker.ietf.org/doc/html/rfc4786 | Gắn quảng bá route với sức khoẻ dịch vụ, thu hồi khi hỏng (4.4.1); lưu ý với hạ tầng chia tải theo gói (4.4.3) và tính ổn định của việc chọn node (4.1) | primary |
| S13 | Labovitz et al., "Delayed Internet Routing Convergence", IEEE/ACM ToN 2001 | https://courses.cs.duke.edu/fall19/compsci514/papers/labovitz01ton.pdf | Số đo cũ: failover liên miền trung bình ≈ 3 phút, có trường hợp tới 15 phút | primary (số đo cũ) |
| S14 | Wikipedia — Anycast | https://en.wikipedia.org/wiki/Anycast | Lo ngại TCP gãy khi đổi route chủ yếu mang tính lịch sử; đo được dưới 0,017% flow bị ảnh hưởng | secondary |
| S15 | Google SRE Book — Addressing Cascading Failures | https://sre.google/sre-book/addressing-cascading-failures/ | Health check có thể làm dịch vụ unhealthy hơn; server bị coi unhealthy làm giảm dung lượng; luôn dùng randomized exponential backoff khi thử lại | primary |
| S16 | Little, "A Proof for the Queuing Formula: L = λW", Operations Research 9(3), 383–387, 1961 | https://ideas.repec.org/a/inm/oropre/v9y1961i3p383-387.html | Định luật Little (trung bình hữu hạn, quá trình dừng) | primary |
| S17 | Bài `availability-math` (module Reliability, trong repo) | content/10-hld/07-operations/01-reliability/01-availability-math | Công thức độ sẵn sàng song song 1 − (1 − a)ⁿ | nội bộ — chưa viết nội dung |
| S18 | System-Design_roadmap.md#L478-L492 | repo gốc | Phạm vi khái niệm (do ChatGPT sinh) | secondary — chỉ để đối chiếu |

Ghi chú: Cloudflare Learning Center (anycast) trả 403 với công cụ đọc web, nên không dùng làm nguồn; mọi tuyên bố về anycast dựa trên RFC 4786, bài báo Labovitz và Wikipedia.

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Health check có bốn tham số: chu kỳ, timeout, ngưỡng unhealthy, ngưỡng healthy (ALB; HAProxy `inter/rise/fall`) | thân bài tầng 1 | S1, S5 | verified |
| 2 | Hai kiểu: chủ động (LB gửi thăm dò) và thụ động (quan sát request thật: Envoy outlier detection, nginx `max_fails`) | thân bài tầng 1 | S3, S4 | verified |
| 3 | Thời gian phát hiện tối đa ≈ chu kỳ × ngưỡng + timeout — mô hình minh hoạ; AWS nói interval chỉ xấp xỉ, nên đây là cận trên minh hoạ chứ không phải công thức của một LB cụ thể | fig-probe, ex-detect | suy luận từ S1 | verified (mô hình minh hoạ) |
| 4 | Server treo vẫn có thể chấp nhận kết nối TCP (kernel hoàn tất bắt tay trước `accept()`) cho tới khi hàng đợi accept đầy → health check TCP có thể không bắt được. Kết luận về health check là suy luận; nội dung đã gắn nhãn | bảng độ sâu | tài liệu TCP listen backlog | verified (suy luận đã gắn nhãn) |
| 5 | Gỡ nhanh, nhận chậm là mẫu thiết kế: mặc định ALB (unhealthy 2, healthy 5) theo hướng đó, mặc định HAProxy (fall 3, rise 2) thì ngược lại — nội dung đã nói rõ đây không phải mặc định chung | ex-detect, tradeoff | S1, S5 | verified (nội dung đã sửa) |
| 6 | Health check sâu có thể làm mọi server cùng fail khi phụ thuộc chung chậm → lỗi dây chuyền. SRE book nói health check có thể làm dịch vụ unhealthy hơn và server bị coi unhealthy làm giảm dung lượng; kịch bản cụ thể "database chậm gỡ cả cụm" là hệ quả cùng tinh thần, gắn nhãn minh hoạ | ex-deep, cp-deep | S15 | verified (hệ quả suy luận, ví dụ giả định) |
| 7 | Fail-open: Envoy panic threshold mặc định 50%; ALB mặc định chỉ fail-open khi không còn target khoẻ, ngưỡng % phải tự cấu hình | sau ex-deep | S1, S3 | verified (nội dung đã sửa) |
| 8 | Connection draining: ngừng gửi request mới, request đang xử lý chạy tiếp; ALB mặc định 300 s; nếu target đóng sớm client nhận 5xx; HAProxy `drain` | steps | S2, S5 | verified |
| 9 | Tắt server trước khi gỡ khỏi LB thì LB còn gửi request cho tới khi health check phát hiện — suy luận từ S1 | steps, ex-drain, cp-drain | S1, S2 | verified (suy luận hợp lý) |
| 10 | Số request đang dở ≈ tốc độ đến × thời gian xử lý (định luật Little) | ex-drain | S16 | verified |
| 11 | Kết nối sống lâu bị cắt khi hết thời hạn draining; client nên kết nối lại với độ trễ ngẫu nhiên (SRE book: luôn dùng randomized exponential backoff) | sau ex-drain | S15 | verified (phần WebSocket là suy luận) |
| 12 | Active-passive: hai LB chia sẻ VIP, heartbeat, passive nhận VIP khi active im lặng (VRRP/keepalived) | fig-ha-ap | S6, S7 | verified |
| 13 | Failover VIP khoảng 3–4 giây với tham số mặc định VRRP (Master_Down_Interval ≈ 3,6 s) | sau fig-ha-aa | S6 | verified |
| 14 | Active-active: nhiều LB cùng nhận traffic nhờ lớp phân phối ở trên (DNS trả nhiều IP — ELB làm vậy với TTL 60 s). ECMP/anycast làm lớp phân phối chưa có nguồn mô tả trực tiếp ngoài RFC 4786 4.4.3 | fig-ha-aa | S8, S12 | verified (DNS nhiều IP); ECMP là kiến thức chung |
| 15 | LB cloud quản lý thường chạy nhiều node ở nhiều AZ (ALB bắt buộc ≥ 2 AZ) | sau fig-ha-aa | S8 | verified |
| 16 | Độ sẵn sàng song song 1 − (1 − a)²; 99,9% → 8,76 giờ/năm; hai LB → khoảng 32 giây/năm (31,5 s) lý tưởng | ex-ha | công thức chuẩn, S17 | verified (đã tính lại) |
| 17 | Hỏng tương quan (cùng cấu hình, cùng rack) làm con số thực tế thấp hơn lý tưởng — kiến thức chung về correlated failure, SRE book không nêu thành khái niệm riêng | ex-ha | — | giả định/suy luận (đã gắn nhãn) |
| 18 | Split-brain và các cách giảm (heartbeat nhiều đường, fencing) — kỹ thuật vận hành phổ biến, chưa trích từ nguồn riêng; nội dung đã nói rõ | sau ex-ha | S6 (election bằng priority) | giả định/suy luận (đã gắn nhãn) |
| 19 | HA không bảo vệ khỏi lỗi cấu hình chung đẩy tới mọi LB — suy luận hợp lý; SRE book nói push cập nhật có thể gây lỗi dây chuyền | sau ex-ha | S15 | verified (suy luận hợp lý) |
| 20 | DNS-based GSLB: TTL là giới hạn cache; việc trả IP theo vị trí/sức khoẻ/trọng số là tính năng của dịch vụ DNS, không nằm trong RFC | fig-dns-flow | S9 | verified (phần TTL); tính năng GSLB: kiến thức chung của nhà cung cấp DNS |
| 21 | Một tỉ lệ nhỏ resolver giữ lâu hơn TTL (≈ 4% tăng TTL ở RIPE Atlas; ≈ 9% ở khảo sát Virginia Tech) | ex-ttl | S10 | verified |
| 22 | DNS thấy địa chỉ resolver, không hẳn của khách; ECS truyền một phần subnet, tuỳ chọn, khuyến nghị tắt mặc định | sau ex-ttl | S11 | verified |
| 23 | Anycast: nhiều nơi quảng bá cùng một IP qua BGP; mạng định tuyến tới nơi gần nhất (về đường mạng); thu hồi quảng bá khi dịch vụ hỏng, hoặc nhà mạng láng giềng gỡ route khi phiên BGP đứt (suy luận từ cách BGP hoạt động) | fig-anycast, thân bài anycast | S12, S14 | verified |
| 24 | Kết nối TCP đang mở có thể gãy nếu đường đổi giữa chừng; trên thực tế hiếm (đo dưới 0,017% flow) nhưng anycast vẫn hợp kết nối ngắn hơn | thân bài anycast | S12, S14 | verified (nội dung đã làm nhẹ) |
| 25 | Thời gian hội tụ BGP dao động rộng; số đo cũ: trung bình ≈ 3 phút, có trường hợp tới 15 phút. Nội dung đã bỏ "vài giây" | fig-gslb-cmp | S13 | verified (số đo cũ, nội dung đã sửa) |
| 26 | Anycast và DNS-based hay được dùng cùng nhau (ví dụ anycast cho máy chủ DNS và lớp biên) — kiến thức chung, nội dung nêu ở mức "hay được dùng" | sau fig-gslb-cmp | S12 (anycast cho DNS) | verified (mức chung) |
| 27 | Để chịu mất một trong hai vùng, mỗi vùng ≤ 50% sức chứa; ba vùng ≤ 2/3 | ex-capacity | số học (đã kiểm) | verified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo: 900 request/giây với 3 server; Server 2 treo, mỗi request chờ 30 giây; gỡ thủ công sau 12 phút; chu kỳ 5 giây, timeout 2 giây, ngưỡng 3; 10 server và 1.000 request/giây trong ví dụ draining, mỗi request 0,2 giây, thời hạn draining 30 giây, khởi động 60 giây; LB 99,9%; vùng chết phát hiện sau 15 giây với TTL 300/60/30 giây; hai vùng mỗi vùng 10.000 request/giây, tải 12.000. Các tham số mặc định thật của sản phẩm (ALB 30 s/5 s/5/2, VRRP 1 s...) chỉ được dẫn ở phần giải thích, không dùng làm số trong ví dụ.

Các kết quả tính (đã kiểm tay):
- ex-detect: 5 × 3 + 2 = 17 giây; 300 × 17 = 5.100; 12 phút = 720 giây, 300 × 720 = 216.000; 216.000 / 5.100 ≈ 42; nhận lại 5 × 5 = 25 giây.
- cp-detect: 10 × 2 + 3 = 23; 800 / 4 = 200; 200 × 23 = 4.600; chu kỳ 5 giây (timeout vẫn 3): 5 × 2 + 3 = 13 giây, 200 × 13 = 2.600; tải thăm dò tăng 10 / 5 = 2 lần.
- ex-drain: 1.000 / 10 = 100 request/giây; 100 × 0,2 = 20 request đang dở; 100 × 17 = 1.700; 20 + 1.700 = 1.720; 1.720 × 10 = 17.200; mỗi server cần 30 (drain) + 60 (khởi động) + 25 (chờ nhận lại: 5 × 5) = 115 giây, 10 × 115 = 1.150 giây ≈ 19 phút; sức chứa 9/10 = 90%.
- ex-back (cửa hàng 3 server, 300 request/giây mỗi server): tắt thẳng 300 × 17 = 5.100 + 300 × 0,2 = 60 → 5.160 mỗi server; × 3 = 15.480.
- cp-drain: 100 × 17 = 1.700; 100 × 0,2 = 20; tổng ≈ 1.720.
- ex-ha: 0,001 × 8.760 = 8,76 giờ; 0,001² = 10⁻⁶; 10⁻⁶ × 8.760 × 3.600 = 31,536 giây ≈ 32 giây.
- ex-ttl: 15 + 300 = 315 giây = 5 phút 15 giây; 15 + 60 = 75; 15 + 30 = 45; 300 / 60 = 5; 300 / 30 = 10.
- ex-capacity: 12.000 / 2 = 6.000 (60%); 12.000 / 10.000 = 120%; ba vùng: tải tổng T ≤ 2C → mỗi vùng ≤ 2/3.
- cp-ha: 3 × 50.000 = 150.000; mất một còn 100.000.

## Câu hỏi còn mở

- Mặc định thật của health check/panic threshold khác nhau theo sản phẩm và phiên bản; nội dung chỉ nêu như ví dụ có nhãn, nên cần rà lại khi nguồn đổi.
- Số đo hội tụ BGP (Labovitz 2001) đã cũ; nếu cần con số hiện đại, tìm khảo sát gần đây hơn trước khi dùng làm con số chính.
- Cold read (3 agent, 2026-12-04) ước lượng bài 3 nặng hơn 40 phút (cold reader đề xuất 60–75 phút, đề nghị tách thành hai bài: health check/draining và HA/global LB). Chưa tách vì đổi kế hoạch module; đã thêm hình anycast, định nghĩa thuật ngữ, và rút ex-back/pitfall. Cần người quyết định có tách bài hay không.
- Đã thêm hình anycast sau cold read; cần xem hiển thị thật khi có công cụ dựng web.
