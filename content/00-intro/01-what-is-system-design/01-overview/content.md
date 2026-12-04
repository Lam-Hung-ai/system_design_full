---
lesson: intro/what-is-system-design/overview
---

# System Design là gì? HLD và LLD

Viết code để giải một bài toán là một chuyện; làm cho hàng trăm thành phần phần mềm phối hợp, chạy ổn định và lớn lên được khi có hàng trăm nghìn người dùng là chuyện khác. Bài này trả lời một câu hỏi nền cho cả khoá học: thiết kế hệ thống khác viết code ở chỗ nào, và khi gặp một câu hỏi thiết kế thì nó thuộc **HLD** (các thành phần phối hợp ra sao) hay **LLD** (bên trong một thành phần làm ra sao)?

:::scenario
Một lập trình viên làm ứng dụng đặt xe. Bản thử nghiệm chạy mượt với 10 người trong công ty; mỗi hàm đều có test và chạy đúng khi đứng một mình.

Ngày ra mắt, khoảng **100.000 người mở app cùng lúc** (giả định). Ba chuyện xảy ra trong cùng buổi tối: app chậm dần vì tài xế gửi vị trí liên tục; hai khách bấm đặt **cùng một chiếc xe** trong cùng một giây và cả hai đều nhận "đặt thành công"; và lúc 19:00 một máy chủ ngừng hoạt động, kéo theo mọi khách đang kết nối vào máy đó.

Lạ ở chỗ: không hàm nào sai khi chạy một mình. Vậy cái gì sai?
:::

:::problem
Ba phản xạ đầu tiên của hầu hết lập trình viên, và vì sao mỗi cái hỏng một kiểu khác nhau:

1. **Viết code nhanh hơn.** Tối ưu từng hàm. Nhưng nút thắt nằm ở chỗ *nhiều thứ phối hợp với nhau* (bao nhiêu yêu cầu đổ vào cùng lúc, dữ liệu nằm ở đâu), không nằm trong một hàm. Hàm nhanh gấp đôi không cứu được chuyện hai khách đặt trùng xe.
2. **Mua một máy to hơn.** Giải được một phần chuyện chậm. Nhưng máy nào cũng có trần, và vẫn chỉ có *một* máy: nó chết thì cả hệ thống chết, như chuyện lúc 19:00.
3. **Chạy nhiều bản sao giống hệt nhau.** Chịu tải tốt hơn, nhưng sinh ra vấn đề mới: hai bản sao mỗi bản tự nhớ xe nào còn trống, nên có thể cùng giao một chiếc xe cho hai khách — vì không bản nào biết bản kia vừa làm gì.

Cả ba cách đều né cùng một câu hỏi: **các thành phần của hệ thống phối hợp với nhau thế nào để hệ thống vẫn đúng khi tải tăng và khi có thứ hỏng?** Câu hỏi đó cần một mức suy nghĩ riêng, không phải thêm kỹ năng viết code.
:::

:::analogy
Viết code giống **nấu một món ăn ngon**: bạn lo công thức, độ chín, gia vị. Thiết kế hệ thống giống **vận hành cả một nhà hàng**: bếp ở đâu, quầy gọi món nối với bếp thế nào, kho để ở đâu, order đi qua những khâu nào, và chuyện gì xảy ra khi một đầu bếp nghỉ đột xuất giữa giờ cao điểm.

Hai mức nhìn nhà hàng đó chính là HLD và LLD: **sơ đồ mặt bằng** (bếp, quầy, kho, đường đi của order) và **quy trình, công thức bên trong từng trạm bếp**.

**Chỗ phép ví dụ sai:** thuê thêm đầu bếp mất cả tuần, còn nhân bản một server chỉ mất vài phút — nhưng nhân bản *dữ liệu dùng chung* thì khó hơn nhiều (chuyện hai khách đặt trùng xe). Và nhân viên nghỉ thì thấy ngay, còn lỗi trong hệ thống thường im lặng, đến khi khách phàn nàn mới biết.
:::

:::terms
- **System Design (thiết kế hệ thống)** — quá trình thiết kế kiến trúc, thành phần, cơ sở dữ liệu, cách giao tiếp và luồng xử lý của một hệ thống phần mềm để đáp ứng yêu cầu nghiệp vụ và kỹ thuật.
- **Thành phần (component)** — một phần có vai trò riêng trong hệ thống: một service, một database, một hàng đợi, một bộ nhớ đệm… Cách hai thành phần nói chuyện với nhau là một phần của thiết kế.
- **Scalability (khả năng mở rộng)** — hệ thống vẫn đáp ứng tốt khi tải tăng (nhiều người dùng, nhiều dữ liệu hơn) mà không phải viết lại từ đầu.
- **Reliability (độ tin cậy)** — hệ thống tiếp tục làm đúng việc, kể cả khi một số thành phần hỏng.
- **High-Level Design (HLD)** — thiết kế mức tổng thể: hệ thống gồm những thành phần nào và chúng giao tiếp ra sao.
- **Low-Level Design (LLD)** — thiết kế mức chi tiết: bên trong từng thành phần được tổ chức và lập trình thế nào (class, interface, phương thức, logic).
- **Trade-off (đánh đổi)** — chọn một lợi ích nghĩa là chấp nhận mất một thứ khác; không phương án nào thắng mọi tiêu chí.
:::

## Ba triệu chứng, ba câu hỏi không nằm trong hàm nào

Quay lại buổi tối ra mắt. Mỗi triệu chứng chỉ ra một câu hỏi mà nhìn vào một hàm sẽ không bao giờ thấy.

| Triệu chứng | Câu hỏi thật sự | Thuộc tính cần thiết kế |
|---|---|---|
| App chậm khi nhiều người dùng cùng lúc | Khi tải tăng 10 lần, 100 lần thì sao? | **Scalability** |
| Một máy chết là cả hệ thống chết | Nếu một thành phần hỏng, phần còn lại có tiếp tục chạy không? | **Reliability** |
| Hai khách cùng "đặt thành công" một xe | Ai là nơi duy nhất quyết định một xe đã có chủ? | Tính đúng đắn của dữ liệu dùng chung (học ở module consistency) |

:::concept
**System Design** là nghĩ về *cách nhiều thành phần phối hợp với nhau* để hệ thống đáp ứng yêu cầu, chạy ổn định và mở rộng được. Coding giải một bài toán cụ thể; System Design quyết định các mảnh ghép nằm ở đâu, nói chuyện với nhau thế nào, và chuyện gì xảy ra khi một mảnh hỏng. Với ứng dụng đặt xe, đó là những câu hỏi như:

- Xử lý 100.000 người đồng thời thế nào?
- Cập nhật vị trí tài xế theo thời gian thực ra sao?
- Tránh hai khách đặt cùng một xe thế nào?
- Một server chết thì hệ thống có tiếp tục chạy không?
- Tối ưu chi phí vận hành thế nào?
:::

Con số làm cho những câu hỏi này cụ thể. Hãy xem riêng chuyện vị trí tài xế.

:::example{id="ex-load"}
**Giả định minh hoạ:** có **20.000 tài xế đang online**, mỗi tài xế gửi vị trí **1 lần mỗi 5 giây**.

- Số cập nhật mỗi giây: `20.000 ÷ 5 = 4.000 cập nhật/giây`.
- Nếu *lưu hết* mọi cập nhật: `4.000 × 86.400 giây/ngày = 345.600.000 bản ghi/ngày` (khoảng 346 triệu).

Lúc này bạn chưa cần biết 4.000 lần mỗi giây là nhiều hay ít; bài sau sẽ dạy cách ước tính và so với giới hạn của một máy. Điều cần thấy ở đây: không hàm nào trong code chứa hai con số này. Nhưng chúng buộc ta trả lời những câu hỏi thiết kế: một máy có chịu nổi 4.000 lần ghi mỗi giây không? Có thật sự cần *lưu lịch sử* vị trí, hay chỉ cần vị trí mới nhất? Câu trả lời thay đổi hẳn cách chọn nơi lưu — và là ví dụ đầu tiên của việc *con số sinh ra quyết định thiết kế* (học kỹ ở module ước tính dung lượng).
:::

:::checkpoint{id="cp-beyond-code" objective="1"}
**Câu hỏi.** Trong bốn câu hỏi sau về app đặt xe, những câu nào **không** thể giải chỉ bằng cách sửa bên trong một hàm duy nhất?

a) Hàm tính giá cước trả sai khi quãng đường bằng 0 km.
b) Làm sao hệ thống nhận được 4.000 cập nhật vị trí mỗi giây mà không chậm, nếu một máy không đủ sức?
c) Máy chủ chết thì khách còn đặt được xe không?
d) Hai khách đang kết nối vào hai máy chủ khác nhau cùng bấm đặt một xe: bằng cách nào hệ thống chọn đúng một người?

**Đáp án.** b, c và d. Câu (a) là lỗi nằm gọn trong một hàm — sửa hàm là xong. Câu (b), (c), (d) đều nói về *sự phối hợp giữa nhiều máy hoặc nhiều người dùng đồng thời*: lời giải nằm ở chỗ đặt dữ liệu, chia tải và chia việc giữa các thành phần. Riêng (d): mỗi máy chỉ thấy trạng thái của riêng mình nên không hàm nào trên một máy tự quyết được ai thắng; cần một nơi quyết định chung (xem ví dụ "Cùng một yêu cầu, hai độ cao").
:::

## HLD: nhìn từ xa

Để quyết định những chuyện trên, ta cần một tấm bản đồ chỉ có **thành phần và đường giao tiếp**, không có chi tiết bên trong. Đó là High-Level Design.

:::figure{id="fig-hld-view" kind="architecture" caption="HLD nhìn từ xa: mỗi hộp là một service hoặc kho dữ liệu, mỗi mũi tên là một đường giao tiếp"}
```mermaid
flowchart LR
  R["App khách"] --> GW["Cổng vào<br/>nhận mọi yêu cầu"]
  D["App tài xế"] --> GW
  GW --> BK["Dịch vụ đặt xe"]
  GW --> LOC["Dịch vụ vị trí"]
  BK --> DB[("DB đặt xe")]
  LOC --> FAST[("Kho vị trí<br/>truy cập nhanh")]
  BK --> NT["Dịch vụ thông báo"]
```
:::

Đọc hình từ trái sang phải: hai app đi vào qua một *cổng vào* (nơi mọi yêu cầu đi qua trước khi tới đúng dịch vụ), cổng chuyển yêu cầu đặt xe tới *Dịch vụ đặt xe* và yêu cầu vị trí tới *Dịch vụ vị trí*. Mỗi dịch vụ giữ dữ liệu của mình ở một kho riêng (vị trí tài xế đổi liên tục nên được giữ ở một *kho truy cập nhanh*, ưu tiên tốc độ đọc ghi), và việc đặt xe thành công thì báo cho *Dịch vụ thông báo*. Hình chỉ cho thấy *ai nói chuyện với ai*; nó không nói gì về class hay hàm bên trong các hộp. Không phải hệ thống nào cũng cần đủ các thành phần này — một hệ thống nhỏ hơn có thể chỉ cần một vài hộp.

## LLD: phóng to vào một hộp

Giờ chọn đúng một hộp, *Dịch vụ đặt xe*, và phóng to. Câu hỏi đổi hẳn: không còn "ai nói chuyện với ai" mà là "trong hộp này ai chịu trách nhiệm gì, và code được tổ chức thế nào để dễ sửa, dễ thêm tính năng, dễ kiểm thử". Đó là Low-Level Design.

:::figure{id="fig-lld-view" kind="graph" caption="LLD phóng to vào một hộp: bên trong Dịch vụ đặt xe là các class và interface với trách nhiệm riêng"}
```mermaid
classDiagram
  class BookingService {
    +book(riderId, driverId) Booking
  }
  class Booking {
    -status
    +confirm()
    +cancel()
  }
  class Driver {
    -status
    +reserve() bool
    +release()
  }
  class DriverRepository {
    <<interface>>
    +findById(id) Driver
    +save(driver)
  }
  BookingService --> DriverRepository : dùng
  BookingService ..> Booking : tạo
  Booking --> Driver : giữ chỗ khi confirm
```
:::

Đọc hình (trong bài này `Driver` đại diện cho một xe cùng tài xế đang nhận chuyến): `BookingService` là chỗ nhận lệnh đặt xe. Nó lấy tài xế qua `DriverRepository` — một *interface*, tức bản mô tả "cần làm được những việc gì" mà không nói làm bằng cách nào, nên bên dưới có thể là bất kỳ kho dữ liệu nào. Sau đó nó tạo một `Booking`; khi `Booking.confirm()` được gọi, `Booking` yêu cầu `Driver` giữ chỗ bằng `reserve()`. Mỗi class có một trách nhiệm rõ. Đây là nơi thuật ngữ như OOP, SOLID, Design Patterns xuất hiện — mọi thứ trong track LLD của khoá học.

## So sánh HLD và LLD

Hai hình trên cho thấy hai độ cao. Bảng sau gom khác biệt thành các tiêu chí. Hai từ cần nhớ ở dòng "mục tiêu": **maintainability** là code dễ hiểu và dễ sửa; **extensibility** là dễ thêm tính năng mới mà không phải viết lại phần cũ.

:::figure{id="fig-compare" kind="table" caption="HLD và LLD khác nhau ở phạm vi, đơn vị thiết kế, mục tiêu, sơ đồ và cách kiểm thử"}
| Tiêu chí | High-Level Design (HLD) | Low-Level Design (LLD) |
|---|---|---|
| Phạm vi | Toàn hệ thống | Bên trong một ứng dụng/service |
| Đơn vị thiết kế | Service, server, database | Class, object, interface, method |
| Câu hỏi chính | Hệ thống gồm những thành phần nào, giao tiếp ra sao? | Bên trong từng thành phần được thiết kế và lập trình thế nào? |
| Mục tiêu | Scalability, reliability | Maintainability, extensibility |
| Kiến thức nền | Hệ phân tán, dữ liệu, mạng | OOP, SOLID, Design Patterns |
| Sơ đồ thường dùng | Sơ đồ kiến trúc, luồng dữ liệu | Class diagram, sequence diagram, state diagram |
| Cách kiểm thử | Load test, chaos test (cố ý làm hỏng một thành phần) | Unit test, integration test |
| Kết quả | Kiến trúc tổng thể của hệ thống | Bản thiết kế chi tiết để lập trình |
:::

Ranh giới giữa hai mức không phải một đường kẻ cứng. Một số mối quan tâm (như xử lý đồng thời, hay xử lý lỗi) xuất hiện ở cả hai mức, ở hai độ chi tiết. Phần tiếp theo cho thấy điều đó bằng chính một yêu cầu.

## Cùng một yêu cầu, hai độ cao

Lấy yêu cầu đã làm hỏng buổi ra mắt: **không giao một chiếc xe cho hai khách**. Ta giải nó hai lần.

:::example{id="ex-same-requirement"}
| | Ở mức HLD | Ở mức LLD |
|---|---|---|
| **Câu hỏi** | Ai là nơi *duy nhất* quyết định một xe đã có chủ? | Trong Dịch vụ đặt xe, trạng thái của xe đổi thế nào, và hai lệnh đồng thời được xử lý ra sao? |
| **Lời giải** | Mọi lệnh đặt đi qua một Dịch vụ đặt xe; trạng thái xe nằm ở *một* kho dữ liệu có thao tác "giữ chỗ nếu còn trống" mang tính **nguyên tử** (xảy ra trọn vẹn hoặc không xảy ra, không bị xen giữa). Không để mỗi bản sao server tự nhớ. | `Driver` có trạng thái RẢNH → ĐÃ GIỮ (khi `reserve()` thành công) → ĐANG CHẠY (khi khách lên xe); `release()` trả xe về RẢNH khi chuyến bị huỷ hoặc kết thúc. `reserve()` chỉ thành công khi đang RẢNH, ngược lại trả `false` (báo thất bại); `Booking` xử lý trường hợp `reserve()` thất bại (thử xe khác hoặc báo khách). |
| **Đơn vị thiết kế** | Service, kho dữ liệu | Class, phương thức, trạng thái |
| **Cách kiểm thử** | Hai app gửi lệnh cùng một lúc: chỉ một thành công | Gọi `reserve()` lần thứ hai trên cùng một `Driver`: phải thất bại |
| **Hỏng thì lộ ra thế nào** | Hai bản sao server cùng giao một xe | Quên kiểm tra trạng thái, hoặc hai luồng cùng thấy xe RẢNH |
:::

Hai lời giải bổ sung nhau chứ không thay nhau: nếu HLD để mỗi bản sao server tự nhớ xe nào rảnh thì `reserve()` hoàn hảo vẫn không cứu được, vì mỗi bản sao có một đối tượng `Driver` riêng. Ngược lại HLD đúng mà `reserve()` quên kiểm tra trạng thái thì vẫn giao trùng. Cách thực hiện cụ thể (khoá, giao dịch, kiểm soát đồng thời) sẽ học ở các module về cơ sở dữ liệu và concurrency.

:::decision
Khi nhận một câu hỏi thiết kế, hỏi theo thứ tự này để xếp nó vào đúng mức:

| Thứ tự | Câu hỏi | Nếu "có" |
|---|---|---|
| 1 | Đơn vị đang bàn là service, server, database, hàng đợi, bộ nhớ đệm? | **HLD** |
| 2 | Đơn vị đang bàn là class, interface, phương thức, pattern? | **LLD** |
| 3 | Câu hỏi có dạng "bao nhiêu người cùng lúc", "máy chết thì sao", "dữ liệu nằm ở đâu"? | **HLD** |
| 4 | Câu hỏi có dạng "ai chịu trách nhiệm gì trong code", "thêm loại mới mà không sửa code cũ"? | **LLD** |
| 5 | Câu hỏi thuộc cả hai (như "không giao trùng xe")? | Tách làm hai: *ai quyết định* (HLD), rồi *quyết định bằng cách nào trong code* (LLD) |
:::

:::checkpoint{id="cp-classify" objective="2"}
**Câu hỏi.** Xếp mỗi câu hỏi sau vào HLD hay LLD, và nói đơn vị thiết kế mà bạn dựa vào:

1. Nên chia app đặt xe thành những service nào?
2. Class `Driver` nên có những phương thức nào?
3. Vị trí tài xế nên lưu trong database thường hay trong kho truy cập nhanh?
4. Làm sao thêm loại phương tiện "xe máy điện" mà không phải sửa code đặt xe hiện có?

**Đáp án.** (1) HLD — đơn vị là service. (2) LLD — đơn vị là class và phương thức. (3) HLD — đơn vị là kho dữ liệu, và câu hỏi về nơi dữ liệu nằm. (4) LLD — đơn vị là class/interface, và đây là câu hỏi về khả năng mở rộng (extensibility) của code. Nếu bạn xếp (3) vào LLD vì "có chữ lưu", hãy nhìn lại: ta đang chọn *thành phần nào* giữ dữ liệu, chưa bàn đến class nào trong code.
:::

:::checkpoint{id="cp-two-levels" objective="3"}
**Câu hỏi.** Một đội thiết kế HLD cho đặt xe sao cho mỗi bản sao server tự nhớ xe nào đang rảnh trong bộ nhớ của mình, nhưng cài đặt `Driver.reserve()` hoàn hảo (kiểm tra trạng thái đúng). Hệ thống có còn giao trùng xe không?

**Đáp án.** Có. `reserve()` chỉ bảo vệ trạng thái của đối tượng `Driver` *trong một bản sao*. Hai bản sao mỗi bản có một đối tượng `Driver` riêng, cả hai đều thấy xe RẢNH và cả hai đều giữ chỗ thành công. Lời giải đúng ở mức LLD không thay được lời giải ở mức HLD (phải có *một* nơi quyết định), và ngược lại.
:::

## Thiết kế bao nhiêu là đủ?

Đến đây dễ rút ra kết luận "thiết kế càng nhiều càng tốt". Không phải vậy.

:::tradeoff
**Đầu tư thiết kế sớm** đổi lấy ít bất ngờ về sau, nhưng tốn thời gian và có thể thiết kế cho một tương lai không bao giờ đến.

- **Quyết định khó đảo ngược** (cách mô hình hoá dữ liệu, ranh giới giữa các service) đáng nghĩ kỹ ngay từ đầu, vì sửa về sau tốn rất nhiều.
- **Quyết định dễ đảo ngược** (chọn thư viện, thêm bộ nhớ đệm khi đã đo thấy cần) có thể chọn bản đơn giản trước, đo, rồi thêm.
- **Không cần thiết kế quy mô lớn khi:** công cụ nội bộ vài chục người dùng, bản thử nghiệm để kiểm chứng ý tưởng, hoặc hệ thống mà tải thực tế còn nhỏ hơn rất xa so với giới hạn của một máy. Khi đó một máy chủ cộng một database (kèm sao lưu) thường là thiết kế đúng.
- **Chỉ nên phức tạp hơn** khi yêu cầu thật sự đòi hỏi: tải lớn, dữ liệu lớn, cần chịu lỗi, nhiều đội cùng sửa một hệ thống.
:::

:::failure
Có hai kiểu hỏng, ngược chiều nhau:

- **Bỏ qua thiết kế:** hệ thống chạy tốt lúc nhỏ rồi sập hoặc sai dữ liệu đúng lúc đông người nhất (như buổi ra mắt ở đầu bài). Sửa lúc đó đắt vì dữ liệu và người dùng thật đã ở trong hệ thống.
- **Thiết kế quá tay:** mỗi thành phần thêm vào là thêm một thứ có thể hỏng, thêm chi phí, thêm thứ cần người vận hành, và thêm chỗ để người mới đọc lạc. Một đội năm người vận hành sáu service và một cụm hàng đợi cho 80 người dùng nội bộ sẽ dành phần lớn thời gian cho hạ tầng thay vì tính năng.

Cách giảm thiểu cả hai: bắt đầu từ **yêu cầu và con số thật** (bài sau sẽ học), và chỉ thêm thành phần khi có áp lực cụ thể buộc phải thêm.
:::

:::checkpoint{id="cp-overdesign" objective="4"}
**Câu hỏi.** Đội 5 người làm công cụ đặt phòng họp nội bộ cho 80 nhân viên. Trưởng nhóm đề xuất chia ứng dụng thành 6 microservice (6 dịch vụ nhỏ chạy riêng, nói chuyện với nhau qua mạng) và dùng thêm hàng đợi tin nhắn (thành phần chuyển tin giữa các dịch vụ) "để sau này scale". Nêu hai hậu quả của đề xuất này và một câu hỏi bạn sẽ hỏi trước khi quyết định.

**Đáp án.** Hậu quả: (1) tăng số thứ có thể hỏng và phải vận hành, đội 5 người mất thời gian cho hạ tầng thay vì tính năng; (2) giao tiếp giữa nhiều service sinh thêm các lỗi phối hợp mà một ứng dụng đơn lẻ không có. Câu hỏi nên hỏi: *tải thực tế dự kiến là bao nhiêu, và có yêu cầu nào (chịu lỗi, nhiều đội cùng sửa) mà một máy cộng một database không đáp ứng được không?* "Sau này scale" không phải yêu cầu; nếu cần, có thể tách service về sau khi đã có số đo.
:::

## Khoá học đặt từng thứ ở đâu

Hai mức nhìn HLD và LLD cũng chính là hai trục của khoá học. Khoá học chia thành các **track** (mỗi track là một mảng lớn gồm nhiều module, mỗi module gồm vài bài). Mỗi trục có một track lý thuyết và một track bài toán thực hành; cuối cùng là track phỏng vấn.

:::figure{id="fig-map" kind="table" caption="Khoá học đặt HLD và LLD ở đâu: lý thuyết, bài toán thực hành và phỏng vấn"}
| Mức | Học khái niệm | Luyện bằng bài toán | Trình diễn trong phỏng vấn |
|---|---|---|---|
| **HLD** | Track High-Level Design | Track bài toán thực hành HLD (vd rút gọn link, hệ thống thông báo) | Phỏng vấn HLD |
| **LLD** | Track Low-Level Design | Track bài toán thực hành LLD (vd đặt chỗ, máy trạng thái) | Phỏng vấn LLD |
:::

:::pitfall
- **"System Design là vẽ sơ đồ có Kafka, Kubernetes, microservices."** Người ta tin vậy vì hình mẫu phổ biến nhất là sơ đồ nhiều hộp. Thực ra sơ đồ chỉ là *kết quả*; công việc chính là suy ra vì sao mỗi hộp có mặt từ yêu cầu và con số. Quay lại ví dụ đặt phòng họp: một hộp đủ, và đó là thiết kế tốt.
- **"HLD quan trọng, LLD chỉ là viết code."** Dễ tin vì LLD trông gần với code. Nhưng ví dụ "không giao trùng xe" cho thấy một nửa lời giải nằm ở cách thiết kế class; LLD quyết định mã có dễ sửa, dễ thêm, dễ kiểm thử không.
- **"Có một kiến trúc đúng duy nhất."** Dễ tin vì sách và video thường trình bày một lời giải hoàn chỉnh. Thực ra mỗi lời giải là một bộ đánh đổi cho một bộ yêu cầu; đổi yêu cầu (tải, ngân sách, độ chính xác) thì lời giải tốt cũng đổi.
:::

:::takeaway
1. **System Design là thiết kế sự phối hợp giữa các thành phần** để hệ thống vẫn đúng, vẫn chạy và vẫn thay đổi được khi tải tăng hoặc khi có thứ hỏng — những chuyện nằm ngoài mọi hàm đơn lẻ.
2. **HLD vẽ các thành phần và đường giao tiếp; LLD thiết kế bên trong từng thành phần.** Cùng một yêu cầu thường có lời giải ở cả hai mức, và lời giải đúng ở mức này không thay được mức kia.
3. **Thiết kế vừa đủ, theo yêu cầu và con số thật.** Không phải hệ thống nào cũng cần mọi thành phần; thiết kế quá tay cũng là một kiểu hỏng.
:::
