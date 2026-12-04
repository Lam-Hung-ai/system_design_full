---
lesson: hld/scale-and-performance/load-balancing/lb-layers
---

# Research — Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Đã kiểm chứng ngày 2026-12-04 bằng cách mở nguồn thật (một số trang qua công cụ đọc web có bước tóm tắt; HAProxy được tải về và tìm chuỗi trực tiếp). Các chỗ nguồn chỉ ủng hộ một phần đã được sửa lại trong `content.md`; chỗ là suy luận được ghi rõ.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | AWS — Application Load Balancer (giới thiệu, listener, header X-Forwarded-*) | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html ; https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html ; https://docs.aws.amazon.com/elasticloadbalancing/latest/application/x-forwarded-headers.html | ALB ở Layer 7, định tuyến theo path/host/header; listener HTTPS giải mã bằng chứng chỉ; ALB nối thêm IP khách vào X-Forwarded-For | primary |
| S2 | AWS — Network Load Balancer (giới thiệu, target group attributes) và Gateway Load Balancer | https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html ; https://docs.aws.amazon.com/elasticloadbalancing/latest/network/edit-target-group-attributes.html ; https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html | NLB ở Layer 4, chọn target theo flow hash, mỗi kết nối TCP tới một target; client IP preservation; PROXY protocol | primary |
| S3 | AWS — How Elastic Load Balancing works | https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html | ALB có kết nối front-end và back-end riêng; ALB chọn target theo request, NLB theo kết nối | primary |
| S4 | NGINX — ngx_http_upstream_module, ngx_http_proxy_module, ngx_stream_core_module, ngx_stream_ssl_preread_module, Configuring HTTPS servers | https://nginx.org/en/docs/http/ngx_http_upstream_module.html ; https://nginx.org/en/docs/http/ngx_http_proxy_module.html ; https://nginx.org/en/docs/stream/ngx_stream_core_module.html ; https://nginx.org/en/docs/stream/ngx_stream_ssl_preread_module.html ; https://nginx.org/en/docs/http/configuring_https_servers.html | nginx có chế độ HTTP và stream (TCP/UDP); retry `http_503` phải bật; `ssl_preread` đọc SNI không giải mã; bắt tay SSL là thao tác tốn CPU nhất | primary |
| S5 | HAProxy — Configuration Manual 3.0 (`mode tcp`/`http`, `option forwardfor`) | https://docs.haproxy.org/3.0/configuration.html | HAProxy có hai chế độ; thêm X-Forwarded-For; server thấy IP của HAProxy | primary |
| S6 | HAProxy — PROXY protocol specification | https://www.haproxy.org/download/1.8/doc/proxy-protocol.txt | Tiêu đề ở đầu mỗi kết nối (v1 văn bản, v2 nhị phân); phía nhận phải được cấu hình chờ nó | primary |
| S7 | Envoy — What is Envoy; HTTP connection management; TCP proxy filter; TLS (security/ssl) | https://www.envoyproxy.io/docs/envoy/latest/intro/what_is_envoy ; https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/http/http_connection_management ; https://www.envoyproxy.io/docs/envoy/latest/configuration/listeners/network_filters/tcp_proxy_filter ; https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/security/ssl | Envoy có lớp L3/L4 và HTTP; TCP proxy chọn cluster theo kết nối; HTTP định tuyến theo request/stream; TLS termination/origination | primary |
| S8 | RFC 7239 — Forwarded HTTP Extension | https://datatracker.ietf.org/doc/html/rfc7239 | §8.1: thông tin kiểu này không thể tin vì có thể bị sửa (kể cả bởi client). Header `X-Forwarded-For` chỉ được nhắc như cách làm thực tế | primary |
| S9 | RFC 5737 — IPv4 Address Blocks Reserved for Documentation | https://datatracker.ietf.org/doc/html/rfc5737 | 198.51.100.0/24 (TEST-NET-2) và 203.0.113.0/24 (TEST-NET-3) | primary |
| S10 | RFC 8446 — TLS 1.3 | https://datatracker.ietf.org/doc/html/rfc8446 | Khoá riêng của chứng chỉ dùng để xác thực server; trao đổi khoá cho forward secrecy | primary |
| S11 | Is TLS Fast Yet? (Adam Langley, Google, 2010) | https://istlsfastyet.com/ | Số liệu tự báo cáo: TLS dưới 1% CPU trên frontend của Google (cũ) | secondary |
| S12 | AWS — Register an Application Load Balancer as a target of a Network Load Balancer | https://docs.aws.amazon.com/elasticloadbalancing/latest/network/application-load-balancer-target.html | Xếp chồng NLB phía trước ALB | primary |
| S13 | System-Design_roadmap.md#L478-L492 | repo gốc | Danh sách khái niệm (do ChatGPT sinh) | secondary — chỉ để đối chiếu phạm vi |

Ghi chú nguồn: các URL cũ trong bản nháp đầu (trang `what-is-load-balancing` của AWS, `docs.nginx.com/...`, Envoy `arch_overview/intro/intro`) không chứa điều cần kiểm chứng hoặc không mở được; Cloudflare Learning Center trả 403 nên không dùng làm nguồn.

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | LB Layer 4 quyết định dựa trên IP/cổng/giao thức; LB Layer 7 đọc được method, path, header, cookie; ALB là L7, NLB là L4 | fig-sees | S1, S2 | verified |
| 2 | Với HTTPS chưa giải mã, LB không đọc được path và header (nằm trong phần mã hoá); một số LB L4 vẫn đọc được tên miền SNI ở lời chào TLS (nginx `ssl_preread`) | fig-sees, cp-sees | S2, S4 | verified (nội dung đã sửa để nêu SNI) |
| 3 | LB Layer 7 kết thúc kết nối của khách rồi mở kết nối riêng tới server | fig-l7-flow | S3, S5 | verified |
| 4 | LB Layer 4 chuyển tiếp luồng mà không đọc nội dung; một số LB L4 giữ nguyên IP nguồn (NLB: client IP preservation, mặc định tuỳ loại target) | fig-l4-flow, ex-ip | S2 | verified |
| 5 | LB L7 có thể thêm header, chuyển hướng, trả response ngay (như `403`), và thử lại ở server khác khi gặp `503` — tuỳ cấu hình (nginx chỉ thử lại `http_503` khi bật; POST mặc định không thử lại). Nội dung đã bỏ ý "viết lại đường dẫn" vì chưa kiểm chứng | ex-route | S1, S4, S5 | verified (sau khi sửa nội dung) |
| 6 | LB L4 cân bằng theo kết nối: NLB route mỗi kết nối TCP tới một target trong suốt đời kết nối; Envoy TCP proxy chọn theo kết nối | ex-unit | S2, S3, S7 | verified |
| 7 | LB L7 thường chọn server cho mỗi request (ALB, Envoy HTTP; nginx/HAProxy chỉ ngầm hiểu) | ex-unit | S3, S5, S7 | verified (với "thường") |
| 8 | Ba kiểu TLS: passthrough (NLB listener TCP), termination (ALB listener HTTPS), re-encryption (NLB target TLS, nginx `proxy_ssl`); "re-encryption" là thuật ngữ thông dụng, không phải tên chính thức của tài liệu | fig-tls | S1, S2, S4, S7 | verified |
| 9 | Termination ở LB gom chứng chỉ về một nơi (chứng chỉ gắn vào listener) — suy luận hợp lý từ cách cấu hình | ex-cert | S1 | verified (định tính; phép tính xác suất là giả định minh hoạ) |
| 10 | Bắt tay TLS là phần tốn CPU nhất của HTTPS (nginx); tổng chi phí với phần cứng hiện nay thường không lớn (Google 2010: dưới 1% CPU, số tự báo cáo, cũ) — nội dung nêu như lợi ích phụ | đoạn sau ex-cert | S4, S11 | verified (đã làm nhẹ) |
| 11 | Sau LB L7, server thấy nguồn kết nối là LB; khôi phục IP bằng `X-Forwarded-For` (HAProxy `forwardfor`, nginx `$proxy_add_x_forwarded_for`, ALB tự nối thêm) | ex-ip | S1, S4, S5 | verified |
| 12 | Khách có thể gửi `X-Forwarded-For` giả; ALB/HAProxy nối thêm IP khách vào cuối nên chỉ tin entry do LB của mình thêm (thường entry cuối); RFC 7239 §8.1 nói giá trị loại này không thể tin | ex-ip, cp-ip | S1, S5, S8 | verified |
| 13 | PROXY protocol chèn tiêu đề (v1 văn bản, v2 nhị phân) ở đầu mỗi kết nối; phía nhận phải cấu hình chờ nó, nếu không thường lỗi (AWS: ví dụ health check trả HTTP 400). Dùng được cả ở L7 | ex-ip | S2, S6 | verified (nội dung đã sửa) |
| 14 | Nginx, HAProxy, Envoy và AWS ELB có chế độ L4 và/hoặc L7 | — | S1, S2, S4, S5, S7 | verified |
| 15 | Hai lớp có thể xếp chồng; ví dụ AWS cho đăng ký ALB làm đích của NLB để có IP tĩnh L4 cùng định tuyến L7. Nội dung đã bỏ ý "L4 chịu số kết nối rất lớn rồi chia cho đội L7" vì không có nguồn | decision | S12 | verified (sau khi sửa) |
| 16 | `203.0.113.7` và `198.51.100.10` thuộc dải dành riêng cho tài liệu | ex-route | S9 | verified |
| 17 | Khoá riêng bị lộ cho phép giả mạo site; đọc được traffic của kết nối mới nếu chen vào đường đi (suy luận man-in-the-middle); với TLS 1.3 khoá lộ không tự giải mã traffic cũ (forward secrecy) | failure | S10 | verified (phần suy luận đã gắn nhãn "nếu") |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số trong bài là **giả định minh hoạ**, không phải số đo, và được gắn nhãn "giả định" ngay trong nội dung: 900 request/giây; 3 server, mỗi server tối đa 500 request/giây; gateway đối tác 600 request/giây trên một kết nối; 300 người dùng web mỗi người 1 request/giây; 20 server với xác suất sót 1% mỗi nơi; giới hạn 100 request/phút/IP. Ví dụ ex-unit giả định LB chia luân phiên theo kết nối cho dễ tính (LB thật có thể dùng thuật toán khác; kết luận "một kết nối dính một server" vẫn đúng — đã ghi trong nội dung).

Các kết quả tính là số học từ giả định (đã kiểm tay):
- ex-unit, L4: Server 1 = 600 + 100 = 700 (140% của 500); Server 2, 3 = 100; L7: 900 / 3 = 300 mỗi server (60%).
- cp-unit: 800 + 100 = 900 (180%); (800 + 300) / 3 = 366,7 ≈ 367 (73%).
- ex-cert: 1 − 0,99²⁰ = 1 − 0,8179 ≈ 0,182 → 18%; 1/20 × 900 = 45 request/giây; 1/3 × 900 = 300 request/giây.
- ex-ip: mỗi server nhận 900 / 3 = 300 request/giây; 100 / 300 ≈ 0,33 giây.

## Câu hỏi còn mở

- Ví dụ viết lại đường dẫn (nginx `proxy_pass` với URI, HAProxy `http-request set-path`) có thể thêm lại nếu mở tài liệu tương ứng; hiện đã bỏ khỏi nội dung.
- Có cần nói rõ hơn về LB "DSR" (direct server return) khi nói LB L4 giữ IP nguồn? Hiện nội dung chỉ nói "tuỳ cách LB hoạt động".
