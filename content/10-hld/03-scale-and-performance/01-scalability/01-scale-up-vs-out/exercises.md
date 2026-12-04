---
lesson: hld/scale-and-performance/scalability/scale-up-vs-out
---

# Bài tập — Scale up hay scale out: hai hướng mở rộng cơ bản

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md` (mục tiêu 1–5). Dùng cùng giả định của bài: máy nhỏ 500 req/s giá 1; máy lớn 4.000 req/s giá 12.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Tải đỉnh 2.600 req/s, cần chịu được một máy hỏng, chỉ dùng máy nhỏ. Cần bao nhiêu máy?
- A. 5 · B. 6 · **C. 7** · D. 8

> Đáp án C: ceil(2.600 ÷ 500) = ceil(5,2) = 6, cộng 1 dự phòng = 7. A quên làm tròn lên và quên dự phòng; B chỉ làm tròn lên mà quên dự phòng (mất một máy còn 5 × 500 = 2.500 < 2.600); D dự phòng quá tay.

**Câu 2** (Mục tiêu 2) — Hệ thống chạy 100 req/s trên một máy 500 req/s, thời gian một request 40 ms. Thêm 4 máy nữa. Thời gian một request?
- **A. Gần như không đổi (~40 ms)** · B. Giảm còn ~8 ms · C. Giảm còn ~20 ms · D. Tăng vì phải qua load balancer

> Đáp án A: mỗi request vẫn chạy trọn trên một máy và chưa có hàng đợi để rút ngắn. B, C nhầm sức chứa với tốc độ một request. D: load balancer thêm một chút độ trễ thật, nhưng đó không phải điểm bài này hỏi; trong mô hình đơn giản của bài, "gần như không đổi" là đáp án đúng.

**Câu 3** (Mục tiêu 4) — Điều nào mô tả đúng nhất Shared Nothing?
- A. Mọi máy dùng chung một kho dữ liệu để dễ nhất quán · **B. Mỗi nút có bộ nhớ và lưu trữ riêng, không dùng chung với nút khác** · C. Không máy nào được giao tiếp với máy khác · D. Chỉ có một máy duy nhất

> Đáp án B. A là điều ngược lại (shared disk/shared everything). C sai: các nút vẫn giao tiếp (qua mạng) nhưng không *dùng chung* bộ nhớ/đĩa. D không phải kiến trúc phân tán.

**Câu 4** (Mục tiêu 5) — "Mỗi nhà hàng có mã; đơn của nhà hàng mã 1–5.000 vào database A, còn lại vào database B" thuộc trục nào của Scale Cube?
- A. X · B. Y · **C. Z** · D. Không trục nào

> Đáp án C: cùng một mã, mỗi nhóm giữ một phần dữ liệu theo thuộc tính (mã nhà hàng) — cần bộ định tuyến. A là nhân bản giống hệt; B là tách chức năng.

**Câu 5** (Mục tiêu 3) — Tình huống nào ít hợp với scale out nhất?
- A. Tải biến động gấp 20 lần giữa đỉnh và thường · B. Cần chịu được mất một máy · **C. Ứng dụng một máy, 20 req/s, giữ phiên trong RAM, chưa có kế hoạch tăng trưởng** · D. Cần vượt trần cỡ máy lớn nhất

> Đáp án C: tải nhỏ, ổn định, ứng dụng còn giữ trạng thái trong máy — thêm máy chỉ thêm phức tạp (và gây lỗi phiên). A, B, D đều là lý do chính đáng để scale out.

## Thảo luận / tình huống

**Tình huống 1:** Đội của bạn đã scale out tầng ứng dụng từ 7 lên 14 máy, nhưng giờ cao điểm hệ thống vẫn chậm và biểu đồ cho thấy database luôn ở 95% CPU. Sếp đề nghị "thêm 14 máy nữa cho chắc". Bạn trả lời thế nào, và cần xem thêm số liệu gì?

*Gợi ý cho người giảng:* thêm máy ứng dụng không giúp vì cổ chai là kho dùng chung (như bài tập database 3.333 req/s). Cần xem: mỗi request tốn bao nhiêu thao tác database, hit ratio cache, các truy vấn chậm nhất. Hướng xử lý: giảm việc phải làm với database (cache, tối ưu truy vấn), rồi bản sao đọc/chia dữ liệu. Dẫn sang bài `scaling-the-data` và `bottlenecks`.

**Tình huống 2:** "Scale up đơn giản hơn nên luôn nên làm trước." Hãy nêu một trường hợp luận điểm này đúng và một trường hợp nó gây hại. Dựa vào trục nào trong bảng so sánh?

*Gợi ý cho người giảng:* Đúng: tải nhỏ ổn định, ứng dụng khó chia, database chính. Gây hại: tải biến động mạnh (trả tiền cho đỉnh cả ngày), cần chịu lỗi (máy lớn duy nhất là điểm hỏng đơn), chạm trần. Mong học viên nêu được hình dạng của tải và yêu cầu chịu lỗi như tiêu chí chọn.

## Thực hành

**Bài làm tại nhà:** Chọn một sản phẩm bạn biết (hoặc dùng ứng dụng đặt món) với một mức tải đỉnh do bạn tự đặt (có đơn vị req/s). Việc cần làm:

1. Đặt giả định về sức chứa và giá của hai cỡ máy (ghi rõ "giả định").
2. Tính số máy và chi phí cho hai hướng khi cần chịu được **một** máy hỏng và khi cần chịu **hai** máy hỏng. Điền một bảng giống `fig-nplus1`.
3. Tăng tải đỉnh lên 10 lần và tính lại; chỉ ra ở đâu scale up không còn khả thi.
4. Vẽ ứng dụng của bạn ba lần trên cùng bố cục, mỗi lần áp một trục X, Y, Z của Scale Cube; mỗi hình ghi rõ "chia cái gì" và "cái giá".
5. Viết 3–5 dòng: thành phần dùng chung nào (database, session, hàng đợi…) sẽ là cổ chai kế tiếp?

*Tiêu chí tự chấm:* (a) mọi con số đều có đơn vị và nhãn "giả định" khi cần; (b) làm tròn số máy lên và có dự phòng; (c) tính được cả phần sức chứa mất khi hỏng một máy; (d) mỗi hình Scale Cube nêu đúng thứ được chia và có cái giá; (e) chỉ ra được ít nhất một thành phần dùng chung làm giới hạn cho scale out.
