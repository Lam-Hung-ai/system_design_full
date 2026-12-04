---
lesson: hld/scale-and-performance/rate-limiting/limit-algorithms
---

# Research — Thuật toán rate limiting: bucket và window

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> **Trạng thái hiện tại:** các nguồn S1–S5 đã được mở và đối chiếu ngày 2026-12-04 (bởi agent kiểm chứng, ghi trong cột trạng thái). Dòng 10 chưa có nguồn nên còn `unverified`. Con người cần rà lại trước khi đặt `done`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | Wikipedia — Token bucket | https://en.wikipedia.org/wiki/Token_bucket | Định nghĩa token bucket, công thức nạp lười | secondary |
| S2 | Wikipedia — Leaky bucket | https://en.wikipedia.org/wiki/Leaky_bucket | Hai cách mô tả (hàng đợi vs bộ đếm); quan hệ với token bucket | secondary |
| S3 | Cloudflare Blog — "Counting things, a lot of different things" | https://blog.cloudflare.com/counting-things-a-lot-of-different-things/ | Sliding window counter, công thức ước lượng, giả định phân bố đều | primary (blog kỹ thuật) |
| S4 | Stripe Blog — "Scaling your API with rate limiters" | https://stripe.com/blog/rate-limiters | Token bucket trong thực tế; các loại limiter | primary (blog kỹ thuật) |
| S5 | AWS — API Gateway: throttle requests | https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html | Throttling bằng token bucket (rate + burst) | primary (tài liệu) |
| S6 | System-Design_roadmap.md#L674-L688 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Token bucket: nạp r token/giây, tối đa B, mỗi request lấy 1 token; có thể tính lười từ thời điểm cập nhật trước | fig-token-flow, ex-token-trace | S1 (định nghĩa: token thêm mỗi 1/r giây, tối đa b); nạp lười là kỹ thuật cài đặt (suy luận) | verified (định nghĩa, đã mở S1 ngày 2026-12-04); nạp lười = suy luận cài đặt |
| 2 | Tối đa request qua được trong T giây là B + r×T (xô đầy ban đầu) | ex-token-trace, cp-token | suy luận (số học và logic đã kiểm); S1 không nêu công thức này | verified (suy luận hợp lệ) |
| 3 | Leaky bucket bản hàng đợi: xếp hàng dung lượng B, xử lý đều r/giây, đầy thì bỏ | fig-leaky, ex-leaky | S2 (Wikipedia: xô là hàng đợi trong luồng lưu lượng); 'bỏ khi đầy' theo định nghĩa chung | verified (hàng đợi); 'bỏ khi đầy' theo định nghĩa chung |
| 4 | Leaky bucket dạng bộ đếm tương đương token bucket nhìn ngược lại | aside (sau ex-leaky) | S2 (Wikipedia: bản bộ đếm 'exactly equivalent to (a mirror image of)' token bucket; bản hàng đợi là trường hợp đặc biệt của bản bộ đếm) | verified |
| 5 | Fixed window cho phép tới 2× limit quanh ranh giới cửa sổ | fig-fixed-boundary, cp-fixed | suy luận từ định nghĩa; S3 nói bộ đếm bị reset 'allowing regular traffic spikes to go through' (không nêu chữ '2×') | verified (suy luận hợp lệ) |
| 6 | Sliding window log: lưu mốc thời gian từng request; chính xác nhưng bộ nhớ tỉ lệ với số request/limit | ex-log-memory | S3 (Cloudflare: lưu timestamp từng request thì chính xác hơn nhưng tốn bộ nhớ và xử lý); 'tỉ lệ với limit' là suy luận | verified |
| 7 | Sliding window counter: ước lượng = đếm_trước × (1 − f) + đếm_hiện_tại, giả định phân bố đều | fig-sliding-counter, ex-sliding | S3 (Cloudflare: ví dụ 42×((60−15)/60)+18=49,5; 'assumes a constant rate of requests during the previous sampling period') | verified |
| 8 | Ví dụ ước lượng sai (84 đều ở cuối → thật 120, ước 99) là hệ quả của giả định phân bố đều | ex-sliding | suy luận từ công thức; S3 đo thực tế sai số nhỏ nên ca xấu 99 so với 120 là ca cố ý | verified (suy luận hợp lệ) |
| 9 | AWS API Gateway mô tả throttling bằng token bucket (rate + burst) | không trích trong nội dung chính; có thể thêm làm ví dụ thực tế | S5 (AWS: 'throttles requests ... using the token bucket algorithm'; trả 429); S4 (Stripe: 'We use the token bucket algorithm') | verified; đã đưa vào đoạn cuối khối decision |
| 10 | Đồng hồ nhảy lùi (đồng bộ NTP) có thể làm hiệu thời gian âm; nên kẹp ≥ 0 | failure (Token Bucket) | kinh nghiệm kỹ thuật chung — cần nguồn (vd tài liệu NTP/monotonic clock) | unverified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo, và được gắn nhãn "giả định" trong nội dung: 1.000 request/giây; script 2.000 request/giây; limit 100/phút; B = 5, r = 1/giây; 1.000.000 key; 8 byte/mốc thời gian. Các phép tính đã kiểm lại:

- Token bucket (B=5, r=1): 0 + 0,5×1 = 0,5; 0,5 + 0,5 = 1,0; 0 + 3 = 3; min(5, 2 + 10) = 5. Trong 1 giây đầu: 5 + 1 = 6 = B + r×1.
- cp-token: 10 + 2×5 = 20.
- Leaky bucket: 5 request được nhận, chờ 1…5 s; 3 bị bỏ.
- Sliding log: 100 × 1.000.000 × 8 = 8×10⁸ B = 800 MB; fixed window: 1.000.000 × 8 = 8×10⁶ B = 8 MB; tỉ lệ 100.
- Sliding counter: f = 15/60 = 0,25; 84×0,75 = 63; 63 + 36 = 99; thật 84 + 36 = 120; cp-sliding: 60×(1/3) = 20; 20 + 50 = 70; 100 − 70 = 30.
- cp-memory: 1.000 × 200.000 × 8 = 1,6×10⁹ B = 1,6 GB; 200.000 × 8 = 1,6 MB; tỉ lệ 1.000.
- cp-choose (c): 50.000 / 100 = 500 s = 8 phút 20 giây.

Con số bộ nhớ chỉ là dữ liệu thô; Redis hay cấu trúc tương tự thêm chi phí mỗi key/phần tử (chưa đo, không nêu trong nội dung).

## Câu hỏi còn mở

- (Đã giải quyết) Nêu AWS API Gateway và Stripe dùng token bucket: đã thêm vào cuối khối decision sau khi S4/S5 được xác nhận.
- Cloudflare (S3) đo thực tế sai số của sliding window counter nhỏ (nhiều nhất dưới 15% trong mẫu của họ); nội dung chưa trích con số cụ thể để tránh nêu số chưa kiểm lại.
- Ví dụ sliding counter dùng phép làm tròn tới giây; cần quyết định có thêm ví dụ cho trường hợp limit không chia hết cửa sổ không.
- Bài LLD `data-structures-algorithms` sẽ cài đặt token bucket và sliding window; cần thống nhất tên biến (`B`, `r`) giữa hai nơi khi viết bài đó.
