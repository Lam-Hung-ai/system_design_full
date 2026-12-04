---
type: lesson
id: hld/scale-and-performance/load-balancing/lb-layers
title: "Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination"
module: hld/scale-and-performance/load-balancing
kind: concept
status: reviewed
duration_min: 30
roadmap_no: null
question: "Khi đặt một load balancer trước các server, nó nên nhìn request ở mức nào — chỉ địa chỉ và cổng (Layer 4) hay cả nội dung HTTP (Layer 7) — và chứng chỉ TLS nên được giải mã ở đâu?"
prerequisites: []
covers:
  - "Layer 4 Load Balancer"
  - "Layer 7 Load Balancer"
  - "TLS Termination"
focus: []
---

# Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination

<!-- BRIEF của bài mở đầu module Load Balancing. Nội dung đã kiểm chứng nguồn (research.md, 2026-12-04) và đã qua cold read; chờ con người xác nhận để lên done. -->

## Người học và điểm xuất phát

Developer backend đã biết TCP, HTTP và HTTPS ở mức cơ bản (module Networking) và đã thấy vì sao scale out cần một thứ đứng trước các server để chia request (module Scalability). Với họ, load balancer thường là một "hộp đen chia đều". Điều họ còn thiếu: hộp đó **hiểu request đến đâu** — và mức hiểu quyết định nó làm được gì, tốn gì, hỏng ra sao. Nhiều người đã gặp những hệ quả mà chưa gọi tên được: log server toàn thấy một địa chỉ IP lạ, chứng chỉ hết hạn ở một vài máy, hoặc một server gánh gần hết tải dù LB "chia đều".

## Bối cảnh và tình huống mở đầu

Một cửa hàng online (giả định) chạy 3 app server sau một load balancer, tổng khoảng 900 request/giây lúc cao điểm. Ban đầu đội chọn LB "nhanh nhất có thể": chỉ chuyển tiếp gói tin theo địa chỉ và cổng. Vài tuần sau họ cần ba việc nghe rất đơn giản: đưa `/api/*` sang cụm có nhiều CPU và `/images/*` sang cụm phục vụ ảnh; chặn một số bot theo header; và sửa lỗi chứng chỉ HTTPS đã hết hạn ở 1 trong 3 server (khoảng 1/3 khách thấy cảnh báo bảo mật). LB nằm giữa mọi request mà không làm được việc nào trong ba việc đó.

## Vấn đề

Ba cách ngây thơ, mỗi cách hỏng một kiểu: (1) giữ LB chỉ chuyển gói, để từng server tự lo mọi thứ — LB "mù" nội dung nên không định tuyến theo đường dẫn được, và chứng chỉ nằm ở 3 nơi (hỏng kiểu thiếu năng lực); (2) để mỗi server nhận mọi request rồi tự chuyển tiếp request sai chỗ sang cụm đúng — thêm một lượt mạng cho mỗi request và ăn CPU của chính server (hỏng kiểu chậm và đắt); (3) bắt LB đọc mọi thứ ở mức HTTP cho mọi cổng — linh hoạt, nhưng tốn tài nguyên hơn, chỉ hiểu giao thức nó biết, và buộc LB giữ khoá riêng TLS (hỏng kiểu rủi ro tập trung). Câu hỏi thật: **LB nên hiểu request đến đâu, và TLS nên được giải mã ở đâu?**

## Trực giác

LB giống **phòng thư của một toà nhà**. Bảo vệ ở quầy chỉ nhìn *phong bì* (số phòng, tên người nhận) và chuyển thư đi mà không bóc — nhanh, nhưng không biết bên trong viết gì. Thư ký thì *bóc thư*, đọc nội dung ("gửi phòng Kế toán, việc hoá đơn") rồi chuyển đúng bộ phận, và có thể ghi chú lên phong bì. Thư niêm phong (TLS) chỉ bóc được nếu có chìa. **Chỗ phép ví dụ sai:** (a) LB Layer 4 không chỉ "ném thư qua cửa" — có loại vẫn giữ kết nối và gửi lại gói, chỉ là *không hiểu nội dung*; (b) chi phí thật nằm ở CPU bóc thư hàng nghìn lần mỗi giây, không phải ở việc "đọc"; (c) sau khi bóc, thư ký có thể niêm phong lại (re-encrypt) trước khi chuyển.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Mô tả được một LB Layer 4 và một LB Layer 7 mỗi loại nhìn thấy thông tin nào của một request HTTPS, và việc nào chỉ L7 làm được.
2. Giải thích vì sao L4 cân bằng theo *kết nối* còn L7 theo *request*, và tính được tải mỗi server trong một ví dụ có kết nối dài.
3. Chọn được tầng LB cho ba kịch bản (API web, cụm database, hệ thống yêu cầu mã hoá đầu-cuối) và biện luận bằng trade-off.
4. So sánh TLS passthrough, TLS termination và re-encryption, nêu rủi ro và lý do chọn của từng cách.
5. Phát hiện được hệ quả "server không thấy IP khách" sau LB và nêu cách khôi phục.

## Phạm vi

- **Trong bài:** Layer 4 vs Layer 7 load balancer; đơn vị cân bằng (kết nối/request); TLS termination, passthrough, re-encryption; mất IP khách (X-Forwarded-For, PROXY protocol); cách chọn tầng.
- **Ngoài bài (và học ở đâu):** quy tắc chọn server (Round Robin, Least Connections…) → bài `lb-algorithms`; health check, HA, đa vùng → bài `lb-reliability`; chi tiết TLS handshake, HTTP/2 → module Networking; reverse proxy nói chung → bài `dns-proxy`; API gateway → module API Design; thiết kế một LB hoàn chỉnh → bài case study `load-balancer`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Load balancer · backend pool · Layer 4 · Layer 7 · reverse proxy (nhắc lại một dòng) · kết nối vs request (đơn vị cân bằng) · TLS termination · TLS passthrough · re-encryption · X-Forwarded-For · PROXY protocol.

## Thông điệp cốt lõi

Layer 4 hay Layer 7 là câu hỏi **LB hiểu request đến đâu**: L4 chỉ thấy địa chỉ và cổng (nhanh, mù nội dung, cân bằng theo kết nối); L7 đọc được HTTP (định tuyến theo path/header, cân bằng theo request, nhưng tốn CPU và cần giải mã TLS). Mặc định hợp lý cho web/API là L7 với TLS termination ở LB — và ta phải trả giá bằng việc LB giữ khoá, đọc được dữ liệu, và che mất IP khách.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Một LB không phân biệt tầng sẽ hoặc quá mù (không định tuyến theo nội dung, chứng chỉ rải rác) hoặc quá nặng. Chọn tầng quyết định LB làm được việc gì và tốn bao nhiêu. |
| Khi nào dùng — và khi nào không? | L7: web/API cần route theo path/host/header, retry theo mã lỗi, WAF, cân bằng theo request. L4: giao thức không phải HTTP (database, MQTT, UDP), cần throughput cao, độ trễ thấp, không cần đọc nội dung. Không dùng L7 cho giao thức nó không hiểu; không dùng termination khi yêu cầu mã hoá đầu-cuối. |
| Nếu nó hỏng thì sao? | L7 quá tải CPU (nhất là bắt tay TLS) làm nghẽn cả site; chứng chỉ hết hạn tại LB làm hỏng mọi khách cùng lúc; cấu hình route sai trả 503 cho cả một nhóm đường dẫn; L4 không biết server trả lỗi ứng dụng nếu cổng vẫn mở. |
| Đánh đổi là gì? | Hiểu nhiều ↔ chi phí CPU/độ trễ; gom chứng chỉ vào một chỗ ↔ rủi ro tập trung; LB đọc được dữ liệu ↔ yêu cầu bảo mật đầu-cuối. |

## Hiểu lầm thường gặp

- **"L7 luôn tốt hơn vì thông minh hơn."** Dễ tin vì L7 làm được nhiều việc hơn. Nhưng nó tốn CPU hơn, chỉ hiểu giao thức nó biết (database, MQTT thì không), và với hàng triệu kết nối đơn giản thì L4 rẻ và nhanh hơn rõ.
- **"TLS termination nghĩa là không an toàn."** Dễ tin vì đoạn LB → server đi chữ thường. Nhưng có thể re-encrypt, hoặc đặt LB và server trong mạng riêng tin cậy; vấn đề cần cân nhắc là *ai giữ khoá và ai đọc được dữ liệu*, không phải "có mã hoá hay không".
- **"Thêm LB là tải tự đều."** Dễ tin vì tên "cân bằng". Nhưng L4 chia theo kết nối: vài kết nối dài mang rất nhiều request có thể dồn một server. Ví dụ số trong bài.
- **"Sau LB, server vẫn thấy IP của khách."** Dễ tin vì ứng dụng hiểu "IP của request". Thực tế server thường chỉ thấy IP của LB, trừ khi LB chuyển thông tin qua header hoặc PROXY protocol.

## Ví dụ xuyên suốt

Cửa hàng online (giả định) với 3 app server, 900 request/giây, cần: định tuyến `/api/*` và `/images/*` sang hai cụm, quản lý chứng chỉ HTTPS ở một nơi, và vẫn có log đúng IP khách. Phần cuối bài quay lại tình huống này với thiết kế đã chọn.

## Kế hoạch trực quan

- **Sơ đồ then chốt:** (1) bảng "LB nhìn thấy gì" — chứng minh L4 chỉ thấy phong bì, L7 đọc cả nội dung; (2) hai sequence cùng bố cục ba cột (Khách – LB – Server) cho L4 và L7 — chứng minh L7 kết thúc kết nối của khách rồi mở kết nối riêng tới server; (3) bảng ba kiểu xử lý TLS — chứng minh mỗi kiểu đổi ai-giữ-khoá lấy khả năng đọc nội dung.
- **Ví dụ chạy tay có số:** một request `GET /api/orders/42` đi qua L4 và L7; ví dụ 900 request/giây với một kết nối dài (700/100/100 so với 300/300/300); ví dụ 20 server cần 20 chứng chỉ so với 1.
- **Tương tác:** không cần cho bài này.
