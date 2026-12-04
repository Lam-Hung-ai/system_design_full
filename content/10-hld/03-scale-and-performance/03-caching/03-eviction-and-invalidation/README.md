---
type: lesson
id: hld/scale-and-performance/caching/eviction-and-invalidation
title: "Loại bỏ và làm mới cache: eviction, invalidation, consistency"
module: hld/scale-and-performance/caching
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Một key đã nằm trong cache thì khi nào và bằng cách nào nó phải rời đi — vì cache đầy, vì hết hạn, hay vì dữ liệu gốc đã đổi — và làm sao giữ bản sao đủ gần dữ liệu thật mà không đổ hết tải về database?"
prerequisites:
  - "hld/scale-and-performance/caching/cache-patterns"
covers:
  - "Cache Eviction"
  - "LRU, LFU, FIFO"
  - "Cache Invalidation"
  - "Cache Consistency"
  - "Refresh-ahead"
focus: []
---

# Loại bỏ và làm mới cache: eviction, invalidation, consistency

<!-- BRIEF của bài 03 trong module Caching. Bài 02 (cache-patterns) trả lời "ai nạp, ai ghi"; bài này trả lời "key rời cache khi nào, bằng cách nào". -->

## Người học và điểm xuất phát

Developer backend đã học bài `cache-patterns`: biết Cache-Aside, biết hit/miss, TTL, và biết nguyên tắc "ghi database rồi **xoá** key". Họ còn thiếu hai thứ. Một: cache có dung lượng *hữu hạn*, vậy khi đầy thì key nào bị đuổi, và chọn sai thì sao? Hai: "xoá key khi ghi" nghe đơn giản, nhưng dữ liệu thật hay nằm ở *nhiều key* cùng lúc, và bài 02 đã hứa quay lại cửa sổ race còn sót ở luồng đọc. Nhiều người đã từng thấy "dữ liệu vừa sửa mà một vài trang vẫn hiện bản cũ" hoặc "cache chạy tốt, rồi một job đêm làm hit ratio tụt".

## Bối cảnh và tình huống mở đầu

Vẫn là sàn thương mại điện tử ở bài trước (giả định 10.000 lượt xem/giây lúc cao điểm). Hai chuyện xảy ra cùng một buổi tối. Một: lúc 20:00, một job đồng bộ SEO quét 500.000 trang sản phẩm ít người xem với tốc độ 1.000 trang/giây (giả định: catalog 600.000 sản phẩm, Redis chứa tối đa 100.000 key, database chịu khoảng 2.000 truy vấn/giây — giả định chung của module); hit ratio rơi từ 99% xuống 90% (giả định) và tải database tăng từ khoảng 100 lên khoảng 2.000 truy vấn/giây (khách 1.000 + chính job 1.000), gấp 20 lần và chạm đúng ngưỡng. Hai: đội giá giảm sản phẩm số 42 từ 100.000đ xuống 90.000đ; đội backend làm đúng bài 02 — ghi database rồi xoá `product:42` — vậy mà trang "Điện thoại, trang 1" và kết quả tìm kiếm "iphone" vẫn hiện 100.000đ. Không có lỗi nào được báo.

## Vấn đề

Hai nỗi đau, cùng một gốc: **ta chưa có quy tắc rõ ràng cho việc một key rời cache**. Nỗi đau thứ nhất (cache hữu hạn): thêm RAM mãi không đuổi gì (chi phí tăng theo catalog, đuôi dài không ai đọc) hoặc xoá key ngẫu nhiên khi đầy (có thể xoá đúng sản phẩm hot). Nỗi đau thứ hai (bản sao rải ở nhiều nơi): TTL rất ngắn (tải database đội lên) hoặc TTL rất dài (giá cũ kéo dài). Câu hỏi thật sự: *key nào đi khi hết chỗ, key nào đi khi dữ liệu sai, và hệ thống biết "sai" bằng cách nào?*

## Trực giác

Cache là **tấm bảng ghim giấy ghi chú** trên tường, có đúng N cái ghim. Hết ghim thì phải gỡ một tờ cũ để ghim tờ mới (*eviction*). Tờ nào ghi "dùng đến 17:00" thì quá giờ phải gỡ (*hết hạn*). Tờ nào ta biết chắc là sai thì gỡ ngay (*invalidation*). Ba lý do gỡ khác nhau, ba cách xử lý khác nhau. **Chỗ phép ví dụ sai:** người dùng bảng ghim *tự nhìn thấy* khi tài liệu gốc đổi; cache thì không — nó chỉ biết điều ta nói với nó, và cùng một sự kiện có thể nằm trên nhiều tờ giấy khác nhau.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Phân biệt eviction, expiry (hết hạn) và invalidation trong một tình huống cụ thể, và nói ai quyết định ở mỗi trường hợp.
2. Chạy tay FIFO, LRU, LFU trên một chuỗi truy cập với cache nhỏ, và chỉ ra khi nào mỗi chính sách thắng hoặc thua (kể cả quét dữ liệu làm ô nhiễm cache và key "từng nóng" bám lại).
3. Chọn chiến lược invalidation và TTL cho các loại dữ liệu khác nhau theo mức "cũ" chấp nhận được, và nêu rủi ro còn lại.
4. Vẽ được cửa sổ race ở luồng đọc, giải thích delayed double delete giảm rủi ro thế nào và vì sao không đảm bảo tuyệt đối (Δ theo đuôi chậm, replica lag).
5. Tính cận trên tải database theo TTL, và quyết định bằng số khi nào refresh-ahead đáng dùng so với nạp theo yêu cầu (lazy).

## Phạm vi

- **Trong bài:** eviction và các chính sách FIFO/LRU/LFU; expiry; các chiến lược invalidation (TTL, xoá khi ghi, theo sự kiện, khoá có phiên bản, nhóm theo tag); delayed double delete; cache consistency ở mức "cửa sổ cũ chấp nhận được"; refresh-ahead.
- **Ngoài bài (và học ở đâu):** năm pattern đọc/ghi → bài `cache-patterns`; stampede, penetration, avalanche, hot key, request coalescing → bài `cache-failure-modes`; lý thuyết nhất quán (CAP, các mô hình consistency) → module `hld/distributed-systems/consistency-and-cap`; cài đặt LRU bằng cấu trúc dữ liệu → module LLD `data-structures-algorithms`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Eviction (đuổi key vì hết chỗ) · expiry (hết hạn) · invalidation (nhắc lại từ bài 02) · working set (tập dữ liệu đang được dùng) và thrashing · cache pollution (ô nhiễm cache) · eviction policy · FIFO · LRU · LFU · pub/sub · CDC (Change Data Capture) · tag · version key · delayed double delete · replica lag · bounded staleness · read-your-writes · refresh-ahead · lazy (chỉ nạp khi miss).

## Thông điệp cốt lõi

Một key rời cache vì **ba lý do khác nhau** — hết chỗ (eviction), hết hạn (expiry), dữ liệu sai (invalidation) — và mỗi lý do cần một công cụ riêng. Không công cụ nào cho nhất quán tuyệt đối: ta chọn *độ cũ tối đa chấp nhận được* cho từng loại dữ liệu, rồi dùng TTL làm lưới an toàn cho mọi trường hợp invalidation bị trượt.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Cache hữu hạn và bản sao có thể sai. Không có eviction thì cache đầy là sự cố; không có invalidation thì người dùng thấy dữ liệu cũ vô thời hạn. |
| Khi nào dùng — và khi nào không? | LRU là mặc định hợp lý khi truy cập lệch; LFU khi tập key nóng ổn định và có quét dữ liệu; FIFO hiếm khi đáng chọn. Xoá khi ghi + TTL cho đa số dữ liệu; event/CDC khi ghi đến từ nhiều nơi. **Không** cache cho quyết định cần đúng tuyệt đối (thanh toán). Refresh-ahead chỉ cho key nóng. |
| Nếu nó hỏng thì sao? | Lệnh xoá bị mất thì dữ liệu cũ tồn tại đến hết TTL; cache nhỏ hơn working set thì hit ratio tụt và database quá tải; refresh-ahead làm tải thừa cho key không còn ai đọc. |
| Đánh đổi là gì? | Độ tươi ↔ tải database (TTL ngắn/dài); độ chính xác của chính sách ↔ chi phí theo dõi; độ đơn giản ↔ độ đúng (xoá một key vs theo dõi mọi key phụ thuộc); không gặp miss ↔ tải thừa (refresh-ahead). |

## Hiểu lầm thường gặp

- **"Cache đầy là có lỗi."** Người ta tin vậy vì "đầy" nghe như "hỏng". Thực ra cache được thiết kế để đầy; điều cần theo dõi là hit ratio và số key bị đuổi.
- **"TTL ngắn thì dữ liệu nhất quán."** TTL chỉ chặn trên độ cũ; TTL ngắn đẩy tải về database (tính bằng số ở bài).
- **"LRU luôn tốt hơn FIFO/LFU."** Một lần quét dữ liệu lớn làm LRU đuổi sạch key nóng; một chuỗi truy cập khác lại làm LRU thua cả FIFO.
- **"Delayed double delete đảm bảo nhất quán."** Nó là một kinh nghiệm giảm rủi ro, độ trễ Δ phải chọn theo đuôi chậm chứ không theo trung bình; replica lag hoặc request chậm vẫn làm nó trượt. Một số nguồn còn khuyên dùng sự kiện/binlog thay vì đoán Δ.
- **"Refresh-ahead giữ dữ liệu luôn mới."** Nó chỉ làm mới *trước khi hết hạn* và chỉ khi có đọc rơi vào cửa sổ ngưỡng; không biết dữ liệu gốc đã đổi hay chưa, và làm mới nền có thể ghi đè giá cũ như race ở luồng đọc.

## Ví dụ xuyên suốt

Trang sản phẩm của sàn thương mại điện tử và hai sự kiện buổi tối nói trên: job quét 500.000 trang (tải DB gấp 20 lần), và việc giảm giá sản phẩm số 42 mà giá nằm ở ba key. Các số giả định dùng chung: 10.000 lượt xem/giây, 100.000 key trong cache, cache 1 ms, database 20 ms (miss đủ đường 22 ms), database chịu khoảng 2.000 truy vấn/giây, hit ratio nền 99%.

## Kế hoạch trực quan

1. **Bảng "ba lý do rời cache"** — chứng minh eviction, expiry, invalidation là ba việc khác nhau.
2. **Bảng chạy tay FIFO/LRU/LFU** trên cùng một chuỗi truy cập (6 lượt, cache 3 key), từng bước có nội dung cache — người học tự tính lại; thêm hai chuỗi: quét làm ô nhiễm LRU (FIFO = LRU chỉ là trùng hợp), và key "từng nóng" làm LFU kẹt.
3. **Sơ đồ một giá nằm ở ba key** — chứng minh xoá một key chưa đủ.
4. **Một sequence diagram**: race ở luồng đọc và lần xoá thứ hai của delayed double delete; kèm ví dụ mốc thời gian (văn xuôi) cho trường hợp replica lag.
5. **Ví dụ số** về TTL ↔ tải database (cận trên và tải theo truy cập lệch Zipf s = 1, giả định), độ cũ cộng dồn qua các tầng, và refresh-ahead theo chu kỳ đọc (hit ratio và tải nạp so với lazy).
6. **Tương tác (khi dựng web, tuỳ chọn):** mô phỏng chính sách eviction trên chuỗi truy cập do người học nhập; hiện chưa đặt khối `interactive` trong nội dung.
