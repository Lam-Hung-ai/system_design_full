---
lesson: intro/design-process/design-framework
---

# Storyline — Quy trình phân tích & thiết kế một hệ thống

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | An vẽ 12 hộp trong 10 phút; Bình hỏi năm câu rồi tính ra 116 request/giây — không ai chỉ ra được con số nào buộc phải có Kafka | thiết kế cần cơ sở | — | bài System Design là gì |
| 2 | problem | Vẽ ngay, chọn công nghệ trước, hỏi mãi không chốt: ba cách hỏng ba kiểu | cần một thứ tự | — | — |
| 3 | analogy | Xây nhà: hỏi gia đình → đo đất → mặt bằng → điện nước → bão → ngân sách | năm pha | — | — |
| 4 | terms | Năm thuật ngữ nền: yêu cầu chức năng, phi chức năng, capacity estimation, RPS, cao điểm | — | — | — |
| 5 | figure | Bản đồ tám bước: câu hỏi, đầu ra, hậu quả nếu bỏ qua | xương sống tám bước | fig-eight-steps (bảng) | terms |
| 6 | requirements | Bước 1 áp lên rút gọn link: chức năng, phi chức năng đo được, ngoài phạm vi | yêu cầu đo được | khối requirements | fig-eight-steps |
| 7 | checkpoint | Phân loại và đo hoá yêu cầu | — | — | beat 6 |
| 8 | example | Bước 2: từ 1 triệu người dùng ra 116 RPS, 350 RPS đỉnh, 10 GB/ngày, 91 GB sau 5 năm | ước tính = nhân chia có đơn vị | ex-estimate | terms |
| 9 | interactive | Đổi giả định, xem RPS và dung lượng đổi | bậc độ lớn quyết định thiết kế | calc-load | ex-estimate |
| 10 | checkpoint | Tự tính một phép ước tính khác | — | — | beat 8–9 |
| 11 | steps | Bước 3–4: API và dữ liệu của rút gọn link (có mã lỗi, có khoá truy cập) | hợp đồng và hình dạng dữ liệu | — | beat 6, 8 |
| 12 | figure | Bước 5: kiến trúc v0 — một máy chủ + một database đủ cho 350 RPS | bắt đầu từ đơn giản | fig-v0 | beat 8, 11 |
| 13 | steps | Bước 6: chọn chỗ khó nhất để đào sâu (sinh mã ngắn không trùng) | chi tiết ở chỗ khó | — | fig-v0 |
| 14 | figure | Bước 7: tải ×10 và một thành phần chết; v1 cùng bố cục thêm thành phần | áp lực sinh thành phần | fig-v1 | fig-v0 |
| 15 | tradeoff | Bước 8: thêm bộ nhớ đệm được gì, mất gì | cái giá của mỗi thành phần | — | fig-v1 |
| 16 | checkpoint | Tìm điểm nghẽn và SPOF của v0; nêu giá của một thành phần thêm | — | — | beat 12–15 |
| 17 | figure | Quy trình HLD 10 bước có mũi tên quay ngược | quy trình là vòng lặp | fig-loop | beat 5–15 |
| 18 | figure | 8/10/12 bước ánh xạ lên năm pha | ba biến thể, một xương sống | fig-phases (bảng) | fig-loop |
| 19 | aside | Mười câu hỏi tự kiểm sau một bài HLD và năm năng lực cốt lõi | — | — | beat 17–18 |
| 20 | failure | Bốn cách quy trình hỏng và cách giảm thiểu | — | — | toàn bài |
| 21 | decision | Chọn độ sâu theo độ rủi ro và độ khó đảo ngược | — | bảng quyết định | beat 20 |
| 22 | checkpoint | Phát hiện ở bước 7 rằng số đo không khớp yêu cầu: làm gì? | — | — | beat 17 |
| 23 | checkpoint | Ánh xạ bước LLD lên năm pha | — | — | beat 18 |
| 24 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 25 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng cuộc đối đầu An–Bình để học viên thấy ngay: sơ đồ đẹp nhưng không có cơ sở là thứ ta muốn tránh (1–2). Ví dụ xây nhà (3) cho trực giác về trình tự, rồi bản đồ tám bước (5) đưa toàn cảnh *một lần*, sau đó đi sâu từng cụm theo cùng ví dụ rút gọn link (6–16) — nhờ có một ví dụ xuyên suốt, mỗi bước chỉ thêm một ý mới và học viên thấy đầu ra của bước trước chính là đầu vào của bước sau (yêu cầu → con số → API và dữ liệu → v0 → áp lực → v1). Hai hình v0 và v1 cùng bố cục để nhìn bằng mắt cái gì được thêm vào. Chỗ dễ lạc là phần ước tính (8–10): giữ phép tính từng bước, có đơn vị, và nhắc mục đích là bậc độ lớn. Sau khi học viên đã đi hết một vòng, hình vòng lặp (17) và bảng ánh xạ (18) mới khái quát hoá sang HLD 10 bước và LLD 12 bước, vì đến lúc đó họ có chỗ để gắn. Cuối bài là tư duy "khi nào dừng" (20–22) để quy trình không thành thủ tục máy móc.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-eight-steps | table | Mỗi bước có một câu hỏi, một đầu ra, và hậu quả nếu bỏ qua | bảng 8 dòng × 4 cột | Bảng tám bước từ phân tích yêu cầu đến phân tích đánh đổi, kèm câu hỏi, đầu ra và hậu quả khi bỏ qua |
| fig-v0 | architecture | Một máy chủ + một database đủ cho tải đo được lúc đầu | mermaid flowchart LR, 3 nút | Người dùng với 350 RPS đỉnh gọi một máy chủ ứng dụng, máy chủ ghi và đọc một database |
| fig-v1 | architecture | Thành phần mới chỉ xuất hiện khi tải ×10; cùng bố cục với v0 | mermaid flowchart LR, 8 nút | Người dùng 3.500 RPS đi qua bộ chia tải tới hai máy chủ ứng dụng; hai máy chủ dùng chung một bộ nhớ đệm và một database chính; database chính có một bản sao |
| fig-loop | flow | Quy trình HLD có vòng lặp: số đo hoặc đánh đổi có thể buộc quay lại các bước đầu | mermaid flowchart TD, 10 nút + 3 mũi tên ngược | Mười bước HLD nối tiếp; từ bước mở rộng có hai mũi tên nét đứt quay về ước tính và về kiến trúc, từ đánh đổi có mũi tên nét đứt quay về yêu cầu |
| fig-phases | table | Ba quy trình khác độ dài nhưng cùng năm pha | bảng 5 dòng × 3 cột | Bảng ánh xạ năm pha (hiểu, đo, định hình, thử dưới áp lực, cân nhắc và chốt) sang quy trình 8, 10 và 12 bước |
