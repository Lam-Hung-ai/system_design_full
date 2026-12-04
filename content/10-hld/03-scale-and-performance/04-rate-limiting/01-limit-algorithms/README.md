---
type: lesson
id: hld/scale-and-performance/rate-limiting/limit-algorithms
title: "Thuật toán rate limiting: bucket và window"
module: hld/scale-and-performance/rate-limiting
kind: concept
status: drafted
duration_min: 40
roadmap_no: null
question: "Làm sao đếm và giới hạn số request theo thời gian — và mỗi thuật toán (token bucket, leaky bucket, fixed window, sliding window log, sliding window counter) đổi lấy điều gì về độ chính xác, khả năng chịu burst và bộ nhớ?"
prerequisites: []
covers:
  - "Token Bucket"
  - "Leaky Bucket"
  - "Fixed Window Counter"
  - "Sliding Window Log"
  - "Sliding Window Counter"
focus: []
---

# Thuật toán rate limiting: bucket và window

<!-- BRIEF của bài: đã viết thật, CHƯA review và CHƯA kiểm chứng nguồn (xem research.md). -->

## Người học và điểm xuất phát

Developer backend đã viết API, biết cache và load balancer (hai bài tiên quyết của module). Họ đã nghe "rate limit 100 request/phút" và nghĩ đó là chuyện đếm đơn giản. Điều còn thiếu: *đếm theo thời gian* có nhiều cách, và cách đếm quyết định ai bị chặn oan, ai lọt lưới, và tốn bao nhiêu bộ nhớ. Nhiều người đã từng thấy một API trả lỗi "quá nhiều request" trong khi chính họ chưa gửi nhiều, hoặc một client gửi gấp đôi mức cho phép mà không bị chặn, mà chưa gọi tên được nguyên nhân.

## Bối cảnh và tình huống mở đầu

Một dịch vụ API tìm kiếm có tải bình thường khoảng 1.000 request/giây (giả định). Một khách hàng chạy script lỗi, vòng lặp gửi 2.000 request/giây liên tục; các khách còn lại bắt đầu thấy timeout. Đội kỹ thuật thêm quy tắc "mỗi khách tối đa 100 request/phút" bằng cách đếm số request trong từng phút đồng hồ rồi xoá bộ đếm khi sang phút mới. Quy tắc chặn được script lỗi, nhưng khi giám sát kỹ hơn, họ thấy một khách vẫn gửi được 200 request trong chưa đầy 2 giây vào đúng thời điểm chuyển phút — gấp đôi mức cho phép, dù bộ đếm chưa bao giờ báo vượt 100.

## Vấn đề

Bốn cách ngây thơ, mỗi cách hỏng một kiểu: (1) không giới hạn — một khách ngốn hết năng lực, khách khác chịu thiệt; (2) đếm theo phút rồi xoá khi sang phút mới — rẻ nhưng cho lọt tới 2× ở ranh giới hai phút; (3) lưu mốc thời gian của từng request để đếm chính xác — chính xác nhưng tốn bộ nhớ theo số request × số khách; (4) ép đều "1 request mỗi 0,6 giây" — chặn oan người dùng thật có nhịp dùng theo cụm (tải trang gọi nhiều API cùng lúc). Câu hỏi thật sự: **đếm theo thời gian thế nào để vừa chính xác đủ, vừa cho phép burst hợp lý, vừa rẻ?**

## Trực giác

Cổng vào công viên có **hộp vé**. Nhân viên cứ mỗi giây bỏ thêm một vé vào hộp, hộp chứa tối đa 5 vé. Khách muốn vào phải lấy một vé; hộp trống thì chờ hoặc bị từ chối. Hộp đầy vé cho phép một nhóm 5 người vào cùng lúc, nhưng về lâu dài chỉ 1 người/giây. Các thuật toán còn lại là các cách quản lý cổng khác: *cổng xoay chỉ cho 1 người/giây, người thừa xếp hàng* (leaky bucket); *sổ đếm theo giờ đồng hồ, sang giờ mới xoá số* (fixed window); *sổ ghi giờ vào của từng người* (sliding window log). **Chỗ phép ví dụ sai:** không có nhân viên bỏ vé thật; hệ thống tính số vé "lười" từ thời điểm lần trước (hộp được tính lại mỗi khi có request, không có tiến trình nền).

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Mô phỏng token bucket bằng tay với dung lượng B và tốc độ r cho trước, và tính số request tối đa qua được trong một khoảng thời gian T (B + r×T).
2. Chỉ ra bằng ví dụ có số vì sao fixed window counter cho phép tới 2× limit ở ranh giới cửa sổ.
3. Tính ước lượng của sliding window counter từ hai bộ đếm và giải thích khi nào ước lượng sai.
4. So sánh năm thuật toán theo độ chính xác, khả năng chịu burst, độ trễ thêm và bộ nhớ trên mỗi key, kể cả tính bộ nhớ của sliding window log.
5. Chọn thuật toán cho một kịch bản cụ thể và nêu điều bạn chấp nhận đánh đổi.

## Phạm vi

- **Trong bài:** năm thuật toán đếm trong một bộ đếm duy nhất (một process), cách chạy tay, so sánh, cách chọn, cách chúng hỏng.
- **Ngoài bài (và học ở đâu):** nhiều server dùng chung bộ đếm, vị trí đặt limiter, mã 429 và Retry-After → bài `limiter-in-practice`; bỏ request khi cả hệ thống quá tải → bài `overload-protection`; client thử lại thế nào → bài `retry-discipline`; cài đặt bằng code (cấu trúc dữ liệu) → module LLD `data-structures-algorithms`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Rate limiting · rate limiter · key (đối tượng bị giới hạn) · limit · burst · window (cửa sổ thời gian) · capacity và refill rate (của xô) · hàng đợi (nhắc lại một dòng).

## Thông điệp cốt lõi

Không có thuật toán "tốt nhất": mỗi cái đổi **độ chính xác**, **khả năng chịu burst** và **bộ nhớ** lấy nhau. **Token bucket là mặc định hợp lý cho API công khai** vì cho phép burst có kiểm soát với chỉ hai số trạng thái mỗi key. Fixed window rẻ nhất nhưng cho lọt tới 2× ở ranh giới; sliding window counter là điểm giữa rẻ và gần đúng.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Không giới hạn thì một client lỗi hoặc xấu ngốn hết năng lực của mọi người; cần quyết định cho qua/từ chối rẻ, theo từng key. |
| Khi nào dùng — và khi nào không? | Token bucket: API công khai cho phép burst. Leaky bucket: cần đầu ra đều cho hệ thống phía sau. Sliding log: giới hạn nhỏ cần chính xác (đăng nhập sai, OTP). Sliding counter: rất nhiều key, chấp nhận sai số. Fixed window: quota thô. **Không** dùng một bộ đếm trong RAM của một process khi có nhiều server (bài sau). |
| Nếu nó hỏng thì sao? | Fixed window cho lọt 2× ở biên; token bucket với B quá lớn dội burst lớn xuống backend; leaky bucket giữ request quá lâu trong hàng đợi; sliding log phình bộ nhớ; sliding counter sai khi phân bố request không đều; đồng hồ nhảy lùi làm refill âm. |
| Đánh đổi là gì? | Độ chính xác ↔ bộ nhớ ↔ khả năng chịu burst ↔ độ trễ thêm (bảng so sánh trong nội dung). |

## Hiểu lầm thường gặp

- **"Token bucket giới hạn cứng N request/giây."** Dễ nghĩ vậy vì tên gọi là "tốc độ". Thực ra tốc độ r là tốc độ *trung bình dài hạn*; xô đầy cho phép qua B request ngay lập tức. Tối đa trong khoảng T là B + r×T, không phải r×T.
- **"Leaky bucket và token bucket là một."** Giống ở tốc độ trung bình, khác ở burst: bản hàng đợi của leaky bucket làm trơn đầu ra (và thêm độ trễ), token bucket cho qua ngay.
- **"Sliding window luôn tốn bộ nhớ."** Đúng với *log* (lưu từng mốc), nhưng *counter* chỉ cần hai bộ đếm mỗi key.
- **"Fixed window sai nên đừng dùng."** Nó sai ở ranh giới, nhưng với quota thô theo giờ/ngày thì 2× ở biên thường chấp nhận được và nó rẻ nhất.

## Ví dụ xuyên suốt

API tìm kiếm với limit "100 request/phút/khách" và khách chạy script lỗi (tình huống ở trên), cộng thêm hai nhu cầu khác: cổng gửi SMS tới nhà mạng (cần đều đặn) và giới hạn đăng nhập sai (nhỏ, cần chính xác).

## Kế hoạch trực quan

1. **Bảng bản đồ** hai họ thuật toán (xô vs cửa sổ) làm điểm vào.
2. **Sơ đồ luồng** token bucket và leaky bucket cùng bố cục (vòi → xô → cho qua/từ chối).
3. **Ví dụ chạy tay có số** cho token bucket (B=5, r=1/s), fixed window ở ranh giới phút (200 trong chưa đầy 2 giây), sliding counter (84×0,75+36=99).
4. **Bảng so sánh** năm thuật toán và **bảng quyết định**.
5. **Tương tác (tuỳ chọn):** bộ mô phỏng token bucket: kéo B, r, nhịp request → xem request nào qua/bị từ chối.
