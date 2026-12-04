---
lesson: hld/scale-and-performance/load-balancing/lb-layers
---

# Bài tập — Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Với HTTPS chưa giải mã, LB Layer 4 thấy được thông tin nào?
- A. Đường dẫn URL · **B. Địa chỉ IP và cổng** · C. Cookie · D. Mã trạng thái phản hồi

> Đáp án B. A, C, D nằm trong phần HTTP đã bị mã hoá; chỉ LB Layer 7 sau khi giải mã mới đọc được.

**Câu 2** (Mục tiêu 2) — LB Layer 4 chia luân phiên theo kết nối. Một kết nối HTTP/2 duy nhất mang 1.000 request/giây rơi vào Server 1. Điều gì đúng?
- A. Request được chia đều cho mọi server · **B. Cả 1.000 request/giây đều tới Server 1** · C. LB tự mở thêm kết nối · D. Server 1 từ chối kết nối

> Đáp án B: quyết định chọn server được đưa ra một lần khi kết nối mở.

**Câu 3** (Mục tiêu 4) — Kiểu TLS nào vừa cho LB đọc được HTTP, vừa không để chữ thường nào chạy trong mạng nội bộ?
- A. Passthrough · B. Termination · **C. Re-encryption** · D. Không có kiểu nào

> Đáp án C. Passthrough thì LB không đọc được; termination thì đoạn sau LB là chữ thường.

**Câu 4** (Mục tiêu 5) — Vì sao ứng dụng chỉ nên tin phần `X-Forwarded-For` do LB của mình thêm vào?
> Gợi ý: khách có thể tự gửi header này với giá trị giả để lách giới hạn theo IP.

**Câu 5** (Mục tiêu 3) — Cụm database MySQL cần cân bằng các kết nối đọc. Chọn L4 hay L7 và vì sao?
> Gợi ý: giao thức MySQL không phải HTTP nên LB L7 kiểu HTTP không hiểu; LB L4 chuyển tiếp luồng TCP.

## Thảo luận / tình huống

**Tình huống:** Đội của bạn chuyển từ 20 server tự giữ chứng chỉ sang một LB Layer 7 kết thúc TLS. Ba tuần sau, chứng chỉ ở LB hết hạn vì job gia hạn tự động lỗi âm thầm, và toàn bộ site báo lỗi chứng chỉ trong 40 phút. Hãy giải thích vì sao thiết kế mới vừa giảm rủi ro vừa tạo ra một rủi ro mới, và bạn sẽ bổ sung gì.

*Gợi ý cho người giảng:* trước đó mỗi server là một điểm sót riêng (rủi ro phân tán, xác suất sót cao nhưng mỗi lần ảnh hưởng nhỏ); nay một nơi duy nhất (xác suất sót thấp nhưng ảnh hưởng toàn bộ). Bổ sung: cảnh báo hết hạn sớm (30/14/7 ngày), giám sát job gia hạn, kiểm tra chứng chỉ từ bên ngoài, quy trình thủ công dự phòng, và (liên hệ bài `lb-reliability`) nhiều nút LB.

## Thực hành

Cho hệ thống: 4 server, mỗi server chịu tối đa 800 request/giây. Có hai kết nối HTTP/2 từ hai đối tác, mỗi kết nối 900 request/giây; ngoài ra có 400 người dùng web, mỗi người một kết nối, 1 request/giây. LB chia luân phiên.

1. Tính tải mỗi server nếu LB là Layer 4 (giả sử hai kết nối đối tác lần lượt rơi vào Server 1 và Server 2, các kết nối web chia luân phiên bắt đầu từ Server 3), và tải cao nhất so với 800.
2. Tính tải mỗi server nếu LB là Layer 7 chia theo request.
3. Server nào quá tải ở L4? Thêm server thứ 5 có giúp L4 không? Giải thích.
4. Hệ thống phải cho phép định tuyến `/admin/*` sang một cụm riêng và chặn theo header. Chọn tầng nào, TLS kiểu nào, và nêu hai rủi ro bạn chấp nhận.

*Tiêu chí tự chấm:* (a) 400 kết nối web chia cho 4 server = 100 mỗi server; Server 1 = 900 + 100 = 1.000 (125% của 800), Server 2 = 1.000, Server 3 = 100, Server 4 = 100; tổng tải 2.200 request/giây trên sức chứa 3.200; (b) L7: (1.800 + 400) / 4 = 550 mỗi server (khoảng 69%); (c) Server 1 và 2 quá tải ở L4; thêm server thứ 5 không giúp vì mỗi kết nối đối tác vẫn dính một server; (d) L7 + termination (hoặc re-encryption nếu có yêu cầu tuân thủ); rủi ro: LB giữ khoá, LB tốn CPU và là điểm hỏng chung.
