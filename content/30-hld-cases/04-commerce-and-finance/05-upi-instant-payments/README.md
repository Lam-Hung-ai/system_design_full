---
type: lesson
id: hld-cases/commerce-and-finance/upi-instant-payments
title: "Unified Payments Interface (UPI-style instant payments)"
module: hld-cases/commerce-and-finance
kind: case-study
status: planned
duration_min: 45
roadmap_no: null
question: "TODO: một câu hỏi mà học viên trả lời được sau bài này"
prerequisites:
  - "hld/data/relational-databases"
  - "hld/foundations/api-design"
  - "hld/architecture-and-integration/distributed-patterns"
  - "hld/distributed-systems/consistency-and-cap"
covers: []
focus:
  - "Payment Switch"
  - "Idempotency"
  - "Reconciliation"
  - "Settlement"
---

# Unified Payments Interface (UPI-style instant payments)

<!-- BRIEF của bài toán thiết kế. `question` ở frontmatter: câu hỏi trung tâm, dạng "Làm sao thiết kế X để chịu được Y?". Bài case study dạy bằng cách TIẾN HOÁ thiết kế: bắt đầu từ bản đơn giản nhất chạy được, rồi để từng áp lực (tải, lỗi, dữ liệu) buộc ta thêm từng thành phần — đừng vẽ sẵn kiến trúc cuối cùng rồi giải thích. Điền hết các mục (không còn dòng nháp) thì nâng status lên briefed. -->

## Bối cảnh sản phẩm

TODO: Sản phẩm là gì, ai dùng, quy mô giả định (ghi rõ là giả định). 3–5 câu; học viên phải hình dung được người dùng đang làm gì.

## Yêu cầu

- **Chức năng (trong phạm vi):** TODO
- **Phi chức năng** (độ trễ, availability, nhất quán, độ bền, chi phí — kèm mức mong muốn): TODO
- **Ngoài phạm vi:** TODO

## Ước lượng sơ bộ

TODO: Những con số cần để định hình thiết kế (QPS trung bình/đỉnh, tỉ lệ đọc/ghi, dung lượng, băng thông). Chỉ rõ con số nào *quyết định* một lựa chọn kiến trúc, và ghi giả định.

## Mục tiêu học tập

Sau bài này, học viên có thể:

TODO: 3–5 mục tiêu kiểm chứng được (vẽ kiến trúc, chọn và biện minh một thành phần, chỉ ra điểm nghẽn, tính được số liệu).

## Lộ trình tiến hoá thiết kế

TODO: Các phiên bản kế tiếp, mỗi phiên bản = *áp lực nào xuất hiện* → *thành phần nào thêm vào* → *cái giá phải trả*. Ví dụ: v0 một server + một DB → v1 thêm cache vì đọc chiếm 95% tải → v2 thêm queue vì … Tối thiểu 3 phiên bản.

## Quyết định then chốt và đánh đổi

TODO: 2–4 quyết định khó (vd SQL hay NoSQL, đồng bộ hay bất đồng bộ, nhất quán mạnh hay cuối cùng). Mỗi cái: các lựa chọn, tiêu chí chọn, điều mất đi.

## Hỏng thì sao

TODO: 2–3 kịch bản lỗi cụ thể (một node/AZ/dependency chết, tải gấp 10, dữ liệu trùng lặp) và hệ thống phản ứng thế nào.

## Hiểu lầm thường gặp

TODO: 2–3 sai lầm phổ biến khi thiết kế bài này, và vì sao người ta mắc phải.

## Kiến thức cần có

TODO: Với mỗi module/bài trong `prerequisites`: dùng nó ở chỗ nào của thiết kế này (1 dòng mỗi cái).

## Kế hoạch trực quan

TODO: (1) sơ đồ kiến trúc **theo từng phiên bản** (cùng bố cục để thấy phần thêm vào); (2) luồng một request quan trọng đi qua hệ thống (sequence); (3) bảng ước lượng có số và đơn vị; (4) hình minh hoạ kịch bản hỏng. Xem `docs/content-style-guide.md`.
