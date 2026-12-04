---
type: lesson
id: intro/what-is-system-design/overview
title: "System Design là gì? HLD và LLD"
module: intro/what-is-system-design
kind: intro
status: drafted
duration_min: 30
roadmap_no: null
question: "Thiết kế hệ thống khác viết code ở chỗ nào, và khi nhận một câu hỏi thiết kế thì làm sao biết nó thuộc HLD (các thành phần phối hợp ra sao) hay LLD (bên trong một thành phần làm ra sao)?"
prerequisites: []
covers: []
focus: []
---

# System Design là gì? HLD và LLD

<!-- BRIEF = "hợp đồng" của bài. `question` ở frontmatter là câu hỏi trung tâm (một câu, học viên trả lời được sau bài). Bài mở đầu cả khoá: không có khái niệm kỹ thuật sâu, chỉ dựng khung để mọi module sau có chỗ đặt. -->

## Người học và điểm xuất phát

Người mới có kiến thức lập trình cơ bản: viết được hàm, class, truy vấn SQL đơn giản, từng chạy một ứng dụng web nhỏ. Họ chưa từng vận hành thứ gì có nhiều người dùng cùng lúc. Điều họ còn thiếu: *một chương trình đúng trên máy mình vẫn có thể sụp khi có nhiều người dùng, nhiều máy, hoặc một máy chết* — và chưa có từ vựng để nói về những chuyện đó. Nhiều người đã gặp triệu chứng (trang chậm vào giờ cao điểm, hai người đặt cùng một chỗ) mà chưa gọi được tên vấn đề.

## Bối cảnh và tình huống mở đầu

Một lập trình viên làm ứng dụng đặt xe. Bản thử nghiệm chạy mượt với 10 người dùng trong công ty. Ngày ra mắt có khoảng 100.000 người mở app cùng lúc (giả định). Tài xế gửi vị trí mỗi 5 giây; hai khách bấm đặt cùng một chiếc xe trong cùng một giây; một máy chủ ngừng hoạt động lúc 19:00. Mỗi hàm đều chạy đúng khi đứng một mình — nhưng ứng dụng vẫn hỏng theo ba kiểu khác nhau.

## Vấn đề

Ba phản xạ đầu tiên, mỗi cái hỏng một kiểu: (1) **viết code nhanh hơn** — nút thắt nằm ở chỗ nhiều thứ phối hợp với nhau chứ không nằm trong một hàm, nên tối ưu hàm không đụng tới vấn đề; (2) **mua một máy to hơn** — máy nào cũng có trần, và một máy chết thì cả hệ thống chết; (3) **chạy nhiều bản sao giống hệt nhau** — chịu tải tốt hơn nhưng hai bản sao có thể cùng giao một chiếc xe cho hai khách, vì không bản nào biết bản kia đang làm gì. Cần một cách nghĩ khác: không còn "hàm này đúng không" mà là "các thành phần phối hợp thế nào, để hệ thống vẫn đúng khi tải tăng và khi có thành phần hỏng".

## Trực giác

Viết code giống **nấu một món ăn ngon**; thiết kế hệ thống giống **vận hành cả nhà hàng**: bếp, quầy gọi món, kho, thứ tự order đi qua các khâu, và chuyện gì xảy ra khi một đầu bếp nghỉ đột xuất giữa giờ cao điểm. HLD giống *sơ đồ mặt bằng nhà hàng*; LLD giống *quy trình và công thức bên trong từng trạm bếp*. **Chỗ phép ví dụ sai:** nhà hàng thật thuê thêm người mất cả tuần, còn phần mềm nhân bản server trong vài phút — nhưng nhân bản *dữ liệu dùng chung* thì lại khó hơn nhiều, và nhân viên hỏng thì thấy ngay còn lỗi hệ thống thường âm thầm.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Phân biệt bài toán "viết code" với bài toán "thiết kế hệ thống" bằng cách chỉ ra câu hỏi nào nằm ngoài một hàm hay một class.
2. Phân loại một câu hỏi thiết kế là HLD hay LLD dựa vào đơn vị thiết kế (service, database hay class, interface).
3. Mô tả cùng một yêu cầu (không giao một xe cho hai khách) được giải ở hai mức HLD và LLD.
4. Nêu được ít nhất một tình huống mà thiết kế hệ thống quy mô lớn là **không** cần thiết, và hậu quả của việc thiết kế quá tay.

## Phạm vi

- **Trong bài:** định nghĩa System Design qua tình huống đặt xe; so sánh HLD với LLD (phạm vi, đơn vị thiết kế, mục tiêu, sơ đồ, cách kiểm thử); bản đồ khoá học theo hai mức.
- **Ngoài bài (và học ở đâu):** quy trình từng bước để thiết kế (bài `intro/design-process/design-framework`); lộ trình học và tư duy học (bài `intro/learning-roadmap/roadmap-and-mindset`); mọi kỹ thuật cụ thể như cache, sharding, load balancer, Design Patterns (các track `10-hld` và `20-lld`).

## Thuật ngữ mới (theo thứ tự xuất hiện)

System Design (thiết kế hệ thống) · thành phần (component) · scalability (khả năng mở rộng) · reliability (độ tin cậy) · High-Level Design (HLD) · Low-Level Design (LLD) · trade-off (đánh đổi). Maintainability và extensibility được định nghĩa ngay tại chỗ dùng ở phần so sánh.

## Thông điệp cốt lõi

System Design là nghĩ về **cách nhiều thành phần phối hợp để hệ thống vẫn đúng, vẫn chạy và vẫn thay đổi được** khi tải tăng và khi có thứ hỏng. HLD vẽ các thành phần và đường giao tiếp; LLD thiết kế bên trong từng thành phần — cùng một yêu cầu được giải ở hai độ cao khác nhau.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? (vấn đề gì xuất hiện nếu không có) | Code đúng từng hàm vẫn hỏng khi nhiều người dùng, nhiều máy, có thành phần chết; cần một bước nghĩ riêng về sự phối hợp giữa các thành phần. |
| Khi nào nên dùng — và khi nào **không** nên? | Dùng khi tải, dữ liệu, độ tin cậy hoặc tốc độ thay đổi là yêu cầu thật. Không cần thiết kế quy mô lớn cho công cụ nội bộ vài chục người hoặc bản thử nghiệm — thiết kế quá tay tốn tiền và làm chậm mà không đem lại gì. |
| Nếu nó hỏng thì chuyện gì xảy ra? | Bỏ qua thiết kế: sập hoặc sai dữ liệu đúng lúc đông người nhất. Thiết kế quá tay: hệ thống phức tạp, đắt, khó sửa, đội dành thời gian vận hành thứ chưa ai cần. |
| Đánh đổi (trade-off) là gì? | Đầu tư thiết kế sớm đổi lấy ít bất ngờ về sau, nhưng tốn thời gian và có thể thiết kế cho một tương lai không đến. Quyết định khó đảo ngược (mô hình dữ liệu, ranh giới service) đáng nghĩ kỹ hơn quyết định dễ đảo ngược. |

## Hiểu lầm thường gặp

- **"System Design là vẽ sơ đồ có Kafka, Kubernetes, microservices."** Dễ tin vì hình mẫu phổ biến nhất là sơ đồ nhiều hộp. Sửa: sơ đồ chỉ là kết quả; việc chính là suy ra *vì sao* mỗi hộp có mặt từ yêu cầu và con số. Không phải hệ thống nào cũng cần đủ các thành phần.
- **"HLD là phần quan trọng, LLD chỉ là viết code."** Dễ tin vì LLD trông gần code. Sửa: LLD quyết định mã có dễ đổi, dễ kiểm thử không; chuyện "không giao một xe cho hai khách" có một nửa lời giải nằm trong cách thiết kế class.
- **"Có một kiến trúc đúng duy nhất."** Dễ tin vì sách và video thường trình bày một lời giải. Sửa: mỗi lời giải là một bộ đánh đổi cho một bộ yêu cầu; đổi yêu cầu thì lời giải tốt cũng đổi.

## Ví dụ xuyên suốt

Ứng dụng đặt xe ở tình huống mở đầu, được dùng lại để cho thấy cùng một yêu cầu "không giao một xe cho hai khách" nhìn ở hai độ cao (HLD rồi LLD).

## Kế hoạch trực quan

- **Hình 1 (architecture):** sơ đồ HLD của ứng dụng đặt xe — chứng minh rằng HLD nhìn *từ xa*: hộp là service hoặc kho dữ liệu, mũi tên là giao tiếp.
- **Hình 2 (graph):** sơ đồ lớp LLD của một service (Booking) — chứng minh LLD là *phóng to* vào một hộp: hộp tách ra class, interface và quan hệ.
- **Hình 3 (table):** bảng so sánh HLD/LLD theo 8 tiêu chí.
- **Ví dụ chạy tay:** cùng yêu cầu, hai lời giải ở hai mức, đặt cạnh nhau, có con số ghi vị trí (giả định 20.000 tài xế, 5 giây/lần).
