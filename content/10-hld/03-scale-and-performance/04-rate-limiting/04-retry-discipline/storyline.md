---
lesson: hld/scale-and-performance/rate-limiting/retry-discipline
---

# Storyline — Phía client: retry thế nào để không gây retry storm

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra.

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | 10.000 app thử lại mỗi giây đồng bộ; server vừa dậy bị 10.000 request/giây | thử lại có thể giết server | — | bài limiter-in-practice |
| 2 | problem | Bốn cách ngây thơ: không retry, ngay lập tức, cố định, mũ không jitter | câu hỏi: chờ bao lâu và tránh đồng bộ | — | — |
| 3 | analogy | Tổng đài bận: chờ lâu dần và chọn giờ ngẫu nhiên | chờ lâu dần + ngẫu nhiên | — | — |
| 4 | terms | Năm thuật ngữ nền | — | — | — |
| 5 | figure | Lịch backoff mũ có cap: 0,1 → 10 giây, tổng 22,7 giây | công thức min(cap, base × 2^k) | fig-backoff (bảng) | terms |
| 6 | example | Chạy tay: lịch và tải của một client giảm dần | tải của mỗi client giảm | ex-backoff | fig-backoff |
| 7 | checkpoint | Tính lịch chờ và tổng với base 0,5 s, cap 8 s | — | — | beat 5–6 |
| 8 | example | Vì sao backoff không jitter vẫn đồng bộ: mọi client thử lại ở 1, 3, 7, 15, 31 giây | đồng bộ | ex-sync | ex-backoff |
| 9 | concept | Jitter: khoảng chờ ngẫu nhiên trong [0, min(cap, base×2^k)] | full jitter | — | fig-sim |
| 10 | figure | Kết quả mô phỏng 3 chiến lược: đỉnh, tổng lần thử, thời điểm xong | số liệu so sánh | fig-sim (bảng) | concept |
| 11 | example | Đọc kết quả, nêu giả định và cái giá (đuôi dài) | đánh đổi của jitter | ex-sim | fig-sim |
| 12 | checkpoint | Vì sao backoff không jitter vẫn đồng bộ; jitter làm gì | — | — | beat 8–11 |
| 13 | figure | Vòng phản hồi dương: lỗi → retry → thêm tải → thêm lỗi | retry storm | fig-loop | concept |
| 14 | figure | Retry ở nhiều tầng khuếch đại 1 → 3 → 9 → 27 | khuếch đại k^n | fig-amplify | fig-loop |
| 15 | steps | Chặn khuếch đại: retry một tầng, retry budget, giới hạn lần | retry budget | — | fig-amplify |
| 16 | checkpoint | Tính khuếch đại 4 tầng × 4 lần và cách chặn | — | — | beat 13–15 |
| 17 | example | Thundering herd: đồng bộ lúc 00:00 → thêm độ lệch ngẫu nhiên | herd vs storm | ex-herd | beat 13 |
| 18 | checkpoint | Herd 50.000 thiết bị lúc 09:00 | — | — | beat 17 |
| 19 | steps | Quy tắc retry đúng và pseudo-code | quy tắc tổng hợp | — | beat 5–17 |
| 20 | decision | Lỗi nào retry, thao tác nào an toàn | idempotent | bảng quyết định | beat 19 |
| 21 | tradeoff | Giá của backoff + jitter | — | — | beat 11 |
| 22 | failure | Retry che giấu suy giảm, client cũ, retry hết lượt | — | bảng | beat 19–21 |
| 23 | checkpoint | Phân loại bốn tình huống retry | — | — | beat 20 |
| 24 | interactive | Mô phỏng chiến lược retry | — | sim-retry | fig-sim |
| 25 | pitfall | Bốn hiểu lầm | — | — | toàn bài |
| 26 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng sự cố "server vừa dậy bị dìm" (bắt cảm giác retry có thể phản tác dụng), rồi thang bốn cách ngây thơ dựng sẵn các từ khoá cần tìm (ngay lập tức, cố định, mũ, jitter). Bài đi từ *backoff* (một client lịch sự) đến *đồng bộ* (nhiều client lịch sự vẫn tạo sóng) rồi *jitter* (phá đồng bộ); hình trung tâm là bảng mô phỏng bốn chiến lược với số liệu thật từ `assets/retry-sim.py`. Sau đó mở rộng sang *retry storm* (vòng phản hồi, khuếch đại nhiều tầng) và *thundering herd* (đồng bộ vì sự kiện chung), tách hai khái niệm dễ lẫn. Cuối bài gom thành quy tắc và pseudo-code; failure/tradeoff nói thẳng cái giá (đuôi dài hơn, che giấu suy giảm).

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-backoff | table | Backoff mũ có cap làm khoảng chờ tăng 0,1 → 10 giây và dừng ở cap | bảng lần thử, khoảng chờ, tổng | Bảng tám lần thử với khoảng chờ tăng gấp đôi rồi dừng ở 10 giây, tổng 22,7 giây |
| fig-sim | table | Bốn chiến lược với cùng 10.000 client: đỉnh 10.000, 9.737, 10.000 và khoảng 800 request/giây (chỉ full jitter trên khoảng rộng hạ được đỉnh) | bảng kết quả mô phỏng | Bảng bốn chiến lược với đỉnh request mỗi giây, số lần thử và thời điểm xong |
| fig-loop | flow | Retry là vòng phản hồi dương: tải thêm gây lỗi thêm gây retry thêm | mermaid flowchart | Ba bước nối thành vòng: server quá tải, client thử lại, tải tăng thêm, quay lại quá tải |
| fig-amplify | architecture | Retry ở mỗi tầng nhân tải: 1 → 3 → 9 → 27 | mermaid flowchart | Client, gateway, service, database nối tiếp, mỗi mũi tên ghi hệ số nhân 3 |
