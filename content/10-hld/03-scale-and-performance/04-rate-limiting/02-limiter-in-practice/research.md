---
lesson: hld/scale-and-performance/rate-limiting/limiter-in-practice
---

# Research — Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> **Trạng thái hiện tại:** các nguồn đã được mở và đối chiếu ngày 2026-12-04 bởi agent kiểm chứng; trạng thái từng dòng ghi rõ verified/partial/unverified. Con người cần rà lại trước khi đặt `done`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | RFC 6585 — Additional HTTP Status Codes (mục 4: 429) | https://www.rfc-editor.org/rfc/rfc6585 | Định nghĩa 429 Too Many Requests; có thể kèm Retry-After | primary (chuẩn) |
| S2 | RFC 9110 — HTTP Semantics (mục Retry-After; 503) | https://www.rfc-editor.org/rfc/rfc9110 | Retry-After là số giây hoặc HTTP-date; 503 Service Unavailable | primary (chuẩn) |
| S3 | Redis docs — `INCR`, `EXPIRE`, scripting (Lua/EVAL), atomicity | https://redis.io/docs/latest/commands/incr/ ; https://redis.io/docs/latest/develop/programmability/eval-intro/ | INCR nguyên tử; script chạy nguyên tử; nhắc lưu ý INCR + EXPIRE | primary (tài liệu) |
| S4 | Stripe Blog — "Scaling your API with rate limiters" | https://stripe.com/blog/rate-limiters | Nhiều loại limiter, fail-open, giới hạn nhiều lớp | primary (blog kỹ thuật) |
| S5 | Cloudflare Blog — "Counting things, a lot of different things" | https://blog.cloudflare.com/counting-things-a-lot-of-different-things/ | Đếm phân tán, đánh đổi độ chính xác | primary (blog kỹ thuật) |
| S6 | AWS — API Gateway: throttle requests | https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html | Dùng chữ "throttling" và trả 429 | primary (tài liệu) |
| S7 | IETF draft — RateLimit header fields for HTTP (httpapi WG) | https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/ | Bản thảo `draft-ietf-httpapi-ratelimit-headers` (đã mở bản -12, Active Internet-Draft): định nghĩa `RateLimit-Policy`, `RateLimit`, `RateLimit-Partition`; chưa phải chuẩn | primary (draft) |
| S8 | Wikipedia — Max-min fairness | https://en.wikipedia.org/wiki/Max-min_fairness | Định nghĩa chia công bằng max-min | secondary |
| S9 | System-Design_roadmap.md#L674-L688 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Bộ đếm cục bộ trên N instance cho limit hiệu dụng N × limit khi tải chia đều | fig-local | suy luận từ định nghĩa | verified (suy luận) |
| 2 | Khi load balancer chọn ngẫu nhiên đều, ≈31,6% số phút có ít nhất một instance vượt 25 (80 request, 4 instance); ≈0,6% với 60; ≈0% với 40; 33,6% với 40 request và 6 instance, limit 10 | ex-split, cp-local | tính bằng phân phối đa thức; đã tính lại độc lập bằng DP/phân số bởi agent cold read và agent kiểm chứng (0,0%; 0,59%; 31,60%; 33,57%) | verified |
| 3 | Khi có nhiều load balancer hoặc kết nối keep-alive, phân phối request thường không còn đều tuyệt đối | ex-split | suy luận kỹ thuật — cần nguồn | unverified |
| 4 | Đọc-rồi-ghi không nguyên tử gây race (101 request qua) | fig-race | suy luận; tài liệu Redis mô tả đúng loại race này ở ví dụ rate limiter | verified |
| 5 | `INCR` của Redis nguyên tử và trả về giá trị sau khi tăng | steps (sau fig-race), cp-race | S3 (Redis INCR: trả về giá trị sau khi tăng; atomic increment) | verified |
| 6 | Script Lua của Redis chạy nguyên tử | steps (sau fig-race) | S3 (Redis: script thực thi nguyên tử, mọi hoạt động server bị chặn trong lúc chạy) | verified |
| 7 | `INCR` rồi `EXPIRE` bằng hai lệnh rời nhau có thể để lại key không có TTL nếu process sập giữa chừng | steps, failure | S3 (Redis: INCR mà không EXPIRE thì 'the key will be leaked'; cách sửa dùng Lua hoặc MULTI/EXEC) | verified; nội dung đã nêu cả MULTI/EXEC |
| 8 | Lấy quota theo lô (lease) sai theo hướng chặn dư, kẹt tối đa (N−1) × lô | ex-lease | suy luận từ thiết kế (S5 không bàn về lease) | verified (suy luận hợp lệ, số học đã kiểm) |
| 9 | Ba tầng đặt limiter (client/gateway/service) và ưu nhược | fig-place, compare | ba tầng client/gateway/service là phân tích của khoá học; S4 (Stripe) mô tả bốn loại limiter/load shedder, nhiều lớp | partial — phân tích của bài, có nguồn gián tiếp |
| 10 | 429 được định nghĩa ở RFC 6585 | steps (phản hồi) | S1 (RFC 6585 mục 4) | verified |
| 11 | `Retry-After` có thể là số giây hoặc HTTP-date | steps (phản hồi) | S2 (RFC 9110 mục 10.2.3: Retry-After = HTTP-date / delay-seconds) | verified |
| 12 | Nhiều API công khai dùng `X-RateLimit-Limit/Remaining/Reset`; tên header chưa thống nhất | steps (phản hồi) | S7 (draft dùng RateLimit-Policy và RateLimit); X-RateLimit-* chưa có nguồn đã mở | partial — nội dung đã sửa thành 'một số API' và nêu đúng tên header của draft; X-RateLimit-* còn unverified |
| 13 | 429 = lỗi do hạn mức của client; 503 = server không phục vụ được | đoạn "429 khác 503" | S1, S2 (RFC 9110 mục 15.6.4: 503 do quá tải/bảo trì tạm thời) | verified |
| 14 | Max-min fairness: thoả mãn nhu cầu nhỏ trước, chia phần dư | ex-fair | S8 (Wikipedia định nghĩa bằng progressive filling; kết quả tương đương cách mô tả của bài) | verified; nội dung đã nêu cả hai cách mô tả |
| 15 | "Throttling" được dùng cho cả làm chậm lẫn từ chối trong nhiều tài liệu | mục "Từ chối hay làm chậm" | S6 (AWS dùng 'throttle' và trả 429); phần 'làm chậm' chưa có nguồn | partial |
| 16 | Fail open / fail closed và giới hạn cục bộ dự phòng là thực hành phổ biến | failure, decision | S4 (Stripe: fail open); fail closed và giới hạn cục bộ dự phòng là suy luận thiết kế | partial |
| 17 | Hot key làm một node store quá tải; chia key con | failure | suy luận từ thiết kế phân vùng — cần nguồn | unverified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**: 4 instance, limit 100/phút, 20 instance; round trip store 1 ms, độ trễ API 50 ms; 10.000 request/giây; lô 10; khách lớn 6.000/phút; endpoint 5 giây CPU, gateway 1.000/phút, gói free 10/phút, 800 request; capacity 1.000 req/s với nhu cầu 900/100/50; capacity 600 với 500/80/40. Phép tính đã kiểm:

- ex-split: xác suất tính bằng phân phối đa thức chính xác (n request, 4 instance đều, ngưỡng 25): n = 40 → ≈ 0,0%; n = 60 → 0,6%; n = 80 → 31,6%. Kiểm chéo bằng xấp xỉ chuẩn: trung bình 20, độ lệch chuẩn ≈ 3,87, P(X ≥ 26) ≈ 7,8% mỗi instance, ≈ 28% cho 4 instance (thô, cùng bậc độ lớn với 31,6%). cp-local: n = 40, 6 instance, ngưỡng 10 → 33,6%.
- ex-lease: 100 request/giây ÷ lô 10 = 10 thao tác/giây; kẹt 3 × 10 = 30; 30/6.000 = 0,5%; 30/100 = 30%. Bài tập: 3.000/60 = 50 req/giây; ÷ 20 = 2,5; 5 × 20 = 100; 100/3.000 ≈ 3,3%; 100/120 ≈ 83%.
- ex-layers: 800 × 5 = 4.000 giây CPU; 4.000/60 ≈ 66,7 lõi; 10 × 5 = 50 giây; 50/60 ≈ 0,83 lõi.
- ex-retry-after: 60 − 42 = 18; (1 − 0,25)/0,5 = 1,5 → 2; cp-429: (1 − 0,5)/2 = 0,25 → 1; bài tập: (1 − 0,2)/4 = 0,2 → 1.
- ex-fair: max-min A = 1.000 − 150 = 850; chia đều cứng 1.000/3 ≈ 333; tổng dùng 333 + 100 + 50 = 483; bỏ phí 1.000 − 483 = 517; A bị chặn 900 − 333 = 567. cp-fair: X = 600 − 120 = 480; chia đều cứng 200: 200 + 80 + 40 = 320; bỏ phí 280.
- Làm chậm: 500 × 2 = 1.000 request treo (nhân thẳng, mỗi request chờ tối đa 2 giây).

## Câu hỏi còn mở

- Đoạn nói về chuẩn hoá `RateLimit-*` của IETF cần cập nhật theo trạng thái draft hiện tại trước khi đưa ra ngoài.
- Có nên thêm ví dụ lược đồ key cho Redis (ví dụ khoá gồm tenant, endpoint, cửa sổ) hay để cho phần thực hành?
- Phần "đồng hồ lệch giữa instance" nên dẫn sang module `time-and-ordering` bằng một câu cụ thể hơn khi module đó được viết.
