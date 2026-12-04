---
type: lesson
id: hld/scale-and-performance/caching/cache-patterns
title: "Cache patterns: ai nạp và ai ghi cache?"
module: hld/scale-and-performance/caching
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Khi dữ liệu thay đổi hoặc chưa có trong cache, ai chịu trách nhiệm nạp và ghi cache — ứng dụng hay lớp cache — và mỗi cách đổi lấy điều gì?"
prerequisites:
  - "hld/scale-and-performance/caching/caching-fundamentals"
covers:
  - "Cache Aside"
  - "Read Through"
  - "Write Through"
  - "Write Around"
  - "Write Behind"
focus: []
---

# Cache patterns: ai nạp và ai ghi cache?

<!-- Bài mẫu (pilot) của module. Đã qua hai vòng cold read, kiểm chứng nguồn và sửa theo báo cáo; chỉ con người mới đặt `done`. -->

## Người học và điểm xuất phát

Developer backend đã dùng database và đã gọi `GET/SET` Redis ở mức cơ bản; đã biết cache nằm ở những tầng nào, hit ratio và TTL là gì (bài `caching-fundamentals`). Điều họ còn thiếu: *khi cache và database có thể khác nhau, ai chịu trách nhiệm giữ chúng gần nhau, theo thứ tự nào?* Nhiều người đã từng gặp lỗi "giá cũ" hoặc "dữ liệu vừa sửa mà vẫn thấy bản trước" mà chưa gọi tên được nguyên nhân.

## Bối cảnh và tình huống mở đầu

Một sàn thương mại điện tử có trang chi tiết sản phẩm được xem rất nhiều (giả định: 10.000 lượt xem/giây lúc cao điểm); giá nằm trong Redis với TTL 1 giờ (giả định). Lúc 10:00:00, hai thứ chạy trên hai server khác nhau gần như cùng lúc đổi giá: một job tự động ghi 100.000đ, rồi đội giá ghi giá khuyến mãi 90.000đ — database kết thúc ở 90.000đ. Đến 10:05 nhiều khách vẫn thấy 100.000đ trên trang, nhưng khi thanh toán lại bị tính 90.000đ. Cả hai đoạn code đều có cập nhật cache, Redis không lỗi, TTL chưa hết: không ai "quên" — họ chỉ cập nhật cache sai cách. (Tình huống minh hoạ; cuối bài được phát lại theo từng mốc thời gian.)

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) không cache — mọi lượt xem là một truy vấn DB, DB quá tải và trang chậm; (2) cache với TTL dài và không bao giờ cập nhật — nhanh nhưng giá cũ kéo dài; (3) ghi DB xong thì `SET` lại cache — nghe hợp lý nhưng khi hai writer đồng thời, cache có thể giữ giá trị *cũ hơn* DB đến hết TTL. Vấn đề không phải "có cache hay không" mà là hai câu hỏi: **khi đọc mà cache chưa có thì ai nạp, và khi ghi thì ai cập nhật cache theo thứ tự nào?**

## Trực giác

Cache giống **cuốn sổ ghi nhớ trên bàn**; database là **tủ hồ sơ ở phòng bên**. Cần số liệu thì nhìn sổ trước (nhanh); không thấy thì đi lấy ở tủ rồi chép vào sổ. Tủ thay đổi mà sổ chưa sửa thì sổ sai. Các pattern là những cách phân công: *tự bạn chép sổ*, *nhờ thư ký chép*, *sửa sổ và tủ cùng lúc*, *chỉ sửa tủ*, *sửa sổ trước, ghi tủ sau*. **Chỗ phép ví dụ sai:** sổ chỉ có một người sửa; còn cache dùng chung cho nhiều server ứng dụng chạy song song nên có thể hai bên sửa cùng lúc.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Vẽ được luồng đọc và luồng ghi của 5 pattern (Cache-Aside, Read-Through, Write-Through, Write-Around, Write-Behind) bằng sequence diagram, và phân biệt Cache-Aside với Read-Through.
2. Chọn pattern phù hợp cho 3 kịch bản (catalog sản phẩm, bộ đếm lượt xem, số dư ví) và giải thích bằng trade-off, gồm cả trường hợp không nên đặt quyết định lên cache.
3. Chỉ ra rủi ro dữ liệu cũ hoặc mất dữ liệu của từng pattern và cách giảm thiểu.
4. Giải thích vì sao với Cache-Aside nên **xoá** key sau khi ghi DB (chứ không cập nhật, và không xoá trước khi ghi) bằng một kịch bản race condition cụ thể.
5. Tính được độ trễ trung bình (miss tính đủ đường: đọc cache + đọc DB + ghi cache) và tải lên DB từ hit ratio, cùng độ trễ báo ghi thành công của từng cách ghi, với các giả định cho trước.

## Phạm vi

- **Trong bài:** 5 pattern đọc/ghi, "ghi DB rồi xoá key", so sánh, cách chọn, hành vi khi cache chết; race ở luồng đọc chỉ ở mức nền.
- **Ngoài bài (và học ở đâu):** chính sách eviction (LRU/LFU), invalidation nâng cao, delayed double delete, replica lag và consistency → bài `eviction-and-invalidation`; cache stampede, penetration, avalanche, burst miss khi xoá key nóng → bài `cache-failure-modes`; cấu hình Redis cluster → module `hld/distributed-systems/membership-and-partitioning`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Bài này **không định nghĩa lại** cache, hit/miss, hit ratio, TTL, stale (đã học ở `caching-fundamentals`); chỉ nói rõ "cache" ở đây là cache dùng chung kiểu Redis (L2). Thuật ngữ mới, theo thứ tự xuất hiện: source of truth (nguồn sự thật = origin của bài trước) · invalidate (xoá key khỏi cache) · `GET` / `SET` / `DEL` · race condition (nhắc lại một dòng; học kỹ ở LLD concurrency) · loader (hàm giúp lớp cache đọc DB khi miss) · lớp cache (thư viện/data grid/dịch vụ đặt trước DB nhận mọi ghi) · flush (đẩy dữ liệu từ cache xuống DB) · replica lag và delayed double delete (chỉ một dòng giới thiệu; học ở bài `eviction-and-invalidation`).

## Thông điệp cốt lõi

Không có pattern "tốt nhất": mỗi pattern đổi một thứ lấy một thứ (độ tươi của dữ liệu, độ trễ ghi, độ bền, độ phức tạp). **Cache-Aside là mặc định hợp lý cho hệ thống đọc nhiều**, và khi ghi hãy **ghi DB trước rồi xoá** key chứ đừng cập nhật. Write-Behind đổi *độ bền* lấy *tốc độ ghi*. Dữ liệu cần đúng tuyệt đối thì đừng đặt quyết định lên cache.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Database là nút cổ chai khi đọc nhiều; cache giảm độ trễ và tải, nhưng chỉ đúng nếu cache và DB không lệch nhau quá mức chấp nhận được. Pattern quy định cách giữ chúng gần nhau. |
| Khi nào dùng — và khi nào không? | Cache-Aside: đọc nhiều, chấp nhận dữ liệu cũ ngắn (≤ TTL). Write-Through: ghi xong phải đọc lại thấy ngay. Write-Around: dữ liệu ghi một lần ít đọc. Write-Behind: ghi cực dồn dập, chịu được mất dữ liệu. **Không** đặt quyết định lên cache cho dữ liệu cần đúng tuyệt đối (số dư, tồn kho lúc thanh toán). |
| Nếu nó hỏng thì sao? | Cache chết: Cache-Aside rơi về DB (DB có chịu nổi toàn bộ tải không? lệnh `DEL` thất bại để lại cache cũ); Read/Write-Through phụ thuộc cache nên thường hỏng theo; Write-Behind mất các ghi chưa flush. |
| Đánh đổi là gì? | Độ tươi ↔ độ trễ ghi ↔ độ bền ↔ độ phức tạp (bảng so sánh trong nội dung, có số cho phía ghi). |

## Hiểu lầm thường gặp

- **"Read-Through và Cache-Aside là một."** Dễ nhầm vì cả hai đều "miss thì đọc DB rồi nạp cache". Khác ở *ai* làm việc đó: ứng dụng hay lớp cache.
- **"Ghi DB xong thì cập nhật cache cho nhanh."** Nghe hợp lý vì cache sẽ tươi ngay. Nhưng hai writer đồng thời có thể để lại giá trị cũ; nên xoá key (được dạy trong `problem`, fig-aside-race và checkpoint, không còn khối `pitfall` riêng).
- **"Đã xoá key là hết race."** Vẫn còn cửa sổ ở luồng đọc và độ trễ replica; TTL là lưới an toàn (có trong nội dung).
- **"Write-Through luôn nhất quán."** Chỉ nhất quán cho các ghi *đi qua lớp cache* và khi cả hai nơi ghi thành công; ghi trực tiếp vào DB (job, công cụ admin) vẫn làm cache lệch.
- **"Có cache là DB an toàn."** Nếu cache chết mà DB không được thiết kế chịu tải đầy đủ, hệ thống sập theo (được dạy trong khối `failure`).

## Ví dụ xuyên suốt

Trang chi tiết sản phẩm của sàn thương mại điện tử (tình huống "giá cũ" ở trên, phát lại theo mốc thời gian ở cuối bài), cộng thêm bộ đếm lượt xem được ghi liên tục và nhật ký thao tác của đội giá.

## Kế hoạch trực quan

1. **Bảng hai trục** (đọc × ghi) làm bản đồ các pattern.
2. **Sequence diagram** cho Cache-Aside đọc, Read-Through, Write-Through, Write-Behind, cùng bố cục ba cột Ứng dụng–Cache–Database (Write-Around mô tả bằng văn xuôi vì chỉ một mũi tên).
3. **Sequence "race"** hai writer ở hai server cho thấy vì sao `SET` sai còn xoá thì đúng — hình quan trọng nhất của bài; race ở luồng đọc chỉ là một đoạn văn nối (bảng mốc chi tiết ở bài `eviction-and-invalidation`).
4. **Ví dụ chạy tay có số:** một request đi qua (cache 1 ms, DB 20 ms; miss đủ đường 22 ms, bài trước nói gọn 21 ms); chi phí phía ghi (21/21/20/1 ms); burst miss sau `DEL`; phát lại sự cố 10:00 hai cách.
5. Không có widget tương tác: hit ratio đã là chủ của bài `caching-fundamentals`; bài này chỉ giữ công thức độ trễ của đường miss.
