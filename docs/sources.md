# Nguồn tài liệu gốc

## 1. `System-Design_roadmap.md` (ở gốc repo)

Bản export một cuộc hội thoại ChatGPT (3 lượt hỏi). **Do AI sinh ra → có thể sai hoặc thiếu**; dùng làm khung và danh sách khái niệm, không dùng làm sự thật.

| Dòng | Nội dung | Đi vào đâu |
|------|----------|-----------|
| 13–41 | System Design là gì, HLD vs LLD | `intro/what-is-system-design` |
| 43–246 | Roadmap tổng quan §2.1–2.11 | các module HLD tương ứng (`sources` phụ), không có module riêng. §2.7 nhắc 2PC, Saga… nhưng danh sách HLD chi tiết không có 2PC (đã bổ sung, xem `coverage-audit.md`) |
| 248–304 | Quy trình 8 bước + ví dụ Capacity Estimation | `intro/design-process`, `hld/capacity-estimation` |
| 306–370 | Lộ trình 6 tháng (widget bị mất), bài tập, tài liệu, thứ tự ưu tiên | `intro/learning-roadmap` |
| 392–836 | HLD — 20 nhóm kiến thức | `content/10-hld/`: 20 nhóm roadmap được gom và **tách lại** thành 30 module trong 7 area (module có thể nhận *một phần* khái niệm của một nhóm) |
| 838–873 | Thứ tự học HLD (checklist bị mất), 20 bài toán HLD | `content/30-hld-cases/` (+7 bài bổ sung) |
| 875–905 | Quy trình 10 bước HLD | `intro/design-process` |
| 919–1419 | LLD — 20 nhóm kiến thức | `content/20-lld/`: 20 module trong 5 area (3 nhóm design pattern nằm chung area `design-patterns`) |
| 1421–1459 | Thứ tự học LLD (checklist bị mất), 25 bài toán LLD | `content/40-lld-cases/` (+6 bài bổ sung) |
| 1461–1478 | Quy trình 12 bước LLD | `intro/design-process` |
| 1480–1539 | Tài liệu LLD, so sánh HLD/LLD, mức ưu tiên | `intro/learning-roadmap` |
| 1543–1547 | Câu hỏi cuối "có sơ đồ cây không" — **chưa có câu trả lời** | — |

**Chỗ khuyết trong file gốc** (do widget tương tác không được export): lộ trình 6 tháng, checklist lộ trình HLD/LLD (4 cấp độ), danh sách 12 bài tập cơ bản→nâng cao, nội dung 5 nguyên lý SOLID (module `lld/solid` được điền tay 5 nguyên lý), một số sơ đồ minh hoạ (HLD/LLD, DB replication/sharding, state machine đơn hàng…). Cần soạn lại nếu muốn dùng.

## 2. `System Design Course.txt` (ở gốc repo)

Transcript một video khoá học System Design của bên thứ ba (~3.200 dòng, tiếng Anh), chỉ phủ phần nền tảng: single server → scaling, SQL/NoSQL, load balancing, nguyên tắc API design, giao thức (TCP/HTTP/WebSocket/AMQP/gRPC), REST, GraphQL, authentication, authorization, bảo mật API.

**Cách dùng:** tham khảo thứ tự trình bày và ý tưởng ví dụ. **Không sao chép câu chữ** (bản quyền của tác giả). Mọi thứ viết vào nội dung bài phải là lời diễn đạt của chính chúng ta và có nguồn trong `research.md`.

Bản đồ (xấp xỉ, đã dò thủ công; được ghi vào `sources` của module tương ứng):

| Dòng | Chủ đề | Module liên quan |
|------|--------|------------------|
| 1–330 | Dựng single server, tách tầng | `hld/foundations/fundamentals` |
| 195–345 | SQL vs NoSQL | `hld/data/relational-databases`, `hld/data/nosql-databases` |
| 345–455 | Vertical/horizontal scaling | `hld/scale-and-performance/scalability` |
| 455–815 | Load balancing, SPOF | `hld/scale-and-performance/load-balancing` |
| 820–1255 | Nguyên tắc API design | `hld/foundations/api-design` |
| 1257–1665 | Giao thức tầng ứng dụng/vận chuyển | `hld/foundations/networking` |
| 1665–2250 | REST, GraphQL | `hld/foundations/api-design` |
| 2253–3172 | Authentication, authorization, bảo mật API (rate limiting, firewall, CSRF, XSS) | `hld/security/identity-and-access`, `hld/security/data-and-network-protection` |

## 3. Nguồn tham chiếu bên ngoài đã dùng khi mở rộng nội dung

Các nguồn này **không** nằm trong repo; chỉ mục lục/mô tả đã được đọc để đối chiếu độ phủ (chi tiết trong `coverage-audit.md`).

| Nguồn | Dùng cho |
|-------|----------|
| System Design Primer (donnemartin) | đối chiếu khái niệm; khung 4 bước trả lời phỏng vấn |
| ByteByteGo `system-design-101` | đối chiếu khái niệm, mục AI/ML |
| `sirupsen/napkin-math` | khái niệm và phương pháp napkin math |
| `ashishps1/awesome-system-design-resources` | danh mục bài toán, papers, bài báo (xem `reading-list.md`), hình khung phỏng vấn. **Không có mục AI; chỉ có một mục về phỏng vấn.** Đối chiếu chi tiết: `awesome-coverage.md`. **Giấy phép GPL-3.0** (thư mục `implementations/` cũng vậy) → chỉ tham khảo, không chép code vào tài liệu của khoá |
| 3 bài trên algomaster.io mà repo dẫn tới ("Top 15 Tradeoffs", "30 Concepts", "answering framework") | tiêu đề các cặp đánh đổi; đối chiếu khái niệm; biến thể khung phỏng vấn. Hai bài sau bị cắt giữa chừng khi đọc |
| vLLM blog "PagedAttention" (2023-06-20) | số liệu KV cache và PagedAttention cho `hld/ai-systems/llm-serving` |

## 4. Nguồn mới

Khi thêm nguồn ngoài (sách, bài báo, tài liệu hãng): ghi vào `research.md` của bài dùng nó (có URL, loại nguồn, trạng thái kiểm chứng). Nguồn dùng chung nhiều bài có thể liệt kê thêm ở đây.
