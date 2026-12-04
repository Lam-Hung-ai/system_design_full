---
lesson: intro/learning-roadmap/roadmap-and-mindset
---

# Research — Lộ trình học & tư duy đúng khi học System Design

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Điền hết và mọi dòng quan trọng đã `verified` thì mới được lên `reviewed`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | System-Design_roadmap.md, dòng 306–370 | repo gốc (do ChatGPT sinh) | Giả định 1–2 giờ/ngày, sáu tháng; danh sách sách và nguồn miễn phí cho HLD; bảng năm mức ưu tiên HLD; câu nhấn mạnh "hiểu tại sao, khi nào, khi nào không"; ví dụ Redis | secondary — cần đối chiếu |
| S2 | System-Design_roadmap.md, dòng 838–846 và 1421–1429 | repo gốc | Thứ tự học HLD và LLD "chia thành 4 cấp độ" (lưu ý: bảng ở S1 và S4 có 5 mức) | secondary — cần đối chiếu |
| S3 | System-Design_roadmap.md, dòng 1480–1501 | repo gốc | Danh sách sách và nguồn trực tuyến cho LLD | secondary — cần đối chiếu |
| S4 | System-Design_roadmap.md, dòng 1521–1539 | repo gốc | Bảng năm mức ưu tiên LLD; năm năng lực cốt lõi của LLD; lời khuyên không học thuộc design pattern | secondary — cần đối chiếu |
| S5 | Cây khoá học trong repo (`prerequisites` và `level` trong README của module `hld/scale-and-performance/scalability`, `hld/architecture-and-integration/messaging`, `…/architecture-styles`, `…/distributed-patterns`, `hld/distributed-systems/consensus-and-coordination`) | `content/10-hld/…` | Chuỗi phụ thuộc trong `fig-deps` | primary (chính repo) — đã đối chiếu lúc soạn |
| S7 | System-Design_roadmap.md, dòng 875–905 | repo gốc | Năm năng lực cốt lõi của HLD | secondary — cần đối chiếu |
| S6 | Các nguồn đọc thêm trong roadmap: System Design Primer (github.com/donnemartin/system-design-primer), roadmap.sh/system-design, ByteByteGo, High Scalability, AWS Architecture Center, Refactoring Guru, martinfowler.com | URL trong roadmap gốc | `aside` tài liệu đọc thêm | secondary — chưa mở |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Bảng năm mức ưu tiên cho HLD (Bắt buộc … Chuyên sâu) và các chủ đề ở mỗi mức | fig-levels | S1 | unverified |
| 2 | Bảng năm mức ưu tiên cho LLD và các chủ đề ở mỗi mức | fig-levels | S4 | unverified |
| 3 | Chuỗi phụ thuộc (tên và mức là của *module* trong khoá học; Consensus là mức 4 trong khoá học nhưng mức 5 ở bảng gợi ý — nội dung đã nói rõ): Distributed Patterns cần Messaging, Architecture Styles, Consensus; Messaging cần API Design và Scalability; Architecture Styles cần Scalability và API Design; Scalability cần Fundamentals | fig-deps | S5 | verified (đối chiếu với `prerequisites` trong repo lúc soạn; cần kiểm lại nếu cấu trúc khoá học đổi) |
| 4 | Năm năng lực cốt lõi của HLD (kiến trúc, dữ liệu, giao tiếp, mở rộng, chịu lỗi) | compare | S7 | unverified |
| 5 | Năm năng lực cốt lõi của LLD (Abstraction, Responsibility, Dependency, Extensibility, Testability) và lời khuyên mục tiêu LLD là cấu trúc đơn giản, rõ ràng, dễ thay đổi | compare, đoạn sau compare | S4 | unverified |
| 6 | Giả định người học có kiến thức lập trình cơ bản và dành 1–2 giờ mỗi ngày | ex-budget | S1 | unverified |
| 7 | Quan điểm "hiểu tại sao dùng, khi nào dùng và khi nào không" quan trọng hơn biết nhiều công nghệ; cần trả lời "vì sao cần Redis, Redis lỗi thì sao, cache và database không đồng nhất thì xử lý thế nào" | scenario, concept | S1 | unverified |
| 8 | Danh sách sách và mức độ (trung cấp, nâng cao…) của từng cuốn | aside | S1, S3 | unverified — chưa kiểm ấn bản/nội dung |
| 9 | Lộ trình sáu tháng gợi ý (45 giờ/tháng, phân bổ mức theo tháng) và bảng "chọn trọng tâm theo mục tiêu" | fig-plan, decision | nhận định của người soạn (roadmap gốc có widget lộ trình sáu tháng nhưng không được export) | gợi ý của người soạn — đã ghi rõ trong nội dung, không phải tuyên bố kỹ thuật |
| 10 | Nên chừa thời gian đệm cho kế hoạch học (đã bỏ con số 20% vì không có nguồn) | failure | nhận định của người soạn | nhận định — không có con số cần kiểm chứng |
| 11 | "Điền thẻ bằng lời mình và tự kiểm tra sớm giúp hiểu hơn chỉ đọc" | steps, cp-self, pitfall | nhận định của người soạn; chưa trích nghiên cứu về học chủ động | nhận định của người soạn — nội dung không trích nghiên cứu hay con số nào |
| 12 | Ví dụ Redis: đọc nhiều hơn ghi, cache hit giảm tải database, cache chết đẩy tải về database, đánh đổi là dữ liệu có thể cũ | fig-card | sẽ kiểm chứng ở bài cache-patterns/caching-fundamentals (module Caching) | unverified |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

- 1–2 giờ/ngày là giả định của roadmap gốc; ta chọn 1,5 giờ/ngày. Sáu tháng ≈ 180 ngày (6 × 30, xấp xỉ).
- Danh sách 60 công nghệ: **giả định** của bài, không trích từ nguồn nào.
- Phép tính đã kiểm: `180 × 1,5 = 270` giờ; `270 ÷ 60 = 4,5`; `270 ÷ 15 = 18`; `270 ÷ 6 = 45`; với 1 giờ/ngày: `270 ÷ 1 = 270` ngày ≈ 9 tháng; `180 × 1 = 180`, `270 − 180 = 90` giờ = 2 tháng × 45 giờ.
- Các giả định trong thẻ Redis (cache 1 ms, database 20 ms) trùng với giả định minh hoạ của bài cache-patterns; đều là giả định, không phải số đo.

## Câu hỏi còn mở

- Roadmap gốc nói "chia thành 4 cấp độ" nhưng bảng có 5 mức (S2 so với S1/S4). Bài dùng 5 mức (khớp bảng và `level` 1–5 của khoá học); cần hỏi người soạn roadmap hoặc ghi nhận đây là lỗi của nguồn.
- Một số chủ đề của bảng mức (vd Kubernetes ở mức 4) khác mức của module tương ứng trong cây khoá học (Compute & Containers ở mức 3). Nội dung đã nói "một vài chủ đề được gộp hoặc xếp lệch"; có nên liệt kê rõ chỗ lệch?
- Có nên thay bảng lộ trình sáu tháng bằng bảng sinh tự động từ `level` của module khi web/slide dựng xong?
- Hình `fig-deps` (Mermaid `flowchart LR`) đã được dựng thử bằng mermaid 11.4.0: hiển thị đúng; cần xem lại khi web/ dựng xong.

## Nhật ký review

- **Đối chiếu với `source.md`:** mọi tên bước, tên chủ đề, tên sách trong nội dung đã được so khớp bằng script với `source.md` của module — không có chỗ chép sai. Đây mới là đối chiếu với roadmap gốc (do AI sinh), **chưa** phải nguồn độc lập.
- **Dựng hình:** các sơ đồ Mermaid dựng bằng mermaid 11.4.0 trong trình duyệt, không còn lỗi.
- **Cold read:** một agent (đóng vai học viên mới, chỉ thấy bản đã bỏ đáp án) trả lời các checkpoint và soát nội dung. Kết quả: trả lời được mọi checkpoint; mọi phép tính đúng; các mâu thuẫn và thuật ngữ chưa định nghĩa agent chỉ ra đã được sửa (xem dưới).
- **Kiểm tra URL:** 7 URL nguồn đọc thêm trong roadmap (System Design Primer, roadmap.sh, ByteByteGo, High Scalability, AWS Architecture Center, Refactoring Guru, martinfowler.com) đều trả HTTP 200 khi kiểm tra; chưa đọc nội dung.
- **Đã sửa sau cold read:** (1) "ba tháng sau" mâu thuẫn với 270 giờ → "sáu tháng"; (2) Consensus mức 4 (module) và mức 5 (bảng) → nói rõ hình dùng mức của module, và đưa Consensus vào tháng 5 của lộ trình; (3) tên chủ đề ở hình phụ thuộc/bảng mức/lộ trình được giải thích tương ứng; (4) lộ trình nay gồm cả LLD theo từng tháng; (5) định nghĩa Redis, key-value, cache hit, sập dây chuyền, Saga tại chỗ dùng; (6) bỏ cách nói "roadmap gốc" (chi tiết nội bộ) trong nội dung học viên; (7) 180 ngày ghi rõ chưa trừ ngày nghỉ; (8) thống nhất lời khuyên về LLD ở bảng quyết định và pitfall.
