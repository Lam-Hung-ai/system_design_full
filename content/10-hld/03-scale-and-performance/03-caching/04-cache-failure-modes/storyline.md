---
lesson: hld/scale-and-performance/caching/cache-failure-modes
---

# Storyline — Khi cache gây sự cố: stampede, penetration, avalanche

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`). Không phụ thuộc định dạng trình bày (web, bài đọc, slide đều dựng được từ đây). Đã cập nhật sau hai vòng cold read: bỏ timeline và `compare`/`pitfall` riêng, gộp chẩn đoán với `decision`, gộp `compare` vào bảng `failure`; vòng 2 rút bảng thành văn xuôi gọn, thêm khái niệm node cache và lời hứa chéo (stampede sau `DEL`, refresh-ahead + single-flight).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm beat có kiểm tra (checkpoint) — ở bản này các checkpoint đặt gộp ở cuối bài.

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Flash sale 20:00: 10.000 lượt/giây vào 2.000 key nạp cùng lúc hết hạn cùng lúc, database sập dù Redis không hỏng | cache có thể là điểm khởi đầu sự cố | — | hit ratio, TTL |
| 2 | problem | Ba phản xạ (TTL dài, nâng database, retry ngay) đều hỏng, mỗi cái một kiểu | câu hỏi thật: giữ hit ratio và bảo vệ DB | — | beat 1 |
| 3 | analogy | Cache = kệ hàng, database = kho; đám đông chen vào kho | các kiểu đè kho | — | — |
| 4 | terms | Bốn thuật ngữ nền (ngưỡng chịu tải, node cache, cache lạnh/ấm kèm cold start và failover) | — | — | — |
| 5 | concept | Hai nhóm sự cố: hit ratio tụt nhanh hơn DB chịu, hoặc một phần cache bị đè (hot key) | database dựa vào hit ratio | — | beat 3–4 |
| 6 | example | Bảng hit ratio → truy vấn DB so với ngưỡng 2.000 | khoảng đệm 19 điểm % | ex-headroom | beat 5 |
| 7 | figure | Stampede: nhiều request cùng miss một key, cùng chạy truy vấn | stampede | fig-stampede (sequence) | beat 6 |
| 8 | example | 500 lượt/s × 0,5 s = 250 truy vấn giống nhau; stampede cũng xảy ra sau `DEL` (44 truy vấn, nối bài 02) | quy mô stampede | ex-stampede | beat 7 |
| 9 | figure | Single-flight: một người tải, người khác chờ (cùng bố cục beat 7) | request coalescing | fig-singleflight (sequence) | beat 7–8 |
| 10 | example | 250 → 20 (trong tiến trình) → 1 (khoá phân tán) | gom trong tiến trình vs toàn cục | ex-singleflight | beat 9 |
| 11 | steps | Single-flight toàn hệ thống bằng khoá Redis (giải thích `NX PX`, token): lấy khoá, đọc lại cache, chờ/trả giá trị cũ; nối refresh-ahead và serve stale | người chờ và người tải làm gì | — | beat 10 |
| 12 | figure | Avalanche nguồn 1: TTL cố định so với TTL + jitter (2.000 key, mô phỏng) | jitter | fig-jitter (bảng) | beat 6 |
| 13 | example | Quay lại sự cố mở đầu, cùng điều kiện nạp 20 ms: không có gì 2.300; chỉ single-flight 2.100; chỉ jitter 118; cả hai 117 | phòng thủ nhiều lớp | ex-two-layers | beat 11–12 |
| 14 | example | Mất 1/4 node → 2.575/s; 10 node → 1.090; chia key bằng mod 4 → 3: 7.525 (mất 2/10 node là bài của cp-headroom) | avalanche do mất node | ex-node-loss | beat 6 |
| 15 | example | Bot quét id ngẫu nhiên trong khoảng đã cấp: 3.000 truy vấn/s, không gì để lưu | penetration | ex-penetration | beat 6 |
| 16 | steps | Ba lớp chặn theo đường đi của request: kiểm tra đầu vào/rate limit, Bloom filter (chỉ đáng khi id thưa; ~30/s lọt), negative cache (167/s nếu đứng một mình) | negative caching | — | beat 15 |
| 17 | example | Hot key: node 170% năng lực trong khi tổng tải 50% | hot key | ex-hotkey | beat 6 |
| 18 | figure | L1 trong mỗi server chặn lượt đọc: 8.000 → 400 mỗi server → 20 lượt/s tới node cache | giảm tải key nóng | fig-hotkey (architecture) | beat 17 |
| 19 | example | Cold start sau failover; warming 2.000 key = 50 hoặc 500 truy vấn/s so với 10.000 | cache warming | ex-warming | beat 6, 12 |
| 20 | decision | Năm dòng quan sát → chẩn đoán → nơi bị đè → cách chặn; cho phép nhiều nhãn | — | bảng quyết định | beat 7–19 |
| 21 | tradeoff | Mọi cơ chế đổi độ tươi/chi phí lấy ổn định | — | — | beat 20 |
| 22 | failure | Chính các cơ chế bảo vệ hỏng thế nào; DB vẫn cần giới hạn tải riêng | cơ chế bảo vệ cũng hỏng | bảng | beat 20 |
| 23 | checkpoint | Gán năm quan sát vào kiểu sự cố (bắt lỗi/chọn) | — | cp-diagnose | beat 7–19 |
| 24 | checkpoint | Tính tải khi 10 node mất 2 node (2.080/s) và nêu cách xử lý | — | cp-headroom | beat 14 |
| 25 | checkpoint | Single-flight trong tiến trình: 20 truy vấn; muốn 1 cần gì, giá gì | — | cp-singleflight | beat 9–11 |
| 26 | checkpoint | Negative cache TTL 1 giờ che bản ghi mới tạo (bắt lỗi) | — | cp-negcache | beat 16 |
| 27 | checkpoint | Kế hoạch failover 5 phút trước sale | — | cp-warming | beat 19 |
| 28 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng sự cố có số (beat 1) để học viên thấy *không thành phần nào hỏng* mà hệ thống vẫn sập, rồi chặn ba phản xạ để câu hỏi "giữ hit ratio ổn định và bảo vệ database" hiện ra (2). Phép ví dụ kệ hàng–kho cho trực giác và nêu chỗ sai (3). Beat 5–6 nâng thành một khung — "hit ratio tụt nhanh hơn database kịp chịu" (và hot key là ngoại lệ có chủ ý) — kèm bảng có số. Stampede và single-flight dùng hai hình cùng bố cục (7–11), rồi avalanche (12–14) và beat 13 **quay lại đúng sự cố mở đầu** để cho thấy hai lớp phòng thủ bổ sung nhau. Penetration (15–16), hot key (17–18), warming (19) mỗi mục một ví dụ số. Beat 20–22 gom thành công cụ chẩn đoán, đánh đổi, và nhắc rằng cơ chế bảo vệ cũng hỏng. Các checkpoint (23–27) phủ cả năm mục tiêu; khép vòng bằng nguyên tắc "database cần giới hạn tải riêng".

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-stampede | sequence | N request miss cùng một key tạo N truy vấn giống nhau | mermaid sequence | Hai request cùng miss và cùng gửi truy vấn nặng giống nhau xuống database |
| fig-singleflight | sequence | Chỉ một request đi tải, request khác chờ và dùng chung kết quả | mermaid sequence | Request 2 chờ bộ gom trong khi chỉ một truy vấn đi xuống database |
| fig-jitter | table | Jitter rải điểm hết hạn, hạ từ 2.000 xuống khoảng 17 key hết hạn mỗi giây | bảng số từ mô phỏng | Bảng so sánh TTL cố định với TTL cộng jitter theo số key hết hạn mỗi giây |
| fig-hotkey | architecture | L1 trong mỗi server chặn phần lớn lượt đọc, chỉ còn tối đa 20 lượt/giây tới node cache | mermaid flowchart | Nhiều server ứng dụng, mỗi server có L1, mỗi server gửi tối đa một lượt mỗi giây tới một node cache |
