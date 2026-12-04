---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Storyline — Cache patterns: ai nạp và ai ghi cache?

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây). Bản này đã cập nhật sau hai vòng cold read: scenario có hai writer ở hai server, đường ghi có số, checkpoint phủ cả năm mục tiêu; vòng 2 rút còn ~4.000 từ (bỏ widget hit ratio và khối pitfall vì trùng bài `caching-fundamentals`, và bảng race luồng đọc vì bài 03 là chủ).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Hai writer ở hai server đổi giá lúc 10:00 (server của job bận); 10:05 khách vẫn thấy giá cũ dù TTL 1 giờ chưa hết | cache có thể sai | — | cache là gì |
| 2 | problem | Ba cách ngây thơ đều hỏng; hai câu hỏi thật: ai nạp khi đọc, ai cập nhật và theo thứ tự nào khi ghi | trách nhiệm đồng bộ | — | — |
| 3 | analogy | Cache = sổ trên bàn, DB = tủ hồ sơ; chỗ sai: sổ dùng chung nhiều người | phân công việc chép sổ | — | — |
| 4 | terms | Bốn thuật ngữ mới (source of truth, invalidate, GET/SET/DEL, race condition); không định nghĩa lại hit/miss/TTL/stale | — | — | bài 01 |
| 5 | figure | Pattern = hai câu hỏi (đọc, ghi); "ghi rồi xoá key" là nửa ghi của Cache-Aside | bản đồ pattern | fig-map (bảng) | terms |
| 6 | figure | Cache-Aside đọc: ứng dụng tự điều phối | miss → app nạp | fig-aside-read | beat 5 |
| 7 | example | Một request đi qua với số cụ thể; miss đủ đường 22 ms (bài 01 nói gọn 21 ms) | hit nhanh, miss chậm | ex-trace | fig-aside-read |
| 8 | checkpoint | Tính độ trễ trung bình ở hit ratio 95% và độ trễ ghi Write-Through | — | — | beat 7 |
| 9 | figure | Cache-Aside ghi: hai writer đua nhau nếu SET (job bị khựng) | race condition | fig-aside-race | fig-aside-read |
| 10 | steps | Ghi DB rồi xoá key; vì sao xoá (không phụ thuộc thứ tự, lặp lại vô hại); vì sao DB trước; đoạn nối: race ở luồng đọc, TTL là lưới an toàn, delayed double delete, replica lag → bài 03 | xoá thay vì cập nhật | — | fig-aside-race |
| 11 | example | Xoá cũng có giá: 44 request miss cùng lúc trên key nóng → single-flight ở bài 04 | burst miss | ex-delete-cost | beat 10 |
| 12 | checkpoint | Vì sao xoá an toàn hơn SET; xoá trước ghi sau thì sao | — | — | beat 9–11 |
| 13 | figure | Read-Through: lớp cache tự nạp qua loader | ai nạp khác nhau | fig-read-through | fig-aside-read |
| 14 | figure | Write-Through: ghi đồng bộ; lớp cache là gì; khác "ghi DB rồi SET" ở đâu; ba giới hạn | ghi chậm đổi tươi | fig-write-through | beat 13 |
| 15 | figure | Write-Around (văn xuôi) và Write-Behind (hình, có Note mất ghi) | bỏ qua cache / hoãn ghi DB | fig-write-behind | beat 14 |
| 16 | example | Phía ghi có số: 21 / 21 / 20 / 1 ms; gom lô 1.000 → 1 ghi/giây | giá thật của từng cách ghi | ex-write-cost | beat 14–15 |
| 17 | checkpoint | Phân loại Cache-Aside vs Read-Through; Write-Behind | — | — | beat 13–16 |
| 18 | compare | So sánh 5 pattern trên 4 tiêu chí (có số ghi) | — | bảng | beat 6–16 |
| 19 | decision | Bước 0 (không cache) → phía đọc → phía ghi theo thứ tự; ví dụ ghép | — | bảng quyết định | beat 18 |
| 20 | failure | Cache chết thì mỗi pattern hỏng kiểu nào; DEL thất bại; cache sống lại rỗng hoặc còn dữ liệu cũ | DB phải tự đứng vững | bảng | beat 18 |
| 21 | checkpoint | Mất tối đa bao nhiêu khi Write-Behind chết trước flush | — | — | beat 15–16, 20 |
| 22 | example | Phát lại sự cố 10:00 hai cách; chọn pattern cho từng loại dữ liệu (TTL 60 giây thay 1 giờ) | — | bảng | beat 19 |
| 23 | checkpoint | Chọn pattern cho ba kịch bản (gồm số dư ví; bộ đếm chỉ để hiển thị) | — | — | beat 19–22 |
| 24 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng sự cố "giá cũ" có đủ chi tiết để học viên loại bỏ các nguyên nhân dễ (TTL, Redis lỗi, quên cập nhật) và *cảm thấy* câu đố; rồi chặn ba lời giải ngây thơ để hai câu hỏi "ai nạp / ai cập nhật" hiện ra. Sổ-và-tủ-hồ-sơ cho trực giác trước khi có tên pattern. Đi sâu Cache-Aside (beat 6–12) vì nó là mặc định, có bẫy race lớn nhất và là chỗ trả lời câu đố; số cụ thể (beat 7–8, 11) để rủi ro thành thứ *sờ được*. Bốn pattern còn lại theo cùng khuôn bố cục để so sánh bằng mắt, có số ở phía ghi (beat 16), rồi gom thành công cụ ra quyết định (18–19). Beat 20–21 giữ tư duy "nếu hỏng thì sao"; beat 22 phát lại đúng dòng thời gian của beat 1 để khép vòng. Race ở luồng đọc, delayed double delete và consistency chỉ ở mức nền, chi tiết nằm ở bài `eviction-and-invalidation`; burst miss nối sang bài `cache-failure-modes`.

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-map | table | Các pattern chỉ là các câu trả lời cho hai câu hỏi đọc và ghi | bảng markdown | Bảng hai nhóm: đọc có hai pattern, ghi có bốn cách |
| fig-aside-read | sequence | Ứng dụng là bên điều phối: hit trả ngay, miss thì app đọc DB rồi nạp cache | mermaid sequence | Ứng dụng hỏi cache; nếu miss thì hỏi DB và ghi lại vào cache |
| fig-aside-race | sequence | Hai writer ở hai server: SET của job bị khựng đến sau, cache giữ giá cũ | mermaid sequence, có Note "bị khựng" | Hai writer ghi DB rồi ghi cache theo thứ tự ngược nhau, cache còn giá cũ |
| fig-read-through | sequence | Lớp cache tự nạp từ DB khi miss qua loader | mermaid sequence | Ứng dụng chỉ nói chuyện với cache; cache tự đọc DB khi miss |
| fig-write-through | sequence | Ghi chỉ xong khi cả cache và DB đã ghi (cache cập nhật trước, DB sau, nhất quán với ex-write-cost) | mermaid sequence | Ghi đi qua lớp cache: cập nhật cache, ghi DB, rồi mới trả về |
| fig-write-behind | sequence | Trả về ngay sau khi ghi cache; DB được cập nhật sau theo lô, nên cache chết trước flush là mất dữ liệu | mermaid sequence, có Note `over C,DB` | Ghi vào cache, trả về ngay, sau đó cache ghi xuống DB; chết giữa chừng thì mất |

Write-Around không có hình riêng (chỉ một mũi tên ghi thẳng DB): được mô tả bằng văn xuôi và dòng trong `ex-write-cost`.
