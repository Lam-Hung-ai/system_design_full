---
lesson: intro/learning-roadmap/roadmap-and-mindset
---

# Bài tập — Lộ trình học & tư duy đúng khi học System Design

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Trong năm mức ưu tiên, chủ đề nào thuộc mức **bắt buộc** (mức 1) của HLD?
- A. Consensus · B. Saga · **C. Networking và SQL** · D. Disaster Recovery

> Đáp án C. A và D thuộc mức chuyên sâu (5); B thuộc mức nâng cao (4).

**Câu 2** (Mục tiêu 1) — Vì sao nên học API Design và Scalability trước Messaging?
> Gợi ý: Chủ đề ở mức cao dùng chủ đề ở mức thấp; Messaging cần hiểu hợp đồng giữa các dịch vụ (API) và vì sao cần mở rộng (Scalability). Nhảy thẳng sẽ vấp ở các mũi tên đi vào (xem hình phụ thuộc).

**Câu 3** (Mục tiêu 2) — Bạn có 2 giờ/ngày trong 4 tháng (120 ngày). Tổng số giờ là bao nhiêu và chia đều cho 12 chủ đề thì mỗi chủ đề được bao nhiêu giờ?
- A. 120 giờ, 10 giờ/chủ đề · B. 240 giờ, 10 giờ/chủ đề · **C. 240 giờ, 20 giờ/chủ đề** · D. 480 giờ, 40 giờ/chủ đề

> Đáp án C: `120 × 2 = 240`; `240 ÷ 12 = 20`. A quên nhân 2 giờ; B nhân đúng nhưng chia sai; D nhầm số ngày.

**Câu 4** (Mục tiêu 3) — Bốn câu hỏi của thẻ là gì? Viết lại bằng lời của bạn.
> Gợi ý: (1) Tại sao cần nó? (2) Khi nào dùng, khi nào không? (3) Nếu nó hỏng thì sao? (4) Đánh đổi là gì?

**Câu 5** (Mục tiêu 3) — Ghi chú nào sau đây trả lời tốt nhất câu "khi nào **không** nên dùng bộ nhớ đệm"?
- A. "Bộ nhớ đệm là kho key-value trong RAM." · B. "Redis nhanh hơn database." · **C. "Không nên khi dữ liệu luôn phải tuyệt đối mới, hoặc mỗi lần đọc một khác nên hiếm khi trúng."** · D. "Luôn nên dùng khi tải cao."

> Đáp án C. A là định nghĩa, B là một ưu điểm, D khẳng định tuyệt đối mà không nêu điều kiện.

**Câu 6** (Mục tiêu 4) — Đúng hay sai: "Đọc nhiều bài là cách chắc chắn nhất để hiểu." Giải thích.
> Gợi ý: Sai. Đọc nhiều dễ tạo cảm giác hiểu mà chưa kiểm chứng; cần trả lời checkpoint không nhìn đáp án, điền thẻ bằng lời của mình và áp vào bài toán thực hành.

## Thảo luận / tình huống

**Tình huống 1.** Một đồng nghiệp bảo: "Tôi sẽ học Kafka trước vì tuần sau dự án cần dùng." Bạn có đồng ý không? Bạn khuyên họ làm gì để tránh hổng nền?

*Gợi ý cho người giảng:* đồng ý học theo nhu cầu (có lý do thực), nhưng khuyên ghi lại những chỗ không hiểu và lấp đúng chủ đề nền (mạng, API, scalability); điền thẻ bốn câu hỏi cho Kafka trong dự án của họ (vì sao cần, khi nào không cần, hỏng thì sao). Đây là thực hành của ý "phá thứ tự khi công việc cần, nhưng lấp nền song song".

**Tình huống 2.** Bạn có hai tháng để chuẩn bị phỏng vấn thiết kế hệ thống. Bạn bỏ chủ đề nào, giữ chủ đề nào, và dùng bốn câu hỏi thế nào để biết mình đã sẵn sàng?

*Gợi ý cho người giảng:* giữ nền (mức 1–2), ước tính tải, bài toán thực hành và luyện phỏng vấn; bỏ chuyên sâu mức 5. Dùng bốn câu hỏi như bài kiểm tra: nếu với mỗi thành phần trong bản thiết kế bạn đều nói được vì sao cần, khi nào không cần, hỏng thì sao, đánh đổi gì, thì sẵn sàng; chỗ nào nói không ra là chỗ cần học thêm.

## Thực hành

Lập kế hoạch học của chính bạn, tối đa 30 phút:

1. Ghi quỹ thời gian thật: giờ mỗi ngày × số ngày. Tính tổng giờ.
2. Từ năm mức ưu tiên, chọn **12–15 chủ đề** hợp mục tiêu của bạn (phỏng vấn, công việc hay kiến trúc), chia quỹ giờ cho chúng, và ghi tháng dự kiến cho từng mức.
3. Chọn *một* công nghệ bạn đã dùng (vd Redis, Docker, PostgreSQL) và điền thẻ bốn câu hỏi cho nó trong một hệ thống cụ thể của bạn. Với mỗi ô, viết ít nhất một câu có *lý do hoặc hậu quả*, không chỉ định nghĩa.
4. Đánh dấu ô nào bạn trả lời yếu nhất; đó là việc học đầu tiên của bạn.

**Tiêu chí tự chấm:** (a) tổng giờ và giờ mỗi chủ đề tính đúng, có đơn vị; (b) kế hoạch có phần nền (mức 1–2) trước phần cao và có chọn lọc; (c) mỗi ô của thẻ có lý do hoặc hậu quả cụ thể, gắn với một hệ thống thật; (d) bạn chỉ ra được ô yếu nhất và việc học tiếp theo.
