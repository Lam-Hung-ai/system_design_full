---
type: lesson
id: intro/learning-roadmap/roadmap-and-mindset
title: "Lộ trình học & tư duy đúng khi học System Design"
module: intro/learning-roadmap
kind: intro
status: drafted
duration_min: 25
roadmap_no: null
question: "Nên học System Design theo thứ tự nào, và tư duy nào giúp kiến thức không rơi rụng thành một danh sách tên công nghệ?"
prerequisites: []
covers: []
focus: []
---

# Lộ trình học & tư duy đúng khi học System Design

<!-- BRIEF = "hợp đồng" của bài. `question` ở frontmatter là câu hỏi trung tâm (một câu, học viên trả lời được sau bài). Bài cuối của track nhập môn: không dạy kỹ thuật mới, chỉ dạy cách học khoá này và hai thứ cần mang theo: thứ tự ưu tiên và bốn câu hỏi. -->

## Người học và điểm xuất phát

Học viên đã học hai bài trước: System Design khác viết code, HLD khác LLD, và quy trình thiết kế tám bước. Họ có kiến thức lập trình cơ bản và dành khoảng 1–2 giờ mỗi ngày (giả định tham khảo). Điều họ còn thiếu: nhìn vào hàng chục chủ đề và công nghệ, họ không biết bắt đầu từ đâu, học đến đâu thì đủ, và làm sao biết mình đã *hiểu* chứ chưa chỉ *nhớ tên*. Nhiều người đã từng lưu một danh sách "công nghệ cần học" dài và không bao giờ học hết.

## Bối cảnh và tình huống mở đầu

Chi là lập trình viên backend, quyết tâm học System Design trong sáu tháng, mỗi ngày khoảng 1,5 giờ. Chi lưu một danh sách 60 công nghệ (giả định) từ một bài "roadmap", rồi bắt đầu với Kubernetes vì đang hot. Sáu tháng sau, Chi kể được tên Kafka, Redis, Cassandra, gRPC. Nhưng khi đồng nghiệp hỏi: "Ở đây vì sao cần Redis? Nếu Redis chết thì sao?", Chi không trả lời được dù đã dùng Redis nhiều lần. Chi đã học khoảng 270 giờ, tức khoảng 4,5 giờ cho mỗi công nghệ.

## Vấn đề

Ba cách học quen thuộc, mỗi cách hỏng một kiểu: (1) **học theo độ hot hoặc ngẫu nhiên** — thiếu nền, nên khi học thứ khó thì không hiểu vì sao nó tồn tại (hỏng ở *thứ tự*); (2) **học lần lượt hết danh sách** — 4,5 giờ mỗi công nghệ chỉ đủ nhớ tên và cách chạy lệnh (hỏng ở *độ sâu*); (3) **học thuộc "X dùng cho Y"** — gặp tình huống mới hoặc câu hỏi "khi nào *không* dùng X" thì bí (hỏng ở *khả năng áp dụng*). Câu hỏi thật: *học thứ gì trước, và học mỗi thứ để trả lời những câu hỏi nào?*

## Trực giác

Học nấu ăn. Người thuộc công thức 60 món gặp nguyên liệu lạ là bí; người hiểu kỹ thuật (vì sao xào lửa lớn, vì sao kho cần lửa nhỏ) nấu được món chưa từng thấy. Học System Design cũng vậy: công nghệ là công thức, còn *vì sao, khi nào, hỏng thì sao, đổi lấy gì* mới là kỹ thuật. **Chỗ phép ví dụ sai:** nấu hỏng một bữa thì rẻ, còn hệ thống thật rất khó thử sai ở quy mô thật; người học thường không có sẵn một hệ thống lớn để thử. Vì thế ta thử sai *trên giấy*: bằng ước tính con số và bằng bốn câu hỏi.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Sắp xếp một tập chủ đề System Design theo năm mức ưu tiên và giải thích thứ tự bằng quan hệ "chủ đề này dùng chủ đề kia".
2. Điều chỉnh một lộ trình sáu tháng theo quỹ thời gian và mục tiêu của mình, tính được số giờ cho mỗi chặng.
3. Áp bốn câu hỏi (tại sao cần, khi nào dùng và không dùng, hỏng thì sao, đánh đổi là gì) lên một công nghệ bất kỳ, và nhận ra một câu trả lời đang thiếu câu hỏi nào.
4. Phân biệt học để nhớ tên công nghệ với học để hiểu quyết định, và nêu cách tự kiểm tra bằng checkpoint và bài toán thực hành.

## Phạm vi

- **Trong bài:** năm mức ưu tiên (HLD và LLD); lộ trình sáu tháng gợi ý; thẻ bốn câu hỏi; vòng học; năm năng lực cốt lõi của HLD và LLD; tài liệu đọc thêm.
- **Ngoài bài (và học ở đâu):** nội dung kỹ thuật của từng chủ đề (các track HLD và LLD); luyện bằng bài toán (hai track bài toán thực hành); kế hoạch ôn luyện cho phỏng vấn (track Phỏng vấn, module chuẩn bị và luyện tập).

## Thuật ngữ mới (theo thứ tự xuất hiện)

mức ưu tiên (level) · thẻ bốn câu hỏi (design-thinking checklist) · bài toán thực hành (case study). Ngoài ra bài dùng lại HLD, LLD, trade-off, SPOF đã học ở hai bài trước.

## Thông điệp cốt lõi

Học theo **thứ tự phụ thuộc** (nền trước, chuyên sâu sau) và học mỗi thứ bằng **bốn câu hỏi**: vì sao cần, khi nào dùng và không dùng, hỏng thì sao, đổi lấy gì. Biết nhiều công nghệ không bằng hiểu vì sao dùng chúng.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? (vấn đề gì xuất hiện nếu không có) | Không có thứ tự và thẻ bốn câu hỏi thì học thành danh sách tên công nghệ: nông, hổng nền, không áp dụng được vào tình huống mới. |
| Khi nào nên dùng — và khi nào **không** nên? | Dùng thứ tự mặc định khi chưa có mục tiêu hẹp. Nên phá thứ tự khi công việc cần ngay một chủ đề (nhưng vẫn lấp nền song song). Bốn câu hỏi dùng cho mọi công nghệ, không dùng như thủ tục máy móc cho thứ quá nhỏ. |
| Nếu nó hỏng thì chuyện gì xảy ra? | Học theo kế hoạch quá tham thì bỏ giữa chừng; đọc nhiều mà không tự kiểm tra thì có cảm giác hiểu mà không áp dụng được; bỏ nền thì không hiểu phần nâng cao. |
| Đánh đổi (trade-off) là gì? | Học rộng thì nông, học sâu thì hẹp; theo thứ tự thì chậm có ích ngay, theo nhu cầu công việc thì nhanh có ích ngay nhưng dễ hổng nền. |

## Hiểu lầm thường gặp

- **"Phải biết mọi công nghệ trong danh sách."** Dễ tin vì các roadmap liệt kê rất dài. Sửa: không cần thành thạo mọi công nghệ; quan trọng là nguyên lý, ưu nhược điểm, điều kiện áp dụng và khả năng kết hợp. Công nghệ chỉ minh hoạ.
- **"Học công nghệ trước, nguyên lý sau."** Dễ tin vì công nghệ cho kết quả thấy ngay (chạy được). Sửa: công nghệ đổi nhanh còn nguyên lý bền; không có nguyên lý thì không biết khi nào *không* dùng.
- **"Đọc hoặc xem nhiều là đủ."** Dễ tin vì đọc xong thấy hiểu. Sửa: kiểm tra bằng cách trả lời câu hỏi không nhìn đáp án và làm bài toán thực hành.
- **"LLD không cần cho người làm HLD (hoặc ngược lại)."** Dễ tin vì hai track tách riêng. Sửa: cùng yêu cầu thường có lời giải ở cả hai mức (ví dụ không giao một xe cho hai khách).

## Ví dụ xuyên suốt

Chi và danh sách 60 công nghệ; sau đó dùng Redis trong dịch vụ rút gọn link (từ bài quy trình) làm ví dụ điền thẻ bốn câu hỏi.

## Kế hoạch trực quan

- **Hình 1 (table):** năm mức ưu tiên cho HLD và LLD, mỗi mức nêu các chủ đề.
- **Hình 2 (graph):** một chuỗi phụ thuộc có thật trong khoá học (từ Fundamentals đến Distributed Patterns), dùng tên và mức của *module* — chứng minh chủ đề cao dùng chủ đề nền.
- **Ví dụ chạy tay có số:** quỹ thời gian (180 ngày × 1,5 giờ = 270 giờ) và 270 ÷ 60 = 4,5 giờ mỗi công nghệ.
- **Hình 3 (table):** lộ trình sáu tháng, mỗi tháng 45 giờ.
- **Hình 4 (table):** thẻ bốn câu hỏi điền sẵn cho Redis trong rút gọn link.
