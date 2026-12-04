# Nguồn tham chiếu — HLD Interview – Phỏng vấn thiết kế hệ thống

> Module này **không có** trong roadmap gốc.

## Nguồn đối chiếu

- System Design Primer — mục "How to approach a system design interview question" (4 bước: use case/ràng buộc/giả định → thiết kế mức cao → thành phần lõi → mở rộng; kèm back-of-the-envelope) — https://github.com/donnemartin/system-design-primer
- Danh mục tài nguyên phỏng vấn trong https://github.com/ashishps1/awesome-system-design-resources (xem `docs/sources.md`).
- Kinh nghiệm phổ biến về rubric phỏng vấn (làm rõ yêu cầu, ước lượng, trade-off, giao tiếp) — **chưa có nguồn chính thức**, cần kiểm chứng trước khi trình bày như sự thật.

> Khái niệm có dấu `+` là bổ sung ngoài roadmap gốc (xem `docs/coverage-audit.md`). Roadmap gốc chỉ có quy trình thiết kế (`intro/design-process`), không có phần phỏng vấn.

## Các biến thể khung trả lời đã đối chiếu

| Biến thể | Các bước | Nguồn | Độ tin cậy khi đối chiếu |
|----------|----------|-------|--------------------------|
| 4 bước | Use case/ràng buộc/giả định → thiết kế mức cao → thành phần lõi → mở rộng | System Design Primer | mục lục + tên bước |
| 7 bước (hình `interview-template.png`) | Clarify Requirements → Capacity Estimation → High-Level Design → Database Design → API Design → Dive into Key Components → Address Key Issues (Scalability, Reliability) | repo `awesome-system-design-resources`, thư mục `diagrams/` | đã xem hình trực tiếp |
| 7 phase (trang "answering framework") | Requirements Clarification → Back-of-Envelope Estimation → API Design → High-Level Design → Database Design → Deep Dives → Wrap-Up; bảng thời gian mặc định (phút): 5–7 / 3–5 / 3–5 / 8–10 / 5–7 / 12–18 / 3–5 | algomaster.io (trang được repo awesome dẫn tới) | phase 1–5 đọc nguyên văn; phase 6–7 và bảng 45/60 phút chỉ là bản tóm tắt tự động — **cần mở lại trước khi dùng số phút** |
| 8 bước / 10 bước HLD | xem `intro/design-process` | roadmap gốc | nguyên văn |

Nhận xét: các biến thể khác nhau về **thứ tự** (Database trước hay sau API; HLD trước hay sau API) nhưng giống nhau về nội dung. Bài `hld-answer-framework` nên dạy nguyên tắc chung và cho học viên chọn một biến thể thay vì áp một thứ tự "chuẩn". Lỗi thường gặp nêu trong trang nguồn (chỉ tiêu đề): hỏi quá ít, hỏi quá nhiều, không nêu giả định.
