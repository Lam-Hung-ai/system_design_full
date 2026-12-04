---
lesson: intro/learning-roadmap/roadmap-and-mindset
---

# Storyline — Lộ trình học & tư duy đúng khi học System Design

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Chi học 270 giờ, kể được tên công nghệ mà không trả lời được "vì sao cần Redis, Redis chết thì sao" | biết tên ≠ hiểu | — | bài trước |
| 2 | problem | Học theo độ hot, học hết danh sách, học thuộc: hỏng ở thứ tự, độ sâu, khả năng áp dụng | ba kiểu hỏng khi học | — | — |
| 3 | analogy | Công thức 60 món so với kỹ thuật nấu ăn | công nghệ = công thức, bốn câu hỏi = kỹ thuật | — | — |
| 4 | terms | Ba thuật ngữ: mức ưu tiên, thẻ bốn câu hỏi, bài toán thực hành | — | — | — |
| 5 | figure | Năm mức ưu tiên cho HLD và LLD | thứ tự học | fig-levels (bảng) | terms |
| 6 | figure | Chuỗi phụ thuộc thật trong khoá học: Distributed Patterns cần Messaging, Architecture Styles, Consensus, truy ngược xuống mức 1 | vì sao có thứ tự | fig-deps (mermaid) | fig-levels |
| 7 | checkpoint | Sắp thứ tự học và giải thích bằng phụ thuộc | — | — | beat 5–6 |
| 8 | example | Quỹ thời gian: 180 ngày × 1,5 giờ = 270 giờ; 270 ÷ 60 = 4,5 giờ/công nghệ | số giờ giới hạn buộc phải chọn | ex-budget | beat 2 |
| 9 | figure | Lộ trình sáu tháng gợi ý, mỗi tháng 45 giờ | một lộ trình mẫu | fig-plan (bảng) | ex-budget, fig-levels |
| 10 | decision | Chọn trọng tâm theo mục tiêu (phỏng vấn, công việc, kiến trúc) | cá nhân hoá lộ trình | bảng quyết định | fig-plan |
| 11 | checkpoint | Tính lại lộ trình khi chỉ có 1 giờ/ngày | — | — | beat 8–10 |
| 12 | concept | Thẻ bốn câu hỏi: tại sao cần, khi nào dùng/không, hỏng thì sao, đánh đổi | bốn câu hỏi | — | beat 1–3 |
| 13 | figure | Thẻ điền sẵn cho Redis trong dịch vụ rút gọn link | cách điền thẻ | fig-card (bảng) | concept |
| 14 | steps | Vòng học: đọc, trả lời không nhìn đáp án, điền thẻ, làm bài toán, quay lại | tự kiểm tra | — | fig-card |
| 15 | checkpoint | Bắt lỗi: một đoạn ghi chú về message queue thiếu những câu hỏi nào | — | — | beat 12–14 |
| 16 | compare | Năm năng lực cốt lõi của HLD và LLD (đích đến) | đích của khoá | bảng | beat 5 |
| 17 | aside | Tài liệu đọc thêm (sách và nguồn miễn phí) | — | — | — |
| 18 | tradeoff | Theo thứ tự mặc định hay theo nhu cầu công việc; rộng hay sâu | — | — | beat 9–10 |
| 19 | failure | Bốn kiểu hỏng khi học và cách giảm thiểu | — | bảng | beat 18 |
| 20 | checkpoint | So sánh hai cách học Redis | — | — | beat 12–19 |
| 21 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 22 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng Chi vì nỗi đau *quen thuộc*: nhớ tên mà không giải thích được (1–2). Ví dụ nấu ăn (3) cho trực giác "công thức so với kỹ thuật", và ngay sau đó ta trả lời hai câu hỏi tách bạch: *học theo thứ tự nào* (5–11) và *học mỗi thứ bằng câu hỏi nào* (12–15). Hai nửa này độc lập nên giữ mỗi nửa gọn, kết thúc mỗi nửa bằng một checkpoint. Chỗ dễ lạc là bảng mức ưu tiên dài (5); ta không để học viên đọc bảng mà cho chuỗi phụ thuộc thật của khoá học (6) để thấy *vì sao* thứ tự như vậy. Số giờ cụ thể (8) làm câu "phải chọn lọc" trở nên sờ được. Phần tư duy dùng lại ví dụ Redis của rút gọn link để khép vòng với bài trước. Cuối bài (16–19) nói về đích, tài liệu và những cách học hỏng để học viên mang đi một kế hoạch thực tế.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-levels | table | Có năm mức ưu tiên, từ bắt buộc đến chuyên sâu, cho cả HLD và LLD | bảng 5 dòng × 3 cột | Bảng năm mức (bắt buộc, rất quan trọng, trung cấp, nâng cao, chuyên sâu) và các chủ đề của HLD và LLD ở mỗi mức |
| fig-deps | graph | Chủ đề cao dùng chủ đề nền: Distributed Patterns phụ thuộc Messaging, Architecture Styles, Consensus, rồi tới Scalability, API Design, Fundamentals | mermaid flowchart LR, ~9 nút | Sơ đồ mũi tên: Fundamentals dẫn tới Scalability; API Design và Scalability dẫn tới Messaging và Architecture Styles; Messaging, Architecture Styles và Consensus dẫn tới Distributed Patterns |
| fig-plan | table | Một lộ trình sáu tháng mỗi tháng 45 giờ, đi từ nền đến chọn lọc | bảng 6 dòng × 4 cột | Bảng sáu tháng, mỗi tháng có số giờ, mức ưu tiên, chủ đề chính và việc kiểm tra |
| fig-card | table | Thẻ bốn câu hỏi điền cho một công nghệ cụ thể (Redis) | bảng 4 dòng × 2 cột | Bảng bốn câu hỏi và câu trả lời cho Redis dùng làm bộ nhớ đệm trong dịch vụ rút gọn link |
