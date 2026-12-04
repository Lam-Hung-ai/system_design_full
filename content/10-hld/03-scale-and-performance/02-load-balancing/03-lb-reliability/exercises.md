---
lesson: hld/scale-and-performance/load-balancing/lb-reliability
---

# Bài tập — Cân bằng tải đáng tin cậy: health check, HA và đa vùng

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Health check có chu kỳ 5 giây, timeout 2 giây, unhealthy threshold 3. Thời gian phát hiện tối đa là bao nhiêu?
- A. 5 giây · B. 15 giây · **C. 17 giây** · D. 30 giây

> Đáp án C: 5 × 3 + 2 = 17. B bỏ quên timeout của lần thăm dò cuối.

**Câu 2** (Mục tiêu 2) — Điều gì làm health check sâu (kiểm tra cả database) nguy hiểm?
- A. Nó chậm hơn · B. Nó tốn băng thông · **C. Khi database chậm, mọi server cùng fail và LB gỡ cả cụm** · D. Nó không bắt được server treo

> Đáp án C. A, B đúng một phần nhưng không phải lý do chính; D sai (nó bắt được server treo).

**Câu 3** (Mục tiêu 3) — Thứ tự đúng khi rút một server có chủ ý để triển khai?
- A. Tắt server rồi gỡ khỏi LB · **B. Gỡ khỏi LB (draining), chờ request dở xong, rồi tắt** · C. Chờ health check tự gỡ · D. Khởi động lại ngay

> Đáp án B. A và C để LB gửi request tới server đã tắt cho đến khi health check kịp phát hiện.

**Câu 4** (Mục tiêu 4) — Active-passive có rủi ro riêng nào mà active-active thường không có?
> Đáp án: **split-brain** — khi heartbeat đứt do mạng, cả hai nút cùng nhận VIP. (Active-active có rủi ro khác: lớp phân phối phía trên và trạng thái không chia sẻ.)

**Câu 5** (Mục tiêu 5) — DNS-based GSLB với TTL 60 giây, phát hiện vùng chết sau 20 giây. Thời gian tối đa (resolver tuân thủ TTL) khách còn bị gửi vào vùng chết?
> Đáp án: 20 + 60 = **80 giây**. Thực tế có thể lâu hơn nếu resolver giữ quá TTL.

## Thảo luận / tình huống

**Tình huống:** Hệ thống của bạn có hai vùng, mỗi vùng đang chạy ở 65% sức chứa, có global LB bằng DNS với TTL 60 giây. Một sự cố mạng làm vùng A mất hoàn toàn. Global LB làm đúng việc: sau khoảng 75 giây phần lớn khách đã sang vùng B. Nhưng vùng B ngay sau đó trả lỗi hàng loạt. Giải thích vì sao và đề xuất ba hướng khắc phục.

*Gợi ý cho người giảng:* vùng B từ 65% phải nhận cả tải của A: khoảng 130% sức chứa → quá tải; để chịu mất một trong hai vùng, mỗi vùng chỉ nên ≤ 50%. Ba hướng: (1) tăng dung lượng dự phòng (auto scaling vùng B khi nhận tải, nhưng cần thời gian khởi động); (2) suy giảm có chủ ý (tắt tính năng phụ, trả nội dung cache) — liên hệ bài `failover-and-regions`; (3) giới hạn tốc độ/load shedding ở vùng B để một phần khách vẫn được phục vụ tốt thay vì tất cả đều lỗi. Cảnh báo thêm: dữ liệu vùng A có ở vùng B chưa (sao chép dữ liệu).

## Thực hành

Hệ thống có 5 server, tổng tải 1.000 request/giây chia đều, health check chu kỳ 4 giây, timeout 2 giây, unhealthy threshold 3, healthy threshold 5.

1. Tính thời gian phát hiện tối đa và số request lỗi khi một server treo. So sánh với gỡ thủ công sau 10 phút.
2. Tính thời gian để một server hồi phục được nhận lại. Vì sao nên để healthy threshold lớn hơn unhealthy threshold?
3. Triển khai bản mới lần lượt từng server, mỗi request trung bình 0,5 giây. Tính số request đang dở trên mỗi server, và so sánh số lỗi mỗi lần khi (a) tắt thẳng, (b) draining. Cả đợt 5 server khác nhau bao nhiêu?
4. LB hiện là một máy duy nhất 99,9%. Tính downtime một năm. Nếu thêm LB thứ hai độc lập, ước lượng lý tưởng; nêu hai lý do con số thực tế tệ hơn.
5. Health check của bạn kiểm tra cả database. Nêu kịch bản gỡ cả cụm và hai cách sửa.

*Tiêu chí tự chấm:* (1) 4 × 3 + 2 = **14 giây**; mỗi server nhận 1.000 / 5 = 200 request/giây nên lỗi ≈ 200 × 14 = **2.800**; gỡ thủ công 10 phút = 600 giây → 200 × 600 = **120.000** (hơn 40 lần); (2) 4 × 5 = **20 giây**; nhận lại chậm hơn gỡ để tránh flapping khi server chập chờn; (3) đang dở = 200 × 0,5 = **100** request; (a) tắt thẳng: 100 bị cắt + 200 × 14 = 2.800 gửi tới server đã tắt ≈ **2.900** mỗi lần, cả đợt **14.500**; (b) draining ≈ 0; chênh khoảng 14.500 request lỗi; (4) 0,001 × 8.760 = **8,76 giờ/năm**; hai LB độc lập: 10⁻⁶ × 8.760 giờ ≈ **32 giây/năm** (lý tưởng); thực tế tệ hơn vì hỏng tương quan (cùng cấu hình, cùng rack) và failover mất vài giây; còn lỗi cấu hình chung; (5) database chậm → mọi server fail health check → LB gỡ cả cụm → 100% lỗi; sửa: health check nông để quyết định gỡ, kiểm tra phụ thuộc tách riêng để cảnh báo; fail-open khi tỉ lệ server khoẻ thấp; gỡ nhanh nhận chậm.
