---
lesson: intro/what-is-system-design/overview
---

# Bài tập — System Design là gì? HLD và LLD

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Câu hỏi nào sau đây là câu hỏi **System Design** (không giải được chỉ bằng cách sửa một hàm)?
- A. Hàm đổi tiền làm tròn sai ở chữ số thập phân thứ ba · **B. Khi máy chủ chứa dữ liệu giỏ hàng chết, khách còn thêm hàng vào giỏ được không?** · C. Biến `x` đặt tên chưa rõ nghĩa · D. Vòng lặp chạy thừa một lần

> Đáp án B: nói về sự phối hợp giữa các thành phần và chuyện một thành phần hỏng. A, C, D đều sửa được ngay bên trong một hàm.

**Câu 2** (Mục tiêu 2) — "Nên dùng interface `PaymentMethod` hay một class cho mỗi phương thức thanh toán?" là câu hỏi ở mức nào?
- A. HLD · **B. LLD** · C. Cả hai ngang nhau · D. Không phải câu hỏi thiết kế

> Đáp án B: đơn vị bàn là interface và class. A sai vì HLD bàn về service, kho dữ liệu và giao tiếp. C sai vì đơn vị thiết kế chỉ ra mức rõ ràng.

**Câu 3** (Mục tiêu 2) — "Nên lưu giỏ hàng trong database hay trong bộ nhớ đệm có TTL?" là câu hỏi ở mức nào?
- **A. HLD** · B. LLD · C. Không thể xếp loại · D. Chỉ là câu hỏi về cú pháp

> Đáp án A: đơn vị bàn là kho dữ liệu (thành phần của hệ thống), không phải class.

**Câu 4** (Mục tiêu 3) — Đúng hay sai: "Nếu LLD của `Driver.reserve()` đúng thì không cần quan tâm hệ thống chạy mấy bản sao server." Giải thích.
> Gợi ý: Sai. `reserve()` chỉ bảo vệ trạng thái trong một bản sao; nhiều bản sao có trạng thái riêng vẫn có thể giao trùng xe. Cần một nơi duy nhất quyết định (HLD).

**Câu 5** (Mục tiêu 4) — Khi nào thì *không* cần thiết kế hệ thống quy mô lớn?
> Gợi ý: Công cụ nội bộ ít người dùng, bản thử nghiệm kiểm chứng ý tưởng, hoặc tải thực tế còn nhỏ hơn rất xa giới hạn của một máy; khi đó thiết kế đơn giản là đúng.

## Thảo luận / tình huống

**Tình huống 1.** Đội bạn làm app đặt lịch cắt tóc cho 30 tiệm. Một đồng nghiệp muốn dùng Kafka và Kubernetes "cho chuyên nghiệp". Bạn sẽ hỏi những câu gì trước khi đồng ý hoặc phản đối? Thông tin nào bạn cần có?

*Gợi ý cho người giảng:* hỏi tải dự kiến (số lượt đặt/giờ cao điểm), yêu cầu về độ sẵn sàng (tiệm đóng cửa 22:00 thì có cần chạy 24/7 không), số người vận hành, chi phí. Thường kết luận là một ứng dụng và một database là đủ; hướng học viên tới việc *đặt câu hỏi theo yêu cầu và con số* thay vì tranh luận công nghệ.

**Tình huống 2.** Lời giải "đúng" cho chuyện không giao trùng xe có thể khác nếu hệ thống chỉ có 50 tài xế ở một thành phố so với 500.000 tài xế toàn quốc không? Điều gì đổi, điều gì giữ nguyên?

*Gợi ý cho người giảng:* yêu cầu "không giao trùng" giữ nguyên (cả hai mức vẫn cần); thứ đổi là *cách* đảm bảo (một DB với khoá đơn giản đủ cho quy mô nhỏ; quy mô lớn cần chia dữ liệu theo khu vực và nghĩ kỹ hơn về độ trễ). Dẫn sang ý "yêu cầu đổi thì lời giải đổi".

## Thực hành

Chọn một ứng dụng bạn dùng hằng ngày (đặt đồ ăn, nhắn tin, xem video). Trong 20 phút:

1. Viết ra 5 câu hỏi thiết kế của nó, mỗi câu thuộc dạng "nếu… thì hệ thống ra sao?" (tải tăng, một máy chết, dữ liệu trùng…).
2. Xếp từng câu vào HLD hay LLD và ghi đơn vị thiết kế bạn dựa vào.
3. Chọn *một* yêu cầu và viết hai lời giải ngắn (mỗi lời ≤ 3 dòng), một ở mức HLD, một ở mức LLD, theo mẫu bảng trong ví dụ "Cùng một yêu cầu, hai độ cao".

**Tiêu chí tự chấm:** (a) có ≥ 2 câu hỏi không giải được bằng sửa một hàm; (b) mỗi câu xếp mức có nêu đơn vị thiết kế; (c) hai lời giải ở mức khác nhau dùng đơn vị khác nhau (service/kho dữ liệu so với class/trạng thái) chứ không lặp ý.
