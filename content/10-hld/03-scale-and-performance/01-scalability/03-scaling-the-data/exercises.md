---
lesson: hld/scale-and-performance/scalability/scaling-the-data
---

# Bài tập — Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`. Giữ giả định của bài: một node chịu được C = 10.000 thao tác/giây, mỗi lần đọc hoặc ghi tính 1 thao tác, mọi node làm lại mọi lần ghi.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Thêm read replica làm tăng điều gì?
- A. Dung lượng đọc · B. Dung lượng ghi · C. Cả hai · D. Không gì cả

> Đáp án A. B sai vì mọi lần ghi vẫn đi vào primary và được làm lại ở mọi replica; C sai vì thế; D sai vì đọc được chia ra nhiều node.

**Câu 2** (Mục tiêu 2) — Có W = 2.000 ghi/giây, C = 10.000. Với n = 3 node, dung lượng đọc tối đa là bao nhiêu?
- A. 30.000 · B. 28.000 · **C. 24.000** · D. 8.000

> Đáp án C: 3 × (10.000 − 2.000) = 24.000. A quên trừ việc ghi; B trừ ghi một lần cho cả hệ thay vì cho mỗi node; D là dung lượng của một node.

**Câu 3** (Mục tiêu 3) — Replication lag gây ra triệu chứng nào?
- A. Mất toàn bộ dữ liệu · **B. Đọc từ replica ngay sau khi ghi có thể không thấy dữ liệu vừa ghi** · C. Primary chậm đi · D. Replica không nhận được đọc

> Đáp án B. A không phải hệ quả của lag; C và D không phải triệu chứng của lag.

**Câu 4** (Mục tiêu 4) — Theo thứ tự rẻ đến đắt, bước nào đứng **cuối** khi ghi quá tải?
- A. Bớt việc ghi · B. Hàng đợi làm đệm · C. Máy to hơn · **D. Shard**

> Đáp án D, vì shard đòi nhiều độ phức tạp nhất và khó đảo ngược.

**Câu 5** (Mục tiêu 5) — Hot shard là gì?
> Gợi ý: shard nhận tải nhiều hơn hẳn các shard còn lại (ví dụ vì một quán chiếm phần lớn số đơn); sức chứa thực của hệ bị chặn bởi shard đông nhất.

## Thảo luận / tình huống

**Tình huống:** Một đội dùng 1 primary và 5 replica; ghi 9.500/giây trên một node 10.000/giây. Quản lý nói "thêm 5 replica nữa là gấp đôi sức". Phản hồi thế nào, và bạn đề xuất gì?

*Gợi ý cho người giảng:* mỗi node vẫn phải làm lại 9.500 ghi/giây, chỉ còn 500 cho đọc; thêm replica gần như không thêm được gì (5 → 10 replica chỉ thêm 5 × 500 = 2.500 lượt đọc). Hướng xử lý: giảm ghi (bỏ index thừa, gom giao dịch, gộp bộ đếm), làm đệm bằng hàng đợi, máy to hơn, cuối cùng shard — và hỏi dữ liệu có lên kịp bao lâu nữa trước khi cần.

## Thực hành

**Bài 1 — Tính** (Mục tiêu 2): với C = 10.000/giây, hoàn thành bảng dung lượng đọc `n × (C − W)` cho W ∈ {1.000; 4.000; 8.000} và n ∈ {1, 2, 4, 8}. Với mỗi W, tìm n nhỏ nhất để phục vụ 30.000 lượt đọc/giây (hoặc ghi "không đủ với n ≤ 8").
*Tiêu chí tự chấm:* (a) dùng đúng công thức; (b) nhận ra ở W = 8.000 thì n = 8 cũng chỉ được 16.000 < 30.000 (cần n = 15); (c) nêu nhận xét về lợi ích giảm dần theo W.

**Bài 2 — Thiết kế** (Mục tiêu 3, 4): bảng "tin nhắn đặt hàng giữa khách và quán" ghi 4.000 tin/giây, đọc 20.000/giây. Chọn đường đi mở rộng (replica/shard/bước rẻ trước), nêu điều gì phải làm nếu khách vừa gửi tin mà phải thấy ngay tin đó.
*Tiêu chí tự chấm:* (a) nhận định ghi 4.000 vẫn nằm trong một node nhưng đọc cần replica (n ≥ 4 vì 4 × 6.000 = 24.000 ≥ 20.000); (b) nêu read-your-writes (đọc từ primary trong vài giây sau khi ghi); (c) không nhảy sang shard.

**Bài 3 — Chọn shard key** (Mục tiêu 5): bảng `reviews(review_id, restaurant_id, user_id, created_at, content)`; truy vấn chính: "20 review mới nhất của một quán" (chiếm 90% lượt đọc); ghi: người dùng gửi review. Chọn shard key, chỉ ra truy vấn nào thành xuyên shard, và nguy cơ hot shard.
*Tiêu chí tự chấm:* (a) chọn `restaurant_id` vì truy vấn chính nằm gọn một shard, hoặc có lý do thay thế rõ ràng; (b) nhận ra nguy cơ quán nổi tiếng dồn tải một shard và đề xuất giảm thiểu (vd key kết hợp); (c) chỉ ra truy vấn "review của một người dùng" thành xuyên shard.

**Bài 4 — Bắt lỗi** (Mục tiêu 1, 5): một bản thiết kế viết "Sau 3 tháng traffic tăng, ta thêm replica và shard theo `created_at` để chia tải đều." Chỉ ra hai chỗ sai.
*Tiêu chí tự chấm:* (a) thêm replica không giúp nếu bottleneck là ghi; (b) shard theo `created_at` dồn mọi ghi mới vào một shard (hot shard); (c) không có phân tích đo bottleneck trước khi chọn (chuẩn bị cho bài `bottlenecks`).
