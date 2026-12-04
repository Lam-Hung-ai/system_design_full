---
lesson: hld/scale-and-performance/scalability/bottlenecks
---

# Research — Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Điền hết và mọi dòng quan trọng đã `verified` thì mới được lên `reviewed`.
> Cách kiểm chứng: các trang dưới đây được tải và đọc ngày 2026-12-04; `verified` nghĩa là đã đối chiếu đúng câu/công thức trong bản tải về.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | Brendan Gregg — The USE Method | https://www.brendangregg.com/usemethod.html | USE (utilization, saturation, errors), định nghĩa, ngưỡng ~70%, ví dụ trung bình 5 phút che đỉnh | primary (tác giả phương pháp) |
| S2 | Google SRE Book — Monitoring Distributed Systems (mục The Four Golden Signals) | https://sre.google/sre-book/monitoring-distributed-systems/ | Bốn tín hiệu vàng; saturation và mục tiêu sử dụng; p99 báo hiệu sớm | primary |
| S3 | Wikipedia — Amdahl's law | https://en.wikipedia.org/wiki/Amdahl%27s_law | Công thức, trần theo phần không song song hoá được, ví dụ 95% → 20×, lưu ý Amdahl ≠ diminishing returns nói chung | secondary |
| S8 | Rails Guides — Active Record Query Interface, mục N + 1 Queries Problem | https://guides.rubyonrails.org/active_record_querying.html | Định nghĩa N+1 (1 truy vấn lấy danh sách + N truy vấn mỗi phần tử) | primary (tài liệu chính thức) |
| S9 | The Reactive Manifesto — Glossary, mục Back-Pressure | https://www.reactivemanifesto.org/glossary | Nghĩa của backpressure | primary |
| S10 | Google SRE Book — Addressing Cascading Failures | https://sre.google/sre-book/addressing-cascading-failures/ | Tài nguyên (luồng, hàng chờ) cạn khi phụ thuộc chậm; lỗi lan chuyền | primary |
| S4 | N. J. Gunther, "A General Theory of Computational Scalability Based on Rational Functions" (arXiv:0808.1431) | https://arxiv.org/abs/0808.1431 (đã đọc bản PDF) | Công thức USL, điểm cực đại p*, throughput retrograde | primary (paper của tác giả USL) |
| S5 | Wikipedia — Bottleneck (engineering) | https://en.wikipedia.org/wiki/Bottleneck_(engineering) | Định nghĩa nút cổ chai: giới hạn hiệu năng/sức chứa của cả hệ thống do một thành phần, nằm trên critical path và có throughput thấp nhất | secondary |
| S6 | Wikipedia — Theory of constraints | https://en.wikipedia.org/wiki/Theory_of_constraints | Năm bước tập trung (xác định ràng buộc, khai thác, ..., quay lại bước 1) | secondary |
| S7 | System-Design_roadmap.md#L465-L476 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Nút cổ chai là thành phần giới hạn hiệu năng/sức chứa của cả hệ thống; có throughput thấp nhất trên đường đi | terms, concept, fig-chain | S5 | verified |
| 2 | throughput của chuỗi tầng nối tiếp bằng min(sức chứa các tầng) | concept, ex-chain | S5 (định nghĩa "lowest throughput on critical path"); công thức min là suy luận trực tiếp, không có câu trích nguyên văn | verified (định nghĩa) / suy luận (công thức) |
| 3 | USE: với mỗi tài nguyên kiểm tra utilization, saturation, errors; dùng sớm để tìm nút cổ chai hệ thống | steps (USE), fig-use | S1 | verified |
| 4 | Định nghĩa utilization (thời gian bận), saturation (việc thừa không làm kịp, thường xếp hàng), errors (số sự kiện lỗi) | terms | S1 | verified |
| 5 | Mức sử dụng cao (ví dụ vượt khoảng 70%) có thể đã là vấn đề vì trung bình dài che đỉnh 100% ngắn | đoạn headroom (sau fig-loop), tradeoff | S1 | verified |
| 6 | Ví dụ: khách hàng gặp nghẽn CPU dù công cụ báo CPU không quá 80% vì báo trung bình 5 phút, thực tế chạm 100% vài giây | failure | S1 | verified |
| 7 | Saturation có thể xảy ra dù utilization trung bình thấp | failure, pitfall 1 | S1 | verified |
| 8 | Nhiều hệ thống suy giảm trước khi đạt 100% sử dụng, nên cần mục tiêu sử dụng; p99 trong cửa sổ ngắn là tín hiệu sớm của saturation | failure (giảm thiểu: p99), decision | S2 | verified |
| 9 | Amdahl: speedup = 1 ÷ (s + (1 − s) ÷ N); trần 1 ÷ s; ví dụ 95% song song → trần 20× | concept (nhắc lại), fig-amdahl | S3 (S4 xác nhận Amdahl là trường hợp κ = 0 của USL) | verified |
| 10 | USL: C(p) = p ÷ (1 + σ(p − 1) + κp(p − 1)); đỉnh tại p* = √((1 − σ) ÷ κ); sau p* throughput giảm (retrograde) | fig-usl, calc-amdahl | S4 (công thức (5), (6) và câu "beyond p* the throughput becomes retrograde") | verified |
| 11 | σ là phần tranh chấp/tuần tự, κ là phần coherency (đồng bộ bản sao dữ liệu) | đoạn USL | S4 (Mục 2.3: contention-limited / coherency-limited) | verified |
| 12 | Áp USL cho "số node/server" thay vì "số bộ xử lý p" | fig-usl | S4 (đọc lại PDF 2026-12-04): công thức viết cho p bộ xử lý (Mục 3 "p machines ... physical processors"), nhưng Phụ lục A: USL dùng được "from multi-core to multi-tier"; Bảng 1 liệt kê "Incoherent application state between cluster nodes", "Online reservation systems", "Updating database records". Việc đặt N = số server và σ, κ cụ thể là giả định minh hoạ của bài (đã ghi rõ trong content) | verified |
| 13 | Amdahl thường bị đánh đồng với diminishing returns; thực ra chỉ là một trường hợp đặc biệt | fig-amdahl (đoạn "Đó là diminishing returns") | S3. Với ví dụ của bài (thêm server giống hệt nhau) mức tăng thêm giảm đơn điệu, đã kiểm bằng phép tính | verified (S3) + kiểm tính toán |
| 14 | Vòng lặp "xác định ràng buộc → khai thác → ... → quay lại bước 1 nếu ràng buộc đã bị phá" | đoạn sau fig-loop | S6 | verified |
| 15 | Thứ bậc Resource Optimization: bớt việc > dùng lại > làm rẻ hơn > thêm sức | compare, decision | Không có nguồn chuẩn; là **tổng hợp của khoá học** (heuristic về chi phí và độ bền). Content đã ghi rõ không phải chuẩn ngành | inference |
| 16 | Khái niệm "N+1" truy vấn (một truy vấn lấy danh sách rồi N truy vấn lấy từng phần tử) | ex-walk, cp-order | S8 (2026-12-04): "Retrieving a list of records N ... in a single query can sometimes trigger N extra queries; one for each record"; ví dụ 1 + 10 = 11 truy vấn; `includes` còn 2 truy vấn | verified |
| 18 | Backpressure: nghẽn ở tầng cuối làm các tầng trước phải chờ nên chỉ đẩy xuống lượng tầng cuối xử lý được; vì thế tầng giữa chưa chạm giới hạn thật của nó | fig-chain (đoạn đọc hình), failure | Mô hình hoá đơn giản của khoá học (đúng với luồng đồng bộ có thread chờ; không đúng nếu có hàng đợi vô hạn hoặc retry). Đã đối chiếu 2026-12-04: S9 định nghĩa backpressure là thành phần quá tải báo ngược để phía trước giảm tải (cùng tinh thần, nhưng không nói cơ chế "tầng trước đứng chờ nên chỉ đẩy xuống ngần ấy"); S10 mô tả hàng chờ và nhóm luồng bão hoà, "Queued requests consume memory and increase latency", và khuyên fail-fast thay vì giữ tài nguyên chờ backend. Content đã sửa để nêu đây là mô hình đơn giản hoá cùng tinh thần backpressure | inference |
| 19 | Quy tắc thô: khi hai tầng đều có hàng chờ, nút cổ chai thường là tầng bão hoà nằm sâu nhất trên đường đi; tầng trước chỉ là nạn nhân | fig-use (đoạn đọc bảng) | Suy luận từ mô hình chuỗi (S5: nút cổ chai = thông lượng thấp nhất trên đường đi); không có câu trích nguyên văn. S1 chỉ nói "the first one you find may be a problem but not the problem" (không nêu quy tắc "sâu nhất"); S10 mô tả lỗi lan chuyền nhưng không nêu quy tắc này. Content gắn nhãn heuristic của khoá học | inference |
| 17 | Thêm server tăng sức chứa của tầng đó nhưng không làm một yêu cầu đơn lẻ nhanh hơn | problem, pitfall 2 | Suy luận từ định nghĩa latency/throughput; kiến thức nền từ module `fundamentals`; suy luận trực tiếp từ định nghĩa, không cần nguồn riêng (có thể trích từ bài performance-metrics khi bài đó có nguồn) | inference |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `inference` (suy luận/heuristic của khoá học, nêu rõ trong nội dung, không cần nguồn) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

> Đã tải lại và đọc lại S1 ngày 2026-12-04 khi sửa bài: các câu về ngưỡng ~70% ("High utilization (eg, beyond 70%) can begin to be a problem", "70% can hide short bursts of 100% utilization") và ví dụ khách hàng 80% / trung bình 5 phút vẫn đúng như trích trong bài.

Mọi con số của kịch bản là **giả định minh hoạ**, không phải số đo: 1.500 đơn/giây nhu cầu đỉnh; load balancer 50.000 đơn/s; ứng dụng 500 đơn/s mỗi server (4 server = 2.000); mọi tầng quy về **đơn/giây** (một lát cắt riêng của luồng đặt đơn; 500 "đơn/s" mỗi server chỉ cùng con số với 500 req/s ở bài 1, khác đơn vị); database chính 10.000 thao tác/s (bài 3), giả định ~2.800 dành cho việc khác nên còn 7.200 truy vấn/s cho đặt đơn → 1.200 đơn/giây (= 7.200 ÷ 6 truy vấn/đơn: 1 ghi đơn + 1 đọc đơn + 4 truy vấn lẻ lấy món); cổng thanh toán 800 đơn/s; mức sử dụng mục tiêu 70% (lấy cảm hứng từ ngưỡng ~70% Gregg nêu, nhưng bản thân 70% trong bài là giả định); phần tuần tự 10%; USL σ = 0,05, κ = 0,0005; hạn mức đối tác có thể nâng lên 1.600/2.400 (giả định).

Phép tính đã kiểm bằng Python (không phải số đo):
- utilization: 800/50.000 = 1,6%; 800/2.000 = 40%; 800/1.200 ≈ 66,7%; 800/4.000 = 20%; 800/2.400 ≈ 33,3%.
- sức chứa cần có với headroom 70%: 1.500/0,7 = 2.142,9 ≈ 2.143; 2.000/0,7 = 2.857,1 ≈ 2.857.
- Dự phòng N+1 ở bước 4: 5 server → 5 × 500 = 2.500 ≥ 2.143 khi lành lặn, nhưng mất 1 còn 4 × 500 = 2.000 < 2.143; 6 server → mất 1 còn 5 × 500 = 2.500 ≥ 2.143.
- Phần đọc còn lại trên primary: 10.000 − 2.800 = 7.200; 7.200 ÷ 6 = 1.200 đơn/s; 7.200 ÷ 3 = 2.400 đơn/s (giả định minh hoạ của bài, một lát cắt riêng của luồng đặt đơn).
- Đoạn "vì sao chừa headroom" (hàng chờ dài lên nhanh khi gần 100%) là mô tả định tính, không đưa số; số cụ thể (M/M/1) chưa có nguồn đã kiểm chứng trong bài này.
- bước sửa: DB 7.200/6 = 1.200 → 7.200/3 = 2.400 (6 → 3 truy vấn/đơn: 1 + 1 + 4 → 1 + 1 + 1); backpressure: 800 đơn/s × 6 = 4.800 truy vấn/s ≈ 67% của 7.200; hệ thống sau từng bước = 800 → 1.200 → 1.600 → 2.000 → 2.400; utilization cuối ở nhu cầu 1.500: ứng dụng 1.500/3.000 = 50%, DB và cổng TT 1.500/2.400 = 62,5%.
- Amdahl s = 0,1: N = 2, 4, 8, 16, 64 → 1,82; 3,08; 4,71; 6,40; 8,77; từ 8 lên 64: 8,77 ÷ 4,71 ≈ 1,86×; hiệu suất 91%, 77%, 59%, 40%, 14%; tăng thêm/server thêm: 0,82; 0,63; 0,41; 0,21; 0,05 (16 → 64: (8,77 − 6,40) ÷ 48 ≈ 0,049). Amdahl s = 0,2, N = 16 → 4,0.
- USL σ = 0,05, κ = 0,0005 (σ = 5% khác s = 10% của bảng Amdahl, chỉ để so hình dạng): N = 1, 16, 44, 64, 128 (bài chỉ in các hàng này) → 1,00; 8,56; 10,74; 10,38; 8,27; N* = √(0,95 ÷ 0,0005) ≈ 43,6.

## Câu hỏi còn mở

- Phép áp Amdahl/USL cho "phần tuần tự = một dòng dữ liệu nóng" là mô hình thô; cần một nguồn hoặc thí nghiệm load test để xác nhận cách đo `s` và `κ` trong hệ thống thực (Gunther mô tả hồi quy nhưng bài này không đi vào).
- Thứ bậc bớt việc > dùng lại > làm rẻ hơn > thêm sức (claim 15): có nguồn chính thống nào xếp thứ tự tương tự (ví dụ trong tài liệu performance engineering) hay chỉ là kinh nghiệm?
- Ngưỡng 70% là con số hợp lý theo S1 cho tài nguyên chung, nhưng ngưỡng thích hợp phụ thuộc loại tài nguyên và yêu cầu độ trễ; cân nhắc làm rõ hơn ở module `performance-engineering`.
- Trường hợp "dịch vụ đối tác có hạn mức" (cổng thanh toán): cách hạn mức được thể hiện (HTTP 429, hàng chờ, timeout) khác nhau theo đối tác; bài chỉ nói chung "bị từ chối hoặc hết thời gian".
- Đã đồng bộ với bài 1–3 bằng "lát cắt riêng của luồng đặt đơn" (đơn/giây; database 10.000 thao tác/s trừ ~2.800 cho việc khác). Nếu bài 3 đổi số database chính thì sửa lại con số 2.800 (giả định) ở đây.
