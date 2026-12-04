---
lesson: intro/design-process/design-framework
---

# Bài tập — Quy trình phân tích & thiết kế một hệ thống

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Câu nào là yêu cầu phi chức năng **đo được**?
- A. "Hệ thống phải nhanh." · B. "Người dùng đăng nhập được." · **C. "99% lượt chuyển hướng hoàn tất dưới 100 ms."** · D. "Giao diện đẹp."

> Đáp án C. A và D mơ hồ, không kiểm tra được; B là yêu cầu chức năng.

**Câu 2** (Mục tiêu 2) — Một dịch vụ có 2.000.000 người dùng/ngày, mỗi người 5 request, hệ số cao điểm ×3. RPS cao điểm khoảng bao nhiêu?
- A. ≈ 116 · **B. ≈ 347** · C. ≈ 1.000 · D. ≈ 10.000

> Đáp án B: `2.000.000 × 5 = 10.000.000` request/ngày; `÷ 86.400 ≈ 116` RPS trung bình; `× 3 ≈ 347`. A là RPS trung bình (quên hệ số cao điểm); C và D nhầm bậc độ lớn do quên chia cho số giây trong ngày.

**Câu 3** (Mục tiêu 3) — Bước nào của quy trình tạo ra "hợp đồng" giữa các phần của hệ thống (endpoint, request, response, mã lỗi)?
- A. Capacity Estimation · **B. API Design** · C. Trade-off Analysis · D. Scaling & Reliability

> Đáp án B. A cho ra con số; C cho ra lý do và cái giá; D cho ra điểm nghẽn và cách chịu lỗi.

**Câu 4** (Mục tiêu 4) — Vì sao bản thiết kế đầu nên đơn giản?
> Gợi ý: Vì mỗi thành phần thêm vào là thêm chi phí vận hành và thêm chỗ có thể hỏng; chỉ nên thêm khi có áp lực cụ thể (tải ×10, SPOF) mà số đo cho thấy bản đơn giản không đáp ứng được.

**Câu 5** (Mục tiêu 5) — Đúng hay sai: "Quy trình HLD là đường thẳng; đã sang bước 7 thì không quay lại bước 2." Giải thích.
> Gợi ý: Sai. Khi số đo hoặc cái giá bác bỏ giả định, quay lại là bình thường (mũi tên nét đứt trong hình vòng lặp); quay lại sớm rẻ hơn sửa sau khi đã xây.

## Thảo luận / tình huống

**Tình huống 1.** Trong buổi phỏng vấn 45 phút, người phỏng vấn bảo "thiết kế hệ thống nhắn tin". Bạn có thể dùng tối đa 5 phút cho yêu cầu và ước tính. Bạn hỏi những câu nào, tính những con số nào, và bỏ qua điều gì?

*Gợi ý cho người giảng:* hỏi quy mô (số người dùng/ngày, tin nhắn/người), chat 1–1 hay nhóm, cần lưu lịch sử bao lâu, có cần trạng thái online; tính RPS trung bình/đỉnh và dung lượng lưu trữ theo bậc độ lớn; bỏ qua chi tiết băng thông, chi phí chính xác. Hướng học viên thấy rằng *chọn độ sâu theo rủi ro* chính là kỹ năng cần thể hiện (liên hệ track Phỏng vấn).

**Tình huống 2.** Sau khi thêm bộ nhớ đệm cho dịch vụ rút gọn link, đội phát hiện một link vừa hết hạn vẫn chuyển hướng thêm vài phút. Đây là lỗi hay là đánh đổi đã chấp nhận? Quy trình giúp bạn quyết định thế nào?

*Gợi ý cho người giảng:* nếu bước 1 không nói rõ yêu cầu "link hết hạn phải ngừng chuyển hướng ngay", đó là một lỗ hổng yêu cầu; bước 8 lẽ ra phải ghi cái giá "dữ liệu có thể cũ". Hướng giải: quay về bước 1 để hỏi mức chấp nhận được (vài phút hay tức thì), rồi chọn cách (thời gian lưu trong bộ nhớ đệm ngắn hơn, hoặc xoá khoá trong bộ nhớ đệm khi link hết hạn) và ghi lại đánh đổi. Dẫn sang module Caching.

## Thực hành

Chọn một trong các đề: *hệ thống đặt lịch hẹn cho phòng khám*, *dịch vụ upload và chia sẻ ảnh*, *bảng xếp hạng điểm cho một trò chơi*. Làm tối đa 45 phút:

1. **Bước 1:** viết ≥ 3 yêu cầu chức năng, ≥ 3 yêu cầu phi chức năng *có con số*, và ≥ 2 mục ngoài phạm vi.
2. **Bước 2:** nêu giả định (người dùng/ngày, request/người, kích thước), tính RPS trung bình, RPS cao điểm, dung lượng lưu trữ cho 1 năm; viết phép tính có đơn vị.
3. **Bước 3–5:** phác thảo 2–3 endpoint (kèm mã lỗi), một bảng dữ liệu chính, và một kiến trúc v0 chỉ với số thành phần tối thiểu.
4. **Bước 7–8:** chọn *một* áp lực (tải ×10 hoặc một thành phần chết), thêm đúng một thành phần để đáp ứng, và viết hai dòng: được gì, mất gì.

**Tiêu chí tự chấm:** (a) mọi yêu cầu phi chức năng đều kiểm tra được bằng một con số; (b) mọi con số tính ra đều có đơn vị và phép tính; (c) mỗi thành phần trong kiến trúc có thể được giải thích bằng một yêu cầu hoặc một con số; (d) cái "mất" ở bước 8 là một mất mát thật (không phải "không có gì").
