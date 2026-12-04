---
lesson: intro/what-is-system-design/overview
---

# Research — System Design là gì? HLD và LLD

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Điền hết và mọi dòng quan trọng đã `verified` thì mới được lên `reviewed`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | System-Design_roadmap.md, dòng 13–41 | repo gốc (do ChatGPT sinh) | Định nghĩa System Design, câu hỏi của app đặt xe, bảng HLD/LLD ngắn | secondary — cần đối chiếu |
| S2 | System-Design_roadmap.md, dòng 923–925 | repo gốc | Câu phân biệt HLD (thành phần + giao tiếp) với LLD (bên trong thành phần) | secondary — cần đối chiếu |
| S3 | System-Design_roadmap.md, dòng 1503–1519 | repo gốc | Bảng tổng hợp so sánh HLD và LLD (phạm vi, đơn vị, mục tiêu, sơ đồ, kiểm thử, kết quả) | secondary — cần đối chiếu |
| S4 | Martin Kleppmann, *Designing Data-Intensive Applications* (chương về replication và transactions; số chương tuỳ ấn bản) | sách | Nhân bản dữ liệu dùng chung gây khó khăn về nhất quán; định nghĩa thao tác nguyên tử (atomic) | primary (sách) — chưa mở lại để đối chiếu |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | System Design là quá trình thiết kế kiến trúc, thành phần, cơ sở dữ liệu, cách giao tiếp và luồng xử lý để đáp ứng yêu cầu nghiệp vụ và kỹ thuật | terms | S1 | unverified |
| 2 | Các câu hỏi của app đặt xe (100.000 người dùng đồng thời, vị trí tài xế thời gian thực, tránh đặt trùng, server lỗi, chi phí) là những câu hỏi của System Design | scenario, concept | S1 | unverified |
| 3 | HLD trả lời "hệ thống gồm thành phần nào và giao tiếp ra sao"; LLD trả lời "bên trong từng thành phần được thiết kế và lập trình thế nào" | terms, fig-compare | S2 | unverified |
| 4 | HLD: phạm vi toàn hệ thống; đơn vị là service/server/database; mục tiêu scalability, reliability; sơ đồ kiến trúc; kiểm thử load/chaos | fig-compare | S3, S1 | unverified |
| 5 | LLD: phạm vi bên trong ứng dụng; đơn vị là class/object/interface/method; mục tiêu maintainability, extensibility; nền OOP, SOLID, Design Patterns; sơ đồ class/sequence/state; kiểm thử unit/integration | fig-compare, fig-lld-view | S3, S1 | unverified |
| 6 | Không phải hệ thống nào cũng cần đầy đủ các thành phần (câu nói kèm sơ đồ microservices trong roadmap) | đoạn "Đọc hình" dưới fig-hld-view | S1 | unverified |
| 7 | Nhân bản dữ liệu dùng chung khó hơn nhân bản server không có trạng thái (vì nhất quán) | analogy, problem | S4 | unverified |
| 8 | Thao tác nguyên tử: xảy ra trọn vẹn hoặc không xảy ra, không bị xen giữa | ex-same-requirement | S4 | unverified |
| 9 | "Quyết định khó đảo ngược đáng nghĩ kỹ hơn quyết định dễ đảo ngược" | tradeoff | nhận định của người soạn (không có nguồn) | unverified — nên đối chiếu một nguồn kiến trúc (vd tài liệu về "reversible decisions") hoặc ghi rõ là nhận định |
| 10 | Một máy chủ + một database kèm sao lưu thường đủ cho công cụ nội bộ vài chục người dùng | tradeoff, cp-overdesign | nhận định của người soạn; phụ thuộc tải thực tế | unverified — là khuyến nghị theo bậc độ lớn, không phải số đo |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo, và được gắn nhãn "giả định" ngay trong nội dung:

- 100.000 người mở app cùng lúc: giả định (khớp số trong S1).
- 20.000 tài xế online, mỗi tài xế gửi vị trí 1 lần/5 giây: giả định.
- Phép tính (đã kiểm): `20.000 ÷ 5 = 4.000` cập nhật/giây; `4.000 × 86.400 = 345.600.000` bản ghi/ngày (khoảng 346 triệu).
- 80 người dùng nội bộ, đội 5 người, 6 microservice: tình huống giả định để minh hoạ thiết kế quá tay.

Không dùng các số này như số đo thực của một hệ thống đặt xe cụ thể.

## Câu hỏi còn mở

- Bảng so sánh HLD/LLD trong roadmap (S3) có một số dòng mang tính quy ước (vd "kiểm thử: chaos test"); cần đối chiếu với một nguồn độc lập trước khi `reviewed`.
- Hình `fig-hld-view` và `fig-lld-view` (Mermaid) đã được dựng thử bằng mermaid 11.4.0 trong trình duyệt: không lỗi, nhãn tiếng Việt và `<<interface>>` hiển thị đúng. Vẫn cần xem lại khi web/ dựng xong vì giao diện và phiên bản Mermaid có thể khác.
- Có nên thêm sơ đồ ngữ cảnh/container (C4) ở bài này hay để cho module UML của track LLD?

## Nhật ký review

- **Đối chiếu với `source.md`:** mọi tên bước, tên chủ đề, tên sách trong nội dung đã được so khớp bằng script với `source.md` của module — không có chỗ chép sai. Đây mới là đối chiếu với roadmap gốc (do AI sinh), **chưa** phải nguồn độc lập.
- **Dựng hình:** các sơ đồ Mermaid dựng bằng mermaid 11.4.0 trong trình duyệt, không còn lỗi.
- **Cold read:** một agent (đóng vai học viên mới, chỉ thấy bản đã bỏ đáp án) trả lời các checkpoint và soát nội dung. Kết quả: trả lời được mọi checkpoint; mọi phép tính đúng; các mâu thuẫn và thuật ngữ chưa định nghĩa agent chỉ ra đã được sửa (xem dưới).
- **Đã sửa sau cold read:** (1) "không có dòng code nào sai" mâu thuẫn với ví dụ lỗi `reserve()` ở mức LLD → đổi thành "mỗi hàm đúng khi chạy một mình", và làm rõ vì sao câu (d) của `cp-beyond-code` không giải được trong một hàm; (2) làm rõ `Driver` = xe kèm tài xế; (3) thống nhất `Booking.confirm()` gọi `Driver.reserve()` và `reserve()` trả `false`; (4) định nghĩa cổng vào, kho truy cập nhanh, interface, microservice, hàng đợi tin nhắn, track tại chỗ dùng; (5) chia nhỏ khối `concept` dày; (6) thêm câu nói rõ 4.000 ghi/giây chưa cần so sánh ở bài này.
