---
type: lesson
id: hld/scale-and-performance/scalability/scale-up-vs-out
title: "Scale up hay scale out: hai hướng mở rộng cơ bản"
module: hld/scale-and-performance/scalability
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Khi một server không còn đủ tải, nên mua máy mạnh hơn hay thêm nhiều máy, và mỗi hướng đổi lấy điều gì?"
prerequisites: []
covers:
  - "Vertical Scaling (Scale Up)"
  - "Horizontal Scaling (Scale Out)"
  - "Shared Nothing Architecture"
  - "Scale Cube (X/Y/Z axis)"
focus: []
---

# Scale up hay scale out: hai hướng mở rộng cơ bản

<!-- BRIEF = "hợp đồng" của bài. Bài mở đầu module Scalability: dựng "bản đồ" hai hướng mở rộng và Scale Cube để ba bài sau (tầng ứng dụng, tầng dữ liệu, nút cổ chai) là những lần đi vào từng ô của bản đồ. Số liệu trong bài là giả định minh hoạ. -->

## Người học và điểm xuất phát

Developer backend đã học module Fundamentals: biết latency, throughput và availability là gì, biết "single point of failure" nghĩa là gì. Họ có thể đã từng thấy trang chậm hoặc lỗi 503 khi đông người, và phản xạ đầu tiên thường là "nâng cấp server". Điều họ còn thiếu: một cách **đếm** (cần bao nhiêu máy cho một mức tải, kể cả khi có máy hỏng) và một **bản đồ** để biết "mở rộng" có mấy kiểu khác nhau, chứ không chỉ "mua máy to" hoặc "thêm máy".

## Bối cảnh và tình huống mở đầu

Một ứng dụng đặt món giao tận nơi (giả định) chạy trên **một server**, xử lý được khoảng **500 request/giây**; ngày thường tải ~200 request/giây (khoảng 40% sức chứa) nên chưa ai lo. Đến 12:00 một hôm có chương trình khuyến mãi kèm thông báo đẩy, tải nhảy lên **3.000 request/giây** — gấp 6 lần sức chứa. Trang tải chậm dần, rồi hầu hết người dùng thấy lỗi hết thời gian chờ; đúng giờ cao điểm doanh thu của cả ngày. Đội kỹ thuật phải trả lời ngay trong buổi chiều: mở rộng bằng cách nào?

## Vấn đề

Hai phản ứng tự nhiên, mỗi cái hỏng một kiểu. (1) **Không làm gì / chờ tải giảm**: khi tải vượt sức chứa, hàng đợi request lớn dần; với giả định đơn giản, sau 1 giây thời gian chờ đã ~5 giây, sau 10 giây là ~50 giây — người dùng bỏ đi, thử lại, làm tải còn tăng. (2) **Mua máy to nhất có thể**: giải quyết được hôm nay, nhưng có ba cái giá — máy lớn buộc mua dự phòng cỡ lớn (và có thể đắt nhanh hơn sức chứa, tuỳ phần cứng), nâng cấp thường phải tạm dừng dịch vụ, và nếu máy duy nhất hỏng thì mất 100% sức chứa; tệ nhất, tải tăng gấp 10 lần thì không còn cỡ máy nào đủ. Câu hỏi thật sự: **bài toán chọn hướng là chọn thứ ta chấp nhận đánh đổi**, và cần một cách tính để chọn có cơ sở.

## Trực giác

Nhà bếp của một nhà hàng đông khách: có thể **thay bếp lớn hơn và thuê đầu bếp giỏi nhất** (scale up) hoặc **mở thêm nhiều bếp nhỏ giống hệt nhau** cùng nhận phiếu món (scale out). Bếp lớn thì ít phải phối hợp nhưng đắt, có trần, và bếp hỏng là cả nhà hàng ngừng; nhiều bếp nhỏ thì hỏng một bếp vẫn còn các bếp khác, nhưng cần người chia phiếu món và các bếp không được tranh nhau một kho nguyên liệu chung. **Chỗ phép ví dụ sai:** nhân bản một chương trình gần như miễn phí và tức thì, không như thuê thêm đầu bếp; nhưng *dữ liệu và trạng thái* thì không nhân bản miễn phí được — đó là lý do hai bài sau tồn tại.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. **Tính** số server cần cho một mức tải đỉnh, có dự phòng N+1, theo cả hai hướng; so sánh chi phí và độ sử dụng.
2. **Giải thích** vì sao scale out tăng *sức chứa* chứ không làm một request nhanh hơn khi hệ thống chưa quá tải.
3. **Chọn** scale up hay scale out cho một tình huống và bảo vệ bằng ít nhất ba tiêu chí (trần phần cứng, dự phòng khi hỏng, thời gian ngừng, ứng dụng có chia được không).
4. **Mô tả** Shared Nothing và chỉ ra cái giá nó đặt lên dữ liệu.
5. **Phân loại** một thay đổi thiết kế vào trục X, Y hoặc Z của Scale Cube.

## Phạm vi

- **Trong bài:** hai hướng mở rộng, tính số máy và dự phòng, phân biệt sức chứa với tốc độ một request, Shared Nothing, Scale Cube làm bản đồ.
- **Ngoài bài (và học ở đâu):** load balancer hoạt động ra sao → module `load-balancing`; giữ session khi thêm máy, auto scaling, hàng đợi đệm → bài `scaling-the-app`; replica và shard → bài `scaling-the-data` và module `hld/data/database-scaling`; chia ứng dụng thành services (trục Y) → module `architecture-styles`; tìm đúng chỗ cần mở rộng và giới hạn của việc thêm tài nguyên → bài `bottlenecks`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Sức chứa (capacity) · scale up / vertical scaling · scale out / horizontal scaling · load balancer (nhắc một dòng) · N+1 (dự phòng) · Shared Nothing · Scale Cube (trục X, Y, Z). Nhắc lại một dòng từ Fundamentals: throughput, latency, single point of failure.

## Thông điệp cốt lõi

Scale up là *làm một máy mạnh hơn*; scale out là *thêm nhiều máy giống nhau*. Scale up đơn giản nhưng có trần, dự phòng cỡ lớn tốn kém khi số máy ít và hỏng cả cụm; scale out gần như không có trần và chịu được một máy hỏng, nhưng đòi hỏi các máy **không dùng chung trạng thái** (Shared Nothing) và có thành phần chia tải. Scale out tăng *sức chứa*, không làm một request nhanh hơn. Scale Cube cho thấy "mở rộng" có ba kiểu — nhân bản (X), tách chức năng (Y), tách dữ liệu (Z) — và ba bài sau đi vào từng kiểu.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Một server có sức chứa hữu hạn; khi tải vượt sức chứa, request xếp hàng và cả hệ thống chậm hoặc lỗi. Phải có cách tăng sức chứa theo nhu cầu. |
| Khi nào dùng — và khi nào không? | Scale up: giai đoạn đầu, ứng dụng khó chia, dữ liệu một nút (vd database chính), cần giải pháp nhanh và đơn giản. Scale out: tải lớn hoặc biến động, cần chịu lỗi, ứng dụng chia được. **Không** scale out khi nút cổ chai nằm ở thành phần dùng chung (vd database duy nhất): thêm máy ứng dụng chỉ chuyển cổ chai đi chỗ khác (bài `bottlenecks`). |
| Nếu nó hỏng thì chuyện gì xảy ra? | Scale up: máy duy nhất hỏng → mất toàn bộ sức chứa. Scale out: mất 1/M sức chứa (M = tổng số máy); nhưng load balancer hoặc kho dữ liệu dùng chung thành điểm hỏng đơn mới nếu không nhân đôi. |
| Đánh đổi (trade-off) là gì? | Scale up: đơn giản ↔ có trần, dự phòng cỡ lớn tốn kém, dừng khi nâng cấp, một điểm hỏng. Scale out: không trần, chịu lỗi, giá tuyến tính ↔ phức tạp (chia tải, không dùng chung trạng thái, dữ liệu phân tán). |

## Hiểu lầm thường gặp

- **"Thêm máy thì mỗi request nhanh hơn."** Dễ tin vì "nhiều máy = nhanh hơn". Thực ra một request vẫn chạy trên *một* máy và mất thời gian như cũ; thêm máy chỉ giúp khi hệ thống đang quá tải (hết xếp hàng). Sửa bằng ví dụ 40 ms.
- **"Scale out luôn rẻ hơn scale up."** Dễ tin vì máy nhỏ rẻ. Nhưng thêm máy kéo theo chi phí khác (chia tải, vận hành, dữ liệu phân tán); ở quy mô nhỏ một máy đủ mạnh có thể đơn giản và rẻ hơn.
- **"Scale out là cứ nhân bản ứng dụng."** Chỉ đúng khi máy không giữ trạng thái riêng. Nhân bản ứng dụng mà vẫn giữ phiên đăng nhập trong RAM của từng máy sẽ hỏng (bài sau).
- **"Chỉ có hai hướng."** Scale Cube cho thấy còn tách theo chức năng (Y) và theo dữ liệu (Z), khác với việc chỉ nhân bản.

## Ví dụ xuyên suốt

Ứng dụng đặt món với đỉnh 3.000 request/giây trên máy 500 request/giây, và nó tiếp tục là tình huống của cả module (bài sau thêm session, đợt khuyến mãi dồn đơn, database và nút cổ chai).

## Kế hoạch trực quan

1. **Ví dụ chạy tay có số — hàng đợi khi quá tải** (500 vào-ra, 3.000 đến): cho thấy vì sao "chờ" không phải một lựa chọn.
2. **Sơ đồ so sánh hai hướng** cùng bố cục (1 máy to ↔ nhiều máy nhỏ sau load balancer).
3. **Bảng N+1**: số máy, chi phí, độ sử dụng, phần sức chứa mất khi hỏng một máy — để học viên tự tính lại. **Tương tác:** máy tính số máy/chi phí theo tải đỉnh và số máy hỏng chịu được.
4. **Sơ đồ Shared Nothing** (dùng chung ↔ không dùng chung) và **sơ đồ Scale Cube** ba trục cùng một ứng dụng, kèm bảng "trục nào ↔ bài nào".
