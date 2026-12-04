---
lesson: hld/scale-and-performance/scalability/scale-up-vs-out
---

# Research — Scale up hay scale out: hai hướng mở rộng cơ bản

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Ngày kiểm chứng: 2026-12-04 (mở trang/tệp thật bằng `curl`, đọc phần văn bản và đối chiếu).

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại | Đã mở? |
|----|-------|--------------|----------|------|--------|
| S1 | Chris Richardson — "The Scale Cube" (microservices.io) | https://microservices.io/articles/scalecube.html | Định nghĩa ba trục X/Y/Z, ưu/nhược điểm từng trục, ví dụ chia bảng RESTAURANT | secondary (tác giả uy tín, dẫn *The Art of Scalability*) | Có, đọc toàn trang |
| S2 | Michael Stonebraker — "The Case for Shared Nothing" | https://dsf.berkeley.edu/papers/hpts85-nothing.pdf (bản PDF của Berkeley, tên tệp `hpts85`; PDF không ghi năm, tham khảo cuối bài chỉ tới 1985) | Định nghĩa shared memory / shared disk / shared nothing, bảng so sánh 12 tiêu chí, kết luận | primary (paper) | Có, đọc toàn văn (19 KB). Máy chủ có lỗi chứng chỉ TLS (không xác thực được issuer); tôi tải bằng `curl -k` và chỉ đọc phần văn bản, không chạy gì từ tệp |
| S3 | Wikipedia — Shared-nothing architecture | https://en.wikipedia.org/wiki/Shared-nothing_architecture | Năm Stonebraker dùng thuật ngữ (1986), định nghĩa chung, "popular for web development" | secondary | Có |
| S4 | Microsoft Azure Well-Architected Framework — Architecture strategies for optimizing scaling and partitioning | https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/scale-partition | Định nghĩa vertical/horizontal scaling; horizontal cải thiện resiliency và capacity | primary (tài liệu nhà cung cấp cloud) | Có |
| S5 | Microsoft Azure Architecture Center — Autoscaling best practices | https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling | Vertical scaling thường cần tạm dừng; horizontal: máy cũ tiếp tục phục vụ khi máy mới khởi động | primary | Có |
| S6 | Abbott & Fisher — *The Art of Scalability* | sách | Nguồn gốc Scale Cube | primary (sách) | **Không** — chỉ dựa vào S1 dẫn lại |
| S8 | Chris Richardson — "Microservice Architecture pattern" (microservices.io) | https://microservices.io/patterns/microservices.html | Lợi ích/nhược điểm của phân rã theo chức năng (trục Y; S1 nói "microservice architecture is an application of Y-axis scaling") | secondary (tác giả uy tín) | Có, mục Resulting context (Benefits/Drawbacks), truy cập 2026-12-04 |
| S9 | Microsoft Azure Retail Prices API + trang Dsv5 size series | https://prices.azure.com/api/retail/prices (lọc: Virtual Machines, eastus, Consumption, armSkuName = Standard_D{n}s_v5); https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/general-purpose/dsv5-series | Giá công khai theo giờ của họ Dsv5; số vCPU từng cỡ | primary (nhà cung cấp cloud) | Có, truy vấn 2026-12-04 (giá có thể đổi theo thời gian) |
| S10 | Microsoft Azure Architecture Center — "Make all things redundant" | https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/redundancy | Không dùng một VM duy nhất cho tải quan trọng; nhiều VM sau load balancer; failover | primary | Có, truy cập 2026-12-04 |
| S11 | DeWitt & Gray (1992) "Parallel Database Systems" (CACM); danh mục số Bulletin của IEEE TCDE | https://courses.cs.washington.edu/courses/cse444/25wi/papers/dewitt-cacm92.pdf ; http://sites.computer.org/debull/bull_issues.html | Trích dẫn năm/tập của bài Stonebraker; tháng 3/1986 là số HPTS của Bulletin | secondary | Có, truy cập 2026-12-04 (dblp bị chặn bot, không mở được) |
| S12 | Wikipedia — Little's law | https://en.wikipedia.org/wiki/Little%27s_law | Công thức L = λW (phép nhân 500 req/s × 0,04 s) | secondary |
| S13 | Brendan Gregg — The USE Method | https://www.brendangregg.com/usemethod.html | Ngưỡng ~70% utilization bắt đầu có vấn đề | primary (tác giả) |
| S7 | System-Design_roadmap.md#L62-L78, #L465-L476 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu | Có (đối chiếu: định nghĩa vertical/horizontal ngắn trong roadmap khớp S4) |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Scale Cube là mô hình ba chiều trong *The Art of Scalability*; chạy các bản sao sau load balancer = trục X; còn hai trục là Y và Z | concept + fig-scale-cube | S1 | verified (theo S1; chưa mở sách S6) |
| 2 | Trục X: M bản thì mỗi bản gánh 1/M tải (S1 viết N; bài đổi ký hiệu thành M để khỏi nhầm với N trong N+1) | concept | S1 | verified |
| 3 | Trục X có nhược điểm: mỗi bản có thể truy cập mọi dữ liệu nên cache cần nhiều bộ nhớ hơn; không giải quyết độ phức tạp phát triển ứng dụng (nội dung nay nêu cả hai ý). Cột "Được gì" của X ("đơn giản, phổ biến") khớp S1: "a simple, commonly used approach"; ý "chịu lỗi" đến từ S4/S10, không phải S1 | fig-axis-map, đoạn "Tóm lại theo nguồn" | S1 (đối chiếu lại 2026-12-04) | verified |
| 4 | Trục Y: tách ứng dụng thành các dịch vụ *khác nhau*, mỗi dịch vụ lo một hoặc vài chức năng liên quan (phân rã theo động từ như checkout hoặc theo danh từ như quản lý khách hàng) | concept, fig-scale-cube | S1 | verified |
| 4b | Cột "Được gì"/"Cái giá" của trục Y trong fig-axis-map: dịch vụ gọn hơn, đội làm độc lập, tách theo đặc tính để cải thiện khả năng mở rộng; cái giá: thao tác nhiều dịch vụ phức tạp/khó gỡ lỗi/kém hiệu quả, có thể phải nhất quán cuối cùng | fig-axis-map | S1 **không** nêu ưu/nhược điểm của Y (chỉ định nghĩa; Z-section nói Y giải quyết độ phức tạp phát triển). Lợi ích/nhược điểm lấy từ S8, Resulting context: "Simple services", "Team autonomy", "segregated ... to improve scalability, availability, security"; Drawbacks: "complex, and difficult to understand and troubleshoot", "potentially inefficient", "eventually consistent (non-ACID)" (nội dung đã viết lại cho khớp S8) | verified (theo S8, đã sửa cột trong content.md) |
| 5 | Trục Z: mỗi máy chạy cùng mã nhưng chỉ phụ trách một tập con dữ liệu; có thành phần định tuyến theo thuộc tính request (vd khoá chính); thường dùng để chia database; ví dụ chia bảng RESTAURANT theo khoá chính | concept, fig-scale-cube | S1 | verified |
| 6 | Trục Z, S1: cải thiện dùng cache, giảm bộ nhớ và I/O, cải thiện transaction scalability, cô lập lỗi; nhược điểm: tăng độ phức tạp ứng dụng, phải có cách chia dữ liệu (khó nếu phải chia lại), không giải quyết độ phức tạp phát triển. **Suy luận của bài, đã gắn nhãn trong content.md:** "truy vấn đụng nhiều nhóm khó" (S1 chỉ có ví dụ search với query aggregator gửi truy vấn tới mọi partition) và "chọn khoá kém gây quá tải một nhóm" (sẽ dạy ở `scaling-the-data`) | fig-axis-map, đoạn "Tóm lại theo nguồn" | S1 (đối chiếu lại 2026-12-04: "improves cache utilization and reduces memory usage and I/O traffic"; "can be tricky especially if we ever need to repartition") | verified (phần nguồn) / inference (hai ý ghi nhãn) |
| 7 | Có thể kết hợp ba trục (vd mỗi phân vùng Z lại nhân bản X) | đoạn "Đọc hình" của fig-scale-cube | S1 (ghi chú: "X-axis cloning might be applied to each partition") | verified |
| 8 | Shared Nothing: không chia sẻ bộ nhớ lẫn lưu trữ ngoại vi giữa các bộ xử lý; so với shared memory và shared disk | concept (SN) | S2 | verified |
| 9 | Stonebraker lập luận SN là cách tiết kiệm chi phí nhất và có khả năng mở rộng lên nhiều máy tốt nhất | concept (SN) | S2 | verified |
| 10 | Theo bảng của S2, SN xếp kém nhất (hạng 3) ở độ khó thiết kế CSDL và cân bằng tải; tốt nhất (hạng 1) ở khả năng sẵn sàng cao và mở rộng lên nhiều máy; cân bằng tải SN phải di chuyển tiến trình và/hoặc dữ liệu (nội dung đã rút gọn còn hai câu) | tradeoff (SN) | S2 (Table 1 và mục 2) | verified |
| 11 | Bài "The Case for Shared Nothing" của Stonebraker: đăng trong *Database Engineering* (IEEE Bulletin), tập 9 số 1, **1986**. Bản PDF ở Berkeley (`hpts85`) là bản của workshop HPTS; PDF không ghi năm | concept (SN) | S3 ("used the term in a 1986 database paper", Database Engineering vol 9 issue 1); S11: DeWitt & Gray trích "[STON86] ... Database Engineering, Vol. 9, No. 1, 1986"; danh mục TCDE: số tháng 3/1986 là "High Performance Transaction Systems" (số HPTS). Truy cập 2026-12-04. Không mở được dblp (chặn bot) | verified (1986 là năm đăng; mốc 1985 chỉ là tên tệp/workshop, không dùng trong nội dung) |
| 12 | Vertical scaling = tăng năng lực tính toán của tài nguyên hiện có / nâng lên máy lớn hơn; horizontal = thêm nhiều instance cùng loại và phân tải | terms | S4, S5 | verified |
| 13 | Horizontal scaling cải thiện resiliency và capacity; vertical phù hợp khi workload không chia nhỏ dễ hoặc kiến trúc không hỗ trợ horizontal | compare, decision | S4 | verified |
| 14 | Vertical scaling thường phải tạm làm hệ thống không khả dụng khi triển khai lại; horizontal: máy hiện có tiếp tục phục vụ khi máy mới khởi động, nhưng tính liên tục phụ thuộc thiết kế | compare ("Mở rộng có làm ngừng dịch vụ?") | S5 | verified |
| 15 | Máy lớn "đắt nhanh hơn sức chứa" và tồn tại trần cỡ máy lớn nhất. Phép tách 3,43 = 1,5 (giả định) × 2,29 (độ hạt) là số học từ giả định | problem, ex-n-plus-1, compare | S9 (truy vấn 2026-12-04, East US, Linux, trả theo giờ): D2s v5 = 0,096; D4s = 0,192; D8s = 0,384; D16s = 0,768; D32s = 1,536; D48s = 2,304; D64s = 3,072; D96s = 4,608 USD/giờ, đúng tuyến tính theo vCPU (2 đến 96 vCPU, theo trang Dsv5). Trần: họ Dsv5 tối đa 96 vCPU (S9) | **rejected→đã sửa** phần "đắt nhanh hơn sức chứa" nói như quy luật: bảng giá thật cùng họ là tuyến tính. Nội dung nay nêu rõ 1,5 chỉ là giả định, thêm ghi chú giá Azure thật, và nói chênh lệch ở cloud chủ yếu do độ hạt + trần. Phần trần cỡ máy: verified (một họ cụ thể, không khái quát) |
| 16 | Scale out không làm một request nhanh hơn khi hệ thống chưa quá tải; thêm máy chỉ rút thời gian chờ khi đang quá tải. Thêm: 500 req/s × 0,04 s ≈ 20 request đồng thời (Định luật Little, L = λW) | fig-capacity-latency, cp-latency | Wikipedia 'Little's law' (S12): L = λW, số khách trung bình = tốc độ đến × thời gian trung bình trong hệ thống; ý 'thêm máy không làm một request nhanh hơn' là suy luận từ định nghĩa latency/throughput (Fundamentals) | verified (công thức, truy cập 2026-12-04) + inference (phần lập luận) |
| 17 | Scale up "không nằm trên trục nào" của Scale Cube (vì không chia công việc) | đoạn sau fig-axis-map, cp-axis (d) | **suy luận** từ định nghĩa ba trục ở S1; S1 không nói điều này | inference (content.md đã ghi "suy luận của bài từ định nghĩa ba trục (nguồn không nói thẳng)") |
| 18 | Cách áp Shared Nothing vào hai tầng: tầng ứng dụng = không giữ trạng thái; tầng dữ liệu = chia dữ liệu. Nhiều máy ứng dụng cùng dùng một database chưa phải SN | đoạn sau fig-shared-nothing | S2 chỉ nói SN = không chia sẻ bộ nhớ lẫn lưu trữ ngoại vi giữa các bộ xử lý, và "SN is a nearly free side effect of a distributed data base system" (CSDL phân vùng trên nhiều hệ); S2 không nói gì về ứng dụng web không trạng thái. S3: "popular for web development", "partitions its data among many nodes" | inference (content.md nay viết rõ: "suy luận của bài, không phải lời của bài báo"; phần "nhiều máy chung một database chưa phải SN" suy ra trực tiếp từ định nghĩa S2) |

| 19 | Ngưỡng "khoảng 60–70% sức chứa" ở bước 0 của cây quyết định là giả định minh hoạ (bài `bottlenecks` có nhắc ngưỡng ~70% theo Gregg, chưa kiểm chứng ở bài này) | decision, cp-choose | S13 (Gregg, USE method): "High utilization (eg, beyond 70%) can begin to be a problem"; trung bình dài hạn 70% có thể che đỉnh 100% ngắn | verified (có ngưỡng ~70% trong nguồn; con số 60–70% của bài vẫn là giả định minh hoạ, đã ghi nhãn trong nội dung; truy cập 2026-12-04) |
| 20 | Failover: hai máy lớn có thể là một chạy một dự phòng (cần failover) hoặc cả hai sau load balancer | ex-n-plus-1 | S10: "Don't use a single VM for mission-critical workloads"; "place multiple VMs behind a load balancer ... distributes traffic to the remaining healthy VMs"; nói về "fail over" sang thành phần khác và CSDL "can fail over to the secondary". S10 không dùng chính các chữ "active/standby" cho máy ứng dụng | verified (hai khả năng khớp S10 ở mức khái quát; thuật ngữ active/standby là kiến thức chung) |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) · `inference` (suy luận của tác giả, được nêu rõ là suy luận/giả định trong nội dung, không cần nguồn) · `rejected→đã sửa` (nguồn nói khác, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo thật, và được gắn nhãn "giả định" trong nội dung: máy nhỏ 500 req/s giá 1; máy lớn 4.000 req/s giá 12; tải đỉnh 3.000 req/s (và 4.200, 30.000 ở các phần sau); thời gian xử lý một request 40 ms; database 10.000 thao tác/giây; **một hệ số duy nhất**: 3 thao tác database mỗi request (dùng ở cả checkpoint Shared Nothing lẫn ví dụ tăng trưởng); ngày thường 200 req/s (đã đổi từ 400).

Các kết quả là số học từ giả định (đã kiểm bằng Python ngày 2026-12-04):

- Hàng đợi khi 3.000 đến, 500 ra: tăng 2.500/giây; thời gian chờ của request mới = hàng đợi ÷ 500: 5 s (t = 1), 25 s (t = 5), 50 s (t = 10).
- Scale out: ceil(3000 ÷ 500) = 6, +1 = 7 máy, chi phí 7; độ sử dụng 3000/3500 ≈ 85,7%; mất 1/7 ≈ 14,3% khi hỏng một máy.
- Scale up: 2 máy lớn, chi phí 24; độ sử dụng 3000/8000 = 37,5%; mất 50% khi hỏng một máy; một máy lớn duy nhất: 75%, mất 100%. Tỉ lệ chi phí 24 ÷ 7 ≈ 3,43.
- Checkpoint 4.200 req/s: scale out ceil(8,4) = 9, +1 = 10 máy, chi phí 10; scale up cần 3 máy lớn (2 máy sẽ chỉ còn 4.000 < 4.200 khi hỏng một), chi phí 36.
- Checkpoint database: 10.000 ÷ 3 ≈ 3.333 req/s; 3.333 ÷ 500 ≈ 6,67 máy.
- 30.000 req/s: scale out 60 +1 = 61 máy; scale up ceil(7,5) = 8 máy lớn, +1 = 9, chi phí 108; 30.000 × 3 = 90.000 thao tác/giây = 9 × 10.000 (đã đổi từ 30.000 ÷ 3).
- Tách chênh lệch chi phí: 24 ÷ 7 ≈ 3,43; giá máy lớn nếu tuyến tính = 8 (12 ÷ 8 = 1,5); 2 × 8 = 16, 16 ÷ 7 ≈ 2,29; 1,5 × 2,29 ≈ 3,43.
- Độ hạt giảm khi tải lớn (giá tỉ lệ: nhỏ 1/500 req/s, lớn 8/4.000 req/s; N+1 cho cả hai): 3.000 req/s → 7 máy nhỏ (7) vs 2 máy lớn (16) = 2,29×; 4.000 → 9 vs 16 = 1,78×; 8.000 → 17 vs 24 = 1,41×; 30.000 → 61 vs 72 = 1,18× (python). Với giá giả định 12: 3,43× / 2,67× / 2,12× / 1,77× (108 ÷ 61 ở 30.000).
- Ngưỡng bước 3 của cây quyết định (mỗi máy hỏng ≤ ~1/4 sức chứa ⇒ ≥ 4 máy) là giả định minh hoạ, ghi nhãn trong nội dung.
- Đồng thời: 500 × 0,04 = 20 request; ngày thường 200 ÷ 500 = 40%; checkpoint (a) 20 ÷ 500 = 4%.

Không dùng các con số này như giá hay hiệu năng thật của một sản phẩm cụ thể.

## Việc còn lại trước khi lên `reviewed`

- Mở sách *The Art of Scalability* (S6) hoặc nguồn thứ hai độc lập cho Scale Cube nếu cần xác nhận tên và mô tả ba trục từ gốc (hiện chỉ dựa vào S1).
- Giá instance thật đã tra (Azure Dsv5, tuyến tính); chưa có số cho phần cứng cao cấp/on-prem nơi giá có thể phi tuyến.
- Cold read (xem `exercises.md`) chưa thực hiện.
