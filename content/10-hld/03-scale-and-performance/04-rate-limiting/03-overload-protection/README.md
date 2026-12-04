---
type: lesson
id: hld/scale-and-performance/rate-limiting/overload-protection
title: "Khi quá tải: load shedding, traffic shaping và ưu tiên request"
module: hld/scale-and-performance/rate-limiting
kind: concept
status: drafted
duration_min: 35
roadmap_no: null
question: "Khi tổng tải vượt khả năng xử lý dù mọi khách đều đúng hạn mức, hệ thống nên bỏ request nào, làm trơn lưu lượng ra sao, và ai được ưu tiên để phần còn lại vẫn được phục vụ tốt?"
prerequisites:
  - "hld/scale-and-performance/rate-limiting/limiter-in-practice"
covers:
  - "Load Shedding"
  - "Traffic Shaping"
  - "Request Prioritization"
focus: []
---

# Khi quá tải: load shedding, traffic shaping và ưu tiên request

<!-- BRIEF của bài: đã viết thật, CHƯA review và CHƯA kiểm chứng nguồn (xem research.md). -->

## Người học và điểm xuất phát

Developer đã biết limiter theo từng khách (hai bài trước): mỗi khách có hạn mức, vượt thì bị 429. Điều còn thiếu: limiter theo khách không biết *tổng* tải so với sức chứa của hệ thống. Nhiều người tin rằng "đã có rate limit thì không thể quá tải" hoặc "quá tải thì chỉ cần xếp hàng, ai rồi cũng được phục vụ". Họ có thể đã thấy một trang chậm dần rồi chết hẳn khi có đợt khuyến mãi mà không hiểu vì sao hệ thống không "tự hồi phục" khi tải giảm.

## Bối cảnh và tình huống mở đầu

Một sàn thương mại điện tử mở đợt flash sale lúc 20:00. Dịch vụ thanh toán xử lý được tối đa 1.000 request/giây (giả định), nhận request vào một hàng đợi FIFO không giới hạn. Đúng 20:00:00, lượng request nhảy lên 3.000/giây vì hàng trăm nghìn khách cùng bấm mua; mỗi khách vẫn trong hạn mức cá nhân nên limiter không chặn ai. Client có timeout 5 giây. Chỉ vài giây sau, trang thanh toán đứng hình với hầu hết khách, và khi lượng request thật sự giảm xuống 1.000/giây, hệ thống vẫn không hồi phục ngay vì hàng đợi chứa hàng chục nghìn request cũ mà client đã bỏ đi.

## Vấn đề

Bốn cách ngây thơ, mỗi cách hỏng một kiểu: (1) thêm server (autoscale) — mất vài phút (giả định) để có instance mới, quá chậm cho đợt tăng đột ngột và tốn tiền; (2) tăng timeout và độ dài hàng đợi — chỉ làm mỗi request chờ lâu hơn, bộ nhớ phình ra, vẫn quá hạn; (3) rate limit theo khách chặt hơn — vô ích vì mỗi khách đều đúng hạn mức, tổng mới là vấn đề, và chặt hơn thì chặn oan khi hệ thống rảnh; (4) cứ xử lý FIFO cho tới khi hết — từ một thời điểm, mọi request server xử lý đều là request client đã bỏ, thông lượng hữu ích về gần 0. Câu hỏi thật sự: **khi tải thật sự vượt sức chứa, ta chủ động bỏ phần nào, và bảo vệ phần nào?**

## Trực giác

Một nhà hàng có 20 bàn. Nếu nhận mọi khách vào xếp hàng trong bếp, ai cũng chờ hai tiếng rồi bỏ về; bếp vẫn nấu món cho người đã đi. Nhà hàng thông minh nói "hết bàn" ngay ở cửa: người được nhận vẫn được phục vụ bình thường, người bị từ chối biết sớm để đi chỗ khác. Khách đã đặt bàn trước (ưu tiên) được giữ chỗ trước khách vãng lai. **Chỗ phép ví dụ sai:** khách xếp hàng ngoài cửa không tốn tài nguyên của bếp, còn request đang chờ thì giữ kết nối, bộ nhớ và luồng xử lý của server; và khách bị từ chối ngoài đời thường không quay lại ngay, còn client tự động thì thử lại tức thì nếu không được dặn khác.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Tính thời gian chờ của request mới và thời điểm thông lượng hữu ích sụp khi tải vượt sức chứa với timeout cho trước.
2. Giải thích vì sao từ chối sớm tốt hơn xếp hàng dài, và tính giới hạn số request đang xử lý từ thông lượng × thời gian xử lý.
3. Phân loại request theo mức ưu tiên và tính request nào bị bỏ khi tải vượt sức chứa.
4. Phân biệt rate limiting, load shedding và traffic shaping (mục đích, tín hiệu quyết định, hành động) và chọn công cụ cho tình huống.
5. Phát hiện lỗi cấu hình của cơ chế bảo vệ quá tải (health check bị bỏ, ngưỡng, retry, ưu tiên do client tự khai).

## Phạm vi

- **Trong bài:** quá tải và sụp thông lượng hữu ích, load shedding (giới hạn số request đang xử lý, độ trễ hàng đợi), ưu tiên request, traffic shaping, cách ba công cụ này khác rate limiting và phối hợp với nhau.
- **Ngoài bài (và học ở đâu):** thuật toán đếm → bài `limit-algorithms`; 429 và Retry-After → bài `limiter-in-practice`; client thử lại thế nào khi bị từ chối → bài `retry-discipline`; **Backpressure** (báo ngược cho nguồn gửi chậm lại trong pipeline/queue) → module `hld/architecture-and-integration/messaging`; circuit breaker, bulkhead → module `hld/architecture-and-integration/distributed-patterns`; autoscaling → module `hld/scale-and-performance/scalability`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Sức chứa (capacity) · quá tải · goodput (thông lượng hữu ích) · hàng đợi FIFO (nhắc lại một dòng) · load shedding · request đang xử lý (in-flight) · Định luật Little (nêu một dòng) · mức ưu tiên · traffic shaping · policing.

## Thông điệp cốt lõi

Khi tải vượt sức chứa, **xếp hàng dài là cách hỏng nhất**: thông lượng hữu ích sụp về gần 0 vì server xử lý toàn request đã quá hạn. **Từ chối sớm và có chủ đích** (load shedding) giữ phần được nhận chạy tốt; **ưu tiên** quyết định ai bị bỏ trước; **traffic shaping** thì làm trơn lưu lượng đi *ra* thay vì bỏ. Ba công cụ này trả lời câu hỏi khác với rate limiting theo khách.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Rate limit theo khách không chống được tổng tải vượt sức chứa; không bỏ có chủ đích thì hàng đợi tự bỏ một cách tồi tệ nhất (mọi người chờ rồi đều quá hạn). |
| Khi nào dùng — và khi nào không? | Load shedding + ưu tiên: tải tương tác vượt sức chứa, đặc biệt đợt tăng ngắn hơn thời gian autoscale. Traffic shaping: khi bên nhận chịu tốc độ cố định và client chấp nhận trễ (batch, gửi sang đối tác). **Không** shape lưu lượng tương tác cần phản hồi nhanh; **không** bỏ request mà không báo client biết bao giờ thử lại. |
| Nếu nó hỏng thì sao? | Ngưỡng quá thấp bỏ thừa (tự gây sự cố một phần); quá cao thì muộn; bỏ cả health check làm load balancer rút instance khoẻ khỏi vòng; client tự khai "ưu tiên cao" làm ưu tiên vô nghĩa; client thử lại ngay khuếch đại tải. |
| Đánh đổi là gì? | Chất lượng cho phần được nhận ↔ số request bị từ chối; ưu tiên cao ↔ đói tài nguyên cho mức thấp; shaping làm trơn ↔ thêm độ trễ và cần bộ đệm. |

## Hiểu lầm thường gặp

- **"Đã có rate limit thì không thể quá tải."** Dễ tin vì limiter chặn "người dùng xấu". Nhưng 300.000 người dùng tử tế, mỗi người trong hạn mức, vẫn có thể cộng lại vượt sức chứa.
- **"Hàng đợi lớn hơn là an toàn hơn."** Hàng đợi chỉ dời vấn đề thành độ trễ: tải vượt sức chứa thì hàng đợi dài mãi, và mỗi request chờ quá timeout.
- **"Từ chối request là hệ thống đã hỏng."** Ngược lại: từ chối có kiểm soát là cách để phần còn lại *không* hỏng. Hỏng là khi mọi request đều quá hạn.
- **"Traffic shaping và rate limiting là một."** Đều giới hạn tốc độ, nhưng rate limiting *từ chối* phần vượt, shaping *giữ lại và thả đều*, và thường áp cho lưu lượng đi ra.

## Ví dụ xuyên suốt

Dịch vụ thanh toán trong đợt flash sale (tình huống mở đầu), cùng ba loại request: thanh toán (quan trọng), duyệt hàng (thường), phân tích hành vi (nền); và một job gửi email cho đối tác chỉ chịu 100 email/giây.

## Kế hoạch trực quan

1. **Bảng dòng thời gian** của sự cố: hàng đợi dài ra, thời gian chờ vượt timeout ở giây 2,5, server làm việc vô ích từ giây 7,5.
2. **Sơ đồ luồng cửa nhận** (đếm request đang xử lý, từ chối khi vượt giới hạn), cùng kiểu bố cục với các sơ đồ bài trước.
3. **Ví dụ chạy tay có số:** giới hạn đang xử lý = 1.000 × 0,1 = 100; từ chối cũng tốn công (895 thay vì 1.000); ưu tiên so với bỏ ngẫu nhiên (0 so với 100 thanh toán mất).
4. **Sơ đồ ưu tiên** (phân loại → ba mức → cửa nhận) và **sơ đồ shaping** (bộ đệm làm trơn).
5. **Bảng so sánh** ba công cụ và **bảng quyết định** theo triệu chứng.
6. **Tương tác (tuỳ chọn):** kéo tải vào so với sức chứa, bật/tắt load shedding, xem goodput.
