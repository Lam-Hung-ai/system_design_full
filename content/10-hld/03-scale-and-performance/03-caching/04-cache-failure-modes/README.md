---
type: lesson
id: hld/scale-and-performance/caching/cache-failure-modes
title: "Khi cache gây sự cố: stampede, penetration, avalanche"
module: hld/scale-and-performance/caching
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Những kiểu sự cố nào do chính cache gây ra hoặc làm lộ ra (key hết hạn đồng loạt, hỏi key không tồn tại, một key quá nóng, cache khởi động rỗng), và mỗi kiểu được chặn bằng cơ chế nào với cái giá gì?"
prerequisites:
  - "hld/scale-and-performance/caching/eviction-and-invalidation"
covers:
  - "Cache Stampede"
  - "Cache Penetration"
  - "Cache Avalanche"
  - "Hot Key Problem"
  - "Cache Warming"
  - "Request Coalescing (Single-flight)"
  - "Negative Caching"
focus: []
---

# Khi cache gây sự cố: stampede, penetration, avalanche

## Người học và điểm xuất phát

Developer backend đã học năm cache pattern (đặc biệt Cache-Aside), biết TTL, eviction và invalidation, và đã thấy hit ratio quyết định tải lên database (bài `cache-patterns`, `eviction-and-invalidation`). Điều họ còn thiếu: cache không chỉ "nhanh hoặc chậm" — nó còn là một thành phần mà **database đã âm thầm dựa vào**. Khi hit ratio tụt đột ngột, database nhận một lượng tải mà nó chưa bao giờ được thiết kế để chịu. Nhiều người đã gặp triệu chứng "cache vẫn chạy mà database sập" mà chưa phân biệt được nguyên nhân thuộc loại nào.

## Bối cảnh và tình huống mở đầu

Flash sale của một sàn thương mại điện tử mở lúc 20:00, toàn bộ **10.000 lượt xem/giây** (giả định) đổ vào 2.000 sản phẩm của đợt sale. Bình thường hit ratio là 99% nên database chỉ nhận khoảng 100 truy vấn/giây, trong khi nó chịu được tối đa khoảng **2.000 truy vấn/giây** (giả định). Lúc 19:50, một job nạp trước 2.000 sản phẩm đó vào Redis trong khoảng 1 giây, cùng TTL 10 phút. Đúng 20:00:00, cả 2.000 key hết hạn cùng lúc; cả 10.000 lượt đọc/giây đều miss (10.000 truy vấn, đã gồm 2.000 lần nạp lại, gấp 5 lần ngưỡng), database chậm đi, mỗi lần nạp kéo từ 20 ms lên cỡ 1 giây nên miss chồng thêm, và trang chết đúng lúc sale mở. Redis không hỏng; mọi thứ chạy đúng như thiết kế. Vì sao lại lạ: cache có sẵn để *bảo vệ* database, vậy mà chính nó là nguyên nhân.

## Vấn đề

Ba cách phản xạ đầu tiên, mỗi cách hỏng một kiểu: (1) **tăng TTL thật dài** (24 giờ) — giá và tồn kho cũ nằm lại cả ngày (hỏng kiểu dữ liệu cũ), và các key vẫn hết hạn đồng loạt, chỉ muộn hơn; (2) **thêm database / nâng ngưỡng chịu tải** — phải trả tiền cho 5 lần năng lực chỉ để phòng vài giây mỗi ngày (hỏng kiểu chi phí); (3) **thử lại ngay khi request lỗi** — mỗi lỗi sinh thêm request; nếu mỗi request thử lại 3 lần thì tải gấp 4 lần (hỏng kiểu tự khuếch đại; cách thử lại đúng thuộc bài `retry-discipline`, chỉ nhắc một dòng ở đây). Cả ba tránh né câu hỏi thật: **làm sao để hit ratio không tụt đột ngột, và khi nó vẫn tụt thì làm sao để database không bị đè?**

## Trực giác

Cache là **kệ hàng ở mặt tiền cửa hàng**, database là **kho phía sau** với vài nhân viên. Khách lấy hàng từ kệ; kệ hết thì nhân viên chạy vào kho. Kệ trống *đồng loạt* đúng giờ mở cửa → cả đám đông cùng chen vào kho. Hỏi mua món không hề tồn tại → nhân viên vào kho tìm mãi rồi tay không, lần nào cũng vậy. Một món quá hot → một góc kệ bị vây kín. Mỗi hiện tượng là một cách khác nhau khiến kho bị đè. **Chỗ phép ví dụ sai:** nhân viên cửa hàng thấy đám đông và nói "đợi nhé, một người đi lấy cho cả nhóm"; còn các server ứng dụng không tự biết nhau — muốn phối hợp như vậy ta phải *thiết kế* cơ chế, và cơ chế đó cũng có thể hỏng.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Phân biệt stampede, avalanche, penetration, hot key và cold start từ triệu chứng (số key liên quan, key có tồn tại không, node nào nghẽn, thời điểm xảy ra).
2. Tính tải database khi hit ratio tụt (hết hạn đồng loạt, mất một hay nhiều node cache) từ giả định cho trước, và hiệu quả của single-flight.
3. Chọn cơ chế chặn cho từng kiểu (jitter, single-flight, negative caching, Bloom filter, L1 cho key nóng, warming) và nêu cái giá của mỗi cơ chế.
4. Chỉ ra cách chính các cơ chế bảo vệ có thể hỏng (người giữ khoá chết, negative cache giữ "không có" quá lâu, warming nạp sai key).
5. Lập kế hoạch cho một lần khởi động/deploy/failover cache rỗng để database không sập.

## Phạm vi

- **Trong bài:** khái niệm node cache (mức vừa đủ để hiểu mất node và hot key), năm kiểu sự cố (stampede, avalanche, penetration, hot key, cold start), các cơ chế chặn (single-flight, jitter, negative cache, Bloom filter ở mức nhắc tới, L1 và nhân bản key, warming), bảng chẩn đoán triệu chứng → kiểu sự cố → cách chặn, và cách mỗi cơ chế có thể hỏng.
- **Ngoài bài (và học ở đâu):** cách Bloom filter hoạt động → `hld/data/probabilistic-data-structures/bloom-filter`; giới hạn tốc độ → `hld/scale-and-performance/rate-limiting`; load shedding → `hld/scale-and-performance/rate-limiting/overload-protection`; quy tắc thử lại (backoff, jitter ở client) → `hld/scale-and-performance/rate-limiting/retry-discipline`; circuit breaker → `hld/architecture-and-integration/distributed-patterns/resilience`; chia key giữa các node cache (consistent hashing) → `hld/distributed-systems/membership-and-partitioning/partitioning`; eviction, invalidation, refresh-ahead → bài `eviction-and-invalidation` (chỉ nhắc).

## Thuật ngữ mới (theo thứ tự xuất hiện)

Ngưỡng chịu tải · node cache · cache lạnh / cache ấm · cold start · failover · (trong mục tương ứng) cache stampede / thundering herd · request coalescing / single-flight · jitter · cache avalanche · load shedding · circuit breaker · cache penetration · negative caching · Bloom filter (mức nhắc tới) · hot key · cache warming. Nhắc lại từ bài trước: hit/miss, TTL, Cache-Aside, refresh-ahead.

## Thông điệp cốt lõi

Database đã âm thầm dựa vào hit ratio cao, nên gần như mọi sự cố của cache là **hit ratio tụt nhanh hơn database kịp chịu** (riêng hot key là một node cache bị đè). Các tình huống khác nhau (một key hết hạn, nhiều key hết hạn, key không tồn tại, key quá nóng, cache rỗng) cần các cách chặn khác nhau — chẩn đoán đúng kiểu trước, rồi mới chọn cơ chế, và sự cố thật thường cần hai lớp cùng lúc. Mỗi cơ chế bảo vệ đều có cái giá và cách hỏng riêng.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Cache đã thành một phần của năng lực chịu tải: ở hit ratio 99% database chỉ nhận 100 truy vấn/giây, mất cache là 10.000. Không có cơ chế chặn thì một sự kiện nhỏ (một key hết hạn, vài request lạ) cũng đủ kéo database sập. |
| Khi nào nên dùng — và khi nào không? | Single-flight cho key đọc nhiều mà tải lại tốn kém; jitter cho mọi nhóm key cùng TTL; negative caching khi có nhiều id lặp lại không tồn tại; L1 cho key cực nóng chịu được dữ liệu cũ vài giây; warming trước sale/deploy. **Không** dùng negative cache TTL dài cho dữ liệu hay vừa được tạo; không dùng L1 cho dữ liệu cần tươi tuyệt đối (số dư, tồn kho lúc thanh toán). |
| Nếu nó hỏng thì chuyện gì xảy ra? | Người giữ khoá chết thì cả nhóm chờ đến timeout; negative cache giữ "không có" thì sản phẩm mới tạo không ai thấy; warming nạp sai key thì tốn bộ nhớ mà vẫn cold ở key thật; mọi thứ đều cần fallback và giới hạn tải cho database. |
| Đánh đổi là gì? | Độ tươi ↔ khả năng chịu tải (L1, negative cache, serve stale); độ phức tạp ↔ độ an toàn (khoá phân tán); chi phí chuẩn bị (warming, nhân bản) ↔ rủi ro sự cố. |

## Hiểu lầm thường gặp

- **"Stampede, avalanche, penetration là một thứ."** Dễ nhầm vì cả ba đều làm database bị đánh. Khác ở *bao nhiêu key* (một / nhiều) và *key có tồn tại không*; cách chặn khác nhau.
- **"TTL dài hơn thì an toàn hơn."** Nghe hợp lý vì ít hết hạn hơn, nhưng dữ liệu cũ lâu hơn và hết hạn đồng loạt chỉ bị dời lại.
- **"Negative caching chỉ có lợi."** Chặn được id lặp, nhưng giữ "không có" quá lâu thì chặn luôn sản phẩm vừa được tạo.
- **"Hit ratio tổng 99% nghĩa là cache khoẻ."** Trung bình che sự cố cục bộ: một node nghẽn vì key nóng hoặc một nhóm key vừa hết hạn vẫn có thể làm hỏng hệ thống.
- **"Một lớp phòng thủ là đủ."** Ở sự cố mở đầu, chỉ single-flight vẫn để database ở khoảng 2.100 truy vấn/giây (vượt ngưỡng 2.000); cần thêm jitter.

## Ví dụ xuyên suốt

Flash sale của sàn thương mại điện tử (tình huống mở đầu, được quay lại ở ví dụ hai lớp phòng thủ); trang chi tiết sản phẩm với 10.000 lượt xem/giây, cache ~1 ms, database ~20 ms (cùng giả định với các bài trước), cộng giả định riêng của bài: database chịu tối đa ~2.000 truy vấn/giây.

## Kế hoạch trực quan

1. **Bảng phụ thuộc hit ratio → truy vấn xuống DB** so với ngưỡng 2.000/giây: khung chung của bài.
2. **Sequence stampede** (nhiều request cùng miss, cùng đọc DB) rồi **sequence single-flight** (một request tải, các request khác chờ) — hai hình cùng bố cục; kèm ví dụ số 250 → 20 → 1.
3. **Bảng số mô phỏng** phân bố hết hạn có và không có jitter (2.000 key; công thức `N / max(khoảng nạp, khoảng jitter)`), và **ví dụ quay lại sự cố mở đầu** cho thấy hai lớp phòng thủ bổ sung nhau.
4. **Hình kiến trúc** L1 trong mỗi server chặn lượt đọc key nóng (8.000 lượt/giây → 400 mỗi server → 20 lượt/giây tới node cache).
5. **Bảng chẩn đoán và chọn cách chặn** (`decision`), cho phép nhiều nhãn cùng lúc; bảng `failure` về cách các cơ chế bảo vệ có thể hỏng (gộp các cơ chế đi cặp để ngắn).
