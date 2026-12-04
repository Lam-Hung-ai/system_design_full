---
type: lesson
id: hld/scale-and-performance/rate-limiting/limiter-in-practice
title: "Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi"
module: hld/scale-and-performance/rate-limiting
kind: concept
status: drafted
duration_min: 40
roadmap_no: null
question: "Khi API chạy trên nhiều server, rate limiter nên đặt ở tầng nào, bộ đếm nên nằm ở đâu để mọi server cùng thấy một con số, và nên từ chối request thế nào để client biết cách xử lý tiếp?"
prerequisites:
  - "hld/scale-and-performance/rate-limiting/limit-algorithms"
covers:
  - "Distributed Rate Limiting"
  - "Rate Limiter Placement (client, gateway, service)"
  - "Rate Limit Responses (429, Retry-After)"
  - "Per-tenant Quotas & Fair Usage"
  - "Throttling"
focus: []
---

# Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi

<!-- BRIEF của bài: đã viết thật, CHƯA review và CHƯA kiểm chứng nguồn (xem research.md). -->

## Người học và điểm xuất phát

Developer đã biết năm thuật toán đếm (bài `limit-algorithms`) và biết load balancer chia request cho nhiều instance (module Load Balancing). Điều còn thiếu: mọi tính toán ở bài trước giả định **một bộ đếm duy nhất**, còn hệ thống thật có nhiều server, nhiều tầng, nhiều loại khách hàng. Người đã từng triển khai limiter trong code ứng dụng rồi scale lên nhiều instance có thể đã gặp hiện tượng "limiter không còn chặn nữa" mà chưa biết lý do.

## Bối cảnh và tình huống mở đầu

Một công ty có API chạy trên 4 instance sau một load balancer (giả định). Đội thêm limiter vào code với quy tắc "100 request/phút cho mỗi khách", bộ đếm lưu trong RAM của từng instance. Họ kiểm thử bằng cách gửi 400 request trong một phút từ một khách và kỳ vọng thấy 300 lỗi. Kết quả: cả 400 request đều qua. Vài tuần sau, đội scale lên 20 instance cho đợt khuyến mãi, và cùng khách đó giờ có thể gửi 2.000 request/phút mà không ai bị chặn. Không có dòng lỗi nào; limiter "chạy đúng" trên từng máy.

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) mỗi instance giữ bộ đếm riêng với limit 100 — limit hiệu dụng bằng N × 100 và đổi theo số instance (quá lỏng); (2) chia limit cho N, mỗi instance 100/N — load balancer không chia đều tuyệt đối nên khách chưa vượt limit vẫn bị chặn oan, và N đổi khi autoscale (quá cứng, không ổn định); (3) một bộ đếm chung ở store trung tâm nhưng thao tác "đọc rồi ghi" — hai instance cùng đọc 99, cùng cho qua (race), cộng thêm mỗi request tốn một round trip và store thành điểm nghẽn mới. Câu hỏi thật sự: **đếm ở đâu, theo cách nào, và đặt limiter ở tầng nào để vừa đúng vừa không trở thành vấn đề mới?** Và khi từ chối, client nhận được gì?

## Trực giác

Một chuỗi cửa hàng có chương trình "mỗi khách được giảm giá tối đa 3 lần mỗi ngày". Nếu mỗi chi nhánh tự ghi sổ riêng, khách đi 4 chi nhánh được giảm 12 lần. Muốn đúng, mọi chi nhánh phải hỏi **một sổ chung ở trụ sở**; nhưng gọi điện về trụ sở cho mỗi lần tính tiền thì chậm, và trụ sở mất liên lạc thì phải quyết định: cho giảm hay không. **Chỗ phép ví dụ sai:** gọi trụ sở mất vài phút còn gọi store như Redis mất cỡ một mili-giây; và hai chi nhánh gọi cùng lúc cần thao tác nguyên tử, điều mà phép ví dụ không nói tới.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Giải thích bằng ví dụ có số vì sao bộ đếm cục bộ trên N instance làm limit hiệu dụng thành N lần, và vì sao cách chia limit/N cũng sai.
2. Vẽ luồng kiểm tra dùng bộ đếm chung, chỉ ra race "đọc rồi ghi" và cách sửa bằng thao tác nguyên tử.
3. Chọn tầng đặt limiter (client, gateway, service) cho một kịch bản và nêu điều mỗi tầng bỏ lọt.
4. Viết một phản hồi 429 đúng (có `Retry-After` tính từ trạng thái limiter) và phân biệt 429 với 503.
5. Chia quota cho nhiều tenant theo nguyên tắc công bằng với số liệu cho trước, và quyết định fail open hay fail closed khi store của limiter chết.

## Phạm vi

- **Trong bài:** limiter phân tán (store chung, nguyên tử, lấy lượt cho phép theo lô), vị trí đặt limiter, mã 429 và `Retry-After`, quota theo tenant và chia công bằng, throttling (làm chậm) so với từ chối, hành vi khi store của limiter chết.
- **Ngoài bài (và học ở đâu):** thuật toán đếm → bài `limit-algorithms`; bỏ request khi cả hệ thống quá tải, ưu tiên request → bài `overload-protection`; client nên thử lại thế nào sau khi nhận 429 → bài `retry-discipline`; cấu hình Redis cluster → module `hld/distributed-systems/membership-and-partitioning`; đồng thuận/đồng hồ phân tán → module `hld/distributed-systems/time-and-ordering`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Instance · bộ đếm cục bộ / bộ đếm chung · thao tác nguyên tử (atomic) · race condition (nhắc lại một dòng) · API gateway · tenant · HTTP 429 và `Retry-After` · quota · throttling · fail open / fail closed.

## Thông điệp cốt lõi

Limiter trên nhiều server chỉ đúng khi **mọi server cùng thấy một bộ đếm** và cập nhật nó **nguyên tử**; cái giá là một round trip mỗi request và một thành phần mới có thể hỏng. Hãy đặt limiter **nhiều lớp**: lớp ngoài thô và rẻ, lớp trong tinh và biết ngữ cảnh. Khi từ chối, **nói cho client biết bao giờ thử lại** bằng 429 và `Retry-After`.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Bộ đếm cục bộ làm limit hiệu dụng phụ thuộc số instance; không có bộ đếm chung đúng thì rate limiting vô nghĩa khi scale out. Không phản hồi rõ ràng thì client không biết nên chờ hay bỏ. |
| Khi nào dùng — và khi nào không? | Store chung: khi cần limit chính xác theo khách. Lấy lượt cho phép theo lô: khi rate rất cao và chấp nhận chặn dư. Bộ đếm cục bộ thuần: khi chỉ cần bảo vệ từng instance. **Không** đặt limiter chỉ ở client (không tin được), và không dùng limit theo IP làm khoá duy nhất cho công bằng. |
| Nếu nó hỏng thì sao? | Store chết: fail open (mất bảo vệ) hoặc fail closed (tự gây sự cố); hot key làm một node store quá tải; `INCR` rồi `EXPIRE` không nguyên tử có thể tạo bộ đếm vĩnh viễn. |
| Đánh đổi là gì? | Độ chính xác ↔ độ trễ thêm mỗi request ↔ tải lên store ↔ độ phức tạp; chặt (hard cap) ↔ hiệu quả dùng tài nguyên (cho mượn phần dư). |

## Hiểu lầm thường gặp

- **"Thêm limiter vào code là xong."** Dễ tin vì chạy đúng khi thử một instance. Nhưng bộ đếm trong RAM chỉ đếm request tới instance đó.
- **"429 và 503 là một."** Cả hai là "từ chối tạm thời", nhưng 429 nói *bạn* gửi quá nhiều, 503 nói *server* đang quá tải. Client xử lý khác nhau.
- **"Giới hạn theo IP là công bằng."** Nhiều người dùng sau một NAT dùng chung IP (bị chặn oan), còn kẻ xấu đổi IP dễ dàng.
- **"Limiter phải chính xác tuyệt đối."** Với đa số API, sai số vài phần trăm đổi lấy ít round trip là đáng; chính xác tuyệt đối chỉ cần cho thứ như đăng nhập sai hay OTP.

## Ví dụ xuyên suốt

API công khai 4 instance (tình huống mở đầu), với hai loại khách (gói free và gói pro) và một endpoint "tạo báo cáo" tốn CPU hơn endpoint thường nhiều lần.

## Kế hoạch trực quan

1. **Hai sơ đồ kiến trúc cùng bố cục:** bộ đếm cục bộ (400 request/phút đều qua) và bộ đếm chung (limit đúng).
2. **Sequence race:** hai instance cùng đọc 99 và cùng cho qua, kèm cách sửa bằng thao tác nguyên tử.
3. **Sơ đồ ba tầng đặt limiter** (client → gateway → service) với bảng cái gì mỗi tầng thấy/bỏ lọt.
4. **Ví dụ chạy tay có số:** xác suất bị chặn oan khi chia limit/N (31,6% với 80 request); lấy lượt cho phép theo lô (30 lượt kẹt); chia công bằng max-min (850/100/50 trên 1.000).
5. **Ví dụ phản hồi 429** với `Retry-After` tính từ trạng thái token bucket và fixed window.
