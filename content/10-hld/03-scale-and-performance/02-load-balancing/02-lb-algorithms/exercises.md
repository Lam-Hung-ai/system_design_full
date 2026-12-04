---
lesson: hld/scale-and-performance/load-balancing/lb-algorithms
---

# Bài tập — Chọn server nào: các thuật toán cân bằng tải

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Cơ chế nào **không** đo gì về server và chỉ dùng thứ tự hoặc trọng số đặt tay?
- **A. Weighted Round Robin** · B. Least Connections · C. Least Response Time · D. Sticky Session theo cookie

> Đáp án A. B đếm kết nối, C đo thời gian phản hồi, D dùng theo danh tính khách (cookie).

**Câu 2** (Mục tiêu 2) — Với Round Robin trên 3 server, cứ 3 request thì có 1 request nặng, và chu kỳ trùng với 3 server. Điều gì xảy ra?
- A. Tải đều vì số request đều · **B. Một server nhận toàn bộ request nặng** · C. LB tự phát hiện và đổi thuật toán · D. Request nặng bị từ chối

> Đáp án B: Round Robin đếm request, không đo công việc nên chu kỳ trùng làm request nặng dồn vào cùng server.

**Câu 3** (Mục tiêu 4) — Server mới thêm vào có 0 kết nối. Với Least Connections, điều gì có khả năng xảy ra ngay sau đó?
- A. Server mới không nhận gì · **B. Server mới nhận gần như toàn bộ kết nối mới cho đến khi số kết nối của nó bằng các server khác** · C. Các server cũ bị gỡ · D. Không có gì thay đổi

> Đáp án B. Cách giảm: slow start.

**Câu 4** (Mục tiêu 4) — Dùng IP Hash `hash(IP) mod N`, đang có 4 server rồi thêm server thứ 5. Khoảng bao nhiêu phần trăm khách bị chuyển sang server khác?
> Đáp án: 4/5 = **80%**. Chỉ khoảng 1/5 (h mod 20 ∈ {0, 1, 2, 3}) giữ nguyên chỗ.

**Câu 5** (Mục tiêu 5) — Vì sao ghim bằng cookie cần LB Layer 7, còn IP Hash thì không?
> Gợi ý: để đọc cookie, LB phải đọc được nội dung HTTP (và giải mã TLS); IP Hash chỉ cần địa chỉ IP, có ở Layer 4.

## Thảo luận / tình huống

**Tình huống:** Đội của bạn dùng Least Response Time. Một đêm, một server bị lỗi cấu hình và trả `500` sau 3 ms. Giám sát cho thấy tỉ lệ lỗi toàn hệ thống tăng từ 0,1% lên 30% trong khi mọi server khác vẫn bình thường. Hãy giải thích vì sao, và đề xuất ba lớp phòng thủ khác nhau.

*Gợi ý cho người giảng:* server lỗi có thời gian phản hồi thấp nhất và ít kết nối mở nhất nên được ưu tiên liên tục. Ba lớp: (1) tính lỗi như phản hồi chậm hoặc outlier detection loại server có tỉ lệ lỗi cao; (2) health check mức ứng dụng để gỡ khỏi danh sách (bài `lb-reliability`); (3) giới hạn tỉ lệ traffic tối đa một server được nhận hoặc đổi sang thuật toán không dễ bị đánh lừa (Least Connections kèm health check); cộng cảnh báo khi tỉ lệ lỗi của riêng một server vượt ngưỡng.

## Thực hành

Một hệ thống có 4 server với sức chứa 100, 100, 200, 200 request/giây (tổng 600) và tải 480 request/giây.

1. Tính tải và mức sử dụng mỗi server với Round Robin. Server nào quá tải?
2. Tính với Weighted Round Robin trọng số 1 : 1 : 2 : 2.
3. Chạy tay Round Robin và Least Connections cho chuỗi sáu request sau trên ba server A, B, C (hoà thì chọn server đứng trước; request kết thúc đúng lúc request kế đến thì tính là xong): r1 lúc 0 s dài 8 s; r2 lúc 1 s dài 1 s; r3 lúc 2 s dài 1 s; r4 lúc 3 s dài 8 s; r5 lúc 4 s dài 1 s; r6 lúc 5 s dài 1 s. Tính tổng công việc mỗi server (Round Robin bắt đầu từ A).
4. Một đội muốn dùng IP Hash để "giữ session". Nêu ba lý do vì sao có thể thất bại và cách thay thế.

*Tiêu chí tự chấm:* (a) Round Robin: 480/4 = 120 mỗi server: hai máy 100 req/s ở **120%** (quá tải), hai máy 200 req/s ở 60%; (b) Weighted: tổng trọng số 6, mỗi đơn vị 480/6 = 80 → 80/80/160/160 → **80%** mỗi server; (c) Round Robin: r1→A, r2→B, r3→C, r4→A, r5→B, r6→C; công việc A = 8+8 = **16 s**, B = 1+1 = 2 s, C = 1+1 = 2 s. Least Connections: r1→A; r2→B; r3→B (B đã xong r2 lúc 2 s; hoà B, C chọn B); r4 lúc 3 s: A có 1 (r1 đến 8 s), B đã xong r3 (0), C có 0 → hoà B, C chọn B; B nhận r4 (đến 11 s); r5 lúc 4 s: A 1, B 1, C 0 → C; r6 lúc 5 s: r5 đã xong → C 0, A 1, B 1 → C. Công việc A = **8 s**, B = 1+1+8 = **10 s**, C = 1+1 = **2 s**. Nhận xét: Least Connections đưa hai request nặng về hai server khác nhau (A và B) thay vì cùng A; (d) nhiều người chung IP (NAT) gây lệch; người dùng đổi IP (Wi-Fi sang 4G) mất phiên; đổi số server chuyển N/(N+1) khách; thay thế: cookie ghim (L7) và tốt hơn là đưa session ra ngoài.
