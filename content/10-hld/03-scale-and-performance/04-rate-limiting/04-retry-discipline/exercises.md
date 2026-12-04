---
lesson: hld/scale-and-performance/rate-limiting/retry-discipline
---

# Bài tập — Phía client: retry thế nào để không gây retry storm

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Backoff mũ với base = 0,2 giây và cap = 5 giây. Khoảng chờ của lần thử lại thứ 6 là:
- A. 6,4 giây · **B. 5 giây** · C. 3,2 giây · D. 12,8 giây

> Đáp án B: 0,2 × 2⁵ = 6,4 vượt cap 5 nên bị chặn ở 5. C là lần thứ 5 (0,2 × 16 = 3,2); A và D quên cap.

**Câu 2** (Mục tiêu 2) — 5.000 client cùng thất bại lúc t = 0, backoff mũ base 2 giây, không jitter. Chúng thử lại lần đầu và lần hai ở những giây nào?
- A. Rải đều trong 0–2 giây · **B. Tất cả ở t = 2 giây, rồi tất cả ở t = 6 giây** · C. Tất cả ở t = 2, rồi tất cả ở t = 4 · D. Tuỳ client

> Đáp án B: chờ 2 rồi 4 giây nên mốc tích luỹ là 2 và 6. C quên cộng dồn; A và D là hành vi của jitter, không phải của backoff thuần.

**Câu 3** (Mục tiêu 2) — Điều nào mô tả đúng tác dụng của full jitter?
- A. Giảm số lần thử của mỗi client · **B. Làm thời điểm thử lại của các client lệch pha, giảm đỉnh tải gộp** · C. Làm khoảng chờ luôn ngắn hơn · D. Thay thế cho exponential backoff

> Đáp án B. Jitter không thay thế backoff mà đi kèm; nó có thể làm một số client chờ lâu hơn (đuôi dài).

**Câu 4** (Mục tiêu 3) — Chuỗi gọi 3 tầng, mỗi tầng thử tối đa 5 lần. Tầng cuối luôn lỗi. Một request gốc gây bao nhiêu lần gọi tầng cuối?
- A. 15 · B. 25 · **C. 125** · D. 5

> Đáp án C: 5³ = 125. A là cộng (5+5+5), sai vì các lần thử *nhân* qua các tầng.

**Câu 5** (Mục tiêu 4) — Cache với 100.000 key có cùng TTL 10 phút, đặt cùng lúc khi khởi động. Đây là hiện tượng nào, và sửa thế nào?
> Gợi ý: thundering herd (hết hạn đồng loạt sau đúng 10 phút làm hàng loạt request đổ xuống database); sửa bằng TTL ngẫu nhiên (ví dụ 10 phút ± 20%).

**Câu 6** (Mục tiêu 5) — Lỗi nào *không* nên retry tự động?
- A. Timeout khi `GET /items/5` · B. `503` kèm `Retry-After` · C. `429` kèm `Retry-After` · **D. `422 Unprocessable Entity` do dữ liệu không hợp lệ**

> Đáp án D: lỗi do request sai, thử lại cho cùng kết quả.

## Thảo luận / tình huống

**Tình huống:** Ứng dụng của bạn có hàng triệu người dùng trên app di động đã phát hành, thư viện HTTP cũ thử lại cố định 2 giây, tối đa 10 lần, và không thể buộc người dùng cập nhật. Server thỉnh thoảng sập ngắn và hồi phục khó. Bạn làm được gì ở phía server? Nêu ít nhất ba biện pháp và cái giá của từng biện pháp.

*Gợi ý cho người giảng:* load shedding rẻ ở cửa nhận để server không bị dìm; rate limiting theo client; `Retry-After` kèm độ lệch ngẫu nhiên theo từng client (client cũ có thể bỏ qua header, nên chỉ giúp với client tôn trọng nó); chặn hoặc giảm ưu tiên phiên bản cũ; thêm dư công suất. Cái giá: từ chối request hợp lệ, độ phức tạp, chi phí hạ tầng. Thảo luận thêm: vì sao không thể giải hoàn toàn từ phía server.

## Thực hành

1. Lập bảng lịch chờ cho backoff mũ với base = 0,25 giây, cap = 20 giây, cho 9 lần thử lại đầu tiên, kèm tổng tích luỹ. Lần thử nào đầu tiên bị chặn ở cap?
2. Tính tay thời điểm các sóng đồng bộ của 2.000 client dùng backoff mũ base 2 giây, cap 40 giây, không jitter, cho 6 lần thử lại đầu tiên. Nếu server hồi phục lúc t = 20 giây, sóng đầu tiên nào chạm server và mang bao nhiêu request?
3. Chạy `assets/retry-sim.py` (Python 3, không cần thư viện). Đổi `N` thành 20.000 và `CAPACITY` giữ 1.000; dự đoán trước đỉnh tải của chiến lược cố định, rồi chạy kiểm tra. Sau đó đổi `OUTAGE` thành 60 giây và ghi lại thay đổi ở chiến lược mũ không jitter. Giải thích.
4. Thiết kế chính sách retry cho một dịch vụ thanh toán gồm ba tầng (app → gateway → service thanh toán → ngân hàng). Chỉ rõ tầng nào retry, backoff, số lần, deadline, retry budget, loại lỗi nào retry, và cách bảo đảm không trừ tiền hai lần.

*Tiêu chí tự chấm:* (a) có dùng đúng công thức và cap; (b) giải thích được vì sao ngẫu nhiên cần thiết, không chỉ backoff; (c) chỉ ra cách chính sách hỏng (khuếch đại, che giấu suy giảm); (d) với thao tác thanh toán, có idempotency key hoặc cách kiểm tra trạng thái.

*Đáp án gợi ý:* Thực hành 1: 0,25 · 0,5 · 1 · 2 · 4 · 8 · 16 · **20** (0,25×128 = 32 bị chặn) · 20; tổng tích luỹ 0,25; 0,75; 1,75; 3,75; 7,75; 15,75; 31,75; 51,75; 71,75; lần thử 8 là lần đầu bị chặn ở cap. Thực hành 2: chờ 2, 4, 8, 16, 32, 40 → mốc t = 2, 6, 14, 30, 62, 102 giây; sóng đầu tiên sau t = 20 là t = 30, mang cả 2.000 request. Thực hành 3: với N = 20.000, chiến lược cố định có đỉnh 20.000/giây tại t = 20 (gấp 20 lần sức chứa), 210.000 lần thử sau hồi phục, xong lúc 39 giây; mũ không jitter vẫn đỉnh 20.000 và xong lúc 1.143 giây (≈ 19 phút); full jitter có đỉnh ≈ 1.650/giây — **vẫn vượt** sức chứa 1.000, nên một số client bị từ chối và thử lại (≈ 21.700 lần thử sau hồi phục): jitter làm mịn nhưng không thay thế được việc có đủ sức chứa hoặc load shedding. Đặt lại N = 10.000 rồi đổi OUTAGE = 60 giây: mũ không jitter có sóng đầu tiên sau hồi phục ở t = 63 và xong lúc 603 giây (63 + 9 sóng cách nhau 60 giây); full jitter đỉnh ≈ 283/giây và xong lúc 119 giây vì client đã ở các khoảng chờ dài hơn. (Nếu giữ cả N = 20.000 và OUTAGE = 60: mũ không jitter xong lúc 1.203 giây, đỉnh 20.000; full jitter đỉnh ≈ 572/giây, xong lúc 119 giây.) Số liệu từ `assets/retry-sim.py` với seed 42; full jitter dao động nhẹ theo seed.
