---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Storyline — Cache patterns: ai nạp và ai ghi cache?

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây). Điền hết bảng và các mục dưới đây thì nâng status lên outlined.

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Đổi giá lúc 10:00 mà 10:05 khách vẫn thấy giá cũ | cache có thể sai | — | cache là gì |
| 2 | problem | Ba cách ngây thơ đều hỏng; câu hỏi thật là "ai chịu trách nhiệm" | trách nhiệm đồng bộ | — | — |
| 3 | analogy | Cache = sổ trên bàn, DB = tủ hồ sơ | phân công việc chép sổ | — | — |
| 4 | terms | Bảy thuật ngữ nền dùng suốt bài | — | — | — |
| 5 | figure | Năm pattern = hai câu hỏi (đọc, ghi) | bản đồ pattern | fig-map (bảng) | terms |
| 6 | figure | Cache-Aside đọc: ứng dụng tự điều phối | miss → app nạp | fig-aside-read | beat 5 |
| 7 | example | Một request đi qua với số cụ thể | hit nhanh, miss chậm | ex-trace | fig-aside-read |
| 8 | interactive | Kéo hit ratio, xem độ trễ và tải DB đổi | hit ratio quyết định | calc-hit-ratio | ex-trace |
| 9 | checkpoint | Tính độ trễ trung bình và tải DB | — | — | beat 7–8 |
| 10 | figure | Cache-Aside ghi: hai writer đua nhau nếu SET | race condition | fig-aside-race | fig-aside-read |
| 11 | steps | Cách an toàn: ghi DB rồi xoá key | xoá thay vì cập nhật | — | fig-aside-race |
| 12 | checkpoint | Vì sao xoá an toàn hơn SET | — | — | beat 10–11 |
| 13 | figure | Read-Through: lớp cache tự nạp | ai nạp khác nhau | fig-read-through | fig-aside-read |
| 14 | figure | Write-Through: ghi đồng bộ qua cache | ghi chậm đổi tươi | fig-write-through | beat 13 |
| 15 | figure | Write-Around và Write-Behind | bỏ qua cache / hoãn ghi DB | fig-write-around, fig-write-behind | beat 14 |
| 16 | compare | So sánh 5 pattern trên 5 tiêu chí | — | bảng | beat 6–15 |
| 17 | decision | Hỏi theo thứ tự để chọn pattern | — | bảng quyết định | beat 16 |
| 18 | failure | Cache chết thì mỗi pattern hỏng kiểu nào | DB phải tự đứng vững | bảng | beat 16 |
| 19 | example | Áp vào trang sản phẩm: mỗi loại dữ liệu một pattern | — | bảng | beat 17 |
| 20 | checkpoint | Chọn pattern cho kịch bản mới | — | — | beat 17–19 |
| 21 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 22 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng sự cố "giá cũ" để học viên *cảm thấy* cache sai gây thiệt hại thật, rồi chặn ba lời giải ngây thơ để câu hỏi "ai chịu trách nhiệm?" hiện ra. Sổ-và-tủ-hồ-sơ cho trực giác trước khi có tên pattern. Đi sâu Cache-Aside (beat 6–12) vì nó là mặc định và có bẫy race lớn nhất; số cụ thể (beat 7–9) để hit ratio thành thứ *sờ được*. Bốn pattern còn lại theo cùng một khuôn bố cục để so sánh bằng mắt, rồi gom thành công cụ ra quyết định (16–17). Beat 18 giữ tư duy "nếu hỏng thì sao"; beat 19 quay về ví dụ ban đầu để khép vòng.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-map | table | Năm pattern chỉ là các câu trả lời cho hai câu hỏi đọc và ghi | bảng markdown | Bảng hai nhóm: đọc có hai pattern, ghi có ba pattern |
| fig-aside-read | sequence | Ứng dụng là bên điều phối: hit trả ngay, miss thì app đọc DB rồi nạp cache | mermaid sequence | Ứng dụng hỏi cache; nếu miss thì hỏi DB và ghi lại vào cache |
| fig-aside-race | sequence | Hai writer đồng thời: SET đảo thứ tự làm cache giữ giá cũ | mermaid sequence | Hai người ghi DB rồi ghi cache theo thứ tự ngược nhau, cache còn giá cũ |
| fig-read-through | sequence | Lớp cache tự nạp từ DB khi miss | mermaid sequence | Ứng dụng chỉ nói chuyện với cache; cache tự đọc DB khi miss |
| fig-write-through | sequence | Ghi chỉ xong khi cả cache và DB đã ghi | mermaid sequence | Ghi đi qua cache xuống DB, rồi mới trả về |
| fig-write-around | sequence | Ghi bỏ qua cache, đi thẳng vào DB | mermaid sequence | Ứng dụng ghi vào DB, cache không bị đụng tới |
| fig-write-behind | sequence | Trả về ngay sau khi ghi cache; DB được cập nhật sau theo lô | mermaid sequence | Ghi vào cache, trả về ngay, sau đó cache ghi xuống DB |
