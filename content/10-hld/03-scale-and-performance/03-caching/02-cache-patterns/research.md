---
lesson: hld/scale-and-performance/caching/cache-patterns
---

# Research — Cache patterns: ai nạp và ai ghi cache?

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Điền hết và mọi dòng quan trọng đã `verified` thì mới được lên `reviewed`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | Microsoft Azure Architecture Center — Cache-Aside pattern | https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside | Luồng đọc/ghi Cache-Aside, vai trò TTL, vấn đề nhất quán | primary |
| S2 | AWS Whitepaper — Database Caching Strategies Using Redis (Caching patterns) | https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/caching-patterns.html | Lazy loading (= Cache-Aside), Write-Through, nhược điểm từng cách | primary |
| S3 | Nishtala et al., "Scaling Memcache at Facebook" (NSDI '13) | https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala | Lý do xoá (delete) key thay vì set khi ghi | primary (paper) |
| S4 | Caffeine wiki — Population (`LoadingCache`) | https://github.com/ben-manes/caffeine/wiki/Population | Ví dụ thư viện làm Read-Through | secondary |
| S5 | Wikipedia — Cache (computing), mục write policies | https://en.wikipedia.org/wiki/Cache_(computing) | Định nghĩa Write-Around / Write-Behind (write-back) | secondary |
| S6 | System-Design_roadmap.md#L550-L573 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — cần đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Cache-Aside: ứng dụng kiểm tra cache, miss thì đọc DB rồi nạp cache (còn gọi lazy loading) | fig-aside-read | S1, S2 | unverified |
| 2 | Khi ghi, nên ghi DB rồi xoá key; cập nhật key có thể để lại giá trị cũ khi hai writer đồng thời | fig-aside-race | S3, S1 | unverified |
| 3 | Vẫn tồn tại cửa sổ race nhỏ ở luồng đọc dù đã xoá key; giảm bằng TTL hoặc delayed double delete | steps (sau fig-aside-race) | S3 | unverified |
| 4 | Read-Through: lớp cache tự tải từ DB khi miss; ví dụ `LoadingCache` của Caffeine | fig-read-through | S4 | unverified |
| 5 | Redis thuần không tự làm Read-Through (cần thư viện/code bọc hoặc module ngoài) | fig-read-through (đoạn lưu ý) | Redis docs — cần tìm | unverified |
| 6 | Write-Through ghi đồng bộ qua cache xuống DB, đọc lại luôn mới, ghi chậm hơn, có thể lưu dữ liệu ít đọc | fig-write-through | S2 | unverified |
| 7 | Write-Around ghi thẳng DB, lần đọc đầu là miss | fig-write-around | S5 | unverified |
| 8 | Write-Behind ghi cache rồi flush DB bất đồng bộ theo lô; mất dữ liệu nếu cache chết trước khi flush | fig-write-behind | S5 | unverified |
| 9 | Write-Through chỉ nhất quán cho ghi đi qua lớp cache | fig-write-through (đoạn giới hạn) | suy luận từ định nghĩa — cần ví dụ nguồn | unverified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo, và được gắn nhãn "giả định" ngay trong nội dung: 10.000 lượt xem/giây; cache 1 ms, database 20 ms; hit ratio 50%/90%/99%. Các kết quả tính (11,5 ms; 3,1 ms; 1,21 ms; 5.000/1.000/100 truy vấn mỗi giây) là số học từ các giả định đó (đã kiểm: 0,9×1 + 0,1×22 = 3,1; 0,99×1 + 0,01×22 = 1,21; 0,5×1 + 0,5×22 = 11,5). Không dùng số này như số đo thực của Redis hay database cụ thể.

## Câu hỏi còn mở

- Có nên thêm một khối riêng về "delayed double delete" hay để bài 03?
- Bảng so sánh năm pattern (khối `compare`): cột "Dữ liệu cũ" của Write-Around cần diễn đạt chính xác hơn sau khi đối chiếu S5.
- Có cần ví dụ code (pseudo-code Cache-Aside) trong nội dung, hay để ở phần thực hành?
