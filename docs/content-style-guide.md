# Hướng dẫn viết nội dung cho dễ hiểu

Mục tiêu: học viên **hiểu vì sao** và biết **khi nào**, không chỉ biết **là gì**. Tài liệu này nói *cách viết*; định dạng khối ở `content-format.md`.

## 1. Thứ tự giải thích

Mọi bài (trừ vài ngoại lệ có chủ ý) đi theo trục này:

**Tình huống → nỗi đau → trực giác → thuật ngữ → cơ chế → ví dụ có số → đánh đổi → hỏng thì sao → cách chọn → kiểm tra.**

Lý do: người ta nhớ khái niệm gắn với vấn đề họ đã *cảm thấy*. Bắt đầu bằng định nghĩa thì học viên chưa biết vì sao phải quan tâm. Quy tắc cứng: **không mở bài bằng định nghĩa**; tên khái niệm xuất hiện *sau* khi nỗi đau đã rõ.

## 2. Bối cảnh và vấn đề

**Tình huống (`scenario`)** — công thức: *ai* làm *gì* ở *quy mô nào* (số giả định, gắn nhãn "giả định"), *chuyện gì xảy ra* (triệu chứng nhìn thấy được), *vì sao nó lạ* (lẽ ra không được xảy ra). Dài 3–6 câu. Ví dụ tốt: "đổi giá lúc 10:00, 10:05 khách vẫn thấy giá cũ". Ví dụ kém: "Cache là một kỹ thuật lưu trữ tạm…".

**Nỗi đau (`problem`)** — đi bằng **thang cách ngây thơ**: nêu ≥ 2 cách học viên sẽ nghĩ tới đầu tiên, mỗi cách *hỏng một kiểu khác nhau* (quá chậm / quá cũ / không an toàn / quá đắt). Kết bằng câu hỏi thật sự cần trả lời. Cách này làm lời giải trở nên *cần thiết*, không phải áp đặt.

**Câu hỏi trung tâm** — một câu trong frontmatter (`question`), cũng là câu mở bài. Nếu không viết được thành một câu thì bài đang gom hai chủ đề: tách ra.

## 3. Trực giác

- Một phép ví dụ đời thường cho ý chính, chọn thứ học viên chắc chắn quen (sổ ghi nhớ và tủ hồ sơ, thư viện, nhà hàng…).
- **Luôn nêu chỗ phép ví dụ sai.** Phép ví dụ không nói giới hạn của mình sẽ gây hiểu lầm mới.
- Chỉ một phép ví dụ cho cả bài; đổi phép ví dụ giữa chừng làm học viên phải học lại.

## 4. Làm cho trực quan

Điều khó hình dung nhất của system design là **thứ không nhìn thấy**: dữ liệu đi đâu, theo thứ tự nào, khi nào hỏng. Chọn cách thể hiện theo điều cần cho thấy:

| Điều cần cho học viên "thấy" | Cách làm | Loại `figure` |
|------------------------------|----------|---------------|
| Ai nói chuyện với ai, theo thứ tự nào | Sequence diagram, ba cột ổn định (Ứng dụng – Cache – DB) | `sequence` |
| Lỗi đua nhau (race), thứ tự đảo | Sequence diagram *của chính lỗi*, ghi trạng thái sai ở cuối | `sequence` |
| Hệ thống có những thành phần nào | Sơ đồ kiến trúc; nhiều phiên bản **cùng bố cục** để thấy phần thêm vào | `architecture` |
| Đối tượng đổi trạng thái | Sơ đồ trạng thái | `state` |
| Sự cố diễn ra theo thời gian | Dòng thời gian có mốc giờ | `timeline` |
| Phương án nào hơn ở tiêu chí nào | Bảng so sánh (không thắng mọi cột) | `table` |
| Một thứ phụ thuộc thứ khác thế nào bằng số | Bảng/biểu đồ số, hoặc widget kéo thanh trượt | `chart` / `interactive` |
| Khái niệm trừu tượng | Hình minh hoạ + alt-text | `illustration` |

Quy tắc hình:
1. **Một hình = một luận điểm**, nói trong `caption` ("Hai writer đồng thời làm cache giữ giá cũ"), không phải nhãn trống ("Cache-Aside").
2. Hình phức tạp: thêm **một đoạn "đọc hình"** ngay dưới — chỉ cho học viên nhìn vào đâu, theo thứ tự nào.
3. Các biến thể cùng một họ (5 pattern) dùng **cùng bố cục** để so sánh bằng mắt.
4. Sequence diagram ≤ ~6 mũi tên; nhãn ngắn. Tránh **flowchart nhiều hình thoi** (tốn chỗ, khó đọc) — dùng `decision` (bảng theo thứ tự).
5. Mọi hình có **alt-text/caption** đủ để người không nhìn được hiểu luận điểm.
6. Mermaid chỉ lỗi khi **hiển thị**, không lỗi khi kiểm tra cú pháp: khi có công cụ dựng web, phải xem thật từng hình. Sequence dài thêm `{scale: 0.6–0.75}` sau chữ `mermaid`.
7. Sơ đồ quá phức tạp cho Mermaid: vẽ SVG vào `assets/`, nhúng `![mô tả](assets/ten.svg)`.

**Ví dụ chạy tay (`example`)** là công cụ trực quan mạnh nhất: lấy *một* request/dòng dữ liệu và đi qua hệ thống từng bước, có số và đơn vị. Học viên nên có thể tự tính lại.

**Tương tác (`interactive`)** chỉ mô tả spec (mục đích, đầu vào, đầu ra, công thức); web sẽ dựng sau. Chỉ đặt khi *thay đổi một tham số làm lộ ra quy luật* (hit ratio → tải database; số shard → hot spot). Không đặt cho trang trí.

## 5. Con số

- Mọi con số giả định phải ghi rõ **"giả định"** ngay tại chỗ dùng; số đo thật phải có nguồn trong `research.md`.
- Luôn có **đơn vị**; ưu tiên bậc độ lớn hơn chữ số thập phân thừa.
- Cho thấy phép tính, không chỉ kết quả; học viên phải tính lại được.
- Không nêu số mà không có lý do gắn với một quyết định thiết kế.

## 6. Giảm tải nhận thức

- **Một ý mới mỗi mục.** Mục nào có hai ý mới thì tách.
- **Định nghĩa trước khi dùng.** Thuật ngữ chưa học ở bài trước thì định nghĩa một dòng khi lần đầu xuất hiện (khối `terms` đặt đầu bài cho thuật ngữ nền).
- **Cụ thể trước, trừu tượng sau.** Ví dụ rồi mới khái quát.
- Đoạn văn ngắn (≤ ~5 câu); câu hỏi tu từ dùng tiết kiệm; tránh "dễ thấy rằng", "hiển nhiên".
- Không dùng viết tắt chưa giải thích; không nhồi > ~7 thuật ngữ mới trước khi có ví dụ đầu tiên.

## 7. Kiểm tra hiểu (`checkpoint`)

- Sau mỗi cụm 2–3 mục có một câu hỏi.
- Đổi dạng câu hỏi: **dự đoán** ("chuyện gì xảy ra nếu…"), **tính** (từ giả định cho trước), **chọn** (kịch bản → phương án), **bắt lỗi** (chỉ ra chỗ sai trong một thiết kế).
- Phần đáp án: nêu đáp án **và vì sao các phương án sai lại sai**.
- Mỗi mục tiêu học tập trong brief có ≥ 1 checkpoint (`objective="n"`).

## 8. Đánh đổi và hỏng

- Luôn nói **điều kiện áp dụng**: "Cache-Aside là mặc định hợp lý cho hệ thống đọc nhiều" tốt hơn "Cache-Aside là tốt nhất".
- Không khẳng định tuyệt đối ("luôn", "không bao giờ") khi nguồn không khẳng định.
- Bài nào cũng phải cho học viên thấy **khi nào không nên dùng** và **nếu hỏng thì sao** (`tradeoff`, `failure`).
- Tên công nghệ chỉ để minh hoạ; nguyên lý quan trọng hơn sản phẩm.

## 9. Bài case study

Dạy bằng cách **tiến hoá**, không vẽ sẵn kiến trúc cuối: bắt đầu từ bản đơn giản nhất chạy được (v0), rồi để từng **áp lực** (tải, lỗi, dữ liệu, chi phí) buộc ta thêm từng thành phần (v1, v2…), mỗi lần nêu *cái giá*. Các phiên bản vẽ cùng bố cục. Học viên nên hiểu *vì sao* mỗi thành phần có mặt, chứ không chỉ nhớ hình.

## 10. Thử trước khi chốt (cold read)

Trước khi nâng lên `reviewed`: đưa bản nháp cho một người (hoặc một agent) **chỉ biết các bài tiên quyết**, bảo họ trả lời các `checkpoint` mà không xem đáp án, và ghi lại mọi chỗ họ phải đọc lại hoặc đoán. Chỗ nào họ vấp là chỗ nội dung thiếu bước hoặc dùng từ chưa định nghĩa.

## 11. Ngôn ngữ

Tiếng Việt, giữ thuật ngữ kỹ thuật tiếng Anh; xem `terminology.md`.
