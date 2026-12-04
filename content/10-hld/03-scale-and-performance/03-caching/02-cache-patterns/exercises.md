---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Bài tập — Cache patterns: ai nạp và ai ghi cache?

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`. Điền hết thì đủ điều kiện `reviewed`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Trong Cache-Aside, khi cache miss thì bên nào đọc database?
- A. Lớp cache · **B. Ứng dụng** · C. Database tự đẩy lên · D. CDN

> Đáp án B. A là Read-Through; C và D không phải cơ chế của pattern này.

**Câu 2** (Mục tiêu 4) — Vì sao khi ghi dữ liệu nên *xoá* key thay vì *cập nhật* key trong Cache-Aside?
- A. Xoá nhanh hơn · B. Tiết kiệm bộ nhớ · **C. Hai writer đồng thời có thể để lại giá trị cũ trong cache** · D. Redis không cho phép cập nhật

> Đáp án C. A, B đúng một phần nhưng không phải lý do chính; D sai.

**Câu 3** (Mục tiêu 3) — Pattern nào có thể làm **mất dữ liệu** nếu cache chết đột ngột?
- A. Cache-Aside · B. Write-Through · C. Write-Around · **D. Write-Behind**

> Đáp án D: dữ liệu mới nằm trong cache, chưa flush xuống DB.

**Câu 4** (Mục tiêu 1) — Write-Through khác Write-Around ở điểm nào?
> Gợi ý: Through ghi qua cache và DB đồng bộ; Around ghi thẳng DB và bỏ qua cache.

## Thảo luận / tình huống

**Tình huống:** Cache Redis của bạn chết lúc cao điểm, đang chạy Cache-Aside, và database chỉ chịu được 20% lưu lượng thường ngày. Chuyện gì xảy ra? Bạn thiết kế lại thế nào?

*Gợi ý cho người giảng:* toàn bộ lưu lượng đọc rơi xuống DB → DB quá tải → sập dây chuyền. Hướng xử lý: nhân bản cache, giới hạn tốc độ/load shedding, cache cục bộ nhỏ làm tầng đệm — dẫn sang bài `cache-failure-modes`.

## Thực hành

Chọn pattern cho 3 kịch bản và bảo vệ lựa chọn bằng trade-off (tối đa 5 dòng mỗi kịch bản). Thêm một câu hỏi tính toán: với cache 1 ms, database 20 ms, 5.000 lượt xem/giây, hãy tính độ trễ trung bình và tải database ở hit ratio 80% và 95%:

1. Danh mục sản phẩm sàn TMĐT (đọc 10.000/giây, đổi vài lần/ngày)
2. Bộ đếm "đang có N người xem" cho livestream
3. Số dư ví điện tử

*Tiêu chí tự chấm:* (a) nêu rõ yêu cầu về dữ liệu cũ và mất dữ liệu; (b) chọn pattern khớp yêu cầu; (c) nêu ít nhất một rủi ro và cách giảm; (d) với kịch bản 3, nhận ra rằng không nên dùng pattern lỏng lẻo (hoặc chấp nhận Write-Through và độ trễ ghi).
