---
lesson: hld/scale-and-performance/rate-limiting/limit-algorithms
---

# Bài tập — Thuật toán rate limiting: bucket và window

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Token bucket có B = 8, r = 4 token/giây, xô đầy lúc t = 0. Số request tối đa qua được trong 3 giây đầu (tính cả t = 3 s) là bao nhiêu?
- A. 12 · **B. 20** · C. 8 · D. 24

> Đáp án B: B + r×T = 8 + 4×3 = 20. A là r×T (quên xô đầy); C chỉ tính xô ban đầu; D nhân nhầm B với T.

**Câu 2** (Mục tiêu 2) — Fixed window limit 100/phút. Điều nào đúng?
- A. Không bao giờ có quá 100 request trong bất kỳ 60 giây nào · **B. Có thể có tới 200 request trong 60 giây trải qua ranh giới cửa sổ** · C. Chỉ chặn đúng nếu dùng đồng hồ UTC · D. Chỉ sai khi có nhiều server

> Đáp án B. A đúng cho sliding log, không đúng cho fixed window; C, D không liên quan đến lỗi ranh giới (lỗi này có ngay cả với một server).

**Câu 3** (Mục tiêu 3) — Sliding window counter tính ước lượng bằng:
- A. đếm_hiện_tại + đếm_trước · **B. đếm_trước × (1 − f) + đếm_hiện_tại** · C. đếm_trước × f + đếm_hiện_tại · D. max(đếm_trước, đếm_hiện_tại)

> Đáp án B, với f là phần cửa sổ hiện tại đã trôi qua. Đầu cửa sổ (f gần 0) cửa sổ trước còn gần trọn vẹn trong khung trượt; cuối cửa sổ (f gần 1) nó gần như ra khỏi khung. C đảo ngược trọng số.

**Câu 4** (Mục tiêu 4) — Thuật toán nào có độ trễ thêm đáng kể cho request *được chấp nhận*?
- A. Token Bucket · **B. Leaky Bucket (hàng đợi)** · C. Fixed Window · D. Sliding Log

> Đáp án B: request nằm trong hàng đợi tối đa B/r giây. Các thuật toán còn lại quyết định ngay.

**Câu 5** (Mục tiêu 4) — Tại sao sliding window log hiếm khi dùng cho limit 10.000 request/giờ với hàng triệu key?
> Gợi ý: bộ nhớ trong trường hợp xấu nhất tỉ lệ với `limit × số key`; 10.000 × 1.000.000 × 8 byte = 80 GB (chưa tính chi phí cấu trúc dữ liệu).

## Thảo luận / tình huống

**Tình huống:** Đội của bạn dùng token bucket với B = 500, r = 10/giây cho API công khai để "cho phép burst". Một ngày, backend bị quá tải ngắn lúc 200 client đồng thời kết nối lại sau sự cố mạng. Giới hạn có hoạt động không? Chỉnh thế nào?

*Gợi ý cho người giảng:* mỗi client có xô riêng đang đầy 500 token; 200 client × 500 = 100.000 request có thể qua cùng lúc dù mỗi client "đúng limit". Limit theo key không bảo vệ tổng tải. Hướng xử lý: giảm B theo sức chịu burst của backend, thêm giới hạn tổng/theo dịch vụ ở tầng sau (bài `limiter-in-practice`, `overload-protection`).

## Thực hành

1. Chạy tay token bucket với B = 3, r = 0,5 token/giây (một token mỗi 2 giây), xô đầy lúc t = 0, với các request đến lúc t = 0 (4 request), t = 1, t = 2, t = 7, t = 8. Lập bảng giống ví dụ `ex-token-trace` và ghi request nào qua/từ chối.
2. Một fixed window limit 30/phút, client gửi 30 request lúc 12:00:59 và 30 request lúc 12:01:00. Chuyển sang sliding window counter (cùng limit): ước lượng ở request thứ 1 của 12:01:00 là bao nhiêu (giả sử cửa sổ trước 12:00 có 30 request, cửa sổ hiện tại tính đến lúc đó có 0)? Từ request nào bắt đầu bị từ chối?
3. Cho ba kịch bản — (a) giới hạn lượt gọi API bản đồ trả phí 1 triệu lượt/tháng; (b) bảo vệ endpoint đặt lại mật khẩu; (c) bảo vệ API công khai có 5 triệu key hoạt động — chọn thuật toán và bảo vệ lựa chọn bằng đánh đổi (tối đa 5 dòng mỗi kịch bản).

*Tiêu chí tự chấm:* (a) nêu rõ hệ thống phía sau chịu burst thế nào; (b) chọn thuật toán khớp; (c) nêu ít nhất một cách thuật toán đó hỏng; (d) với kịch bản (b), nhận ra rằng fixed window cho lọt 2× ở biên là rủi ro bảo mật.

*Đáp án gợi ý thực hành 1:* t=0: 3 qua, 1 từ chối (token 0); t=1: token 0,5 → từ chối; t=2: token 1,0 → qua; t=7: token min(3, 0 + 5×0,5) = 2,5 → qua (còn 1,5); t=8: 1,5 + 0,5 = 2,0 → qua. Thực hành 2: ước lượng = 30 × (1 − 0) + 0 = 30; 30 + 1 = 31 > 30, nên request đầu tiên của 12:01:00 đã bị từ chối (f = 0 tại giây đầu cửa sổ).
