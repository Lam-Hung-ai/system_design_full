---
lesson: hld/scale-and-performance/caching/cache-failure-modes
---

# Bài tập — Khi cache gây sự cố: stampede, penetration, avalanche

> Mỗi bài tập gắn với một mục tiêu học tập trong `README.md`. Mục tiêu: 1 phân biệt kiểu sự cố; 2 tính tải; 3 chọn cơ chế chặn và nêu giá; 4 chỉ ra cách cơ chế bảo vệ hỏng; 5 lập kế hoạch cache rỗng.

## Câu hỏi nhanh (kiểm tra cuối bài)

**Câu 1** (Mục tiêu 1) — Nhiều truy vấn `WHERE id = 42` giống hệt nhau xuất hiện cùng lúc ngay sau khi key `product:42` hết hạn; các key khác bình thường. Đây là kiểu sự cố nào?
- A. Avalanche · B. **Stampede** · C. Penetration · D. Hot key

> Đáp án B: một key, nhiều truy vấn giống hệt. A cần *nhiều* key; C cần key *không tồn tại*; D là một node nghẽn trong khi hit ratio vẫn cao.

**Câu 2** (Mục tiêu 3) — Cách nào chặn **avalanche do nhiều key cùng TTL**?
- A. Single-flight · B. **TTL cộng jitter** · C. Negative caching · D. L1 cục bộ

> Đáp án B. A chặn stampede của *một* key; C chặn penetration; D giảm tải key nóng — không rải điểm hết hạn.

**Câu 3** (Mục tiêu 2) — Hit ratio 90%, 10.000 lượt/giây, database chịu 2.000/giây. Hit ratio tụt xuống 70%. Tải xuống database là bao nhiêu, có vượt ngưỡng không?

> Đáp án: `10.000 × 30% = 3.000/giây`, vượt ngưỡng 1,5 lần (ở 90% là 1.000/giây).

**Câu 4** (Mục tiêu 4) — Nêu hai cách negative caching có thể gây hại.

> Gợi ý: (1) TTL dài che bản ghi vừa được tạo; (2) lưu nhầm lỗi tạm thời (timeout) thành "không có" nên sản phẩm có thật thành "không tìm thấy". Cách sửa: TTL âm ngắn, chỉ lưu "không có" thật, xoá key âm khi tạo bản ghi.

**Câu 5** (Mục tiêu 5) — Vì sao warming phải *giới hạn tốc độ* nạp và đặt TTL có jitter?

> Gợi ý: nạp quá nhanh tự biến thành đợt sóng truy vấn lên database; TTL cố định làm các key vừa nạp lại hết hạn đồng loạt (chính là sự cố mở đầu).

**Câu 6** (Mục tiêu 1) — Một node Redis ở 95% CPU, các node khác 20%, hit ratio 99%. Thêm 4 node mới có giúp không? Vì sao?

> Đáp án: không (hoặc gần như không): key nóng vẫn nằm trên đúng một node. Cần L1 cho key nóng hoặc nhân bản key (đảm bảo các bản nằm trên node khác nhau).

## Thảo luận / tình huống

**Tình huống 1:** Sau sự cố flash sale, trưởng nhóm đề nghị "tăng TTL lên 24 giờ cho mọi key sản phẩm và thêm 3 replica database". Bạn đồng ý đến đâu? Đề xuất kế hoạch thay thế, nêu rõ dữ liệu nào chịu cũ bao lâu.

*Gợi ý cho người giảng:* TTL dài chỉ dời hết hạn đồng loạt và làm giá/tồn kho cũ lâu; replica tốn tiền cho vài giây mỗi ngày. Hướng đúng: jitter trong giới hạn độ cũ cho phép, single-flight (nhớ cần *cả hai* lớp, xem thực hành 5), warming có kiểm soát tốc độ, nhiều node và nhân bản cache, giới hạn tải cho database. Phân loại dữ liệu: ảnh/mô tả chịu cũ lâu; giá lúc thanh toán và tồn kho thì đọc thẳng database.

**Tình huống 2:** Sau failover, hit ratio của Redis mới tăng từ 2% lên 95% trong 3 phút và database sập ở phút đầu. Đội A đề nghị "bật warming". Đội B đề nghị "mở dần lưu lượng". Cần cả hai không? Warming có làm hết việc không (còn key nào ngoài danh sách)?

*Gợi ý cho người giảng:* warming phủ phần nóng; key ngoài danh sách ấm dần qua miss, cần single-flight và giới hạn tải bảo vệ; mở dần lưu lượng (10% → 50% → 100% theo hit ratio) giới hạn tải lên database trong lúc cache ấm dần. Hai việc bổ sung nhau.

## Thực hành

Giả định: 10.000 lượt/giây; một key `product:7` nhận 800 lượt/giây; truy vấn nạp key mất 400 ms; ứng dụng chạy trên 10 server; database chịu 2.000/giây. Hãy:

1. Tính số truy vấn xuống database khi `product:7` hết hạn ở ba cấu hình: không gom; single-flight trong từng server; single-flight toàn hệ thống.
2. Tính độ dài khoảng key rỗng và số request phải chờ trong cấu hình thứ ba, giả sử họ chờ cho tới khi người tải xong.
3. Nêu một cách hỏng của cấu hình thứ ba và một cách giảm thiểu.
4. 50.000 key nạp đều trong 20 giây, TTL 300 s, không jitter: tính số key hết hạn mỗi giây ở đỉnh; rồi với jitter 0–20%, tính xấp xỉ đỉnh mới bằng `số_key / max(khoảng_nạp, TTL × jitter)`.
5. (Nối với sự cố mở đầu) Flash sale có 3.000 sản phẩm nạp trong 2 giây, TTL 300 s, 10.000 lượt/giây (mỗi key trung bình `10.000 / 3.000 ≈ 3,3` lượt/giây), nền 100 truy vấn/giây, nạp lại bình thường mất 20 ms, database chịu 2.000/giây. Tính tải xuống database lúc key hết hạn ở các cấu hình: chỉ single-flight toàn hệ thống; chỉ jitter 0–20%; cả hai. Cái nào vượt ngưỡng?
6. Cache 4 node, mỗi node chịu 5.000 lượt/giây; một key nóng 8.000 lượt/giây; mỗi node còn 500 lượt nền. Bạn nhân bản key thành 4 bản bằng hậu tố (`#0`…`#3`), mỗi bản 2.000 lượt/giây. Tính tải node tệ nhất nếu 4 bản rơi vào node khác nhau, và nếu hash tự nhiên đặt chúng ngẫu nhiên: xác suất node nào đó giữ từ 3 bản là bao nhiêu, khi đó có quá tải không?

*Đáp án tham khảo:*
1. `800 × 0,4 = 320` truy vấn; 10; 1.
2. 0,4 giây; khoảng 320 request chờ (cùng 0,4 s).
3. Người giữ khoá chết hoặc chậm thì cả nhóm chờ rồi timeout → khoá có TTL, giới hạn thời gian chờ, hoặc trả giá trị cũ; thêm: TTL khoá ngắn hơn thời gian tải thì hai người cùng tải.
4. `50.000 / 20 = 2.500/giây`; với jitter 60 s (20% × 300): `50.000 / max(20, 60) ≈ 833/giây` (mô phỏng ngẫu nhiên cho khoảng 890; công thức cho mức bằng phẳng của phân bố). Lưu ý `50.000 / (20 + 60) = 625` là cách tính **sai**.
5. Chỉ single-flight: `3.000 + 100 = 3.100`, **vượt**. Chỉ jitter: 3.000 key rải trong 60 s ≈ 50 key/giây, mỗi key kéo thêm `3,3 × 0,02 ≈ 0,07` request: `50 × 1,07 + 100 ≈ 153`, ổn (nhưng khi database chậm lại lộ stampede). Cả hai: `50 + 100 = 150`, dư dả.
6. Khác node: `2.000 + 500 = 2.500` (50%). Ngẫu nhiên: xác suất 4 bản ở 4 node khác nhau `4!/4⁴ ≈ 9,4%`; node tệ nhất giữ đúng 2 bản với xác suất ~70,3% (`2 × 2.000 + 500 = 4.500`, sát trần); giữ 3 bản ~18,75% và 4 bản ~1,6% (`≥ 6.500`) — tổng ~20,3% quá tải. Kỳ vọng số bản trên node tệ nhất ≈ 2,125 (≈ 4.750). Nên ép các bản vào node khác nhau, không để hash tự nhiên.

*Tiêu chí tự chấm:* (a) phép tính có đơn vị và ghi rõ giả định; (b) nhận ra single-flight trong tiến trình chỉ giảm tới số server; (c) nêu được cả cách hỏng lẫn cách giảm thiểu của cơ chế bảo vệ; (d) ở câu 4 nhận ra kết quả là số *key* hết hạn, không phải số truy vấn; (e) ở câu 5 nhận ra không lớp phòng thủ nào đủ một mình; (f) ở câu 6 nhận ra nhân bản chỉ hiệu quả khi các bản nằm trên node khác nhau.
