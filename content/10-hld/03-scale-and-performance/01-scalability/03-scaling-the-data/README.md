---
type: lesson
id: hld/scale-and-performance/scalability/scaling-the-data
title: "Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào"
module: hld/scale-and-performance/scalability
kind: concept
status: reviewed
duration_min: 35
roadmap_no: null
question: "Vì sao thêm bản sao database giúp đọc được nhiều hơn mà không giúp ghi được nhiều hơn, và khi ghi quá tải thì muốn mở rộng phải trả giá gì?"
prerequisites:
  - "hld/scale-and-performance/scalability/scale-up-vs-out"
covers:
  - "Database Scaling"
  - "Read Scaling"
  - "Write Scaling"
focus: []
---

# Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào

## Người học và điểm xuất phát

Developer backend đã biết database là gì và đã học bài `scale-up-vs-out` (mua máy to hơn hay thêm nhiều máy; scale out đổi sự đơn giản lấy sức chứa). Họ vừa thấy bài `scaling-the-app` hoặc sắp thấy: thêm server ứng dụng dễ vì chúng không giữ trạng thái. Điều họ còn thiếu: **database là nơi giữ trạng thái**, nên "cứ thêm máy" không áp dụng nguyên xi — bản sao phải giống bản gốc. Nhiều người đã nghe "thêm read replica cho nhanh" mà chưa tự trả lời được vì sao nó không cứu được một database bị quá tải *do ghi*.

## Bối cảnh và tình huống mở đầu

App đặt món (giả định, xem bộ số chung của module). Tầng ứng dụng đã scale out, nhưng giờ mọi server đều đọc và ghi vào **một** database chính. Ngày thường nó gánh khoảng 5.000 lượt đọc (xem thực đơn) và 300 lượt ghi (đặt đơn) mỗi giây, trên một máy chịu được khoảng 10.000 thao tác/giây (giả định) — khoảng 53% sức. Sau đợt quảng cáo, lượt đọc tăng lên khoảng 24.000/giây và lượt ghi lên 1.500/giây (tổng 25.500, gấp hơn hai lần rưỡi sức máy). CPU database kẹt ở 100%, truy vấn xếp hàng dài rồi hết thời gian chờ, và **thêm server ứng dụng không giúp gì** — chúng chỉ gửi thêm việc cho cùng một database.

## Vấn đề

Hai cách ngây thơ, mỗi cách hỏng một kiểu:

1. **Mua database to hơn (scale up).** Chạy được ngay, không đổi code. Nhưng có trần phần cứng, giá tăng nhanh ở khoảng đầu cao, và vẫn chỉ có *một* máy giữ mọi thứ (điểm lỗi đơn). Là bước đầu hợp lý, không phải lời giải cuối.
2. **Dựng thêm một database thứ hai rồi chia tải ngẫu nhiên.** Mỗi máy nhận một nửa lượt ghi riêng, nên hai máy có **dữ liệu khác nhau**: khách đặt đơn ở máy A, lần sau trang "đơn của tôi" hỏi máy B và báo "chưa có đơn nào". Hỏng *tính đúng đắn*, không phải tốc độ.

Câu hỏi thật: làm sao có *nhiều bản sao* mà dữ liệu vẫn giống nhau, và bản sao giúp được phần nào của tải? Câu trả lời tách thành hai nửa rất khác nhau: **đọc** và **ghi**.

## Trực giác

Hình dung một quán có **một cuốn sổ gốc** do một thu ngân giữ. Khách chỉ muốn xem thực đơn thì không cần chạm sổ gốc: ta **photo thực đơn thành nhiều bản** phát cho nhiều bàn. Càng nhiều bản photo, càng nhiều người xem cùng lúc. Nhưng mỗi lần giá đổi, **mọi bản photo phải được sửa lại** — người giữ bản photo nào cũng phải làm đủ mọi thay đổi. Photo thêm giúp người đọc, không giúp người sửa.

Muốn nhiều người *sửa* được cùng lúc thì phải **mở thêm quầy, mỗi quầy giữ một cuốn sổ riêng cho một nhóm khách** — và đổi lại, câu hỏi "tổng doanh thu hôm nay" phải hỏi mọi quầy.

**Chỗ phép ví dụ sai:** máy photo cho bản sao ngay lập tức; còn replica thật nhận thay đổi *trễ* một chút (từ vài mili-giây đến lâu hơn), nên có lúc bản sao còn cũ. Và "nhóm khách" trong ví dụ là một sự chia cố định, còn với dữ liệu thật, chọn cách chia là quyết định khó nhất.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Giải thích vì sao thêm replica tăng sức chứa đọc nhưng không tăng sức chứa ghi (mỗi replica phải áp dụng mọi lần ghi).
2. Tính dung lượng đọc tối đa của hệ có n node khi tải ghi là W (`n × (C − W)`), và số node cần cho một mức tải đọc cho trước.
3. Nhận ra tình huống bị ảnh hưởng bởi replication lag (đọc ngay sau khi ghi thấy dữ liệu cũ) và nêu một cách giảm thiểu.
4. Xếp các cách mở rộng ghi từ rẻ đến đắt và nêu khi nào mới cần shard.
5. Chọn shard key cho một bảng cho trước, phát hiện nguy cơ hot shard và truy vấn xuyên shard.

## Phạm vi

- **Trong bài:** bản đồ ba loại công cụ A/B/C (tối ưu/scale up, replica, shard); read scaling bằng replica; vì sao replica không scale ghi; replication lag ở mức trực giác; write scaling (thứ rẻ trước, rồi sharding); shard key và hot shard ở mức trực giác; truy vấn xuyên shard ở mức nhận biết.
- **Ngoài bài (và học ở đâu):** các kiểu replication (leader-follower, multi-leader, leaderless), sync/async, failover, replication lag chi tiết, read-your-writes → module `hld/data/database-scaling`; chiến lược shard (range/hash/directory), resharding, secondary index khi chia dữ liệu → cũng ở `database-scaling`; quorum và nhất quán → module `hld/distributed-systems/consistency-and-cap`; cache để giảm tải đọc → module `hld/scale-and-performance/caching`; hàng đợi để làm đệm cho ghi → bài `scaling-the-app` (Queue-based Load Leveling) và module `messaging`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Primary (nhắc lại) · replica / read replica · replication (sao chép) · replication lag · shard · shard key · hot shard (hot spot) · fan-out query (truy vấn xuyên shard).

## Thông điệp cốt lõi

Dữ liệu khó mở rộng hơn ứng dụng vì mọi bản sao phải *giống nhau*. **Replica mở rộng đọc, không mở rộng ghi** (mỗi replica phải làm lại mọi lần ghi); mở rộng ghi thì thử các thứ rẻ trước (bớt việc ghi, gom, làm đệm, máy to hơn) rồi mới **shard** — và shard trả giá bằng truy vấn xuyên shard, nguy cơ hot shard và một quyết định khó đảo ngược là shard key.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Database là điểm giữ trạng thái chung nên sớm muộn trở thành nút cổ chai; thêm server ứng dụng không giải quyết được. Cần các cách mở rộng riêng cho đọc và cho ghi vì chúng có chi phí khác nhau. |
| Khi nào nên dùng — và khi nào không? | Replica: khi đọc chiếm phần lớn tải và chấp nhận dữ liệu có thể hơi cũ. Shard: khi *ghi* hoặc dung lượng dữ liệu vượt một máy mà mọi cách rẻ hơn đã hết. **Không** shard khi bottleneck là đọc (dùng replica, cache) hoặc khi một máy còn chịu được; **không** dùng replica để cứu tải ghi. |
| Nếu nó hỏng thì chuyện gì xảy ra? | Replica chết: mất bớt sức đọc, phần còn lại gánh thêm (có thể dây chuyền). Primary chết: ghi dừng đến khi có failover, bản sao chưa nhận đủ thay đổi có thể mất dữ liệu gần nhất. Một shard chết: chỉ phần dữ liệu của shard đó ngừng, nhưng truy vấn xuyên shard bị ảnh hưởng. |
| Đánh đổi là gì? | Replica: thêm máy (chi phí) và replication lag (có thể đọc dữ liệu cũ) đổi lấy sức đọc. Shard: sức ghi và dung lượng đổi lấy độ phức tạp (xuyên shard, giao dịch, resharding), nguy cơ hot shard và khó đảo ngược. |

## Hiểu lầm thường gặp

- **"Thêm replica thì database nhanh hơn nói chung."** Dễ tin vì replica "chia tải". Nhưng chỉ chia phần *đọc*; mỗi replica vẫn phải áp dụng mọi lần ghi. Với tải ghi cao, thêm replica gần như không giúp (bài tính ra con số).
- **"Replica luôn có dữ liệu giống primary."** Dễ tin vì tên là "bản sao". Thực tế sao chép thường bất đồng bộ nên replica có thể trễ; đọc ngay sau khi ghi có thể thấy dữ liệu cũ.
- **"Shard là cách mở rộng chuẩn khi database chậm."** Dễ tin vì các hệ lớn đều shard. Nhưng shard là bước *đắt nhất* và khó quay lại; nhiều hệ chạy tốt trên một máy mạnh cộng replica và cache.
- **"Chia đều dữ liệu là chia đều tải."** Dễ tin vì số hàng mỗi shard bằng nhau. Nhưng tải theo *lượt truy cập*, và một quán đang khuyến mãi có thể dồn tải vào một shard (hot shard).

## Ví dụ xuyên suốt

Cơ sở dữ liệu của app đặt món: bảng thực đơn (đọc rất nhiều, đổi ít) và bảng đơn hàng (ghi liên tục, mỗi đơn gắn một khách và một quán), cùng bộ số chung: máy 10.000 thao tác/giây, ngày thường khoảng 5.000 đọc + 300 ghi mỗi giây (bài này dùng số riêng; bộ số chung chỉ có C = 10.000).

## Kế hoạch trực quan

1. **Bảng ba loại công cụ** (A tối ưu/scale up, B replica, C shard): mỗi bước giải quyết phần nào của tải, giá phải trả.
2. **Sơ đồ kiến trúc cùng bố cục** cho ba trạng thái: một database → primary + replica → các shard, để thấy phần được thêm vào.
3. **Hình "mỗi replica làm lại mọi lần ghi"**: một lần ghi vào primary sinh một việc trên *mỗi* node.
4. **Ví dụ chạy tay có số**: dung lượng đọc `n × (C − W)` theo số node và tỉ lệ ghi; **tương tác** kéo số replica và tải ghi.
5. **Sequence replication lag**: đọc ngay sau khi ghi thấy dữ liệu cũ.
6. **Ví dụ shard key** (user_id so với restaurant_id) với tải mỗi shard và hot shard.
