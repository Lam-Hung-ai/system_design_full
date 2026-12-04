---
type: lesson
id: hld/scale-and-performance/rate-limiting/retry-discipline
title: "Phía client: retry thế nào để không gây retry storm"
module: hld/scale-and-performance/rate-limiting
kind: concept
status: drafted
duration_min: 30
roadmap_no: null
question: "Khi request bị từ chối hoặc lỗi tạm thời, client nên chờ bao lâu rồi thử lại, và làm sao để hàng nghìn client thử lại không biến thành một đợt tấn công thứ hai lên server vừa gượng dậy?"
prerequisites:
  - "hld/scale-and-performance/rate-limiting/limiter-in-practice"
covers:
  - "Exponential Backoff"
  - "Jitter"
  - "Retry Storm & Thundering Herd"
focus: []
---

# Phía client: retry thế nào để không gây retry storm

<!-- BRIEF của bài: đã viết thật, CHƯA review và CHƯA kiểm chứng nguồn (xem research.md). Số liệu mô phỏng: assets/retry-sim.py. -->

## Người học và điểm xuất phát

Developer đã biết server có thể từ chối bằng 429/503 và trả `Retry-After` (bài `limiter-in-practice`). Giờ họ đứng ở phía *client*: nhận một lỗi thì làm gì? Hầu hết đã viết vòng `for` thử lại vài lần, và nhiều thư viện HTTP có sẵn retry. Điều họ còn thiếu: khi *rất nhiều* client cùng thử lại, mỗi client "lịch sự" riêng lẻ vẫn có thể cộng lại thành một đợt tấn công. Người đã từng thấy hệ thống "không dậy nổi" sau sự cố, hoặc một đợt cron lúc 00:00 làm sập server, có thể chưa gọi tên được nguyên nhân.

## Bối cảnh và tình huống mở đầu

Một API được 10.000 app di động gọi (giả định). Lúc 12:00:00 server khởi động lại và ngừng phục vụ 20 giây; mọi kết nối đứt cùng một khoảnh khắc. Mỗi app được lập trình "lỗi thì thử lại sau 1 giây". Server hồi phục lúc 12:00:20 với sức chứa 1.000 request/giây. Nhưng cả 10.000 app đang thử lại đồng bộ mỗi giây một lần: giây đầu tiên server nhận 10.000 request, gấp 10 lần sức chứa. Phần bị từ chối thử lại giây sau, và cứ thế. Server vừa dậy đã bị dìm.

## Vấn đề

Bốn cách ngây thơ, mỗi cách hỏng một kiểu: (1) không thử lại — một lỗi chớp nhoáng trở thành lỗi người dùng (mong manh); (2) thử lại ngay lập tức, không giới hạn — mỗi client nhân tải lên hàng chục lần (khuếch đại); (3) thử lại sau khoảng cố định 1 giây — tải thấp hơn nhưng đồng bộ: mọi client cùng thử một lúc (sóng); (4) backoff mũ nhưng không ngẫu nhiên — sóng thưa hơn nhưng vẫn nguyên khối 10.000 request cùng lúc. Câu hỏi thật sự: **chờ bao lâu, và làm sao để các client không thử lại cùng một khoảnh khắc?**

## Trực giác

Một tổng đài chăm sóc khách hàng bận đường dây. Nếu mọi người bấm gọi lại ngay, đường dây không bao giờ thông. Nếu cả nhóm hẹn "gọi lại đúng 9:00" thì đúng 9:00 lại nghẽn. Cách tốt: mỗi người chờ lâu hơn sau mỗi lần không gọi được (lần đầu vài giây, rồi chục giây, rồi vài phút) **và** chọn khoảng chờ ngẫu nhiên của riêng mình để không ai trùng giờ với ai. **Chỗ phép ví dụ sai:** tín hiệu bận của tổng đài gần như không tốn gì của tổng đài, còn mỗi request thử lại đều tốn tài nguyên server (nhận kết nối, xác thực, đọc request); và app tự thử lại chứ không phải người bấm lại, nên số lượt thử có thể nhiều hơn rất nhiều.

## Mục tiêu học tập

Sau bài này, học viên có thể:

1. Tính lịch chờ của exponential backoff có cap và tổng thời gian chờ sau n lần thử.
2. Giải thích bằng số vì sao backoff không jitter vẫn đồng bộ, và jitter làm gì để giải quyết.
3. Tính mức khuếch đại tải khi retry ở nhiều tầng (k^n) và đề xuất cách chặn (retry một tầng, retry budget).
4. Phân biệt thundering herd và retry storm; sửa một thundering herd bằng jitter ở lịch chạy.
5. Phân loại lỗi nào nên retry, thao tác nào an toàn để retry, và viết quy tắc retry đúng (idempotent, `Retry-After`, deadline).

## Phạm vi

- **Trong bài:** exponential backoff, jitter, retry storm (khuếch đại nhiều tầng, retry budget), thundering herd, quy tắc retry cho client.
- **Ngoài bài (và học ở đâu):** server từ chối thế nào và `Retry-After` → bài `limiter-in-practice`; server bỏ request khi quá tải → bài `overload-protection`; idempotency key, circuit breaker, saga → module `hld/architecture-and-integration/distributed-patterns`; cache stampede (herd ở cache) → bài `cache-failure-modes`; timeout và deadline lan truyền giữa service → module `hld/architecture-and-integration/architecture-styles`.

## Thuật ngữ mới (theo thứ tự xuất hiện)

Lỗi tạm thời (transient failure) · retry · idempotent · exponential backoff · jitter · retry storm · thundering herd · retry budget.

## Thông điệp cốt lõi

Thử lại là *công cụ phục hồi* nhưng cũng là *nguồn tải*. Chờ tăng theo cấp số nhân (**exponential backoff**) làm tải giảm khi lỗi kéo dài; thêm **jitter** (ngẫu nhiên) để các client không thử lại cùng khoảnh khắc; chặn khuếch đại bằng **retry một tầng** và **retry budget**; và chỉ thử lại lỗi tạm thời, thao tác idempotent, tôn trọng `Retry-After`.

## Design-thinking checklist

| Câu hỏi | Trả lời |
|---------|---------|
| Tại sao cần nó? | Lỗi tạm thời là bình thường trong hệ phân tán; thử lại biến chúng thành thành công. Nhưng thử lại thiếu kỷ luật biến sự cố nhỏ thành sự cố lớn và giữ hệ thống không hồi phục được. |
| Khi nào dùng — và khi nào không? | Retry với backoff + jitter cho lỗi tạm thời (timeout, 503, 429, ngắt kết nối) của thao tác idempotent. **Không** retry lỗi do request sai (400, 401, 403, 404, 422), thao tác không idempotent không có idempotency key, hoặc khi đã hết deadline. |
| Nếu nó hỏng thì sao? | Retry storm khuếch đại tải k^n qua n tầng; client cũ không jitter thử lại đồng bộ; retry che giấu suy giảm (thấy "thành công" nhưng chậm); retry thao tác không idempotent làm trùng giao dịch. |
| Đánh đổi là gì? | Độ tin cậy người dùng thấy ↔ tải thêm lên server ↔ độ trễ (backoff chờ lâu hơn, đuôi dài hơn khi có jitter). |

## Hiểu lầm thường gặp

- **"Retry luôn làm hệ thống đáng tin hơn."** Dễ tin vì với lỗi độc lập, thử lại giảm xác suất lỗi theo luỹ thừa. Nhưng khi lỗi do quá tải thì retry *làm lỗi nhiều hơn*.
- **"Exponential backoff là đủ."** Backoff làm sóng thưa hơn chứ không làm chúng tan: nếu mọi client bắt đầu cùng lúc thì vẫn thử lại đúng cùng các mốc 1, 3, 7, 15 giây.
- **"Jitter là ngẫu nhiên nên khó đoán, không dùng được trong sản xuất."** Thực tế jitter là cách làm *giảm* khó đoán ở tổng thể: tải thành mịn, dự đoán được.
- **"Chỉ cần thêm chút ngẫu nhiên là đủ."** Dễ tin vì jitter hay được nhắc như phép màu. Nhưng khoảng ngẫu nhiên hẹp (±50% quanh 1 giây) vẫn dồn 10.000 client vào cùng một giây; cần khoảng đủ rộng, như full jitter trên khoảng chờ tăng dần.
- **"Thundering herd và retry storm là một."** Herd: nhiều bên hành động cùng khoảnh khắc vì cùng một sự kiện. Storm: vòng phản hồi (lỗi → retry → thêm tải → thêm lỗi). Herd có thể châm ngòi storm.

## Ví dụ xuyên suốt

10.000 app di động và server khởi động lại (tình huống mở đầu), so sánh bốn chiến lược bằng mô phỏng: khoảng cố định 1 giây, cố định kèm lệch ±50%, backoff mũ không jitter, backoff mũ với full jitter; thêm một chuỗi gọi ba tầng khuếch đại 27 lần và một đợt đồng bộ lúc 00:00.

## Kế hoạch trực quan

1. **Bảng lịch backoff** (0,1 → 10 giây, tổng chờ 22,7 giây) làm điểm vào.
2. **Bảng kết quả mô phỏng bốn chiến lược** (đỉnh request/giây, tổng lần thử, thời điểm hoàn tất): hình quan trọng nhất của bài.
3. **Sơ đồ vòng phản hồi** của retry storm và **sơ đồ khuếch đại 1 → 3 → 9 → 27**.
4. **Ví dụ chạy tay:** lịch chờ, thời điểm các sóng (1, 3, 7, 15, 31), thundering herd 10.000 → 11 request/giây khi thêm độ lệch ngẫu nhiên 15 phút.
5. **Pseudo-code retry đúng** và **bảng quyết định** lỗi nào retry.
6. **Tương tác (tuỳ chọn):** chọn chiến lược retry, số client, sức chứa → xem biểu đồ request/giây theo thời gian.
