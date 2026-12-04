---
type: lesson
id: hld/scale-and-performance/load-balancing/lb-algorithms
title: "Chọn server nào: các thuật toán cân bằng tải"
module: hld/scale-and-performance/load-balancing
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Khi server không giống nhau và request không giống nhau, load balancer nên dựa vào thông tin gì để chọn server cho request tiếp theo — và khi nào nên ghim một người dùng vào một server?"
prerequisites:
  - "hld/scale-and-performance/load-balancing/lb-layers"
covers:
  - "Round Robin"
  - "Weighted Round Robin"
  - "Least Connections"
  - "Least Response Time"
  - "IP Hash"
  - "Sticky Session"
focus: []
---

# Chọn server nào: các thuật toán cân bằng tải

<!-- BRIEF của bài thứ hai module Load Balancing. Nội dung đã kiểm chứng nguồn (research.md, 2026-12-04) và đã qua cold read; chờ con người xác nhận để lên done. -->

## Người học và điểm xuất phát

Developer backend đã biết LB Layer 4 và Layer 7, và đã thấy ở bài trước rằng "chia đều" có thể vẫn lệch (ví dụ 700/100/100). Họ thường nghĩ LB chỉ có một cách chia là luân phiên. Điều họ còn thiếu: **chia dựa trên thông tin gì** — không thông tin, số kết nối đang mở, thời gian phản hồi, hay định danh của khách — và mỗi loại thông tin đổi lấy điều gì. Một số người đã gặp "một server nóng còn các server khác rảnh" mà chưa gọi tên được nguyên nhân.

## Bối cảnh và tình huống mở đầu

Cửa hàng online ở bài trước (giả định) chạy cao điểm khuyến mãi với 3 server: hai máy cũ chịu được khoảng 150 request/giây mỗi máy và một máy mới gấp đôi, 300 request/giây. Tổng tải 450 request/giây. LB chia luân phiên nên bảng điều khiển của LB cho thấy mỗi server nhận đúng 150 request/giây — "đều tuyệt đối". Vậy mà hai máy cũ chạm 100% CPU và độ trễ p99 vọt lên, trong khi máy mới mới dùng khoảng 50%. Lạ ở chỗ LB làm đúng điều nó được cấu hình, vậy mà hệ thống lại nghẽn dù tổng sức chứa còn dư.

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) chia luân phiên hoặc ngẫu nhiên đều số request — bỏ qua việc server khác sức và request khác nặng, nên đều về *số lượng* nhưng lệch về *công việc* (hỏng kiểu lệch tải); (2) trước mỗi request hỏi từng server "bạn rảnh không" — thêm một vòng mạng cho mỗi request và số liệu đã cũ ngay khi nhận (hỏng kiểu chậm và lỗi thời); (3) ghim mỗi khách vào một server cố định (ví dụ theo IP) để khỏi phải chọn lại — nhiều người sau một IP đổ hết vào một server, và đổi số server làm xáo trộn gần hết (hỏng kiểu cứng nhắc). Câu hỏi thật: **LB nên dựa vào thông tin nào, rẻ đến đâu, và đổi lấy điều gì?**

## Trực giác

LB giống **nhân viên dẫn khách vào các quầy thu ngân ở siêu thị**. Dẫn lần lượt vào từng quầy (luân phiên); quầy có hai thu ngân thì dẫn gấp đôi (trọng số); dẫn vào hàng đang ngắn nhất (ít kết nối nhất); dẫn vào quầy gần đây phục vụ nhanh nhất (thời gian phản hồi); khách có thẻ thành viên luôn về đúng quầy quen (hash, ghim). **Chỗ phép ví dụ sai:** (a) ở siêu thị khách thấy hàng và đổi hàng được; LB chọn một lần và không đổi giữa chừng; (b) có thể có nhiều nhân viên dẫn khách (nhiều LB) và mỗi người chỉ đếm khách của riêng mình; (c) LB không biết trước giỏ hàng của khách đầy hay vơi — tức không biết request nặng hay nhẹ.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Phân loại được sáu cơ chế (Round Robin, Weighted Round Robin, Least Connections, Least Response Time, IP Hash, Sticky Session) theo thông tin LB dùng: theo cấu hình, theo số đo thực tế, hay định danh của khách.
2. Chạy tay Round Robin và Least Connections trên một chuỗi request có thời lượng khác nhau và so sánh công việc mỗi server phải gánh.
3. Tính được phân bổ request và mức sử dụng của từng server khi dùng Weighted Round Robin cho các server khác sức.
4. Phát hiện được cách hỏng đặc trưng của từng thuật toán (server mới bị dồn, "hố đen" của Least Response Time, IP Hash khi đổi số server hay bị NAT).
5. Chọn được thuật toán và quyết định có hay không dùng sticky session cho một kịch bản, biện luận bằng trade-off.

## Phạm vi

- **Trong bài:** sáu cơ chế chọn server; ví dụ chạy tay; cách hỏng của từng cơ chế; ghim người dùng (sticky session) và hai cách cài (IP hash, cookie); cách chọn.
- **Ngoài bài (và học ở đâu):** Consistent Hashing (cách giảm xáo trộn khi đổi số server) → bài `partitioning` ở module `hld/distributed-systems/membership-and-partitioning`; vì sao nên tránh lưu session trong bộ nhớ server → bài `scaling-the-app`; health check và loại server hỏng → bài `lb-reliability`; cài đặt thuật toán bằng code → module cấu trúc dữ liệu & thuật toán (LLD).

## Thuật ngữ mới (theo thứ tự xuất hiện)

Request/kết nối đang xử lý (in-flight/active) · trọng số (weight) · hash · slow start · session và sticky session (session affinity).

## Thông điệp cốt lõi

Không có thuật toán nào tốt nhất; mỗi thuật toán dựa vào một loại thông tin rẻ hay đắt, đúng hay lỗi thời. **Round Robin rẻ nhưng mù, Least Connections thích nghi hơn nhưng không biết request nặng hay nhẹ, Least Response Time dễ bị đánh lừa bởi server trả lỗi nhanh, IP Hash giữ khách ở một chỗ nhưng xáo trộn khi đổi số server.** Sticky session là một khoản "nợ" đổi cân bằng lấy sự gắn kết; ưu tiên làm server không giữ trạng thái.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Chia đều số request không có nghĩa là đều tải: server khác sức, request khác nặng, kết nối sống lâu khác nhau. Thuật toán quyết định mức đều thật sự và chi phí để biết điều đó. |
| Khi nào dùng — và khi nào không? | Round Robin: server giống nhau, request tương tự. Weighted RR: server khác sức hoặc chia canary. Least Connections: request có thời lượng khác nhau hoặc kết nối dài. Least Response Time: server có độ trễ khác nhau, có xử lý lỗi. IP Hash/sticky: khi *bắt buộc* cần gắn khách với server (cache cục bộ, phiên trong bộ nhớ). Không dùng sticky để chữa việc server giữ trạng thái nếu có thể sửa gốc. |
| Nếu nó hỏng thì sao? | Server mới 0 kết nối bị dồn; server trả lỗi nhanh trông như "nhanh nhất" và hút traffic; đổi số server làm IP Hash chuyển gần hết khách; server bị ghim chết thì mất phiên cả nhóm. |
| Đánh đổi là gì? | Đơn giản và rẻ ↔ thích nghi với thực tế; công bằng ↔ gắn kết (locality); độ chính xác của thông tin ↔ chi phí và độ lỗi thời. |

## Hiểu lầm thường gặp

- **"Round Robin là công bằng nên luôn đủ tốt."** Dễ tin vì nó chia số request đều tăm tắp. Nhưng đều về số lượng không đảm bảo đều về công việc: request nặng cứ trúng cùng một server (ví dụ chạy tay trong bài).
- **"Least Connections chọn server rảnh nhất."** Dễ tin vì tên gọi. Thực ra nó chọn server *ít kết nối đang mở nhất*, không biết kết nối đó nặng hay nhẹ, và mỗi LB chỉ đếm kết nối của riêng mình.
- **"Least Response Time chọn server nhanh nhất nên tốt nhất."** Dễ tin vì "nhanh" nghe là tốt. Nhưng server hỏng trả lỗi rất nhanh trông như nhanh nhất và hút thêm traffic.
- **"IP Hash giữ người dùng ổn định nên giải quyết được session."** Dễ tin vì cùng IP luôn về cùng server. Nhưng nhiều người cùng IP (NAT), người dùng đổi IP (di động), và đổi số server làm gần hết người bị chuyển — session vẫn mất.

## Ví dụ xuyên suốt

Cửa hàng online với ba server khác sức (150/150/300 request/giây) và một endpoint báo cáo nặng. Bài quay lại tình huống này ở cuối để chọn thuật toán cho từng loại lưu lượng (API thường, báo cáo, giỏ hàng).

## Kế hoạch trực quan

- **Sơ đồ then chốt:** (1) bảng bản đồ "thông tin LB dùng" — chứng minh sáu cơ chế chỉ là ba cách trả lời cho câu hỏi "LB biết gì"; (2) bảng đổi server — chứng minh IP Hash mod N chuyển 75% khách khi từ 3 lên 4 server; (3) sequence ghim bằng cookie — chứng minh lần đầu LB chọn, các lần sau cookie quyết định.
- **Ví dụ chạy tay có số:** chín request đi qua Round Robin và Least Connections (công việc 18/3/3 so với 12/8/4); Weighted Round Robin với server 150/150/300; server mới bị dồn; server trả lỗi nhanh bị Least Response Time ưu ái.
- **Tương tác (tuỳ chọn):** mô phỏng chọn thuật toán và đặt cấu hình server/request để xem phân bố tải; mô tả ở khối `interactive` trong nội dung.
