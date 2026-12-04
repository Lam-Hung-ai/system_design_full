---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Bài tập — Cache patterns: ai nạp và ai ghi cache?

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Trong Cache-Aside, khi cache miss thì bên nào đọc database?
- A. Lớp cache · **B. Ứng dụng** · C. Database tự đẩy lên · D. CDN

> Đáp án B. A là Read-Through; C và D không phải cơ chế của pattern này.

**Câu 2** (Mục tiêu 4) — Vì sao khi ghi dữ liệu nên *xoá* key thay vì `SET` trong Cache-Aside?
- A. Xoá nhanh hơn · B. Tiết kiệm bộ nhớ · **C. Hai writer đồng thời có thể để lại giá trị cũ trong cache; xoá thì kết quả không phụ thuộc thứ tự** · D. Redis không cho phép cập nhật

> Đáp án C. A, B đúng một phần nhưng không phải lý do chính; D sai.

**Câu 3** (Mục tiêu 3) — Pattern nào có thể làm **mất dữ liệu** nếu cache chết đột ngột?
- A. Cache-Aside · B. Write-Through · C. Write-Around · **D. Write-Behind**

> Đáp án D: dữ liệu mới nằm trong cache, chưa flush xuống database.

**Câu 4** (Mục tiêu 1) — Write-Through khác Write-Around ở điểm nào?
> Gợi ý: Through ghi qua cache và DB đồng bộ rồi mới báo xong; Around ghi thẳng DB và không đụng cache (cache chỉ được nạp khi có người đọc).

**Câu 5** (Mục tiêu 4) — Ứng dụng xoá key cache *trước*, rồi mới ghi database. Chuỗi nào gây ra dữ liệu cũ trong cache?
> Gợi ý: sau khi xoá và trước khi database được ghi, một request đọc miss, đọc database (vẫn giá cũ) rồi nạp giá cũ vào cache; sau đó writer mới ghi database. Vì vậy phải ghi database trước, xoá sau.

**Câu 6** (Mục tiêu 5) — Hit ratio 95%, cache 1 ms, database 20 ms (miss tốn 1 + 20 + 1 = 22 ms). Độ trễ trung bình, và vì sao bài `caching-fundamentals` ra 21 ms cho miss?
> 0,95 × 1 + 0,05 × 22 = 2,05 ms. Bài trước tính gọn (bỏ bước ghi ngược vào cache) nên miss = 21 ms; bài này tính đủ đường nên 22 ms.

**Câu 7** (Mục tiêu 4) — Vì sao Write-Through không dính lỗi hai `SET` đảo thứ tự, và khi nào vẫn dính?
> Vì mọi lần ghi đi qua một lớp cache có thể xếp các ghi cùng key theo một thứ tự rồi áp thứ tự đó cho cả cache và database. Vẫn dính nếu lớp bọc nằm trong từng server mà không tuần tự hoá giữa các server, hoặc nếu có ghi trực tiếp vào database.

## Thảo luận / tình huống

**Tình huống:** Cache Redis của bạn chết lúc cao điểm (10.000 lượt/giây, hit ratio 99%), đang chạy Cache-Aside, và database chỉ chịu được 20% lưu lượng đó (≈ 2.000 truy vấn/giây, giả định chung của module). Chuyện gì xảy ra? Bạn thiết kế lại thế nào?

*Gợi ý cho người giảng:* toàn bộ lưu lượng đọc rơi xuống database (100 → 10.000 truy vấn/giây, gấp 5 lần ngưỡng) → quá tải → sập dây chuyền. Hướng xử lý: nhân bản cache, giới hạn tốc độ/load shedding, cache cục bộ nhỏ làm tầng đệm — dẫn sang bài `cache-failure-modes`.

**Tình huống 2:** Đội bạn chuyển từ `SET` sang "ghi database rồi `DEL`" nhưng thỉnh thoảng vẫn thấy giá cũ vài giây sau khi đổi giá. Nêu ít nhất hai nguyên nhân có thể (gợi ý: race ở luồng đọc, replica chậm, `DEL` thất bại, ghi trực tiếp vào database) và một cách giảm cho mỗi nguyên nhân.

## Thực hành

Chọn pattern cho 3 kịch bản và bảo vệ lựa chọn bằng trade-off (tối đa 5 dòng mỗi kịch bản):

1. Danh mục sản phẩm sàn TMĐT (đọc 10.000/giây, đổi vài lần/ngày)
2. Bộ đếm "đang có N người xem" cho livestream
3. Số dư ví điện tử

Rồi tính (giả định cache 1 ms, database 20 ms, miss tốn 22 ms, 5.000 lượt xem/giây):
- Độ trễ trung bình và tải database ở hit ratio 80% và 95%. *Đáp số:* 80% → 0,8×1 + 0,2×22 = 5,2 ms, 1.000 truy vấn/giây; 95% → 2,05 ms, 250 truy vấn/giây.
- Một sản phẩm nhận 500 lượt đọc/giây bị `DEL`; key trống khoảng 22 ms. Bao nhiêu request miss trùng nhau? *Đáp số:* 500 × 0,022 = 11 request.
- Bộ đếm nhận 2.000 lần tăng/giây, Write-Behind flush mỗi 2 giây: database nhận bao nhiêu lần ghi/giây, và mất tối đa bao nhiêu lượt khi cache chết? *Đáp số:* 0,5 lần ghi/giây (thay vì 2.000); mất tối đa ≈ 4.000 lượt.

*Tiêu chí tự chấm:* (a) nêu rõ yêu cầu về dữ liệu cũ và mất dữ liệu; (b) chọn pattern khớp yêu cầu; (c) nêu ít nhất một rủi ro và cách giảm; (d) với kịch bản 3, nhận ra rằng không nên đặt quyết định lên cache (đọc/ghi thẳng database; cache chỉ để hiển thị), hoặc nếu dùng Write-Through thì phải chấp nhận độ trễ ghi và ghi chỉ qua lớp cache.
