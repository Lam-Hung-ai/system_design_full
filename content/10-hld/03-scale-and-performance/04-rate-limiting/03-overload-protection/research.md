---
lesson: hld/scale-and-performance/rate-limiting/overload-protection
---

# Research — Khi quá tải: load shedding, traffic shaping và ưu tiên request

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> **Trạng thái hiện tại:** các nguồn đã được mở và đối chiếu ngày 2026-12-04 bởi agent kiểm chứng (trừ S3 và S6, xem bên dưới). Trạng thái từng dòng ghi rõ verified/partial/unverified. Con người cần rà lại trước khi đặt `done`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | Google SRE Book — chương "Handling Overload" và "Addressing Cascading Failures" | https://sre.google/sre-book/handling-overload/ ; https://sre.google/sre-book/addressing-cascading-failures/ | Load shedding, mức criticality, hàng đợi dài và quá hạn, health check dây chuyền | primary (sách) |
| S2 | AWS Builders' Library — "Using load shedding to avoid overload" | https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload (URL cũ chuyển hướng 301) | Load shedding, goodput, không bỏ health check | primary (bài kỹ thuật) |
| S3 | AWS Builders' Library — "Avoiding insurmountable queue backlogs" | https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/ | Hàng đợi tồn đọng làm hệ thống không hồi phục | primary (bài kỹ thuật) — chưa mở |
| S4 | Wikipedia — Little's law | https://en.wikipedia.org/wiki/Little%27s_law | L = λ × W | secondary |
| S5 | Wikipedia — Traffic shaping | https://en.wikipedia.org/wiki/Traffic_shaping | Shaping vs policing | secondary |
| S6 | Netflix Tech Blog — "Performance Under Load" (concurrency limits) | https://netflixtechblog.medium.com/performance-under-load-3e6fa9a60581 | Giới hạn theo số đang xử lý, thích nghi theo độ trễ | primary (blog kỹ thuật) — **không mở được (HTTP 403)** |
| S7 | System-Design_roadmap.md#L674-L688 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Với hàng đợi FIFO không giới hạn và tải vượt sức chứa, thời gian chờ tăng theo thời gian và vượt timeout client; server có thể xử lý request đã bị client bỏ | fig-collapse, ex-collapse | S1 (cascading failures: client thường bỏ request cũ), S2 (server vẫn làm request client đã timeout; hàng đợi nên có TTL) + số học | verified (số học và logic); mô hình là giả định đơn giản |
| 2 | Hàng đợi tồn đọng làm hệ thống không tự hồi phục khi tải giảm | ex-collapse | S2 có nói bỏ dở làm sinh retry; S3 chưa mở | unverified (S3 chưa mở) |
| 3 | Load shedding: từ chối sớm một phần request để phần còn lại được phục vụ tốt | concept | S1, S2 | verified |
| 4 | Số request đang xử lý trung bình = thông lượng × thời gian xử lý (Định luật Little) | ex-little | S4 (Wikipedia: L = λW, trung bình dài hạn/trạng thái ổn định) | verified |
| 5 | Giới hạn theo số đang xử lý tự điều chỉnh khi backend chậm, khác giới hạn tốc độ cố định | ex-little | số học đã kiểm; S6 không mở được (403) | verified (số học); S6 unverified |
| 6 | Từ chối cũng tốn tài nguyên; cửa nhận phải rẻ | ex-shed-cost | S2 (latency của việc shed phải rất thấp; shed không miễn phí) | verified |
| 7 | Phân mức ưu tiên (criticality) và bỏ mức thấp trước; Google mô tả mức criticality cho request | fig-priority, ex-priority | S1 (SRE Handling Overload: bốn mức CRITICAL_PLUS, CRITICAL, SHEDDABLE_PLUS, SHEDDABLE; chỉ từ chối một mức sau khi từ chối mọi mức thấp hơn) | verified; nội dung đã nêu cả bốn mức |
| 8 | Ưu tiên phải do server/gateway quyết định, không tin nhãn client tự khai | cp-priority, failure | suy luận kỹ thuật — cần nguồn | unverified |
| 9 | Traffic shaping giữ lại và thả đều, policing bỏ phần vượt | fig-shaping | S5 (Wikipedia: shaping trì hoãn gói tin bằng bộ đệm FIFO; policing là drop/mark; bộ đệm đầy thì vẫn bỏ) | verified; 'chính là leaky bucket dạng hàng đợi' là suy luận của bài |
| 10 | Bỏ cả health check khi shedding có thể làm load balancer rút instance và gây dây chuyền | failure, cp-misconfig | S1 (health check có thể làm service unhealthy), S2 (ping của load balancer là request quan trọng nhất) | partial — cơ chế dây chuyền có căn cứ; nguồn không nêu quy tắc 'loại health check' |
| 11 | Autoscale cần vài phút nên không thay thế load shedding cho đợt tăng ngắn | problem, decision | S2 không nêu thời gian autoscale (3–5 phút là giả định); S2 cảnh báo shedding có thể che tín hiệu CPU của autoscaler | partial — đã thêm cảnh báo vào bảng quyết định |
| 12 | Đói mức thấp khi quá tải kéo dài; giữ công suất tối thiểu cho từng mức | failure | suy luận kỹ thuật — cần nguồn | unverified |
| 13 | Backpressure thuộc module messaging | phạm vi README | docs/coverage-audit.md dòng 102 | verified (nội bộ repo) |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo: sức chứa 1.000 request/giây; tải 3.000/giây; timeout 5 giây; 10 KB mỗi request chờ; autoscale 3–5 phút; thời gian xử lý 0,1 giây và 0,5 giây; chi phí từ chối 5%; nhu cầu 300/500/700 (sức chứa 1.000) và 200/400/500 (sức chứa 800); job 60.000 email, đối tác 100/giây; job 1.000.000 bản ghi, 200/giây. Phép tính đã kiểm:

- fig-collapse: đã tới = 3.000t; đã xử lý = 1.000t; hàng đợi = 2.000t; chờ = 2.000t/1.000 = 2t. t = 0,5 → 1.500/500/1.000/1 s; t = 1 → 3.000/1.000/2.000/2 s; t = 2,5 → 7.500/2.500/5.000/5 s; t = 5 → 15.000/5.000/10.000/10 s; t = 7,5 → 22.500/7.500/15.000/15 s. Xử lý lúc t + 2t = 3t = 7,5 s với t = 2,5. Bộ nhớ: 15.000 × 10 KB = 150 MB.
- cp-collapse: (1.500 − 500)/500 = 2 → chờ 2t; 2t = 4 → t = 2; 3t = 6.
- ex-little: 1.000 × 0,1 = 100; 100/0,5 = 200; 1.000 × 0,5 = 500 (5×). cp-little: 400 × 0,05 = 20; 400 × 0,25 = 100; 30/0,25 = 120.
- ex-shed-cost: a + (3.000 − a) × 0,05 = 1.000 → 0,95a = 850 → a = 894,7 ≈ 895 (kiểm: 0,05 × 2.105,3 = 105,3; 894,7 + 105,3 = 1.000).
- ex-priority: 1.000/1.500 = 66,7%; 300 × 0,667 = 200 (mất 100); 500 × 0,667 = 333; 700 × 0,667 = 467; ưu tiên: 300 + 500 + 200 = 1.000. cp-priority: 800 − 600 = 200; 800/1.100 = 72,7%; 200 × 0,727 = 145; mất 55 (27%).
- ex-shaping: 60.000 − 100 = 59.900 (99,8%); 60.000/90 = 666,7 giây ≈ 11 phút. cp-tool: 200 × 90% = 180; 1.000.000/180 = 5.555,6 giây ≈ 92,6 phút.
- Bài tập: hàng đợi tăng 2.000 − 800 = 1.200; chờ 1,5t; 1,5t > 3 → t > 2; request đến lúc t = 2 được xử lý lúc t + 1,5t = 5 s. Với shedding 10%: 0,9a = 600 → a = 666,7. Shaping SMS: 300.000/450 = 666,7 giây ≈ 11 phút.

Mô hình trong `ex-collapse` là mô hình tất định đơn giản (tải không đổi, thời gian xử lý không đổi, không có retry); thực tế có biến động và retry, nhưng hướng của kết luận không đổi.

## Câu hỏi còn mở

- (Đã giải quyết) Bốn mức criticality của Google SRE đã xác nhận và đưa vào nội dung.
- Có nên thêm ví dụ giới hạn theo độ trễ hàng đợi (kiểu CoDel) hay giữ ở giới hạn đang xử lý cho đơn giản?
- Mã 503 cho load shedding: SRE (Addressing Cascading Failures) nêu 503 làm ví dụ; AWS không nêu mã cụ thể. Việc kèm `Retry-After` là khuyến nghị của bài này (RFC 9110 cho phép Retry-After đi cùng 503), không phải của AWS.
- Sẽ cần liên kết sang bài circuit breaker và bulkhead ở module `distributed-patterns` khi module đó được viết.
