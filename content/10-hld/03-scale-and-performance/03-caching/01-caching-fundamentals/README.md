---
type: lesson
id: hld/scale-and-performance/caching/caching-fundamentals
title: "Caching cơ bản: cache ở đâu, đo hiệu quả thế nào"
module: hld/scale-and-performance/caching
kind: concept
status: reviewed
duration_min: 35
roadmap_no: null
question: "Bản sao dữ liệu nên đặt ở tầng nào trên đường từ người dùng tới database, và đo bằng chỉ số nào để biết nó thật sự có ích?"
prerequisites: []
covers:
  - "Client-side Cache"
  - "Server-side Cache"
  - "Distributed Cache"
  - "Database Cache"
  - "CDN Cache"
  - "TTL"
  - "Cache Hit/Miss"
  - "Cache Hit Ratio"
  - "HTTP Caching (Cache-Control, ETag)"
  - "Multi-level Cache (L1/L2)"
focus: []
---

# Caching cơ bản: cache ở đâu, đo hiệu quả thế nào

<!-- Brief của bài mở đầu module Caching. Bài này dựng "bản đồ" (cache nằm ở đâu) và "đồng hồ đo" (hit ratio); ai nạp/ghi cache là bài cache-patterns, làm mới và loại bỏ là bài eviction-and-invalidation, sự cố là bài cache-failure-modes. -->

## Người học và điểm xuất phát

Developer backend đã học module Scalability: biết thêm app server là dễ, còn database là nút cổ chai khó mở rộng. Họ đã dùng database và có thể đã nghe "thêm Redis đi" mà chưa biết *đặt cache ở đâu* và *làm sao biết nó có tác dụng*. Nhiều người đã gặp ảnh sản phẩm "đổi rồi mà vẫn thấy ảnh cũ" (trình duyệt hoặc CDN giữ bản cũ) mà không biết nó thuộc loại cache nào.

## Bối cảnh và tình huống mở đầu

Sàn thương mại điện tử mở đợt khuyến mãi lúc 12:00. Trang chi tiết sản phẩm tăng từ khoảng 1.000 lên 10.000 lượt xem/giây (giả định). Mỗi lượt xem là một truy vấn database mà database chỉ chịu khoảng 2.000 truy vấn/giây (giả định, dùng xuyên suốt module); ở mức tải này CPU database chạm kịch trần, độ trễ trang từ vài chục mili-giây lên hàng trăm mili-giây rồi bắt đầu báo lỗi hết thời gian chờ. Điều lạ: dữ liệu sản phẩm gần như không đổi trong cả đợt — database đang trả lời *cùng một câu hỏi* hàng nghìn lần mỗi giây.

## Vấn đề

Hai cách ngây thơ: (1) **thêm app server** — mọi app server vẫn hỏi cùng một database, nên nút cổ chai không nhúc nhích (thậm chí tệ hơn vì thêm kết nối); (2) **nâng cấu hình database** — đắt, có trần (máy lớn nhất vẫn hữu hạn) và chỉ mua thêm thời gian khi tải tăng tiếp. Cả hai đều xử lý *triệu chứng* (thiếu sức) mà bỏ qua *nguyên nhân* (làm lại cùng một việc). Câu hỏi thật: giữ bản sao của câu trả lời ở đâu để phần lớn request không bao giờ tới database — và làm sao biết bản sao đó đang làm việc?

## Trực giác

Cache giống một văn phòng có **bàn riêng – giá sách chung – kho thư viện**: mỗi nhân viên có bàn riêng (vài cuốn đang dùng, nhanh nhất), cả phòng dùng chung một giá sách (nhiều hơn, phải đứng dậy đi tới), còn lại phải xuống kho (chậm nhất, đầy đủ nhất). Ánh xạ: bàn riêng ≈ bộ nhớ của từng app server, giá sách chung ≈ Redis, kho ≈ database. **Chỗ phép ví dụ sai:** (1) mỗi bàn giữ bản chép riêng; khi sách trong kho được sửa, không ai tự đi sửa các bàn nên mỗi bàn có thể giữ một phiên bản khác nhau; (2) không có chỗ cho trình duyệt và CDN, những tầng nằm ngoài hạ tầng của bạn.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. So sánh năm nơi đặt cache (client-side, CDN, server-side trong tiến trình, distributed, database cache) theo ai kiểm soát, độ nhanh (bậc độ lớn) và rủi ro dữ liệu cũ.
2. Tính cache hit ratio và miss ratio từ số đếm log, suy ra tải xuống database, và giải thích TTL ảnh hưởng hit ratio thế nào.
3. Chọn đúng header `Cache-Control` (max-age, no-cache, no-store, private) và mô tả luồng ETag → 304 cho một loại nội dung.
4. Tính độ trễ trung bình và tải database của hệ thống hai tầng L1/L2, giải thích vì sao hit ratio tổng hợp khác hit ratio của từng tầng.
5. Chọn tầng đặt cache cho một kịch bản và nêu một cách hỏng của lựa chọn đó.

## Phạm vi

- **Trong bài:** năm nơi đặt cache, hit/miss và hit ratio, TTL (mức khái niệm), HTTP caching (`Cache-Control`, ETag, 304), cache nhiều tầng L1/L2, cách chọn tầng.
- **Ngoài bài (và học ở đâu):** ai nạp và ai ghi cache (Cache-Aside, Write-Through…) → bài `cache-patterns`; chính sách loại bỏ (LRU/LFU), invalidation và consistency → bài `eviction-and-invalidation`; stampede, penetration, avalanche, hot key → bài `cache-failure-modes`; cấu hình cluster Redis và sharding → module `hld/distributed-systems/membership-and-partitioning`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Cache và key · nguồn sự thật (source of truth) / origin · cache hit / miss · hit ratio và miss ratio · TTL · dữ liệu cũ (stale) · client-side cache · CDN (edge, purge) · cache trong tiến trình · distributed cache (hop mạng) · database cache (buffer pool) · `Cache-Control` (max-age, no-cache, no-store, private, s-maxage), ETag, 304, validation · L1/L2.

## Thông điệp cốt lõi

Cache đặt càng gần người dùng thì càng nhanh và càng giảm tải phía sau, nhưng càng khó kiểm soát và làm mới; vì vậy hệ thống thật xếp **nhiều tầng**, mỗi tầng chặn bớt một phần request. **Hit ratio** (đúng hơn là *miss ratio* — phần lọt xuống database) là đồng hồ đo: không đo thì không biết cache có ích hay chỉ tốn bộ nhớ.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Nhiều request hỏi cùng một thứ; database làm lại cùng việc, đắt và khó mở rộng. Bản sao ở nơi gần và rẻ hơn cắt phần lớn việc đó và giảm độ trễ. |
| Khi nào dùng — và khi nào không? | Dùng khi đọc nhiều hơn ghi, dữ liệu dùng lại nhiều lần và chấp nhận cũ trong một khoảng. Không dùng (hoặc dùng `no-store`) cho dữ liệu nhạy cảm, dữ liệu phải đúng tức thì, hoặc dữ liệu mỗi key chỉ đọc một lần. |
| Nếu nó hỏng thì sao? | Tầng cache chết → request đổ xuống tầng sau; nếu database không chịu nổi toàn tải thì sập theo. Cache giữ dữ liệu cũ (CDN, trình duyệt) khó thu hồi. |
| Đánh đổi là gì? | Tầng gần người dùng: nhanh hơn, giảm tải nhiều hơn ↔ nhiều bản sao hơn, khó làm mới và khó thu hồi hơn. TTL dài: hit ratio cao ↔ dữ liệu cũ lâu. |

## Hiểu lầm thường gặp

- **"`no-cache` nghĩa là không cache."** Dễ tin vì tên gọi. Thực tế cache vẫn *được lưu*, chỉ là phải hỏi lại nguồn (validation) trước khi dùng; muốn cấm lưu là `no-store`.
- **"Hit ratio cao nghĩa là hệ thống tốt."** Hit ratio chỉ đo *có trong cache hay không*, không đo dữ liệu có còn đúng hay không; và con số trung bình che các key nóng.
- **"Cache trong tiến trình (L1) chỉ có lợi."** Nhanh nhất, nhưng mỗi server giữ một bản riêng nên các server có thể thấy dữ liệu khác nhau.
- **"Hit ratio 90% ở Redis nghĩa là 90% request không tới database."** Sai khi phía trước còn tầng khác: hit ratio của từng tầng tính trên *lượng request tới tầng đó*, không phải trên tổng request.

## Ví dụ xuyên suốt

Trang chi tiết sản phẩm của sàn thương mại điện tử lúc khuyến mãi 12:00: ảnh sản phẩm (CDN và trình duyệt), thông tin sản phẩm (L1 và Redis), và số liệu thường dùng tự nằm trong bộ nhớ của database.

## Kế hoạch trực quan

1. **Kiến trúc phân tầng** người dùng → CDN → ứng dụng (L1) → Redis (L2) → database: mỗi tầng chặn bớt request.
2. **Ví dụ chạy tay có số:** đếm log 920/1.000 hit và tải database tương ứng; TTL ảnh hưởng hit ratio của key hot, key đọc thưa và key ế; CDN giảm băng thông origin; L1 + L2 (6.000 / 3.600 / 400 request/giây) có phép tính từng bước; quay lại tình huống 12:00 để đóng vòng.
3. **Sequence diagram HTTP caching:** `200` + ETag → dùng lại trong `max-age` → hỏi lại bằng `If-None-Match` → `304` (và nhánh nội dung đã đổi).
4. **Bảng so sánh** năm nơi đặt cache và **bảng quyết định hai trục** (header HTTP / tầng server-side).
5. **Đóng vòng tình huống 12:00:** `ex-close` chọn tầng cho từng loại dữ liệu (thông tin sản phẩm, giá, ảnh, đơn hàng) kèm số, khớp bảng quyết định hai trục.
6. *Tương tác (không dựng trong bài này):* hit ratio cục bộ của L1 và L2 → hit ratio tổng hợp; phép tính đã nằm trong ví dụ chạy tay, nên bài không cần widget riêng.
