---
type: lesson
id: intro/design-process/design-framework
title: "Quy trình phân tích & thiết kế một hệ thống"
module: intro/design-process
kind: intro
status: drafted
duration_min: 40
roadmap_no: null
question: "Khi nhận một bài toán thiết kế bất kỳ, nên đi theo trình tự nào để mỗi quyết định dựa trên quyết định trước (chứ không dựa vào cảm tính), và dừng ở đâu thì đủ?"
prerequisites: []
covers: []
focus: []
---

# Quy trình phân tích & thiết kế một hệ thống

<!-- BRIEF = "hợp đồng" của bài. `question` ở frontmatter là câu hỏi trung tâm (một câu, học viên trả lời được sau bài). Bài này dạy phương pháp (8 bước tổng quát, 10 bước HLD, 12 bước LLD) bằng một ví dụ xuyên suốt; không dạy kỹ thuật chi tiết của từng bước. -->

## Người học và điểm xuất phát

Học viên đã học bài "System Design là gì? HLD và LLD": biết HLD vẽ thành phần và giao tiếp, LLD thiết kế bên trong từng thành phần; biết thiết kế quá tay cũng là một kiểu hỏng. Họ chưa có phương pháp: nhận một đề bài ("thiết kế dịch vụ rút gọn link") thì không biết bắt đầu từ đâu, hoặc nhảy ngay vào chọn công nghệ. Nhiều người đã từng trong phòng họp thiết kế nơi ai đó vẽ ngay một sơ đồ lớn rồi không ai trả lời được "vì sao có hộp này".

## Bối cảnh và tình huống mở đầu

Hai bạn cùng nhận đề "thiết kế dịch vụ rút gọn link cho chiến dịch marketing". Bạn An mở bảng trắng và trong 10 phút vẽ xong 12 hộp: cụm Kafka, Cassandra, Kubernetes, ba tầng cache. Bạn Bình hỏi trước năm câu (ai dùng, mỗi ngày bao nhiêu link mới và bao nhiêu lượt bấm, link sống bao lâu, có cần thống kê lượt bấm không, chậm bao nhiêu thì khách khó chịu) rồi tính ra: khoảng 116 lượt chuyển hướng mỗi giây trung bình và chỉ khoảng 1 link mới mỗi giây (giả định 1 triệu người dùng mỗi ngày, mỗi người bấm 10 link). Khi nhóm hỏi An "con số hay yêu cầu nào buộc phải có Kafka?", An không chỉ ra được.

## Vấn đề

Ba cách làm quen thuộc, mỗi cách hỏng một kiểu: (1) **vẽ kiến trúc ngay** — giải một bài toán chưa ai xác nhận, dễ thừa (12 hộp cho 116 request/giây) hoặc thiếu (quên yêu cầu link hết hạn); (2) **chọn công nghệ trước** ("dùng Kafka cho chắc") — không bảo vệ được quyết định và phải vận hành thứ chưa cần; (3) **hỏi và tính chi li mãi không chốt** — hết giờ mà chưa có thiết kế nào. Câu hỏi thật: *thứ tự nào khiến mỗi quyết định có cơ sở từ quyết định trước, và dừng ở độ sâu nào là đủ?*

## Trực giác

Xây một ngôi nhà. Trước hết hỏi gia đình cần gì (*yêu cầu*); đo mảnh đất và đếm số người ở (*ước tính*); vẽ mặt bằng (*thiết kế tổng thể*), rồi bản vẽ điện nước ở chỗ phức tạp (*chi tiết*); tự hỏi nếu bão hoặc cháy thì sao (*chịu áp lực*); cuối cùng cân đối ngân sách và nói được vì sao chọn thế này (*đánh đổi*). Không ai mua gạch trước khi biết xây gì. **Chỗ phép ví dụ sai:** nhà xây xong rất khó thêm tầng, còn phần mềm có thể thêm dần và sửa dần — nên quy trình thiết kế phần mềm là một *vòng lặp* (số đo sai thì quay lại sửa yêu cầu), không phải một đường thẳng.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Tách một đề bài mơ hồ thành yêu cầu chức năng, yêu cầu phi chức năng **đo được** và phạm vi loại trừ.
2. Tính RPS trung bình, RPS cao điểm, dung lượng lưu trữ từ các giả định cho trước, trình bày phép tính có đơn vị.
3. Nêu được tám bước của quy trình, mỗi bước trả lời câu hỏi gì và cho ra đầu ra gì.
4. Giải thích vì sao bản thiết kế đầu nên đơn giản và thành phần mới chỉ được thêm khi có áp lực cụ thể (tải tăng, thành phần chết), kèm cái giá của mỗi lần thêm.
5. Ánh xạ quy trình 10 bước HLD và 12 bước LLD lên cùng một xương sống năm pha, và nhận ra rằng quy trình là vòng lặp.

## Phạm vi

- **Trong bài:** quy trình tám bước tổng quát; cách làm từng bước ở mức vừa đủ để áp dụng; quy trình HLD 10 bước và LLD 12 bước như hai biến thể; tình huống ví dụ "rút gọn link".
- **Ngoài bài (và học ở đâu):** kỹ thuật ước tính chi tiết và các con số cần nhớ (module Capacity Estimation); thiết kế API và mô hình dữ liệu chi tiết (module API Design, các module dữ liệu); cách chọn công nghệ cụ thể; bài toán rút gọn link đầy đủ (track bài toán thực hành HLD); cách trình diễn quy trình trong 45 phút phỏng vấn (track Phỏng vấn).

## Thuật ngữ mới (theo thứ tự xuất hiện)

yêu cầu chức năng (functional requirement) · yêu cầu phi chức năng (non-functional requirement) · capacity estimation (ước tính tải) · RPS · cao điểm (peak) · API · mô hình dữ liệu (data model) · điểm nghẽn (bottleneck) · SPOF (single point of failure). Mỗi thuật ngữ được định nghĩa ở lần xuất hiện đầu tiên.

## Thông điệp cốt lõi

Thiết kế có cơ sở đi theo một xương sống lặp lại được: **hiểu → đo → định hình → thử dưới áp lực → cân nhắc và chốt**. Bắt đầu từ bản đơn giản nhất đáp ứng con số đo được, và chỉ thêm thành phần khi có áp lực cụ thể buộc phải thêm, kèm cái giá.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? (vấn đề gì xuất hiện nếu không có) | Không có quy trình thì thiết kế theo cảm tính: giải nhầm bài toán, chọn công nghệ không có lý do, bỏ sót điểm nghẽn, và không bảo vệ được quyết định khi bị hỏi. |
| Khi nào nên dùng — và khi nào **không** nên? | Dùng đầy đủ cho bài toán mới, lớn hoặc nhiều rủi ro. Có thể rút gọn cho bài toán nhỏ hoặc quen thuộc (vài bước làm trong đầu); không nên áp máy móc từng bước khi thời gian có hạn — chọn bước đáng đào sâu nhất. |
| Nếu nó hỏng thì chuyện gì xảy ra? | Ước tính sai bậc độ lớn → thiết kế sai quy mô; yêu cầu mơ hồ → giao đúng đề nhưng sai ý; đi một chiều và không quay lại khi số đo không khớp; hết thời gian ở bước đầu mà chưa có thiết kế. |
| Đánh đổi (trade-off) là gì? | Làm kỹ mỗi bước thì tốn thời gian và có thể thành phân tích tê liệt; làm sơ thì rủi ro sai nền. Chọn độ sâu theo độ rủi ro và độ khó đảo ngược của quyết định. |

## Hiểu lầm thường gặp

- **"Quy trình là đi một lượt từ bước 1 đến bước 8."** Dễ tin vì danh sách đánh số. Sửa: ở bước 7 hay 8 người ta thường phát hiện số đo hoặc yêu cầu cần chỉnh, và quay lại; hình quy trình có mũi tên ngược.
- **"Ước tính phải chính xác."** Dễ tin vì có phép tính. Sửa: ước tính để biết *bậc độ lớn* (116 hay 116.000 request/giây), vì nó quyết định cả kiến trúc; sai 20% thường không đổi thiết kế, sai ×1000 thì đổi.
- **"Chọn công nghệ là bước đầu tiên."** Dễ tin vì tên công nghệ là thứ dễ nói nhất. Sửa: công nghệ là kết quả của yêu cầu và con số, đến sau; xem ví dụ An và Bình.
- **"Đề bài đã rõ rồi, khỏi hỏi."** Dễ tin vì đề ngắn trông đơn giản. Sửa: đề càng ngắn thì càng nhiều giả định ngầm; hai người cùng đọc có thể thiết kế hai hệ thống khác nhau.

## Ví dụ xuyên suốt

Dịch vụ rút gọn link của An và Bình. Mỗi bước của quy trình được áp lên nó, với cùng các giả định: 1 triệu người dùng mỗi ngày, mỗi người bấm 10 link, tỉ lệ đọc/ghi 100:1, link sống 5 năm.

## Kế hoạch trực quan

- **Hình 1 (table):** tám bước — mỗi bước một câu hỏi, một đầu ra, và hậu quả nếu bỏ qua (bản đồ tổng quan).
- **Hình 2 (architecture):** kiến trúc v0 (một máy chủ + một database) — chứng minh bản đầu đơn giản đáp ứng con số đo.
- **Hình 3 (architecture):** kiến trúc v1 cùng bố cục với v0 — chứng minh thành phần mới chỉ xuất hiện khi có áp lực (tải ×10).
- **Hình 4 (flow):** quy trình HLD 10 bước có mũi tên quay ngược — chứng minh quy trình là vòng lặp.
- **Hình 5 (table):** ánh xạ 8/10/12 bước lên năm pha.
- **Ví dụ chạy tay có số:** ước tính từ 1 triệu người dùng ra RPS, GB mỗi ngày, dung lượng 5 năm; và một calculator tương tác (spec) cho việc đổi giả định.
