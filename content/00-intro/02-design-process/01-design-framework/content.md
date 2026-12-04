---
lesson: intro/design-process/design-framework
---

# Quy trình phân tích & thiết kế một hệ thống

Biết HLD và LLD là gì chưa đủ để thiết kế: khi nhận một đề bài trắng, người ta thường không biết bắt đầu từ đâu. Bài này dạy một **quy trình lặp lại được** để tiếp cận mọi bài toán thiết kế theo trình tự có cơ sở, thay vì theo cảm tính. Ta đi qua quy trình bằng một ví dụ duy nhất: dịch vụ rút gọn link.

:::scenario
Hai bạn cùng nhận đề: **"thiết kế dịch vụ rút gọn link cho chiến dịch marketing"**.

An mở bảng trắng và trong 10 phút vẽ xong **12 hộp**: một cụm Kafka, Cassandra, Kubernetes, ba tầng cache. Trông rất chuyên nghiệp.

Bình thì hỏi trước năm câu: ai dùng và dùng để làm gì? Mỗi ngày có bao nhiêu link mới và bao nhiêu lượt bấm? Link sống bao lâu? Có cần thống kê lượt bấm không? Chậm bao nhiêu thì khách khó chịu? Rồi Bình tính: với **giả định 1 triệu người dùng mỗi ngày, mỗi người bấm 10 link**, hệ thống nhận khoảng **116 lượt chuyển hướng mỗi giây** trung bình và chỉ khoảng **1 link mới mỗi giây**.

Khi nhóm hỏi An: "con số hay yêu cầu nào buộc phải có Kafka?", An không chỉ ra được.
:::

:::problem
Ba cách làm quen thuộc, mỗi cách hỏng một kiểu:

1. **Vẽ kiến trúc ngay.** Bạn đang giải một bài toán chưa ai xác nhận. Hỏng theo hướng *thừa* (12 hộp cho 116 request/giây) hoặc *thiếu* (quên rằng link phải hết hạn được).
2. **Chọn công nghệ trước** ("dùng Kafka cho chắc"). Công nghệ nào cũng có chi phí học, vận hành và những kiểu hỏng riêng; chọn mà không có lý do thì không bảo vệ được quyết định khi bị hỏi.
3. **Hỏi và tính chi li mãi mà không chốt.** Hỏng theo hướng khác: hết thời gian mà vẫn chưa có thiết kế nào.

Câu hỏi thật sự: **thứ tự nào khiến mỗi quyết định có cơ sở từ quyết định trước, và dừng ở độ sâu nào là đủ?**
:::

:::analogy
Hãy nghĩ đến việc **xây một ngôi nhà**. Trước hết bạn hỏi gia đình cần gì (*yêu cầu*). Rồi đo mảnh đất và đếm số người ở (*ước tính*). Rồi vẽ mặt bằng (*thiết kế tổng thể*) và bản vẽ điện nước ở chỗ phức tạp (*chi tiết*). Rồi tự hỏi nếu có bão hoặc cháy thì sao (*chịu áp lực*). Cuối cùng cân đối ngân sách và giải thích được vì sao chọn thế này (*đánh đổi*). Không ai mua gạch trước khi biết mình xây gì.

**Chỗ phép ví dụ sai:** nhà xây xong rất khó thêm tầng, còn phần mềm có thể thêm dần và sửa dần. Vì vậy quy trình thiết kế phần mềm là một **vòng lặp**: phát hiện số đo sai thì quay lại sửa, chứ không phải một đường thẳng.
:::

:::terms
- **Yêu cầu chức năng (functional requirement)** — hệ thống phải *làm* gì (vd: tạo link ngắn, chuyển hướng khi bấm vào link ngắn).
- **Yêu cầu phi chức năng (non-functional requirement)** — hệ thống phải làm *tốt đến mức nào*: tốc độ, tải chịu được, độ sẵn sàng, độ bền dữ liệu, chi phí. Một yêu cầu phi chức năng tốt có con số.
- **Capacity estimation (ước tính tải)** — tính nhanh, theo bậc độ lớn, số request, dung lượng lưu trữ và băng thông mà hệ thống phải chịu.
- **RPS (requests per second)** — số request mỗi giây.
- **Bậc độ lớn (order of magnitude)** — cỡ của một con số tính theo luỹ thừa của 10: vài chục, vài trăm, vài nghìn, vài chục nghìn… Ước tính chỉ cần đúng bậc độ lớn.
- **Cao điểm (peak)** — mức tải lớn nhất trong ngày, thường gấp vài lần mức trung bình. Hệ thống phải chịu được cao điểm chứ không chỉ trung bình.
:::

## Một xương sống tám bước

Quy trình gồm tám bước. Bảng dưới là bản đồ toàn cảnh; các mục sau đi vào từng cụm bước với ví dụ rút gọn link.

:::figure{id="fig-eight-steps" kind="table" caption="Tám bước của quy trình: mỗi bước trả lời một câu hỏi, cho ra một đầu ra, và bỏ qua thì để lại một hậu quả"}
| # | Bước | Câu hỏi nó trả lời | Đầu ra | Nếu bỏ qua |
|---|---|---|---|---|
| 1 | Requirement Analysis (phân tích yêu cầu) | Giải bài toán nào, và tốt đến mức nào? | Yêu cầu chức năng, yêu cầu phi chức năng đo được, phạm vi loại trừ | Giải nhầm bài toán |
| 2 | Capacity Estimation (ước tính tải) | Hệ thống lớn cỡ nào? | RPS trung bình và cao điểm, dung lượng lưu trữ, băng thông | Thiết kế thừa hoặc thiếu theo cảm tính |
| 3 | API Design | Bên ngoài nói chuyện với hệ thống thế nào? | Endpoint, request, response, mã lỗi | Các phần ghép lại mới thấy lệch |
| 4 | Database Design | Lưu dữ liệu gì, ở đâu, truy cập ra sao? | Bảng, quan hệ, index, lựa chọn loại database | Truy vấn chậm, mô hình khó đổi |
| 5 | High-Level Design | Gồm những thành phần nào, dữ liệu chảy ra sao? | Sơ đồ kiến trúc và luồng dữ liệu | Không ai thấy bức tranh chung |
| 6 | Detailed Design | Chỗ khó nhất hoạt động thế nào? | Thiết kế chi tiết các thành phần và luồng quan trọng | Chỗ khó bị bỏ ngỏ đến lúc cài đặt |
| 7 | Scaling & Reliability | Tải tăng hoặc một thành phần chết thì sao? | Điểm nghẽn, cách mở rộng, cách chịu lỗi | Sập đúng lúc đông người nhất |
| 8 | Trade-off Analysis | Chọn thế này thì mất gì? | Lý do chọn, phương án bị loại, cái giá | Không bảo vệ được quyết định |
:::

Ghi nhớ nhanh: bước 1–2 là **hiểu và đo**; bước 3–6 là **định hình**; bước 7 là **thử dưới áp lực**; bước 8 là **cân nhắc và chốt**. Năm pha này cũng là xương sống của các quy trình dài hơn ở cuối bài.

## Bước 1 — Yêu cầu: giải đúng bài toán

Đề bài luôn ngắn hơn bài toán thật. Việc đầu tiên là biến nó thành ba danh sách: *làm gì*, *tốt đến mức nào (có con số)*, và *không làm gì*.

:::requirements
**Yêu cầu chức năng**
- Người dùng gửi một URL dài, nhận lại một link ngắn.
- Ai bấm vào link ngắn sẽ được chuyển hướng đến URL dài.
- Link có thể đặt ngày hết hạn.

**Yêu cầu phi chức năng** (số là giả định của bài)
- Quy mô: 1 triệu người dùng mỗi ngày, mỗi người bấm 10 link; tỉ lệ đọc/ghi khoảng 100:1.
- Tốc độ: hầu hết lượt chuyển hướng (giả định: ít nhất 99 trong 100 lượt) hoàn tất dưới 100 ms.
- Link tồn tại 5 năm; link đã tạo không được đổi đích.
- Chịu lỗi: một máy chủ ứng dụng chết không làm dịch vụ ngừng.

**Ngoài phạm vi** (nêu rõ để khỏi hiểu nhầm)
- Thống kê lượt bấm theo thời gian thực, đăng nhập và quản lý tài khoản.
:::

Chú ý chữ "nhanh" **không** phải một yêu cầu; "hầu hết lượt dưới 100 ms" mới là yêu cầu, vì nó kiểm tra được. Mục "ngoài phạm vi" cũng quan trọng ngang: nó là lời hứa với người đọc rằng những thứ đó cố ý không có trong thiết kế.

:::checkpoint{id="cp-requirements" objective="1"}
**Câu hỏi.** Phân loại mỗi câu sau là yêu cầu chức năng hay phi chức năng, và viết lại câu nào còn mơ hồ thành yêu cầu đo được: (a) "Người dùng xem được số lượt bấm của link mình tạo." (b) "Hệ thống phải nhanh." (c) "Không mất link đã tạo."

**Đáp án.** (a) Chức năng — nó mô tả hệ thống *làm* gì. (b) Phi chức năng và còn mơ hồ; viết lại: "99% lượt chuyển hướng hoàn tất dưới 100 ms (giả định)". (c) Phi chức năng (độ bền dữ liệu); viết cụ thể hơn: "link đã tạo phải truy cập được trong 5 năm, kể cả khi một máy hỏng". Nếu bạn xếp (c) vào chức năng, hãy tự hỏi: nó nói hệ thống làm *việc gì*, hay làm việc đó *tốt đến đâu*?
:::

## Bước 2 — Ước tính: đo trước khi vẽ

Con số là thứ làm thiết kế có cơ sở. Ước tính **không cần chính xác**; nó chỉ cần đúng *bậc độ lớn*, vì 116 và 116.000 request/giây dẫn tới hai kiến trúc hoàn toàn khác nhau. Các phép tính chỉ dùng nhân và chia, kèm đơn vị.

:::example{id="ex-estimate"}
**Giả định (từ bước 1):** 1.000.000 người dùng/ngày; mỗi người 10 lượt bấm/ngày; kích thước phản hồi trung bình **1 KB** (giả định); tỉ lệ đọc/ghi 100:1; mỗi bản ghi link khoảng **500 byte** (giả định); lưu 5 năm; hệ số cao điểm **×3** (giả định).

| Đại lượng | Phép tính | Kết quả |
|---|---|---|
| Lượt chuyển hướng mỗi ngày | `1.000.000 × 10` | 10.000.000 lượt/ngày |
| RPS trung bình | `10.000.000 ÷ 86.400 s` | ≈ 116 RPS |
| RPS cao điểm | `116 × 3` | ≈ 350 RPS |
| Dữ liệu phản hồi mỗi ngày | `10.000.000 × 1 KB = 10.000.000 KB` | ≈ 10 GB/ngày |
| Băng thông trung bình (lượng dữ liệu truyền mỗi giây) | `10 GB ÷ 86.400 s` | ≈ 116 KB/s (≈ 0,9 Mbit/s) |
| Băng thông cao điểm | `116 KB/s × 3` | ≈ 350 KB/s (≈ 2,8 Mbit/s) |
| Link mới mỗi ngày | `10.000.000 ÷ 100` | 100.000 link/ngày |
| Link mới mỗi giây | `100.000 ÷ 86.400` | ≈ 1,2 link/giây |
| Số link sau 5 năm | `100.000 × 365 × 5` | 182.500.000 link |
| Dung lượng lưu trữ 5 năm | `182.500.000 × 500 byte` | ≈ 91 GB |

(86.400 là số giây trong một ngày; đơn vị dung lượng dùng hệ thập phân: 1 GB = 1.000.000 KB.)

**Đọc kết quả:** vài trăm request/giây ở cao điểm, khoảng một lần ghi mỗi giây, và chừng một trăm GB dữ liệu. Đó là bậc độ lớn mà một thiết kế đơn giản thường xử lý được; nó không tự biện minh cho một cụm Kafka và ba tầng cache. Đây là ước tính sơ bộ: chưa tính overhead mạng, chưa tính biến động tải thực tế, và các giả định cần được xác nhận bằng số đo thật khi có.
:::

:::interactive{id="calc-load" kind="calculator"}
**Mục đích:** để học viên tự đổi giả định và *thấy* bậc độ lớn thay đổi ra sao, qua đó cảm nhận vì sao ước tính quyết định kiến trúc.

**Đầu vào:** số người dùng hoạt động mỗi ngày (DAU, mặc định 1.000.000); số request mỗi người mỗi ngày (mặc định 10); kích thước phản hồi trung bình tính bằng KB (mặc định 1); hệ số cao điểm (mặc định 3); tỉ lệ đọc/ghi (mặc định 100); kích thước một bản ghi tính bằng byte (mặc định 500); số năm lưu (mặc định 5).

**Đầu ra:** request mỗi ngày; RPS trung bình; RPS cao điểm; dữ liệu phản hồi mỗi ngày (GB); link mới mỗi giây; dung lượng lưu trữ cần (GB). Hiện kèm dòng nhắc: đây là ước tính sơ bộ, chưa tính overhead mạng, tải ghi và biến động tải thực tế.

**Công thức:** `req_ngày = DAU × req_mỗi_người`; `RPS_tb = req_ngày ÷ 86.400`; `RPS_đỉnh = RPS_tb × hệ_số`; `GB_ngày = req_ngày × KB ÷ 1.000.000`; `ghi_ngày = req_ngày ÷ tỉ_lệ_đọc_ghi`; `lưu_trữ_GB = ghi_ngày × 365 × số_năm × byte ÷ 10^9`.
:::

:::checkpoint{id="cp-estimate" objective="2"}
**Câu hỏi.** Một dịch vụ khác có **300.000 người dùng mỗi ngày**, mỗi người gửi **20 request**, phản hồi trung bình **2 KB**, hệ số cao điểm ×3. Tính request mỗi ngày, RPS trung bình, RPS cao điểm và dữ liệu phản hồi mỗi ngày.

**Đáp án.** Request mỗi ngày: `300.000 × 20 = 6.000.000`. RPS trung bình: `6.000.000 ÷ 86.400 ≈ 69`. RPS cao điểm: `69 × 3 ≈ 208`. Dữ liệu mỗi ngày: `6.000.000 × 2 KB = 12.000.000 KB = 12 GB`. Lỗi thường gặp: quên chia cho 86.400 (ra hàng triệu RPS), hoặc nhầm KB với MB. Nếu đáp án của bạn lệch dưới 10%, đó là chuyện làm tròn; nếu lệch cả bậc độ lớn, hãy kiểm tra đơn vị.
:::

## Bước 3 và 4 — API và dữ liệu: hợp đồng và hình dạng

**API** là hợp đồng mà hệ thống mở ra cho bên ngoài gọi: có những endpoint nào, gửi gì, nhận gì, và báo lỗi ra sao. Viết nó sớm giúp phát hiện sự mơ hồ trong yêu cầu trước khi vẽ kiến trúc.

:::steps
**API của rút gọn link (mức phác thảo).** Mỗi *endpoint* là một địa chỉ mà bên ngoài gọi vào; mã trạng thái HTTP là con số máy chủ trả về để báo kết quả (2xx: thành công, 3xx: chuyển hướng, 4xx: lỗi do phía gọi).

1. `POST /links` — gửi `{long_url, expires_at?}`. Thành công trả `201` kèm `{short_url}`. Lỗi: `400` nếu URL không hợp lệ.
2. `GET /{code}` — chuyển hướng bằng `302` đến URL dài (trong phần header `Location`). Lỗi: `404` nếu mã không tồn tại, `410` nếu link đã hết hạn.
:::

**Mô hình dữ liệu (data model)** là những loại dữ liệu cần lưu và quan hệ giữa chúng. Nhìn vào API, ta thấy thao tác nóng nhất là *tra một mã để lấy URL dài* — tra theo một khoá, không cần ghép nhiều bảng với nhau.

:::steps
**Dữ liệu của rút gọn link (mức phác thảo):**

1. Một loại dữ liệu chính: `links(code, long_url, created_at, expires_at)`, với `code` là *khoá chính* (giá trị định danh duy nhất của mỗi dòng, giúp tra một dòng rất nhanh).
2. Cách truy cập chính: *tra theo `code`*; hầu như không có truy vấn ghép bảng.
3. Hệ quả cho bước sau: vì tra theo khoá và đọc nhiều hơn ghi rất nhiều (100:1), ta biết nên ưu tiên tốc độ đọc theo khoá khi chọn công nghệ lưu trữ (việc chọn cụ thể học ở các module về dữ liệu).
:::

## Bước 5 và 6 — Kiến trúc đơn giản nhất chạy được, rồi đào sâu chỗ khó

Với 350 RPS cao điểm, 1 lần ghi mỗi giây và khoảng 91 GB, bản đầu tiên ta thử là bản **đơn giản nhất đáp ứng con số đo**: một máy chủ ứng dụng và một database.

:::figure{id="fig-v0" kind="architecture" caption="Phiên bản v0: một máy chủ ứng dụng và một database đáp ứng tải đo được lúc đầu"}
```mermaid
flowchart LR
  U["Người dùng<br/>350 RPS cao điểm"] --> APP["Máy chủ ứng dụng"]
  APP --> DB[("Database<br/>≈ 91 GB sau 5 năm")]
```
:::

Đọc hình: người dùng gọi vào máy chủ ứng dụng; máy chủ đọc và ghi bảng `links` trong database. Mọi thứ bạn thấy đều có thể giải thích bằng một dòng trong các bước trước: máy chủ phục vụ hai endpoint ở bước 3, database giữ dữ liệu ở bước 4, và các con số ở bước 2 cho thấy bản này nằm trong tầm. Lưu ý: v0 đáp ứng yêu cầu về *tải* nhưng **chưa** đáp ứng yêu cầu "một máy chủ ứng dụng chết không làm dịch vụ ngừng" ở bước 1 (vì chỉ có một máy chủ ứng dụng) — bước 7 sẽ xử lý khoảng trống này.

Bước 6 là **chọn chỗ khó nhất để đào sâu**, không phải đào đều mọi chỗ.

:::steps
**Chỗ khó của rút gọn link:** làm sao sinh ra một `code` ngắn, không trùng với `code` đã có, ngay cả khi hai người tạo link cùng lúc?

1. Đặt câu hỏi cho chỗ khó: ngắn đến đâu? (vd 7 ký tự) Có cho đoán mò được không? Hai request cùng lúc xử lý ra sao?
2. Liệt kê vài hướng (sinh ngẫu nhiên rồi kiểm tra trùng; hoặc đếm tăng dần rồi đổi số đếm thành chuỗi ký tự ngắn…) và so sánh theo đánh đổi.
3. Chọn một hướng và ghi lý do. Ví dụ minh hoạ: *sinh mã ngẫu nhiên 7 ký tự (gồm chữ hoa, chữ thường, chữ số: 62 ký tự khả dĩ) rồi kiểm tra trùng trong database, nếu trùng thì sinh lại*. Lý do: đơn giản và không cho đoán mã kế tiếp; không gian mã là `62^7 ≈ 3,5 nghìn tỉ`, lớn hơn rất nhiều so với 182,5 triệu link của 5 năm, nên trùng hiếm. Cái giá: mỗi lần tạo link phải kiểm tra trùng. Cách làm đầy đủ nằm ở bài toán rút gọn link trong track thực hành HLD.
:::

## Bước 7 — Thử dưới áp lực: tải ×10 và một thành phần chết

Sau khi có v0, ta tự hỏi hai câu, và đây là lúc **thành phần mới được thêm vào** — mỗi thành phần có lý do là một áp lực cụ thể.

**Áp lực 1 — tải tăng 10 lần.** Một chiến dịch marketing thành công làm tải ×10 (giả định): `350 × 10 = 3.500 RPS` cao điểm. Giả sử (chỉ để minh hoạ) database đơn lẻ của v0 chịu được cỡ **1.000 RPS** đọc theo khoá: dư sức cho 350 RPS nhưng không đủ cho 3.500. Đây không phải năng lực của một database cụ thể: số thật phụ thuộc phần cứng và phải đo; nếu database thật chịu nhiều hơn thì điểm nghẽn chỉ đến ở mức tải cao hơn, còn cách suy luận không đổi. Với giả định này, **điểm nghẽn (bottleneck)** — thành phần chạm giới hạn trước và quyết định giới hạn của cả hệ thống — là database.

**Áp lực 2 — một thành phần chết.** Trong v0, máy chủ ứng dụng và database đều là **SPOF (single point of failure, điểm lỗi đơn)**: chỗ mà hỏng thì cả hệ thống hỏng.

Từng áp lực dẫn tới một nước đi, và mỗi thành phần mới được định nghĩa ngay tại đây:

- **Bộ chia tải (load balancer)** — thành phần nhận request và chia cho nhiều máy; kèm **máy chủ ứng dụng thứ hai**, để chia tải và để một máy chết thì máy kia vẫn phục vụ.
- **Bộ nhớ đệm (cache)** — nơi giữ bản sao dữ liệu hay đọc ở chỗ truy cập nhanh, để giảm số lần đọc database.
- **Bản sao database (replica)** — một bản sao của database, để có dữ liệu dự phòng và chia bớt tải đọc.

Cách mỗi thành phần hoạt động học ở track HLD; ở đây ta chỉ cần thấy *vì sao nó có mặt*. Kiểm tra nhanh xem v1 có đủ không: nếu **giả định** bộ nhớ đệm trả đúng 90% lượt đọc thì chỉ `3.500 × 10% = 350 RPS` còn rơi xuống database, nằm trong cỡ 1.000 RPS đã giả định. Con số 90% này phải được đo thật, không thể coi là có sẵn.

:::figure{id="fig-v1" kind="architecture" caption="Phiên bản v1 cùng bố cục với v0: mỗi thành phần được thêm vì một áp lực cụ thể (tải ×10, thành phần chết)"}
```mermaid
flowchart LR
  U["Người dùng<br/>3.500 RPS cao điểm"] --> LB["Bộ chia tải"]
  subgraph APP["Máy chủ ứng dụng (2 bản)"]
    A1["Bản 1"]
    A2["Bản 2"]
  end
  LB --> APP
  APP --> C[("Bộ nhớ đệm")]
  APP --> DB[("Database chính")]
  DB --> R[("Bản sao database")]
```
:::

So hai hình v0 và v1 từ trái sang phải: người dùng vẫn đi vào, database vẫn ở cuối. Mỗi máy chủ ứng dụng hỏi bộ nhớ đệm trước; chỉ khi bộ nhớ đệm không có link đó mới đọc database (cách dùng này và các cách khác học ở module Caching). Phần *mới* là bộ chia tải và máy chủ thứ hai (đáp ứng "tải ×10" và "một máy chết"), bộ nhớ đệm (đáp ứng "database là điểm nghẽn"), và bản sao database (đáp ứng "dữ liệu cần dự phòng"). Chú ý: v1 đã đáp ứng yêu cầu "một máy chủ ứng dụng chết không làm dịch vụ ngừng", nhưng bộ chia tải và database chính *vẫn* là điểm lỗi đơn. Mỗi vòng thiết kế chỉ giải được vài áp lực; bước 7 sẽ được lặp lại cho v1.

## Bước 8 — Đánh đổi: chọn gì thì mất gì

Mỗi thành phần vừa thêm có một cái giá. Bước cuối là nói rõ cái giá đó, và chính nó biến một sơ đồ thành một thiết kế có thể bảo vệ.

:::tradeoff
**Thêm bộ nhớ đệm cho rút gọn link:**

- **Được:** phần lớn lượt chuyển hướng được trả từ bộ nhớ đệm, giảm mạnh số lần đọc database (vì link đọc nhiều hơn ghi rất nhiều và đích của một link không đổi sau khi tạo).
- **Mất:** dữ liệu trong bộ nhớ đệm có thể **cũ** — một link vừa hết hạn vẫn có thể chuyển hướng cho đến khi bản sao trong bộ nhớ đệm hết thời gian lưu; thêm một thành phần phải vận hành và có thể hỏng.
- **Khi nào không nên thêm:** nếu tải còn nhỏ hơn rất xa giới hạn của database (như v0 ở 350 RPS), hoặc khi dữ liệu phải luôn tuyệt đối mới. Khi đó bộ nhớ đệm chỉ là thêm độ phức tạp.

Hai thành phần còn lại cũng có giá, phân tích theo cùng khuôn: **bộ chia tải** được khả năng chia tải và chịu lỗi tầng ứng dụng, nhưng chính nó thành một điểm lỗi đơn mới và phải được vận hành; **bản sao database** được dữ liệu dự phòng và bớt tải đọc, nhưng thêm chi phí lưu trữ, và dữ liệu trên bản sao có thể cũ hơn bản chính một chút.
:::

:::checkpoint{id="cp-pressure" objective="4"}
**Câu hỏi.** Trong v0 (một máy chủ + một database): (a) thành phần nào là SPOF? (b) Nếu tải tăng ×10, nhiều khả năng thành phần nào là điểm nghẽn đầu tiên, theo giả định ở trên (database chịu cỡ 1.000 RPS)? (c) Nêu một thành phần bạn sẽ thêm cho (b) và một cái giá của nó.

**Đáp án.** (a) Cả máy chủ ứng dụng lẫn database: một trong hai chết là dịch vụ ngừng. (b) Database, vì mọi lượt chuyển hướng đều phải đọc từ nó và ta giả định nó chỉ chịu cỡ 1.000 RPS đọc, trong khi tải mới là 3.500 RPS. (c) Ví dụ thêm bộ nhớ đệm: giảm tải đọc cho database, đổi lại có thể trả dữ liệu cũ và thêm một thành phần phải vận hành. Đáp án "thêm Kafka" cho (c) là dấu hiệu chọn công nghệ trước khi có áp lực: tải ở đây là *đọc theo khoá*, không phải luồng sự kiện cần xếp hàng.
:::

:::checkpoint{id="cp-steps" objective="3"}
**Câu hỏi.** Mỗi tình huống sau cho thấy một đội đã bỏ qua bước nào trong tám bước, và vì sao?

(a) Hệ thống sập khi 5.000 người truy cập cùng lúc; không ai từng tính xem tải dự kiến là bao nhiêu.
(b) Đội backend và đội mobile mỗi bên hiểu một khác về endpoint tạo link, đến lúc ghép mới thấy lệch.
(c) Có người hỏi "vì sao chọn Cassandra?" và không ai trả lời được.

**Đáp án.** (a) Bước 2 (Capacity Estimation) — và bước 7 nếu có ước tính mà không thử với tải ×10. (b) Bước 3 (API Design): hợp đồng giữa các phần chưa được viết ra trước. (c) Bước 8 (Trade-off Analysis): lựa chọn không đi kèm lý do, phương án bị loại và cái giá. Nếu bạn gán (c) cho bước 4 (Database Design), cũng hợp lý một phần: bước 4 chọn database, nhưng việc *bảo vệ lựa chọn* bằng đánh đổi là việc của bước 8.
:::

## Quy trình không đi một chiều

Ta vừa đi từ bước 1 đến 8. Trong thực tế quy trình hay **quay lại**: ở bước 7 phát hiện số đo không khớp với giả định, hoặc ở bước 8 nhận ra cái giá của một lựa chọn làm yêu cầu phải chỉnh lại. Quy trình High-Level Design chi tiết hơn (10 bước) được vẽ với các mũi tên ngược để nhớ điều đó. **Lưu ý đánh số:** hình dưới dùng quy trình HLD 10 bước nên đánh số khác tám bước ở trên — "bước 7" của hình là mở rộng, còn phân tích đánh đổi là "bước 9" của hình (tương ứng bước 8 trong tám bước).

:::figure{id="fig-loop" kind="flow" caption="Quy trình HLD 10 bước là một vòng lặp: số đo hoặc đánh đổi có thể buộc quay lại các bước đầu"}
```mermaid
flowchart TD
  A["Bước 1: Phân tích yêu cầu"] --> B["Bước 2: Ước tính tải"]
  B --> C["Bước 3: Thiết kế API"]
  C --> D["Bước 4: Thiết kế mô hình dữ liệu"]
  D --> E["Bước 5: Kiến trúc tổng thể"]
  E --> F["Bước 6: Thiết kế luồng dữ liệu"]
  F --> G["Bước 7: Khả năng mở rộng"]
  G --> H["Bước 8: Độ tin cậy và bảo mật"]
  H --> I["Bước 9: Phân tích đánh đổi"]
  I --> J["Bước 10: Kiến trúc cuối cùng"]
  G -.->|"số đo không khớp giả định"| B
  G -.->|"số đo không đạt yêu cầu"| E
  I -.->|"cái giá buộc đổi yêu cầu"| A
```
:::

Đọc hình từ trên xuống theo mũi tên liền: đó là thứ tự thông thường. Ba mũi tên nét đứt là những lần *quay lại*: từ bước mở rộng về bước ước tính khi số đo thật khác giả định; từ bước mở rộng về bước kiến trúc khi đo thấy thiết kế hiện tại không đạt yêu cầu; và từ bước đánh đổi về bước yêu cầu khi một cái giá hoá ra không chấp nhận được. Quay lại không phải thất bại; đó là cách phát hiện sai sớm khi sửa còn rẻ.

## Ba phiên bản, một xương sống

Tám bước (tổng quát), mười bước (HLD) và mười hai bước (LLD, bên trong một thành phần) có độ dài khác nhau nhưng cùng một xương sống năm pha.

:::figure{id="fig-phases" kind="table" caption="Ba quy trình khác độ dài nhưng cùng năm pha: hiểu, đo, định hình, thử dưới áp lực, cân nhắc và chốt"}
| Pha | 8 bước tổng quát | 10 bước HLD | 12 bước LLD |
|---|---|---|---|
| **Hiểu** | 1. Requirement Analysis | 1. Requirement Analysis | 1. Requirement Analysis · 2. Identify Use Cases |
| **Đo** | 2. Capacity Estimation | 2. Capacity Estimation | (không có bước riêng) |
| **Định hình** | 3. API · 4. Database · 5. High-Level Design · 6. Detailed Design | 3. API · 4. Data Model · 5. High-Level Architecture · 6. Data Flow | 3. Entities and Objects · 4. Responsibilities · 5. Relationships · 6. Classes and Interfaces · 7. Design Principles and Patterns · 8. Class and Sequence Diagram · 9. Business Logic |
| **Thử dưới áp lực** | 7. Scaling & Reliability | 7. Scalability · 8. Reliability and Security | 10. Edge Cases and Concurrency · 11. Unit Testing |
| **Cân nhắc và chốt** | 8. Trade-off Analysis | 9. Trade-off Analysis · 10. Final Architecture | 12. Refactoring (dọn lại thiết kế sau khi chốt) |
:::

Vài tên bước LLD cần hiểu nghĩa: *use case* là một tình huống người dùng làm việc với hệ thống (vd "khách đặt chuyến"); *entity/object* là đối tượng nghiệp vụ (vd Booking, Driver); *responsibility* là việc mà một class phải chịu trách nhiệm. LLD bắt đầu cũng từ yêu cầu, nhưng "thử dưới áp lực" trông khác: không phải tải ×10 mà là *trường hợp biên và xử lý đồng thời*, và nó được kiểm bằng unit test. Hai cột phải của bảng là cách *nhóm* của khoá học để thấy tương quan; chúng không phải một chuẩn công nghiệp.

:::aside
**Mười câu hỏi nên trả lời được sau khi làm một bài HLD:**

1. Hệ thống cần những thành phần nào?
2. Các thành phần giao tiếp với nhau thế nào?
3. Dữ liệu được lưu và xử lý ở đâu?
4. Vì sao chọn kiến trúc và công nghệ này?
5. Nếu lưu lượng tăng gấp 10 hoặc 100 lần thì xử lý thế nào?
6. Nếu một thành phần lỗi thì hệ thống có tiếp tục hoạt động không?
7. Làm sao đảm bảo dữ liệu nhất quán?
8. Làm sao bảo mật và giám sát hệ thống?
9. Chi phí xây dựng và vận hành là bao nhiêu?
10. Những đánh đổi của phương án này là gì?

Năm năng lực cốt lõi của HLD là: thiết kế kiến trúc, thiết kế dữ liệu, thiết kế giao tiếp, thiết kế khả năng mở rộng và thiết kế khả năng chịu lỗi. Không cần thành thạo mọi công nghệ; quan trọng là hiểu nguyên lý, ưu nhược điểm, điều kiện áp dụng và cách kết hợp chúng.
:::

:::checkpoint{id="cp-lld-phases" objective="5"}
**Câu hỏi.** Một đồng nghiệp bắt đầu thiết kế class cho hệ thống đặt chỗ bằng cách vẽ ngay sơ đồ class (bước 8 của LLD). Theo xương sống năm pha, họ đã nhảy qua pha nào và những bước nào *trước* sơ đồ, và hậu quả có thể là gì?

**Đáp án.** Họ nhảy qua pha **hiểu** (bước 1–2: yêu cầu và use case) và các bước đầu của pha **định hình** (bước 3–6: xác định đối tượng, trách nhiệm, quan hệ, class và interface) — sơ đồ class chỉ là bước 8 trong pha đó. Hậu quả: sơ đồ class đẹp nhưng không chắc giải đúng nghiệp vụ, và khi nghiệp vụ lộ ra thêm trường hợp thì cấu trúc phải sửa lớn. Cách sửa: quay về liệt kê use case và đối tượng trước, rồi mới vẽ sơ đồ.
:::

## Khi nào dừng: độ sâu vừa đủ

:::tradeoff
Làm kỹ từng bước tốn thời gian và có thể thành phân tích tê liệt; làm sơ thì rủi ro sai nền. Chọn độ sâu theo hai thứ: **mức rủi ro nếu sai** và **độ khó đảo ngược** của quyết định.

- **Quyết định khó đảo ngược** (mô hình dữ liệu, ranh giới giữa các service, lựa chọn loại database) đáng làm đủ các bước.
- **Quyết định dễ đảo ngược** (thêm bộ nhớ đệm sau khi đo, đổi thư viện) có thể làm gọn và để dữ liệu đo thật dẫn đường.
- **Quy trình đầy đủ** dành cho bài toán mới, lớn hoặc nhiều rủi ro. Với bài toán nhỏ hoặc quen thuộc, vài bước có thể làm trong đầu.
- **Khi thời gian có hạn** (như một buổi phỏng vấn 45 phút), không áp máy móc từng bước: chốt yêu cầu và con số nhanh, rồi dành thời gian cho chỗ khó nhất.
:::

:::failure
Quy trình cũng có thể hỏng, theo bốn kiểu:

| Kiểu hỏng | Triệu chứng | Cách giảm thiểu |
|---|---|---|
| Ước tính sai **bậc độ lớn** (nhầm 350 với 350.000) | Thiết kế quá nhỏ (sập khi tải thật tới) hoặc quá to (tốn tiền, khó vận hành) | Viết đơn vị cạnh mỗi con số, tính lại bằng một đường khác, đối chiếu với số đo thật khi có |
| Yêu cầu mơ hồ | Giao đúng đề nhưng sai ý người đặt hàng | Hỏi lại và viết yêu cầu phi chức năng thành số kiểm tra được; ghi rõ "ngoài phạm vi" |
| Đi một chiều, không quay lại | Số đo mới (bước 7) mâu thuẫn với giả định (bước 2) mà vẫn giữ thiết kế cũ | Coi các mũi tên ngược là bình thường; kiểm tra lại giả định sau mỗi vòng |
| Áp quy trình máy móc | Hết thời gian ở bước 2 mà chưa có kiến trúc | Chọn độ sâu theo rủi ro; dừng ước tính khi đã biết bậc độ lớn |
:::

:::decision
Khi không chắc nên làm kỹ đến đâu ở một bước, hỏi theo thứ tự:

| Thứ tự | Câu hỏi | Nếu "có" |
|---|---|---|
| 1 | Sai ở đây có làm cả hệ thống phải thiết kế lại không (khó đảo ngược)? | Làm kỹ bước này; xác nhận giả định với người liên quan |
| 2 | Con số này có thay đổi *bậc độ lớn* của lựa chọn thiết kế không? | Tính cẩn thận và ghi giả định |
| 3 | Chỗ này là chỗ khó nhất hoặc ít quen nhất? | Dành nhiều thời gian đào sâu nhất ở đây |
| 4 | Còn lại: sai có sửa được rẻ về sau không? | Làm gọn, ghi giả định, đo thật khi có dữ liệu |
:::

:::checkpoint{id="cp-iterate" objective="5"}
**Câu hỏi.** Ở bước 7, bạn đo thử và thấy mỗi lượt chuyển hướng thực tế mất 150 ms, trong khi yêu cầu ở bước 1 là "99% dưới 100 ms". Bạn nên làm gì tiếp theo, theo tinh thần "quy trình là vòng lặp"?

**Đáp án.** Quay lại một trong hai hướng: (1) giữ yêu cầu và quay về bước 5–7 để tìm nguyên nhân và thêm thành phần (vd bộ nhớ đệm nếu độ trễ đến từ database), kèm cái giá ở bước 8; hoặc (2) nếu cái giá quá cao, quay về bước 1 và bàn lại với người đặt hàng xem 100 ms có thật sự cần không. Điều **không** nên làm: lặng lẽ bỏ yêu cầu hoặc giữ nguyên thiết kế rồi hy vọng. Đáp án nào cũng cần ghi lại lý do ở bước 8.
:::

:::pitfall
- **"Quy trình là đi một lượt từ bước 1 đến bước 8."** Dễ tin vì danh sách đánh số trông như một đường thẳng. Thực ra ở bước 7 hoặc 8 người ta thường phát hiện số đo hoặc yêu cầu cần chỉnh và quay lại (xem hình vòng lặp).
- **"Ước tính phải chính xác."** Dễ tin vì có phép tính. Thực ra ta cần *bậc độ lớn*: sai 20% thường không đổi thiết kế, sai ×1000 thì đổi. Ví dụ 350 so với 350.000 RPS là hai hệ thống khác hẳn nhau.
- **"Chọn công nghệ là bước đầu tiên."** Dễ tin vì tên công nghệ là thứ dễ nói nhất. Thực ra công nghệ là *kết quả* của yêu cầu và con số, đến sau; xem ví dụ An và Bình.
- **"Đề bài đã rõ, khỏi hỏi."** Dễ tin vì đề ngắn trông đơn giản. Thực ra đề càng ngắn thì càng nhiều giả định ngầm; hai người cùng đọc có thể thiết kế hai hệ thống khác nhau, như An và Bình.
:::

:::takeaway
1. **Đi theo xương sống hiểu → đo → định hình → thử dưới áp lực → cân nhắc và chốt**: mỗi quyết định phải dựa vào đầu ra của bước trước (yêu cầu → con số → API và dữ liệu → kiến trúc → áp lực → đánh đổi).
2. **Bắt đầu từ bản đơn giản nhất đáp ứng con số đo được, và chỉ thêm thành phần khi có áp lực cụ thể**, kèm cái giá. Công nghệ là kết quả, không phải điểm xuất phát.
3. **Quy trình là vòng lặp, và độ sâu phải phù hợp**: quay lại khi số đo hoặc đánh đổi bác bỏ giả định, và làm kỹ những chỗ rủi ro hoặc khó đảo ngược nhất.
:::
