---
lesson: hld/scale-and-performance/rate-limiting/retry-discipline
---

# Research — Phía client: retry thế nào để không gây retry storm

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> **Trạng thái hiện tại:** các nguồn đã được mở và đối chiếu ngày 2026-12-04 bởi agent kiểm chứng (trạng thái từng dòng ghi rõ verified/partial/unverified). Số mô phỏng đã được chạy thật (xem phần Số liệu). Con người cần rà lại trước khi đặt `done`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | AWS Builders' Library — "Timeouts, retries, and backoff with jitter" | https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter (URL cũ trên aws.amazon.com chuyển hướng 301) | Backoff mũ, jitter, khuếch đại nhiều tầng, retry token | primary (bài kỹ thuật) |
| S2 | AWS Architecture Blog — "Exponential Backoff And Jitter" | https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/ | Full jitter và các biến thể, so sánh bằng mô phỏng | primary (blog kỹ thuật) |
| S3 | Google SRE Book — "Handling Overload" và "Addressing Cascading Failures" | https://sre.google/sre-book/handling-overload/ ; https://sre.google/sre-book/addressing-cascading-failures/ | Retry budget (tỉ lệ), giới hạn lần thử, khuếch đại nhiều tầng | primary (sách) |
| S4 | RFC 9110 — HTTP Semantics (phương thức idempotent; Retry-After) | https://www.rfc-editor.org/rfc/rfc9110 | Định nghĩa idempotent; Retry-After | primary (chuẩn) |
| S5 | gRPC docs — Retry (retry throttling: maxTokens, tokenRatio) | https://grpc.io/docs/guides/retry/ | Retry budget cài bằng token | primary (tài liệu) |
| S6 | Stripe API docs — Idempotent requests | https://docs.stripe.com/api/idempotent_requests | Idempotency key khi retry `POST` | primary (tài liệu) |
| S7 | Wikipedia — Thundering herd problem | https://en.wikipedia.org/wiki/Thundering_herd_problem | Định nghĩa herd | secondary |
| S8 | `assets/retry-sim.py` (bài này) | repo | Mô phỏng ba chiến lược | nội bộ — chạy lại được |
| S9 | System-Design_roadmap.md#L674-L688 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Exponential backoff: chờ tăng gấp đôi mỗi lần, có cap | fig-backoff, ex-backoff | S2 (Exponential Backoff And Jitter); S1 mô tả chờ giữa các lần và cap | verified (S2 đã mở qua curl, 2026-12-04) |
| 2 | Backoff mũ không jitter vẫn đồng bộ nếu các client bắt đầu cùng lúc | ex-sync, fig-sim | S2: sau backoff vẫn còn 'clusters of calls'; số học và S8 | verified (S8 chạy thật; S2 đã mở) |
| 3 | Full jitter: chờ = ngẫu nhiên đều trong [0, min(cap, base × 2^k)] | concept (jitter) | S2 (mô tả bằng lời; công thức nằm trong hình nên chưa đối chiếu được chữ của nguồn) | partial — công thức chuẩn, chưa xác nhận bằng chữ của nguồn |
| 4 | Kết quả mô phỏng: đỉnh 10.000, 10.000, ≈ 800; tổng lần thử 255.000, 105.000, ≈ 69.500; xong lúc 29, 543, 79 giây | fig-sim, ex-sim | S8 | **verified bằng chạy `retry-sim.py` (4 seed)**; chỉ đúng với mô hình đơn giản nêu trong nội dung |
| 5 | Retry ở nhiều tầng nhân tải k^n | fig-amplify | S1 (ví dụ 5 tầng × 3 lần = 243 lần tải; khuyên retry ở một điểm); S3 (ví dụ 4^3 = 64) | verified |
| 6 | Retry budget (khoảng 10% tải gốc) và cài bằng token bucket | steps (sau fig-amplify) | S3 (SRE Handling Overload: tỉ lệ retry per-client dưới 10%, tối đa 3 lần mỗi request); S5 (gRPC: maxTokens 10, tokenRatio 0,1; mỗi lỗi trừ 1, mỗi thành công cộng tokenRatio; dưới nửa maxTokens thì ngừng retry) | verified; nội dung đã sửa mô tả cơ chế token theo gRPC |
| 7 | Thundering herd là đồng bộ do sự kiện chung; khác retry storm (vòng phản hồi) | đoạn herd, pitfall | S7 (herd là nhiều tiến trình cùng thức dậy; nhắc retry đồng bộ và jitter). Ví dụ cron/TTL cache và phần phân biệt herd với storm là diễn giải của bài, không có trong nguồn | partial — định nghĩa đúng; phần diễn giải là của bài |
| 8 | Nên retry lỗi tạm thời (timeout, ngắt kết nối, 503, 429, 408); không retry 400/401/403/404/422 | steps (quy tắc), decision | S4 (RFC 9110: 408 cho phép lặp lại request); 429 theo RFC 6585; S1 (lỗi client thường không retry, nhưng trạng thái có thể đổi do eventual consistency) | partial — RFC 9110 không định nghĩa 429 (RFC 6585 có) |
| 9 | Thao tác idempotent; retry `POST` cần idempotency key | terms, steps, cp-rules | S4 (RFC 9110 mục 9.2.2: PUT, DELETE và phương thức an toàn là idempotent); S6 (Stripe: retry cùng key trả lại phản hồi đã lưu) | verified |
| 10 | Tôn trọng `Retry-After` | steps | S4 (RFC 9110 mục 10.2.3) | verified |
| 11 | Retry có thể che giấu suy giảm; nên đo tỉ lệ retry | failure | kinh nghiệm thiết kế; S1 chỉ nói spike 'often hidden by aggregated metrics' | unverified (S1 không đỡ trực tiếp) |
| 12 | Timeout chồng timeout; truyền deadline | failure | S3 (SRE Addressing Cascading Failures: deadline propagation) | verified |
| 13 | Với lỗi tạm thời độc lập, một lần thử lại đưa 1% xuống 0,01% | problem (cách 1) | số học (0,01²); giả định lỗi độc lập | giả định minh hoạ (không áp dụng khi lỗi tương quan như outage) |
| 14 | TTL ngẫu nhiên làm giảm herd hết hạn đồng loạt | ex-herd, bài tập | bài `cache-failure-modes` (chưa viết) | unverified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**: 10.000 client; server ngừng 20 giây; sức chứa 1.000 request/giây; base 0,1 giây và cap 10 giây (bảng backoff); base 1 giây và cap 60 giây (mô phỏng); 50 ms mỗi lần lỗi trả về; 3 lần thử mỗi tầng, 3 tầng; 4 lần thử mỗi tầng, 4 tầng, 200 request/giây; 10.000 thiết bị lúc 00:00; 50.000 thiết bị lúc 09:00.

**Mô phỏng** (`assets/retry-sim.py`, Python 3 thuần, chạy `python3 retry-sim.py`; mô hình: mọi client thất bại lúc t = 0; server ngừng `OUTAGE` giây rồi xử lý tối đa `CAPACITY` request mỗi giây; thừa bị từ chối; client thử lại tới khi thành công; độ phân giải 1 giây; không mô hình hoá server sập thêm). Kết quả seed 42:

| Chiến lược | Đỉnh/giây | Thử sau hồi phục | Tổng thử | Xong lúc |
|---|---|---|---|---|
| Cố định 1 s | 10.000 | 55.000 | 255.000 | 29 s |
| Cố định 1 s + lệch ±50% | 9.737 | 53.676 | 250.427 | 30 s |
| Mũ không jitter | 10.000 (t = 31) | 55.000 | 105.000 | 543 s |
| Mũ + full jitter | 847 | 10.000 | 69.483 | 79 s |

Seed 1, 7, 123 cho cùng kết quả ở các chiến lược tất định; full jitter: đỉnh 820, 779, 811; tổng 69.408–69.501. Qua 200 seed (script in ra): đỉnh full jitter nhỏ nhất 745, trung vị 815, lớn nhất 889. Nội dung dùng "≈ 800", "745–889" và "≈ 69.500". Biến thể cho phần "giới hạn": cap = 10 s → full jitter đỉnh 1.986, xong 36 s (mũ không jitter xong 115 s); OUTAGE = 5 s → full jitter đỉnh 2.641 (vượt sức chứa), xong 68 s. Kiểm tay: cố định 10.000 + 9.000 + … + 1.000 = 55.000; tổng = 10.000 (lần đầu) + 19 × 10.000 (t = 1…19) + 55.000 = 255.000; mũ không jitter: sóng ở t = 1, 3, 7, 15 (4 × 10.000) + 10 sóng sau hồi phục 55.000 + 10.000 lần đầu = 105.000; sóng sau hồi phục ở t = 31, 63, 123, 183, …, 543 (31 + 32 = 63; rồi cách nhau 60 giây).

Biến thể bài tập: N = 20.000 → cố định đỉnh 20.000, 210.000 thử sau hồi phục, xong 39 s; mũ không jitter đỉnh 20.000, xong 1.143 s; full jitter đỉnh 1.648 (> sức chứa), 21.718 thử sau hồi phục, xong 83 s. OUTAGE = 60 → mũ không jitter đỉnh 10.000 tại t = 63, xong 603 s; full jitter đỉnh 283, xong 119 s.

Các phép tính khác đã kiểm:

- fig-backoff: 0,1; 0,2; 0,4; 0,8; 1,6; 3,2; 6,4; min(10; 12,8) = 10; tổng 22,7. 0,1 × 2¹⁹ = 52.428,8 giây ≈ 14,6 giờ.
- cp-backoff: 0,5 + 1 + 2 + 4 + 8 + 8 = 23,5.
- Retry budget: 1.000 × 1,1 = 1.100 so với 1.000 × 3 = 3.000.
- cp-amplify: 4⁴ = 256; 200 × 256 = 51.200; 200 × 4 = 800; 200 × 1,1 = 220.
- ex-herd: 10.000 / 900 ≈ 11,1. cp-herd: 50.000 / 2.000 = 25; 50.000 / 600 ≈ 83.
- Bài tập: 0,25 × 2⁷ = 32 > 20; mốc 2 · 6 · 14 · 30 · 62 · 102; 5³ = 125.

## Câu hỏi còn mở

- (Đã giải quyết) Con số 10% và tối đa 3 lần thử mỗi request đã xác nhận ở S3. Biến thể equal/decorrelated jitter đã thêm thành một khối `aside` ngắn.
- Mô hình mô phỏng không cho server sập thêm; có thể thêm tham số "ngưỡng sập" trong phiên bản sau để minh hoạ retry storm đầy đủ.
- Cần thống nhất với bài `cache-failure-modes` về cách trình bày TTL ngẫu nhiên (herd ở cache).
