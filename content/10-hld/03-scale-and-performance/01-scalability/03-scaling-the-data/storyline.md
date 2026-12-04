---
lesson: hld/scale-and-performance/scalability/scaling-the-data
---

# Storyline — Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat sẽ thành một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra (checkpoint).

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Thêm server ứng dụng không cứu được database đang kẹt 100% CPU | database là nút cổ chai chung | — | scale out ở tầng ứng dụng |
| 2 | problem | Máy to hơn có trần; hai database độc lập thì dữ liệu lệch nhau | cần bản sao *giống nhau* | — | scale up (bài 01) |
| 3 | analogy | Sổ gốc + bản photo thực đơn; mở thêm quầy | đọc và ghi khác nhau về chi phí | — | — |
| 4 | terms | Tám thuật ngữ nền dùng suốt bài | — | — | — |
| 5 | figure | Ba loại công cụ mở rộng dữ liệu (A tối ưu/máy to hơn, B replica, C shard) | bản đồ ba loại công cụ | fig-map (bảng) | terms |
| 6 | figure | Replica nhận *đọc*; mọi *ghi* đi vào primary | read scaling | fig-replica | fig-map |
| 7 | figure | Một lần ghi sinh việc trên *mỗi* node | replica không scale ghi | fig-replay | fig-replica |
| 8 | example | Dung lượng đọc `n × (C − W)` với số cụ thể | công thức dung lượng | ex-capacity | fig-replay |
| 9 | interactive | Kéo số node và tải ghi, thấy dung lượng đọc đổi | lợi ích giảm dần khi W tăng | calc-replicas | ex-capacity |
| 10 | checkpoint | Tính số node cần cho một mức tải | — | — | beat 8–9 |
| 11 | figure | Đọc replica ngay sau khi ghi có thể thấy dữ liệu cũ | replication lag | fig-lag | fig-replica |
| 12 | steps | Cách giảm: đọc từ primary với dữ liệu vừa ghi | tránh lag có chủ đích | — | fig-lag |
| 13 | checkpoint | Dự đoán/bắt lỗi: khách không thấy đơn vừa đặt | — | — | beat 11–12 |
| 14 | decision | Mở rộng ghi: thứ rẻ trước, shard cuối | thứ tự rẻ → đắt | bảng quyết định | beat 7 |
| 15 | figure | Shard: chia dữ liệu để mỗi node nhận một phần ghi | shard và shard key | fig-shard | beat 14 |
| 16 | example | Chọn shard key: user_id đều nhưng xuyên shard; restaurant_id gọn nhưng hot shard | hot shard | ex-shardkey, fig-hot (bảng) | fig-shard |
| 17 | interactive | Kéo tỉ lệ đơn của quán hot, thấy sức chứa thực tế của hệ | sức chứa = shard tải nhiều nhất | calc-shard-skew | ex-shardkey |
| 18 | checkpoint | Chọn shard key cho bảng khác | — | — | beat 16–17 |
| 19 | compare | Replica và shard: lợi gì, giá gì, khi nào | — | bảng | beat 6–17 |
| 20 | tradeoff | Mỗi bước đổi gì lấy gì | — | — | beat 19 |
| 21 | failure | Replica / primary / shard hỏng thì sao | — | — | beat 19 |
| 22 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 23 | checkpoint | Chọn cách mở rộng cho ba kịch bản | — | — | toàn bài |
| 24 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng cảnh quen thuộc ở các bài trước: ứng dụng đã scale out nhưng database thì không — học viên *cảm thấy* "thêm máy" không dùng được nguyên xi cho dữ liệu. Hai cách ngây thơ (máy to hơn; hai database độc lập) làm câu hỏi "bản sao giống nhau" hiện ra. Phép ví dụ sổ gốc/bản photo cho trực giác "đọc dễ nhân, ghi khó" *trước* khi có tên gọi. Beat 6–7 là lõi: replica phục vụ đọc, nhưng mỗi lần ghi làm việc trên mọi node; beat 8–9 biến trực giác thành con số học viên tự tính. Replication lag (11–13) chỉ nhắc để học viên không tưởng replica "luôn giống hệt". Phần thứ hai (14–18) trả lời "vậy ghi thì sao": thang thứ rẻ trước (tránh nhảy sang shard vội), rồi shard và bài học shard key bằng một ví dụ số có hot shard. Beat 19–21 gom lại thành so sánh, đánh đổi, hỏng; beat 23 yêu cầu học viên *chọn* — kiểm tra họ không còn nghĩ "shard là mặc định". Chỗ dễ lạc: lẫn replica với shard; giữ họ bằng cách luôn hỏi "việc này đọc hay ghi?".

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm (mermaid / svg / bảng / tương tác) | Alt-text (mô tả cho người không nhìn được) |
|---------|---------------|-----------------------------|---------------------------------------------|---------------------------------------------|
| fig-map | table | Mở rộng dữ liệu có ba loại công cụ, mỗi loại giải quyết một phần khác nhau với giá khác nhau | bảng markdown | Bảng ba hàng A/B/C: tối ưu hoặc máy to hơn, thêm replica, shard; cột gồm giải quyết gì, không giải quyết gì, giá phải trả |
| fig-replica | architecture | Đọc được chia ra nhiều replica; ghi vẫn đi qua một primary | mermaid flowchart LR | Ứng dụng gửi ghi đến primary và gửi đọc đến hai replica; primary sao chép thay đổi sang hai replica |
| fig-replay | flow | Một lần ghi vào primary thành một việc trên mỗi replica, nên ghi không được chia nhỏ | mermaid flowchart LR | Một lần ghi đi vào primary, từ đó nhân thành một việc ghi trên mỗi replica |
| fig-lag | sequence | Đọc replica ngay sau khi ghi có thể thấy dữ liệu cũ | mermaid sequence (≤ 6 mũi tên) | Khách ghi đơn vào primary, đọc ngay từ replica chưa nhận thay đổi và không thấy đơn |
| fig-shard | architecture | Shard chia dữ liệu để mỗi primary nhận một phần ghi; cần router chọn shard theo shard key | mermaid flowchart LR | Ứng dụng gửi mỗi yêu cầu qua router đến một trong ba shard theo khoá |
| fig-hot | table | Cùng số shard, cùng tổng tải, chọn key khác nhau cho tải mỗi shard rất khác nhau | bảng markdown | Bảng so sánh tải ghi mỗi giây trên bốn shard với hai cách chọn shard key |
