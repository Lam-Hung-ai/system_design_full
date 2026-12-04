---
type: lesson
id: lld/runtime-and-performance/data-structures-algorithms/algorithms-in-systems
title: "Thuật toán trong hệ thống: token bucket, consistent hashing, load balancing, rate limiting"
module: lld/runtime-and-performance/data-structures-algorithms
kind: concept
status: planned
duration_min: 45
roadmap_no: null
question: "TODO: một câu hỏi mà học viên trả lời được sau bài này"
prerequisites:
  - "lld/runtime-and-performance/data-structures-algorithms/practical-structures"
covers:
  - "Token Bucket Implementation"
  - "Consistent Hashing Implementation (ring, virtual nodes)"
  - "Load Balancing Algorithms Implementation (round robin, weighted, least connections, IP hash)"
  - "Rate Limiting Algorithms Implementation (fixed/sliding window, leaky bucket)"
focus: []
---

# Thuật toán trong hệ thống: token bucket, consistent hashing, load balancing, rate limiting

<!-- BRIEF = "hợp đồng" của bài. `question` ở frontmatter là câu hỏi trung tâm (một câu, học viên trả lời được sau bài). Điền hết các mục dưới đây (không còn dòng nháp) thì nâng status lên briefed. Mục tiêu của brief: bài này PHẢI dễ hiểu — nên bắt đầu từ tình huống và nỗi đau, không bắt đầu từ định nghĩa. -->

## Người học và điểm xuất phát

TODO: Học viên là ai, đã biết gì (khớp `prerequisites`), và họ đang *thiếu* điều gì khiến câu hỏi trung tâm hiện ra. Nếu học viên có thể đã gặp vấn đề này ngoài đời (vd lỗi giá cũ, trang chậm), nói rõ.

## Bối cảnh và tình huống mở đầu

TODO: Một tình huống **cụ thể** (có sản phẩm, người dùng, con số giả định, thời điểm) nơi vấn đề lộ ra. 3–6 câu. Tránh mở đầu bằng định nghĩa; học viên phải *cảm thấy* vấn đề trước khi nghe tên giải pháp.

## Vấn đề

TODO: Chuyện gì hỏng hoặc đau nếu làm theo cách ngây thơ? Nêu **cách ngây thơ** học viên sẽ nghĩ tới đầu tiên và vì sao nó không đủ (kèm hậu quả đo được hoặc quan sát được).

## Trực giác

TODO: Một phép ví dụ đời thường cho ý chính (vd cache ≈ sổ ghi nhớ trên bàn so với kho lưu trữ). Nêu **chỗ phép ví dụ sai** để học viên không mang nó đi quá xa.

## Mục tiêu học tập

Sau bài này, học viên có thể:

TODO: 3–5 mục tiêu, mỗi mục bắt đầu bằng động từ kiểm chứng được (mô tả, so sánh, chọn, tính, vẽ, phát hiện…). Tránh "hiểu", "biết".

## Phạm vi

- **Trong bài:** TODO
- **Ngoài bài (và học ở đâu):** TODO

## Thuật ngữ mới (theo thứ tự xuất hiện)

TODO: Liệt kê các thuật ngữ bài giới thiệu, đúng thứ tự sẽ xuất hiện. Mỗi thuật ngữ **chỉ được dùng sau khi đã được định nghĩa**; thuật ngữ chưa học ở bài trước thì định nghĩa lại một dòng.

## Thông điệp cốt lõi

TODO: 1–3 câu học viên phải nhớ dù quên hết phần còn lại.

## Design-thinking checklist

Mỗi khái niệm/công nghệ trong bài phải trả lời được 4 câu hỏi này (tư duy "tại sao", không chỉ "là gì"):

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? (vấn đề gì xuất hiện nếu không có) | TODO |
| Khi nào nên dùng — và khi nào **không** nên? | TODO |
| Nếu nó hỏng thì chuyện gì xảy ra? | TODO |
| Đánh đổi (trade-off) là gì? | TODO |

## Hiểu lầm thường gặp

TODO: 2–4 hiểu lầm. Mỗi cái ghi: hiểu lầm là gì, **vì sao người ta tin vậy**, và cách sửa bằng một ví dụ.

## Ví dụ xuyên suốt

TODO: Một tình huống thực tế duy nhất dùng lại xuyên suốt bài (thường chính là tình huống mở đầu).

## Kế hoạch trực quan

TODO: Điều gì khó hình dung trong bài này và sẽ được làm trực quan thế nào? Chọn từ: (1) **sơ đồ then chốt** — 2–4 hình, mỗi hình nói rõ nó *chứng minh* điều gì; (2) **ví dụ chạy tay có số** (một request/một dòng dữ liệu đi qua hệ thống); (3) **trước/sau** hoặc **dòng thời gian của sự cố**; (4) **tương tác** (tuỳ chọn: ô nhập → kết quả đổi). Xem `docs/content-style-guide.md`.
