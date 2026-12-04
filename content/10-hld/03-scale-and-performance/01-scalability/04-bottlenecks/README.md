---
type: lesson
id: hld/scale-and-performance/scalability/bottlenecks
title: "Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng"
module: hld/scale-and-performance/scalability
kind: concept
status: reviewed
duration_min: 35
roadmap_no: null
question: "Làm sao biết nên thêm tài nguyên vào đâu thì hệ thống mới chịu được nhiều tải hơn, và vì sao thêm mãi vào cùng một chỗ thì cuối cùng gần như vô ích?"
prerequisites:
  - "hld/scale-and-performance/scalability/scaling-the-app"
  - "hld/scale-and-performance/scalability/scaling-the-data"
covers:
  - "Bottleneck Identification"
  - "Resource Optimization"
  - "Diminishing Returns of Scaling"
focus: []
---

# Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng

## Người học và điểm xuất phát

Developer backend đã học ba bài trước: hai hướng scale up/scale out, cách mở rộng tầng ứng dụng (stateless, auto scaling, queue) và tầng dữ liệu (replica cho đọc, shard cho ghi). Họ có sẵn "bộ công cụ mở rộng" nhưng **chưa có cách chọn công cụ nào, ở tầng nào**. Từ module `fundamentals` họ đã biết latency, throughput và Amdahl's law ở mức một dòng. Điều họ còn thiếu: nhiều người từng được bảo "tăng thêm server cho nhanh" rồi thấy trang vẫn chậm, hoá đơn thì tăng; bài này gọi tên nguyên nhân và đưa ra cách tìm.

## Bối cảnh và tình huống mở đầu

Ứng dụng đặt món (xuyên suốt module) chạy khuyến mãi trưa: giả định có **1.500 đơn muốn đặt mỗi giây** ở đỉnh, nhưng hệ thống chỉ hoàn tất khoảng 800 đơn/giây, phần còn lại bị chờ rồi báo lỗi. Đội quyết định tăng tầng ứng dụng từ 4 lên 8 server. Hoá đơn tầng ứng dụng gấp đôi; đến khuyến mãi hôm sau, số đơn hoàn tất vẫn khoảng 800/giây và khách vẫn thấy lỗi. Chuyện lạ là CPU của 8 server chỉ khoảng 20%.

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) **thêm server cho tầng đang nghi ngờ nhất** — đoán sai tầng thì tiền mất mà không đổi gì; (2) **tối ưu mọi thứ một chút** — tốn công khắp nơi, tầng thật sự chặn vẫn nguyên; (3) **thêm đến khi hết lỗi** — kể cả khi đúng tầng, mỗi server thêm vào đóng góp ít hơn server trước và đến một điểm chi phí vượt lợi ích (hoặc throughput còn giảm). Câu hỏi thật: **tầng nào đang giới hạn cả hệ thống, và thêm tài nguyên vào đó đáng đến đâu?**

## Trực giác

Dây chuyền **một quán ăn giờ trưa**: bốn đầu bếp nấu rất nhanh nhưng cả quán chỉ có **một máy quẹt thẻ**. Thuê thêm đầu bếp không làm khách ra về nhanh hơn; số khách phục vụ mỗi giờ bằng tốc độ của máy quẹt thẻ. Sửa/đổi máy mới thì chỗ chặn kế tiếp lộ ra (có thể là bàn dọn chậm). **Chỗ phép ví dụ sai:** trong hệ thống thật, các tầng không đứng thành một hàng cố định: cache hit bỏ qua database, một số yêu cầu không cần thanh toán, nên nút cổ chai *đổi chỗ* theo loại tải và theo thời điểm.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Tính throughput của một chuỗi xử lý từ sức chứa từng tầng, chỉ ra nút cổ chai và mức sử dụng (utilization) của mỗi tầng.
2. Áp dụng ba câu hỏi utilization / saturation / errors cho từng tài nguyên để xác định tài nguyên bão hoà, và giải thích vì sao CPU thấp không có nghĩa là hệ thống khoẻ.
3. Mô tả vòng lặp đo → tìm nút cổ chai → sửa chỗ rẻ nhất → đo lại, và dự đoán nút cổ chai kế tiếp sau mỗi lần sửa.
4. Xếp thứ bậc tối ưu tài nguyên (bớt việc > dùng lại > làm rẻ hơn > thêm sức) cho một tình huống cụ thể.
5. Tính speedup theo Amdahl, giải thích vì sao mỗi server thêm cho lợi ích nhỏ dần, và nêu được vì sao chi phí phối hợp có thể làm throughput giảm.

## Phạm vi

- **Trong bài:** throughput của chuỗi tầng = tầng nhỏ nhất; USE (utilization, saturation, errors); vòng lặp đo–sửa–đo; thứ bậc Resource Optimization; Diminishing Returns (Amdahl, coordination cost); headroom (không chạy sát 100%); đoạn tổng kết module.
- **Ngoài bài (và học ở đâu):** công cụ giám sát và dashboard, tracing → module `observability`; profiling mã và load test → module `performance-engineering`; cache → module `caching`; giới hạn tốc độ để bảo vệ tầng sau → module `rate-limiting`; chi tiết replica/shard → `hld/data/database-scaling`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

nút cổ chai (bottleneck) · sức chứa (capacity) · mức sử dụng (utilization) · bão hoà (saturation) · lỗi (errors) · headroom (khoảng dự phòng) · bớt việc / dùng lại / làm rẻ hơn / thêm sức (thứ bậc tối ưu) · phần tuần tự (serial fraction) · speedup · hiệu suất (efficiency) · coordination cost (chi phí phối hợp). Amdahl's law đã biết từ `fundamentals`, chỉ nhắc lại một dòng.

## Thông điệp cốt lõi

Sức chứa cả hệ thống bằng sức chứa của tầng chật nhất, nên thêm tài nguyên ở tầng khác là tiền mất. Muốn mở rộng đúng, hãy **đo trước** (mỗi tài nguyên: sử dụng, hàng chờ, lỗi), sửa chỗ rẻ nhất, rồi đo lại vì nút cổ chai sẽ dời sang chỗ khác. Và ngay cả đúng chỗ, thêm mãi sẽ cho lợi ích nhỏ dần.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? (vấn đề gì xuất hiện nếu không có) | Không biết nút cổ chai thì mở rộng bằng đoán: tăng server cho tầng không bị chặn thì chi phí tăng mà throughput không đổi |
| Khi nào nên dùng — và khi nào **không** nên? | Dùng mỗi khi hệ thống chậm/lỗi hoặc trước khi mua thêm tài nguyên. Không cần phân tích sâu khi tải còn xa giới hạn và chưa có triệu chứng; đừng tối ưu sớm thứ chưa đo |
| Nếu nó hỏng thì chuyện gì xảy ra? | Đo sai (trung bình dài che đỉnh ngắn, chỉ nhìn CPU) → sửa nhầm chỗ; sửa nút cổ chai mà không bảo vệ tầng sau → tầng sau quá tải thật sự |
| Đánh đổi (trade-off) là gì? | Đo và phân tích tốn công, tối ưu mã làm mã phức tạp hơn; nhưng rẻ hơn mua thêm tài nguyên mãi mãi. Chạy ở mức sử dụng thấp (có headroom) tốn tiền hơn nhưng chịu được đỉnh ngắn |

## Hiểu lầm thường gặp

1. **"CPU còn rảnh nghĩa là hệ thống còn dư sức."** Người ta tin vì CPU là chỉ số dễ xem nhất. Sai khi nút cổ chai là thứ khác (cổng thanh toán, connection pool, khoá, đĩa); server có thể rảnh CPU vì phần lớn thời gian đang *chờ*. Sửa: xem cả hàng chờ (saturation) và lỗi, trên *mọi* tài nguyên.
2. **"Thêm server luôn làm nhanh hơn."** Tin vì bài trước dạy scale out. Thêm server tăng sức chứa của *tầng đó*; không giúp nếu tầng khác chặn và không làm một request đơn lẻ nhanh hơn.
3. **"Sửa nút cổ chai xong là xong."** Sau khi sửa, tầng chật nhất kế tiếp trở thành nút cổ chai; đôi khi nó còn bị quá tải thật vì trước đó được che bởi nút cũ.
4. **"Tối ưu mã là việc của giai đoạn sau, cứ mua thêm máy."** Tin vì máy rẻ hơn công. Nhưng bớt việc thừa (vd gọi database thừa) làm lợi cho mọi tầng và mãi mãi, còn máy là chi phí lặp lại hằng tháng.

## Ví dụ xuyên suốt

Chuỗi thanh toán của ứng dụng đặt món (giả định): load balancer 50.000 đơn/s → 4 server ứng dụng × 500 = 2.000 đơn/s → database 1.200 đơn/s (= 7.200 truy vấn/s dành cho luồng đặt đơn ÷ 6 truy vấn/đơn) → cổng thanh toán của đối tác 800 đơn/s; nhu cầu đỉnh 1.500 đơn/giây. Đây là một lát cắt riêng của luồng đặt đơn, đơn vị quy về đơn/giây. Đi qua đúng chuỗi này từ đầu đến cuối bài: đoán sai (thêm server) rồi đo và sửa từng nút cổ chai.

## Kế hoạch trực quan

- **Sơ đồ then chốt:** (1) chuỗi bốn tầng với sức chứa ghi trên từng ô, tầng nhỏ nhất tô khác màu — *chứng minh throughput = tầng nhỏ nhất*; (2) vòng lặp đo → tìm → sửa → đo lại; (3) bảng USE điền số cho từng tầng — *chứng minh CPU thấp vẫn có thể là nút chặn*; (4) bảng "sửa từng nút" cho thấy nút cổ chai dời từ cổng thanh toán → database → cổng thanh toán → ứng dụng; (5) bảng Amdahl và bảng USL — *chứng minh lợi ích mỗi server nhỏ dần rồi có thể âm*.
- **Ví dụ chạy tay có số:** tính throughput, utilization từng tầng, và capacity cần có khi chừa headroom 30% (1.500 / 0,7 ≈ 2.143).
- **Tương tác:** `calc-chain` (nhập sức chứa từng tầng → nút cổ chai và tầng kế tiếp) và `calc-amdahl` (kéo phần tuần tự và số server → speedup, hiệu suất).
