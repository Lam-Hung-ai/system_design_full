---
lesson: hld/scale-and-performance/scalability/scaling-the-app
---

# Bài tập — Mở rộng tầng ứng dụng: stateless, auto scaling và queue

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md` (mục tiêu 1–5). Dùng cùng bộ số giả định của bài.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Hệ thống có 5 server, load balancer chia luân phiên, session nằm trong RAM từng server. Sau lần đăng nhập, bao nhiêu phần trăm request tới đúng server giữ phiên?
- A. 100% · B. 50% · **C. 20%** · D. 80%

> Đáp án C (1/5). D là tỉ lệ *sai* (4/5), dễ chọn nhầm khi đọc vội. A chỉ đúng khi có một server. B chỉ đúng với 2 server.

**Câu 2** (Mục tiêu 2) — Điều nào mô tả đúng nhất một dịch vụ **stateless**?
- A. Không lưu bất kỳ dữ liệu nào · **B. Không có dữ liệu của người dùng chỉ tồn tại trong bộ nhớ/đĩa của một server; trạng thái nằm ở nơi dùng chung** · C. Chỉ có một server · D. Mọi request đều đi tới cùng một server

> Đáp án B. A sai: trạng thái vẫn tồn tại, chỉ chuyển chỗ. C và D mô tả hệ thống một server hoặc sticky session.

**Câu 3** (Mục tiêu 2) — Đội lưu tệp xuất báo cáo vào đĩa server rồi gửi link tải. Có 3 server, link tải đôi khi trả 404. Nguyên nhân và cách sửa?
> Gợi ý: tệp chỉ có trên đĩa của server đã tạo nó; request tải tới server khác không thấy. Sửa bằng lưu trữ đối tượng dùng chung (hoặc sinh tệp rồi tải lên nơi dùng chung). Sticky session không đảm bảo người tải vào đúng server, và vẫn mất tệp khi server bị gỡ.

**Câu 4** (Mục tiêu 3) — Auto scaling theo metric *không đủ* cho cú sốc nào?
- A. Tải tăng chậm trong hai giờ · **B. Tải nhảy gấp 7 lần trong 10 giây, trong khi server mới mất 2 phút để sẵn sàng** · C. Tải giảm vào ban đêm · D. Tải ổn định cả ngày

> Đáp án B: cú sốc nhanh hơn tổng độ trễ đo + khởi động. A, C là việc auto scaling làm tốt; D không cần auto scaling.

**Câu 5** (Mục tiêu 4) — Có 2 worker, mỗi worker 100 đơn/giây. Đỉnh 500 đơn/giây kéo dài 30 giây, sau đó 50 đơn/giây. Backlog đỉnh và thời gian xả sau đỉnh?
> Gợi ý: xử lý 200/s; backlog = (500 − 200) × 30 = **9.000**; xả = 9.000 ÷ (200 − 50) = **60 giây**. Đơn cuối của đỉnh chờ 9.000 ÷ 200 = 45 giây.

**Câu 6** (Mục tiêu 5) — Khi nào **không** nên dùng hàng đợi làm đệm?
- A. Gửi email xác nhận · B. Xử lý ảnh người dùng tải lên · **C. Trả về danh sách món cho người đang mở trang thực đơn** · D. Ghi log phân tích

> Đáp án C: người dùng chờ câu trả lời *ngay*; A, B, D chờ được.

## Thảo luận / tình huống

**Tình huống 1 — Sticky session có chấp nhận được không?** Một đội nhỏ có 3 server và không muốn chạy thêm session store. Họ bật sticky session. Hãy nêu ba tình huống vận hành thường gặp khiến lựa chọn này gây đau (gợi ý: deploy phiên bản mới từng server một, một server chết, auto scaling thêm/bớt server), và điều kiện mà bạn vẫn chấp nhận nó.

*Gợi ý cho người giảng:* mỗi lần deploy cuốn chiếu hoặc scale in là một lần nhóm người bị ghim mất phiên; scale out lúc đỉnh không giúp được người cũ; chấp nhận được khi mất phiên rẻ (chỉ cần đăng nhập lại, không mất dữ liệu quan trọng) và tải thấp/ổn định — nhưng nên coi là nợ kỹ thuật. Hướng tới store dùng chung.

**Tình huống 2 — Hàng đợi đầy mãi.** Sau đợt khuyến mãi, độ sâu hàng đợi đơn *không giảm* mà cứ tăng chậm suốt cả buổi chiều, dù API vẫn trả lời nhanh. Đội định tăng gấp đôi số worker. Điều gì cần kiểm tra trước? Tăng worker có thể gây hại ở đâu?

*Gợi ý cho người giảng:* so tốc độ đến trung bình với tốc độ xử lý (đệm không phải sức chứa); xem tuổi của việc cũ nhất, không chỉ độ sâu; tăng worker có thể dồn tải xuống database/cổng thanh toán và chuyển nút cổ chai sang đó (dẫn sang bài `bottlenecks`); nếu tải lâu dài vượt khả năng thì phải thêm sức chứa hoặc từ chối bớt ở đầu vào.

**Tình huống 3 — Đặt lịch hay chờ metric?** Một sự kiện bán vé mở lúc 20:00 đúng giờ, có thể nhảy từ 400 lên 20.000 req/s. Đội dựa hoàn toàn vào auto scaling theo CPU. Họ nên làm gì thêm, và còn rủi ro nào dù đã làm?

*Gợi ý cho người giảng:* scale theo lịch trước 20:00 (trừ thời gian khởi động và kiểm tra sức khoẻ); đặt headroom; hàng đợi cho phần ghi (mua vé) và cách bảo vệ phần đọc (cache); rủi ro còn lại: tải thật vượt dự báo, database hoặc đối tác phía sau thành nút cổ chai (sẽ học ở `bottlenecks`).

## Thực hành

Ứng dụng đặt món giả định, cùng bộ số của bài: 500 request/giây mỗi server; đợt khuyến mãi làm tải nhảy từ 200 lên 3.000 request/giây; đơn đặt từ 50 lên 600 đơn/giây trong 60 giây; worker 100 đơn/giây; khởi động server mới 2 phút, chu kỳ đo 1 phút.

Hãy làm các việc sau, mỗi việc tối đa một trang:

1. **Rà trạng thái.** Với một ứng dụng web bạn từng làm (hoặc ứng dụng giả định có đăng nhập, upload ảnh, cache trong RAM và một cron job), lập bảng *mọi thứ server nhớ giữa hai request* và chuyển mỗi thứ ra đâu. Vẽ sơ đồ trước/sau cùng bố cục.
2. **Tính khoảng trống.** Với 2 server đang chạy, tải 3.000 req/s, bạn đề xuất cấu hình nào để khoảng trống còn dưới 10% so với hiện tại? Chọn trong: headroom, theo lịch, khởi động nhanh hơn. Tính bằng số và nêu chi phí.
3. **Thiết kế hàng đợi cho đơn đặt.** Chọn số worker cho đỉnh 600 đơn/giây × 60 giây, với yêu cầu "đơn cuối chờ không quá 30 giây". Tính backlog, thời gian chờ và thời gian xả; so chi phí với việc mua đủ worker phục vụ ngay (6 worker).
4. **Điều gì làm thiết kế hỏng?** Nêu tối thiểu hai kịch bản làm thiết kế của bạn hỏng (session store chết; tải trung bình tăng 20%) và cách giảm thiểu cho từng kịch bản.

*Tiêu chí tự chấm:* (a) bảng trạng thái có đủ ≥ 4 loại và nơi chuyển ra hợp lý, nêu được phụ thuộc mới; (b) phép tính khoảng trống đúng công thức `(tải − năng lực) × thời gian` và nêu rõ giả định; (c) bài hàng đợi dùng đúng công thức backlog/chờ/xả — gợi ý đáp án mục 3: cần `(600 − 100w) × 60 ÷ (100w) ≤ 30`, tức `w ≥ 4` (4 worker: backlog 12.000, chờ 30 giây, xả 12.000 ÷ 350 ≈ 34 giây); (d) mỗi kịch bản hỏng có cách giảm thiểu cụ thể, và không coi hàng đợi là sức chứa.
