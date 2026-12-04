---
type: lesson
id: hld/scale-and-performance/scalability/scaling-the-app
title: "Mở rộng tầng ứng dụng: stateless, auto scaling và queue"
module: hld/scale-and-performance/scalability
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Làm sao thêm hoặc bớt server ứng dụng mà người dùng không nhận ra, kể cả khi tải tăng đột ngột?"
prerequisites:
  - "hld/scale-and-performance/scalability/scale-up-vs-out"
covers:
  - "Application Scaling"
  - "Stateless Services & Session Externalization"
  - "Auto Scaling"
  - "Queue-based Load Leveling"
focus: []
---

# Mở rộng tầng ứng dụng: stateless, auto scaling và queue

## Người học và điểm xuất phát

Developer backend đã học bài `scale-up-vs-out`: biết scale out là thêm nhiều server giống nhau sau một thành phần chia request (load balancer), và biết scale out chỉ tăng *sức chứa*, không làm một request nhanh hơn. Từ module `fundamentals` họ nhớ một dòng về stateless/stateful. Họ còn thiếu: *khi thật sự thêm server thứ hai, vì sao hệ thống đang chạy tốt lại hỏng theo cách khó hiểu, và làm thế nào để số server tự co giãn theo tải*. Nhiều người từng gặp "đăng nhập xong bị văng ra" hoặc "giỏ hàng tự trống" mà chưa gọi tên được nguyên nhân.

## Bối cảnh và tình huống mở đầu

Một ứng dụng đặt món giao tận nơi (giả định) chạy trên **một server**, mỗi server xử lý ~500 request/giây (giả định). Cao điểm trưa lên ~3.000 request/giây, nên đội thêm server thứ hai sau load balancer. Ngay sau đó chăm sóc khách hàng nhận khiếu nại: khách vừa đăng nhập xong, bấm vào giỏ hàng thì bị yêu cầu đăng nhập lại; có lúc giỏ hàng trống rỗng, bấm lại thì có hàng trở lại. Không có lỗi nào trong log, không server nào chết. Lỗi chỉ xuất hiện *từ khi có hai server*.

## Vấn đề

Thang cách ngây thơ, mỗi cách hỏng một kiểu: (1) quay lại một server to hơn — hết đường vì có trần phần cứng (bài trước); (2) **sticky session** — ghim mỗi người dùng vào một server: hết lỗi văng, nhưng tải bị lệch, server chết là mọi người bị ghim vào nó mất phiên, và server mới thêm vào lúc cao điểm không nhận được người cũ nên không gánh được gì; (3) **sao chép session** giữa mọi server — mỗi server giữ phiên của *mọi người*, nên bộ nhớ và lưu lượng đồng bộ nhân lên theo số server. Cả ba né một câu hỏi: **trạng thái của người dùng nên nằm ở đâu để server nào phục vụ cũng được?** Sau khi trả lời xong, còn câu hỏi thứ hai: số server nên tự đổi thế nào khi tải đổi — và điều gì xảy ra khi tải tăng *nhanh hơn* thời gian khởi động một server, hoặc khi công việc có thể *chờ* được.

## Trực giác

Hãy nghĩ tới **một nhà hàng nhiều nhân viên phục vụ**. Nếu mỗi nhân viên nhớ order của khách trong đầu, khách phải gọi đúng người mình đã gọi; nhân viên nghỉ thì order biến mất. Nếu mọi order được ghi vào **phiếu ở quầy chung**, nhân viên nào cũng nhận bàn tiếp theo được, và có thể thêm hoặc cho nghỉ bớt người mà khách không để ý. Hàng đợi giống **các phiếu chờ bếp**: khách gọi liên tục, bếp làm theo tốc độ của bếp, phiếu chờ trên giá. **Chỗ phép ví dụ sai:** quầy phiếu chung là một thứ mới mà mọi nhân viên đều *phụ thuộc*; nó hỏng hay quá tải thì cả nhà hàng đứng. Còn giá phiếu chờ không tạo thêm sức nấu: nếu khách gọi nhanh hơn bếp làm *mãi mãi*, giá phiếu đầy đến mức tràn.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Giải thích vì sao thêm server làm hỏng phiên đăng nhập khi session nằm trong RAM của từng server, và tính tỉ lệ request rơi vào server không giữ phiên.
2. Chỉ ra bốn loại trạng thái cục bộ thường gặp (session, tệp tải lên, cache trong RAM, tác vụ định kỳ) và chọn nơi chuyển chúng ra, nêu thứ mới mà ta phải phụ thuộc.
3. Tính khoảng trống năng lực khi auto scaling phản ứng chậm hơn cú sốc tải, và nêu ít nhất ba cách thu hẹp nó.
4. Tính backlog, thời gian chờ của đơn cuối và thời gian xả hàng đợi từ tốc độ đến và tốc độ xử lý.
5. Chọn công cụ (stateless, auto scaling, theo lịch, queue, hoặc công cụ ở module khác) cho một triệu chứng tải cho trước, và nêu khi nào queue không phù hợp.

## Phạm vi

- **Trong bài:** vì sao tầng ứng dụng mở rộng được nếu stateless; session externalization (store dùng chung, token phía client ở mức nhắc tên); vòng lặp auto scaling (đo → so mục tiêu → thêm/bớt), độ trễ khởi động, flapping; scale theo lịch; hàng đợi làm đệm (backlog, thời gian xả), các giới hạn của nó.
- **Ngoài bài (và học ở đâu):** thuật toán chia request, health check → module `load-balancing`; broker cụ thể, delivery semantics, idempotency, dead-letter → module `messaging`; xác thực/token chi tiết → module `identity-and-access`; trạng thái nằm ở database, replica và shard → bài `scaling-the-data`; chọn *chỗ* cần mở rộng → bài `bottlenecks`; giới hạn tốc độ để bảo vệ → module `rate-limiting`; cấu hình HPA/cloud cụ thể.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Application scaling (mở rộng tầng ứng dụng) · session · stateless / stateful (nhắc lại một dòng) · sticky session · session store (session externalization) · scale out / scale in · auto scaling · metric và target (mục tiêu) · warm-up (thời gian khởi động) · cooldown / stabilization · flapping · scheduled scaling (theo lịch) · queue · producer / consumer (worker) · backlog · drain (xả) · queue-based load leveling.

## Thông điệp cốt lõi

Tầng ứng dụng mở rộng dễ *nếu nó không giữ trạng thái*: mọi server thay thế được nhau thì thêm hay bớt tuỳ ý. Auto scaling co giãn theo tải nhưng **luôn chậm hơn cú sốc**, nên cú sốc ngắn hoặc biết trước cần thêm công cụ khác. Hàng đợi **đổi độ trễ lấy việc không phải mua sức chứa cho đỉnh**, và chỉ là đệm, không phải sức chứa.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Thêm server mà server còn giữ trạng thái riêng thì hỏng theo cách khó thấy; số server cố định thì phí lúc rảnh và sập lúc cao điểm; phục vụ thẳng cú sốc thì phải mua sức chứa cho đỉnh ngắn. |
| Khi nào nên dùng — và khi nào **không** nên? | Stateless: gần như luôn (mặc định cho tầng ứng dụng). Auto scaling: tải biến thiên, chấp nhận độ trễ phản ứng; không đủ cho cú sốc nhanh hơn thời gian khởi động. Queue: công việc ghi/xử lý có thể trì hoãn; **không** dùng khi người gọi cần câu trả lời đồng bộ tức thì (vd đọc thực đơn) hoặc khi tải trung bình lâu dài vượt tốc độ xử lý. |
| Nếu nó hỏng thì chuyện gì xảy ra? | Session store chết → mọi người bị văng hoặc không phục vụ được; auto scaling bị lỗi metric → không co giãn; queue không bền hoặc đầy → mất đơn; consumer scale vô hạn → chuyển quá tải xuống database. |
| Đánh đổi (trade-off) là gì? | Stateless: thêm một phụ thuộc (store dùng chung) và một lần gọi mạng cho mỗi request. Auto scaling: tiết kiệm tiền đổi lấy độ trễ phản ứng và độ phức tạp cấu hình. Queue: không mua sức chứa cho đỉnh đổi lấy độ trễ xử lý, trải nghiệm bất đồng bộ và nguy cơ xử lý trùng/sai thứ tự. |

## Hiểu lầm thường gặp

- **"Stateless nghĩa là hệ thống không có trạng thái."** Dễ tin vì từ "stateless". Thực ra trạng thái *được chuyển chỗ* (store dùng chung, database, token), không biến mất. Sửa: hỏi "trạng thái này giờ nằm ở đâu và ai phụ thuộc vào đó?".
- **"Sticky session là cách rẻ nhất để scale out."** Dễ tin vì sửa được lỗi văng chỉ bằng một cấu hình. Nhưng nó giữ trạng thái trong RAM từng server nên server chết hoặc scale in làm mất phiên, và tải lệch. Sửa: xem phép tính khi một server chết.
- **"Có auto scaling là cú sốc nào cũng chịu được."** Dễ tin vì cái tên. Nhưng từ lúc đo thấy quá tải đến lúc server mới nhận request có một khoảng trống; trong khoảng đó hệ thống chịu một mình. Sửa: tính khoảng trống bằng số.
- **"Hàng đợi làm hệ thống nhanh hơn."** Dễ tin vì thấy API trả lời nhanh. Thực ra tổng công việc không đổi; hàng đợi chỉ dời việc chờ sang chỗ khác. Sửa: tính thời gian chờ của đơn cuối.

## Ví dụ xuyên suốt

Ứng dụng đặt món giao tận nơi (giả định): một server 500 request/giây; cao điểm trưa 3.000 request/giây; đợt khuyến mãi 12:00 có push notification đẩy lượng đặt đơn từ 50 lên 600 đơn/giây trong 60 giây; mỗi worker xử lý 100 đơn/giây; khởi động một server mới mất ~2 phút. Cùng bộ số giả định này dùng cho cả module `scalability`.

## Kế hoạch trực quan

1. **Sequence của chính lỗi:** người dùng đăng nhập ở server A, request kế tiếp tới server B và bị yêu cầu đăng nhập lại — hình mở đầu, chứng minh lỗi nằm ở *trạng thái đặt trong server*, không phải ở load balancer.
2. **Kiến trúc trước/sau:** server giữ session trong RAM so với server stateless + session store dùng chung, cùng bố cục (Client → Load balancer → App → Store).
3. **Vòng lặp auto scaling** (đo → so mục tiêu → thêm server → khởi động → nhận tải) và **dòng thời gian của một cú sốc** cho thấy khoảng trống 180 giây với con số.
4. **Kiến trúc có hàng đợi** (App → Queue → Worker → Database) và **bảng độ sâu hàng đợi theo thời gian** để thấy backlog dâng rồi xả.
5. **Ví dụ chạy tay có số:** (a) xác suất request rơi sai server = (N−1)/N; (b) khoảng trống 2.000 req/s × 180 s; (c) backlog 18.000 đơn, chờ 60 s, xả 72 s với 3 worker.
6. **Tương tác:** máy tính hàng đợi (tốc độ đến, thời gian đỉnh, số worker → backlog, thời gian chờ, thời gian xả).
