---
type: lesson
id: hld/scale-and-performance/load-balancing/lb-reliability
title: "Cân bằng tải đáng tin cậy: health check, HA và đa vùng"
module: hld/scale-and-performance/load-balancing
kind: concept
status: reviewed
duration_min: 40
roadmap_no: null
question: "Làm sao để tầng cân bằng tải không trở thành điểm lỗi đơn — khi một server hỏng, khi chính load balancer hỏng, và khi cả một vùng hỏng?"
prerequisites:
  - "hld/scale-and-performance/load-balancing/lb-algorithms"
covers:
  - "Health Check"
  - "Connection Draining"
  - "Load Balancer High Availability (no SPOF)"
  - "Global Load Balancing"
  - "DNS-based Load Balancing & Anycast"
focus: []
---

# Cân bằng tải đáng tin cậy: health check, HA và đa vùng

<!-- BRIEF của bài thứ ba module Load Balancing. Nội dung đã kiểm chứng nguồn (research.md, 2026-12-04) và đã qua cold read; chờ con người xác nhận để lên done. -->

## Người học và điểm xuất phát

Developer backend đã biết LB đặt ở tầng nào và chọn server theo thuật toán nào (hai bài trước). Họ ngầm giả định mọi server được LB chọn đều đang chạy tốt, và bản thân LB không bao giờ hỏng. Điều họ còn thiếu: **thế giới thật có server treo, có lần triển khai, có LB chết, có vùng mất điện** — và LB phải được thiết kế để xử lý từng thứ đó, không phải chỉ "chia tải". Nhiều người đã từng thấy site sập dù server "đều khoẻ", hoặc khách bị đứt giữa lúc triển khai, mà chưa gọi tên được vì sao.

## Bối cảnh và tình huống mở đầu

Cửa hàng online (giả định) chạy 3 server sau một LB, khoảng 900 request/giây. Tuần khuyến mãi có ba sự cố: (1) tối thứ Ba 20:03, Server 2 bị treo — vẫn nhận kết nối nhưng không trả lời — LB vẫn gửi 1/3 request (300 request/giây) tới nó, mỗi request chờ 30 giây rồi lỗi; on-call chỉ được báo sau 12 phút và gỡ server thủ công; (2) thứ Năm, triển khai bản mới bằng cách khởi động lại từng server, khách đang thanh toán bị đứt giữa chừng; (3) sáng Chủ nhật, LB — một máy duy nhất — tự khởi động lại để vá, và cả site sập 4 phút dù cả 3 server khoẻ. Ba sự cố nằm ở ba tầng khác nhau: server, cách rút server, và chính LB.

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) chờ khách báo rồi gỡ server bằng tay — 12 phút × 300 request/giây là 216.000 request lỗi (hỏng kiểu phát hiện chậm); (2) để client tự thử lại khi lỗi — vẫn 1/3 lần trúng server chết, mỗi lần thêm 30 giây chờ và sinh thêm tải (hỏng kiểu che lỗi, tăng tải); (3) thêm LB thứ hai cạnh LB cũ — nhưng khách chỉ biết một địa chỉ, vậy *ai chọn* LB nào cho khách? (hỏng kiểu đẩy vấn đề lên một tầng). Câu hỏi thật: **làm sao phát hiện hỏng tự động, rút server mà không cắt khách, giữ LB không là điểm lỗi đơn, và dẫn khách sang vùng khác khi cả vùng hỏng?**

## Trực giác

LB giống **tổng đài điều phối taxi**. Tổng đài gọi hỏi từng xe định kỳ "còn chạy không?" (health check); xe cần bảo dưỡng thì tổng đài ngừng giao chuyến mới nhưng để xe chở nốt khách đang ngồi (draining); nếu cả hãng chỉ có một nhân viên tổng đài, ốm là đứng (điểm lỗi đơn), nên phải có hai người trực (HA); có nhiều thành phố thì cần tổng đài vùng chuyển khách sang thành phố khác khi một nơi mất điện (global). **Chỗ phép ví dụ sai:** (a) tài xế biết tự báo "tôi hỏng", còn server treo thì im lặng — LB phải tự phát hiện; (b) hai nhân viên tổng đài có thể cùng giao một chuyến cho hai xe vì không liên lạc được nhau (split-brain); (c) tổng đài hai thành phố không thể đưa xe sang nhau — dữ liệu của vùng này chưa chắc có ở vùng kia.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Tính được thời gian phát hiện server hỏng và số request lỗi từ chu kỳ, timeout và ngưỡng của health check.
2. Phân biệt health check nông và sâu, nêu rủi ro dây chuyền của health check sâu và cách giảm (fail-open, ngưỡng bất đối xứng).
3. Mô tả đúng quy trình connection draining và vì sao thứ tự "ngừng gửi mới, chờ xong, rồi tắt" quan trọng.
4. So sánh active-passive và active-active cho chính load balancer, nêu split-brain và rủi ro cấu hình chung.
5. So sánh DNS-based load balancing và anycast cho global load balancing, ước lượng thời gian failover theo TTL, và nêu giới hạn của việc chỉ "lái" traffic.

## Phạm vi

- **Trong bài:** health check (chủ động/thụ động, ngưỡng, độ sâu, fail-open); connection draining; LB HA (VIP, active-passive, active-active, split-brain); global load balancing; DNS-based load balancing và anycast; dung lượng khi mất một nút hoặc một vùng.
- **Ngoài bài (và học ở đâu):** toán tính sẵn sàng → bài `availability-math` (module Reliability); failover, multi-AZ và multi-region ở mức hệ thống → bài `failover-and-regions`; sao chép dữ liệu giữa vùng → module Database Scaling (bài `replication`); đồng thuận và loại bỏ split-brain chặt chẽ → bài `consensus-raft`; chi tiết DNS → bài `dns-proxy`; cân bằng nội dung CDN → bài `cdn`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Health check (chủ động/thụ động) · unhealthy/healthy threshold · connection draining · single point of failure (nhắc lại) · virtual IP (VIP) · active-passive / active-active · split-brain · global load balancing · TTL · anycast.

## Thông điệp cốt lõi

Mỗi tầng hỏng cần cơ chế riêng: **health check cho server, draining cho việc rút server có chủ ý, HA cho chính LB, global load balancing cho cả vùng.** Thời gian mất luôn bằng *thời gian phát hiện + thời gian chuyển*, và mỗi tầng bảo vệ chỉ đẩy câu hỏi "ai theo dõi, ai chọn" lên tầng trên — nên phải hỏi cho đến khi tầng trên cùng không còn điểm lỗi đơn. Và dung lượng phải đủ khi mất một đơn vị (mỗi vùng chỉ nên chạy ≤ 50% nếu có hai vùng).

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Không có chúng, LB tiếp tục gửi request cho server đã chết, cắt khách khi triển khai, và chính LB là điểm lỗi đơn của cả hệ thống — thêm server không giúp được gì. |
| Khi nào dùng — và khi nào không? | Health check: luôn có; độ sâu phải cân nhắc. Draining: mọi lần gỡ server có chủ ý (deploy, scale-in). HA cho LB: mọi hệ thống phục vụ thật (hoặc dùng LB do cloud quản lý). Global LB: khi cần giảm độ trễ theo vị trí hoặc chịu mất vùng — **không** cần nếu một vùng đủ và chấp nhận downtime khi mất vùng. |
| Nếu nó hỏng thì sao? | Health check nhạy quá thì gỡ nhầm (flapping); sâu quá thì gỡ cả cụm khi một phụ thuộc chung lỗi; HA hỏng kiểu split-brain; DNS bị cache nên failover chậm; cấu hình chung sai thì mọi LB cùng hỏng. |
| Đánh đổi là gì? | Phát hiện nhanh ↔ báo động nhầm và tải thăm dò; thời hạn draining dài ↔ triển khai chậm; active-passive đơn giản (máy dự phòng nhàn rỗi) ↔ active-active tận dụng máy nhưng phức tạp; TTL ngắn ↔ nhiều truy vấn DNS. |

## Hiểu lầm thường gặp

- **"Health check trả 200 nghĩa là ứng dụng ổn."** Dễ tin vì 200 nghe là thành công. Nhưng điểm cuối `/healthz` có thể chỉ kiểm tiến trình còn sống trong khi database đã mất kết nối; kiểm tra nông bỏ sót, còn kiểm tra sâu có rủi ro riêng.
- **"Health check càng sâu càng tốt."** Dễ tin vì kiểm tra nhiều thì biết nhiều. Nhưng nếu kiểm cả database và database chậm, *mọi* server cùng fail và LB gỡ hết — site sập hoàn toàn dù server vẫn có thể phục vụ phần không cần database.
- **"Có hai LB là hết điểm lỗi đơn."** Dễ tin vì "dự phòng". Nhưng ai chọn giữa hai LB (VIP, DNS)? Hai LB cùng cấu hình hỏng cùng lúc khi push cấu hình sai; hai LB cùng một rack hỏng cùng lúc.
- **"Global load balancing nghĩa là hệ thống đã multi-region."** Dễ tin vì traffic đã chạy sang vùng khác. Nhưng LB chỉ lái traffic; dữ liệu của người dùng có ở vùng kia hay không là bài toán sao chép dữ liệu.

## Ví dụ xuyên suốt

Cửa hàng online với ba sự cố trong một tuần (server treo, triển khai, LB đơn), sau đó mở rộng sang hai vùng. Phần cuối bài quay lại từng sự cố với cơ chế tương ứng và con số cụ thể.

## Kế hoạch trực quan

- **Sơ đồ then chốt:** (1) sequence thăm dò thất bại ba lần rồi gỡ server — chứng minh thời gian phát hiện = chu kỳ × ngưỡng + timeout; (2) hai sơ đồ kiến trúc cùng bố cục cho active-passive (chia sẻ VIP) và active-active (lớp phân phối ở trên) — chứng minh khác biệt nằm ở *ai nhận traffic*; (3) sequence DNS-based có health check — chứng minh failover bị chặn bởi TTL; (4) hình anycast hai vùng cùng quảng bá một IP; (5) bảng DNS-based so với anycast.
- **Ví dụ chạy tay có số:** 5.100 so với 216.000 request lỗi; rolling deploy 10 server có và không có draining; hai LB 99,9% độc lập cho khoảng 32 giây/năm; TTL 300 giây so với 30 giây; hai vùng phải chạy ≤ 50%.
- **Tương tác (tuỳ chọn):** tính thời gian phát hiện và số request lỗi từ tham số health check; mô tả ở khối `interactive`.
