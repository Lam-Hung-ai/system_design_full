---
type: lesson
id: hld/scale-and-performance/caching/cache-patterns
title: "Cache patterns: ai nạp và ai ghi cache?"
module: hld/scale-and-performance/caching
kind: concept
status: drafted
duration_min: 35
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

<!-- BRIEF của bài mẫu (pilot): dùng làm bản tham chiếu cho cấu trúc nội dung mới. Nội dung đã viết thật nhưng CHƯA review và CHƯA kiểm chứng nguồn (xem research.md). -->

## Người học và điểm xuất phát

Developer backend đã dùng database và đã gọi `GET/SET` Redis ở mức cơ bản; đã biết cache nằm ở những tầng nào và hit ratio là gì (bài `caching-fundamentals`). Điều họ còn thiếu: *khi cache và database có thể khác nhau, ai chịu trách nhiệm giữ chúng gần nhau?* Nhiều người đã từng gặp lỗi "giá cũ" hoặc "dữ liệu vừa sửa mà vẫn thấy bản trước" mà chưa gọi tên được nguyên nhân.

## Bối cảnh và tình huống mở đầu

Một sàn thương mại điện tử có trang chi tiết sản phẩm được xem rất nhiều (giả định: 10.000 lượt xem/giây lúc cao điểm) và giá chỉ đổi vài lần/ngày. Đội giá giảm một sản phẩm từ 100.000đ xuống 90.000đ lúc 10:00. Đến 10:05 nhiều khách vẫn thấy 100.000đ trên trang, nhưng khi thanh toán lại bị tính 90.000đ — chăm sóc khách hàng nhận hàng loạt khiếu nại. Ứng dụng đã có Redis; không ai "quên" cache — họ chỉ cập nhật nó sai cách.

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) không cache — mọi lượt xem là một truy vấn DB, DB quá tải và trang chậm; (2) cache với TTL dài và không bao giờ cập nhật — nhanh nhưng giá cũ kéo dài; (3) ghi DB xong thì `SET` lại cache — nghe hợp lý nhưng khi hai người cùng sửa, cache có thể giữ giá trị *cũ hơn* DB đến hết TTL. Vấn đề không phải "có cache hay không" mà là **ai chịu trách nhiệm nạp và cập nhật nó, theo thứ tự nào**.

## Trực giác

Cache giống **cuốn sổ ghi nhớ trên bàn**; database là **tủ hồ sơ ở phòng bên**. Cần số liệu thì nhìn sổ trước (nhanh); không thấy thì đi lấy ở tủ rồi chép vào sổ. Tủ hồ sơ thay đổi mà sổ chưa sửa thì sổ sai. Năm pattern là năm cách phân công: *tự bạn chép sổ*, *nhờ thư ký chép*, *sửa sổ và tủ cùng lúc*, *chỉ sửa tủ bỏ qua sổ*, *sửa sổ trước, ghi tủ sau*. **Chỗ phép ví dụ sai:** sổ chỉ có một người sửa; còn cache dùng chung cho nhiều server ứng dụng chạy song song nên có thể hai bên sửa cùng lúc.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Vẽ được luồng đọc và luồng ghi của 5 pattern (Cache-Aside, Read-Through, Write-Through, Write-Around, Write-Behind) bằng sequence diagram.
2. Chọn pattern phù hợp cho 3 kịch bản (catalog sản phẩm, bộ đếm lượt xem, số dư ví) và giải thích bằng trade-off.
3. Chỉ ra rủi ro dữ liệu cũ hoặc mất dữ liệu của từng pattern và cách giảm thiểu.
4. Giải thích vì sao với Cache-Aside nên **xoá** key sau khi ghi DB thay vì **cập nhật** key, bằng một kịch bản race condition cụ thể.
5. Tính được độ trễ trung bình và tải lên DB từ hit ratio với các giả định cho trước.

## Phạm vi

- **Trong bài:** 5 pattern đọc/ghi, so sánh, cách chọn, hành vi khi cache chết.
- **Ngoài bài (và học ở đâu):** chính sách eviction (LRU/LFU) và invalidation nâng cao → bài `eviction-and-invalidation`; cache stampede, penetration, avalanche → bài `cache-failure-modes`; cấu hình Redis cluster → module `hld/distributed-systems/membership-and-partitioning`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Cache · source of truth (nguồn sự thật) · cache hit / cache miss · TTL · stale data (dữ liệu cũ) · invalidate (xoá key khỏi cache) · race condition (nhắc lại một dòng; học kỹ ở LLD concurrency).

## Thông điệp cốt lõi

Không có pattern "tốt nhất": mỗi pattern đổi một thứ lấy một thứ (độ tươi của dữ liệu, độ trễ ghi, độ bền, độ phức tạp). **Cache-Aside là mặc định hợp lý cho hệ thống đọc nhiều**, và khi ghi hãy **xoá** key chứ đừng cập nhật. Write-Behind đổi *độ bền* lấy *tốc độ ghi*.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Database là nút cổ chai khi đọc nhiều; cache giảm độ trễ và tải, nhưng chỉ đúng nếu cache và DB không lệch nhau quá mức chấp nhận được. Pattern quy định cách giữ chúng gần nhau. |
| Khi nào dùng — và khi nào không? | Cache-Aside: đọc nhiều, chấp nhận dữ liệu cũ ngắn. Write-Through: ghi xong phải đọc lại thấy ngay. Write-Around: dữ liệu ghi một lần ít đọc. Write-Behind: ghi cực dồn dập, chịu được mất dữ liệu. **Không** dựa vào cache cho dữ liệu cần nhất quán tuyệt đối (số dư tài khoản) bằng pattern lỏng lẻo. |
| Nếu nó hỏng thì sao? | Cache chết: Cache-Aside tự rơi về DB (nhưng DB có chịu nổi toàn bộ tải không?); Read/Write-Through phụ thuộc cache nên thường hỏng theo; Write-Behind mất các ghi chưa flush. |
| Đánh đổi là gì? | Độ tươi ↔ độ trễ ghi ↔ độ bền ↔ độ phức tạp (bảng so sánh trong nội dung). |

## Hiểu lầm thường gặp

- **"Read-Through và Cache-Aside là một."** Dễ nhầm vì cả hai đều "miss thì đọc DB rồi nạp cache". Khác ở *ai* làm việc đó: ứng dụng hay lớp cache.
- **"Ghi DB xong thì cập nhật cache cho nhanh."** Nghe hợp lý vì cache sẽ tươi ngay. Nhưng hai writer đồng thời có thể để lại giá trị cũ; nên xoá key.
- **"Write-Through luôn nhất quán."** Chỉ nhất quán cho các ghi *đi qua lớp cache*; ghi trực tiếp vào DB (job, công cụ admin) vẫn làm cache lệch.
- **"Có cache là DB an toàn."** Nếu cache chết mà DB không được thiết kế chịu tải đầy đủ, hệ thống sập theo.

## Ví dụ xuyên suốt

Trang chi tiết sản phẩm của sàn thương mại điện tử (tình huống "giá cũ" ở trên), cộng thêm bộ đếm lượt xem được ghi liên tục và ảnh/tệp do người bán tải lên.

## Kế hoạch trực quan

1. **Bảng hai trục** (đọc × ghi) làm bản đồ năm pattern.
2. **Sequence diagram** cho từng pattern, cùng bố cục ba cột Ứng dụng–Cache–Database để so sánh bằng mắt.
3. **Sequence "race"** hai writer cho thấy vì sao `SET` sai còn xoá thì đúng — hình quan trọng nhất của bài.
4. **Ví dụ chạy tay có số:** bảng "một request đi qua" với giả định cache 1 ms, DB 20 ms; và tải DB theo hit ratio.
5. **Tương tác (tuỳ chọn):** thanh trượt hit ratio → độ trễ trung bình và tải DB.
