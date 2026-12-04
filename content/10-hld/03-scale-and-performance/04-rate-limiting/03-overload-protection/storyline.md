---
lesson: hld/scale-and-performance/rate-limiting/overload-protection
---

# Storyline — Khi quá tải: load shedding, traffic shaping và ưu tiên request

> Cốt truyện của bài **trước khi viết nội dung**: chuỗi các "beat" (mỗi beat là một khối trong `content.md`).

**Nguyên tắc dẫn dắt:** (1) tình huống và nỗi đau trước, tên giải pháp sau; (2) ví dụ cụ thể trước, trừu tượng sau; (3) mỗi beat **tối đa một ý mới**; (4) thuật ngữ chỉ dùng sau khi đã định nghĩa; (5) sau mỗi cụm 2–3 beat có một câu hỏi kiểm tra.

| # | Loại khối | Thông điệp (1 câu) | Ý mới (≤ 1) | Hình / tương tác | Cần biết trước |
|---|-----------|--------------------|-------------|------------------|----------------|
| 1 | scenario | Flash sale 3.000/giây vào dịch vụ xử lý 1.000/giây; mọi khách đúng hạn mức mà hệ thống vẫn chết | limiter theo khách không đủ | — | bài limiter-in-practice |
| 2 | problem | Bốn cách ngây thơ đều hỏng; câu hỏi: bỏ phần nào, bảo vệ phần nào | câu hỏi trung tâm | — | — |
| 3 | analogy | Nhà hàng 20 bàn: nhận hết rồi ai cũng chờ hai tiếng vs hết bàn ở cửa | từ chối sớm | — | — |
| 4 | terms | Sáu thuật ngữ nền | — | — | — |
| 5 | figure | Hàng đợi dài ra, thời gian chờ vượt timeout, thông lượng hữu ích về 0 | sụp thông lượng hữu ích | fig-collapse (bảng) | terms |
| 6 | example | Tính từng mốc: chờ 2t giây, vượt 5 giây ở t = 2,5; vô ích từ t = 7,5 | tính được mốc sụp | ex-collapse | fig-collapse |
| 7 | checkpoint | Capacity 500, tải 1.500, timeout 4 giây: mốc sụp là khi nào | — | — | beat 5–6 |
| 8 | concept | Load shedding: chủ động từ chối để phần còn lại chạy tốt | định nghĩa | — | beat 5–6 |
| 9 | figure | Cửa nhận: đếm request đang xử lý, vượt giới hạn thì từ chối ngay | cơ chế cửa nhận | fig-shed | concept |
| 10 | example | Giới hạn đang xử lý = thông lượng × thời gian xử lý; tự điều chỉnh khi backend chậm | Định luật Little | ex-little | fig-shed |
| 11 | example | Từ chối cũng tốn công: goodput ≈ 895 chứ không phải 1.000 | từ chối không miễn phí | ex-shed-cost | ex-little |
| 12 | checkpoint | Tính giới hạn đang xử lý và hệ quả khi backend chậm | — | — | beat 9–11 |
| 13 | figure | Ưu tiên: phân loại → ba mức → cửa nhận; bỏ mức thấp trước | ai bị bỏ trước | fig-priority | fig-shed |
| 14 | example | Ưu tiên vs bỏ ngẫu nhiên: mất 0 vs 100 thanh toán | giá trị của ưu tiên | ex-priority | fig-priority |
| 15 | checkpoint | Tính request bị bỏ theo ưu tiên | — | — | beat 13–14 |
| 16 | figure | Traffic shaping: bộ đệm thả lưu lượng đi ra đều | shaping vs policing | fig-shaping | leaky bucket (bài 1) |
| 17 | example | 60.000 email tới đối tác 100/giây: không shape vs shape 90/giây | giá trị của shaping | ex-shaping | fig-shaping |
| 18 | compare | Rate limiting vs load shedding vs traffic shaping | — | bảng | beat 8–17 |
| 19 | checkpoint | Chọn công cụ cho ba tình huống | — | — | beat 18 |
| 20 | failure | Bảy kiểu cấu hình hỏng; bỏ cả health check gây dây chuyền | cơ chế bảo vệ cũng hỏng | bảng | beat 9–17 |
| 21 | checkpoint | Bắt lỗi một cấu hình | — | — | beat 20 |
| 22 | decision | Chọn công cụ theo triệu chứng | — | bảng quyết định | beat 18 |
| 23 | interactive | Mô phỏng tải vào vs sức chứa, bật/tắt shedding | — | sim-overload | ex-collapse |
| 24 | pitfall | Bốn hiểu lầm thường gặp | — | — | toàn bài |
| 25 | takeaway | Ba ý cần nhớ | — | — | — |

## Luồng dẫn dắt

Mở bằng cú sốc "ai cũng đúng hạn mức mà vẫn chết" để tách rate limiting theo khách khỏi bảo vệ tổng tải. Bốn cách ngây thơ dựng bốn kiểu hỏng (chậm, dài hơn, sai đối tượng, vô ích). Phần cốt lõi là *số*: bảng dòng thời gian cho học viên tự tính mốc sụp (chờ = 2t, quá hạn ở 2,5 giây, vô ích từ 7,5 giây). Từ đó load shedding là bước tự nhiên: cửa nhận + Định luật Little cho con số cụ thể (100 request đang xử lý). Ví dụ "từ chối cũng tốn công" giữ tính trung thực (không có bữa trưa miễn phí). Ưu tiên và traffic shaping là hai công cụ bổ sung với cùng một khuôn bố cục; bảng so sánh gom ba công cụ và nêu khác biệt với rate limiting. Phần cuối giữ tư duy "nếu nó hỏng" và dẫn sang bài retry-discipline qua ý "client thử lại ngay khuếch đại".

## Danh sách hình (visual brief)

| ID hình | Loại (`kind`) | Hình này chứng minh điều gì | Cách làm | Alt-text |
|---------|---------------|-----------------------------|----------|----------|
| fig-collapse | table | Với FIFO không giới hạn, thời gian chờ tăng tuyến tính và vượt timeout rất sớm | bảng theo mốc thời gian | Bảng các mốc 0,5 s đến 7,5 s với độ dài hàng đợi và thời gian chờ tăng dần |
| fig-shed | flow | Cửa nhận từ chối ngay khi số request đang xử lý chạm giới hạn | mermaid flowchart | Request đến cửa nhận, dưới giới hạn thì xử lý, bằng hoặc trên giới hạn thì bị từ chối ngay |
| fig-priority | architecture | Phân loại trước cửa nhận để khi thiếu công suất thì bỏ mức thấp trước | mermaid flowchart | Request được phân thành ba mức rồi qua cửa nhận; thiếu công suất thì bỏ mức 3 rồi mức 2 |
| fig-shaping | flow | Shaping giữ burst trong bộ đệm và thả ra đều theo tốc độ đối tác chịu được | mermaid flowchart | Burst vào bộ đệm, ra đều đặn tới đối tác |
