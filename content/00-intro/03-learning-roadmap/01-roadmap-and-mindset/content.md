---
lesson: intro/learning-roadmap/roadmap-and-mindset
---

# Lộ trình học & tư duy đúng khi học System Design

System Design có rất nhiều chủ đề và công nghệ, và hầu như ai cũng bắt đầu bằng một câu hỏi: học gì trước, học đến đâu thì đủ? Bài này trả lời hai câu hỏi tách bạch: **học theo thứ tự nào** (lộ trình), và **học mỗi thứ bằng những câu hỏi nào** (tư duy) để kiến thức không rơi rụng thành một danh sách tên công nghệ.

:::scenario
Chi là lập trình viên backend, quyết tâm học System Design trong sáu tháng, mỗi ngày khoảng 1,5 giờ. Chi lưu một danh sách **60 công nghệ** (giả định) từ một bài lộ trình học trên mạng và bắt đầu với Kubernetes vì đang hot.

Sáu tháng sau, Chi kể được tên Kafka, Redis, Cassandra, gRPC. Nhưng khi đồng nghiệp hỏi: "Ở hệ thống này **vì sao cần Redis**? **Nếu Redis chết thì sao**?", Chi không trả lời được — dù đã dùng Redis nhiều lần.

Chi đã dành khoảng 270 giờ. Vậy giờ đã đi đâu?
:::

:::problem
Ba cách học quen thuộc, mỗi cách hỏng một kiểu:

1. **Học theo độ hot hoặc ngẫu nhiên.** Hỏng ở *thứ tự*: học Kubernetes khi chưa hiểu mạng và HTTP thì không biết vì sao nó được sinh ra, và mỗi chỗ vấp lại phải quay đi học một nền khác.
2. **Học lần lượt hết danh sách.** Hỏng ở *độ sâu*: 270 giờ chia cho 60 công nghệ là **4,5 giờ mỗi công nghệ** — vừa đủ để nhớ tên và chạy được vài lệnh, không đủ để hiểu khi nào không nên dùng.
3. **Học thuộc "công nghệ X dùng cho việc Y".** Hỏng ở *khả năng áp dụng*: gặp tình huống mới, hoặc bị hỏi "nếu X hỏng thì sao", là bí.

Câu hỏi thật sự: **học thứ gì trước, và học mỗi thứ để trả lời những câu hỏi nào?**
:::

:::analogy
Hãy nghĩ đến học nấu ăn. Người thuộc công thức 60 món, gặp nguyên liệu lạ là bí. Người hiểu **kỹ thuật** (vì sao xào cần lửa lớn, vì sao kho cần lửa nhỏ) nấu được cả món chưa từng thấy. Công nghệ giống công thức; còn *vì sao cần, khi nào dùng, hỏng thì sao, đổi lấy gì* mới là kỹ thuật.

**Chỗ phép ví dụ sai:** nấu hỏng một bữa thì rẻ, còn thử sai một hệ thống ở quy mô thật thì rất đắt, và người học thường không có sẵn hệ thống lớn để thử. Vì vậy ta "thử sai trên giấy": bằng ước tính con số (bài trước) và bằng bốn câu hỏi (bài này).
:::

:::terms
- **Redis** — phần mềm lưu dữ liệu dạng *key-value* (mỗi giá trị được tra bằng một khoá) ngay trong bộ nhớ nên rất nhanh; thường được dùng làm **bộ nhớ đệm (cache)**, tức nơi giữ bản sao dữ liệu hay đọc để khỏi phải đọc lại từ database chậm hơn.
- **Mức ưu tiên (level)** — một trong năm mức (1 là bắt buộc, 5 là chuyên sâu) cho biết một chủ đề nên học sớm hay muộn. Mỗi module của khoá học được gắn một mức.
- **Thẻ bốn câu hỏi (design-thinking checklist)** — bốn câu hỏi áp lên mọi công nghệ: tại sao cần, khi nào dùng và không dùng, hỏng thì sao, đánh đổi là gì.
- **Bài toán thực hành (case study)** — một bài thiết kế trọn vẹn (vd rút gọn link, hệ thống thông báo) dùng để *áp dụng* nhiều chủ đề cùng lúc.
:::

## Thứ tự: năm mức ưu tiên

Người mới không cần học mọi thứ cùng lúc. Các chủ đề được chia thành năm mức, từ bắt buộc đến chuyên sâu, cho cả hai mảng HLD và LLD.

:::figure{id="fig-levels" kind="table" caption="Năm mức ưu tiên: học nền trước, chuyên sâu sau, cho cả HLD và LLD"}
| Mức | Tên | HLD | LLD |
|---|---|---|---|
| 1 | Bắt buộc | Networking, API, SQL, Database Design, OOP, SOLID | OOP, SOLID, UML, Clean Code |
| 2 | Rất quan trọng | Caching, Load Balancing, Message Queue, Scalability | Design Patterns, Refactoring, Dependency Injection |
| 3 | Trung cấp | Microservices, Security, Docker, Clean Architecture | Repository, Unit of Work, Clean Architecture, Testing |
| 4 | Nâng cao | Distributed Systems, DDD, Saga, CQRS, Kubernetes | DDD, CQRS, State Machine, Concurrency |
| 5 | Chuyên sâu | Consensus, Multi-region, Disaster Recovery, Cost Optimization | Rule Engine, Workflow Engine, Performance Optimization, Enterprise Patterns |
:::

Bảng này là gợi ý thứ tự học phổ biến; khoá học dựa vào đó để gắn mức cho từng module, và một vài chủ đề được gộp hoặc xếp lệch một mức (vd Consensus ở bảng là mức 5, còn module Consensus trong khoá học là mức 4). OOP, SOLID và Clean Architecture xuất hiện ở cả hai cột vì là nền chung của hai mảng. Điều đáng hiểu hơn bảng là **vì sao** có thứ tự: chủ đề ở mức cao *dùng* chủ đề ở mức thấp.

:::figure{id="fig-deps" kind="graph" caption="Một chuỗi phụ thuộc có thật trong khoá học: muốn học Saga cần Messaging, Architecture Styles và Consensus, và chúng lại dựa trên Scalability, API Design, Fundamentals"}
```mermaid
flowchart LR
  F["Fundamentals<br/>mức 1"] --> SC["Scalability<br/>mức 2"]
  API["API Design<br/>mức 1"] --> MSG["Messaging<br/>mức 2"]
  API --> AS["Architecture Styles<br/>mức 3"]
  SC --> MSG
  SC --> AS
  MSG --> DP["Distributed Patterns<br/>Saga, mức 4"]
  AS --> DP
  CON["Consensus<br/>mức 4"] --> DP
```
:::

Hình dùng *tên module trong khoá học* và *mức của module đó* (không phải mức trong bảng trên): Messaging gồm các chủ đề message queue; Architecture Styles gồm monolith và microservices; Fundamentals gồm yêu cầu và chỉ số hiệu năng. *Saga* là một mẫu thiết kế để giữ dữ liệu nhất quán khi một thao tác đi qua nhiều dịch vụ.

Mũi tên chỉ hướng học: từ thứ học trước sang thứ học sau. Để thấy một chủ đề cần gì, đọc ngược từ phải sang trái: Distributed Patterns (nơi có Saga) cần ba thứ ở bên trái nó; mỗi thứ đó lại cần các thứ ở mức thấp hơn (Messaging cần API Design và Scalability; Scalability cần Fundamentals). Hình đã rút gọn: Consensus còn cần hai module khác ở mức 4 là Consistency & CAP và Time & Ordering. Nếu bạn nhảy thẳng tới Saga, bạn sẽ vấp ở từng mũi tên đi vào.

:::checkpoint{id="cp-order" objective="1"}
**Câu hỏi.** Công ty bạn đang dùng microservices và bạn muốn học Saga ngay. Dựa vào hình phụ thuộc, nêu ba chủ đề trực tiếp cần chắc trước, và một chủ đề ở mức 1 đứng sau chúng.

**Đáp án.** Ba chủ đề trực tiếp: Messaging, Architecture Styles (nơi có microservices) và Consensus. Ở mức 1, ví dụ API Design hoặc Fundamentals (Messaging cần API Design; Scalability cần Fundamentals). Nếu công việc cần Saga ngay tuần này, bạn vẫn có thể đọc Saga trước; nhưng hãy ghi lại những chỗ không hiểu và quay về lấp đúng chủ đề nền ở mũi tên tương ứng, thay vì tiếp tục cố đọc.
:::

## Quỹ thời gian: vì sao phải chọn lọc

Thứ tự chưa đủ; còn phải tính xem có bao nhiêu thời gian.

:::example{id="ex-budget"}
**Giả định:** học khoảng **1–2 giờ mỗi ngày** (giả định tham khảo cho người đã đi làm); ta lấy **1,5 giờ/ngày**, sáu tháng ≈ **180 ngày** (6 × 30, chưa trừ ngày nghỉ), và một danh sách **60 công nghệ** (giả định).

| Đại lượng | Phép tính | Kết quả |
|---|---|---|
| Tổng quỹ thời gian | `180 ngày × 1,5 giờ/ngày` | 270 giờ |
| Giờ cho mỗi công nghệ nếu học hết danh sách | `270 ÷ 60` | 4,5 giờ/công nghệ |
| Giờ cho mỗi chủ đề nếu chỉ chọn 15 chủ đề trọng tâm | `270 ÷ 15` | 18 giờ/chủ đề |
| Giờ mỗi tháng | `270 ÷ 6` | 45 giờ/tháng |

**Đọc kết quả:** 4,5 giờ chỉ đủ biết tên; 18 giờ đủ để đọc bài, làm checkpoint và áp vào một bài toán nhỏ. Chọn lọc không phải lười: đó là cách duy nhất để có chiều sâu trong quỹ thời gian hữu hạn.
:::

Một lộ trình sáu tháng gợi ý, mỗi tháng 45 giờ, đi từ nền đến chọn lọc, gộp cả HLD và LLD (nếu bạn ưu tiên một mảng, dồn giờ của mảng kia sang). Đây là gợi ý của khoá học dựa trên năm mức ở trên, **không** phải một chuẩn: bạn nên điều chỉnh theo mục tiêu của mình.

:::figure{id="fig-plan" kind="table" caption="Lộ trình sáu tháng gợi ý: mỗi tháng 45 giờ, đi từ nền đến chọn lọc, luôn kèm thực hành"}
| Tháng | Giờ | Mức | Trọng tâm | Kiểm tra bằng |
|---|---|---|---|---|
| 1 | 45 | 1 | HLD: yêu cầu và chỉ số hiệu năng, mạng, API, SQL và thiết kế database | Thẻ bốn câu hỏi cho từng chủ đề |
| 2 | 45 | 1–2 | LLD: OOP, SOLID, UML, Clean Code. HLD: ước tính tải, tư duy đánh đổi, Scalability | Ước tính tải cho một đề bất kỳ |
| 3 | 45 | 2 | HLD: Caching, Load Balancing, Message Queue. LLD: Design Patterns, Refactoring | 2–3 bài toán thực hành nền tảng |
| 4 | 45 | 3 | HLD: kiến trúc (microservices), Security, Docker. LLD: Testing, Clean Architecture, Repository | Bài toán thực hành, viết lý do chọn |
| 5 | 45 | 4 (chọn lọc) | Hệ phân tán (gồm Consensus), Saga, CQRS, Kubernetes; LLD: DDD, State Machine, Concurrency — chỉ những gì cần | Bài toán thực hành lớn hơn |
| 6 | 45 | 5 (chọn lọc) + luyện tập | Chuyên sâu theo mục tiêu; ôn tập; mô phỏng phỏng vấn | Mô phỏng phỏng vấn, nhờ người nhận xét |
:::

:::decision
Chọn trọng tâm theo mục tiêu của bạn (đây là gợi ý, không phải quy tắc cứng):

| Mục tiêu | Trọng tâm | Nên rút gọn |
|---|---|---|
| Phỏng vấn trong vài tháng tới | Mức 1–2 thật chắc, ước tính tải, bài toán thực hành, track Phỏng vấn | Chuyên sâu mức 5 |
| Làm backend hằng ngày, gặp vấn đề thật | Mức 1–3, học theo vấn đề đang gặp; vẫn lấp nền song song | Chủ đề chưa dính tới công việc |
| Hướng tới thiết kế hệ thống lớn | Đủ nền mức 1–3, rồi đào sâu mức 4–5 | Giảm bớt giờ cho LLD nếu không viết code nhiều (nhưng không bỏ hẳn: nền OOP và SOLID vẫn cần) |
:::

:::checkpoint{id="cp-hours" objective="2"}
**Câu hỏi.** Bạn chỉ có **1 giờ mỗi ngày**, và lộ trình cần 270 giờ. (a) Mất bao lâu? (b) Nếu vẫn muốn xong trong 6 tháng (180 ngày), bạn có bao nhiêu giờ, thiếu bao nhiêu, và nên cắt phần nào?

**Đáp án.** (a) `270 ÷ 1 = 270 ngày ≈ 9 tháng`. (b) Trong 180 ngày bạn có `180 × 1 = 180 giờ`, thiếu `270 − 180 = 90 giờ` — đúng bằng hai tháng cuối của lộ trình. Nên cắt từ phần **chọn lọc ở mức 4–5** (và phần chuyên sâu), không cắt nền (mức 1–2), vì phần cao dùng phần nền. Nếu mục tiêu của bạn là phỏng vấn, hãy giữ phần luyện tập và mô phỏng phỏng vấn, cắt phần chuyên sâu. Cắt nền để giữ phần nâng cao là cách làm hỏng chuỗi phụ thuộc ở hình trên.
:::

## Tư duy: bốn câu hỏi cho mọi công nghệ

Thứ tự trả lời "học gì trước". Còn "học mỗi thứ để làm gì" là bốn câu hỏi mà mọi bài trong khoá học này đều quay về trả lời.

:::concept
**Thẻ bốn câu hỏi.** Với mỗi khái niệm hay công nghệ, bạn phải trả lời được:

1. **Tại sao cần nó?** Vấn đề gì xuất hiện nếu không có nó?
2. **Khi nào nên dùng — và khi nào không nên?**
3. **Nếu nó hỏng thì chuyện gì xảy ra?**
4. **Đánh đổi (trade-off) là gì?** Chọn nó thì mất gì?

Biết Redis là gì chưa đủ. Phải trả lời được *vì sao hệ thống cần Redis*, *nếu Redis lỗi thì chuyện gì xảy ra*, và *dữ liệu trong Redis không khớp với database thì xử lý thế nào*.
:::

Hãy điền thẻ cho Redis dùng làm bộ nhớ đệm trong dịch vụ rút gọn link của bài trước (bài trước chỉ nói "bộ nhớ đệm"; ở đây ta chọn Redis làm công nghệ cụ thể để minh hoạ).

:::figure{id="fig-card" kind="table" caption="Thẻ bốn câu hỏi điền sẵn cho Redis làm bộ nhớ đệm trong dịch vụ rút gọn link"}
| Câu hỏi | Trả lời (giả định minh hoạ) |
|---|---|
| **Tại sao cần?** | Lượt chuyển hướng đọc nhiều hơn ghi khoảng 100 lần, và cùng một link được bấm lặp lại. Giả định đọc từ bộ nhớ đệm mất 1 ms còn đọc database mất 20 ms; nếu phần lớn lượt đọc *trúng* bộ nhớ đệm (cache hit: dữ liệu có sẵn trong đó) thì tải đọc xuống database giảm mạnh. |
| **Khi nào dùng / không?** | Dùng khi dữ liệu được đọc lặp lại và ít đổi. Không dùng khi mỗi lần đọc một khác nhau (ít lặp lại, hiệu quả thấp) hoặc khi dữ liệu luôn phải tuyệt đối mới (vd số dư tài khoản). |
| **Hỏng thì sao?** | Nếu bộ nhớ đệm chết, mọi lượt đọc rơi xuống database; nếu database không chịu nổi tải đó, hệ thống sập dây chuyền (một chỗ hỏng kéo theo chỗ khác hỏng). Cần biết trước database chịu được bao nhiêu tải. |
| **Đánh đổi?** | Đổi *độ tươi của dữ liệu* (có thể cũ) và *một thành phần phải vận hành* lấy *tốc độ và giảm tải database*. Khi dữ liệu trong Redis lệch với database (vd link vừa hết hạn), database là nơi giữ giá trị đúng; cách giữ hai bên khớp nhau học ở module Caching. |
:::

Chi tiết từng ô trong thẻ này là nội dung của module Caching; ở đây điều cần để ý là *hình dạng* của câu trả lời: mỗi ô có một lý do hoặc một hậu quả, không có ô nào chỉ là định nghĩa.

:::steps
**Vòng học cho mỗi chủ đề (khoảng một buổi):**

1. Đọc phần tình huống và nỗi đau trước; *dự đoán* chủ đề giải vấn đề gì.
2. Đọc phần giải thích; làm mỗi checkpoint **trước khi** xem đáp án.
3. Điền thẻ bốn câu hỏi bằng lời của bạn, cho một công nghệ cụ thể.
4. Áp chủ đề vào một bài toán thực hành (bài toán nhỏ hoặc phần của bài toán lớn).
5. Quay lại sau một thời gian và tự trả lời lại câu "hỏng thì sao" mà không nhìn ghi chú.
:::

:::checkpoint{id="cp-card" objective="3"}
**Câu hỏi.** Một học viên ghi chú về message queue như sau (khoá học này chưa dạy message queue; hãy dùng hiểu biết hiện có, vì mục tiêu là nhận ra ghi chú thiếu gì): "Message queue là hàng đợi lưu tin nhắn giữa các dịch vụ. Ví dụ RabbitMQ, Kafka." Ghi chú này thiếu câu hỏi nào trong bốn câu, và với câu đầu tiên bạn sẽ bổ sung ý gì?

**Đáp án.** Thiếu cả bốn: ghi chú chỉ định nghĩa và nêu tên. Bổ sung cho câu 1 (tại sao cần), ví dụ: *khi dịch vụ gửi nhanh hơn dịch vụ nhận, hoặc khi dịch vụ nhận tạm thời chết, nếu gọi trực tiếp thì tin nhắn bị mất hoặc người gửi bị chặn; hàng đợi cho phép hai bên không phải sống cùng nhịp.* Các câu còn lại: khi nào không cần (tác vụ cần trả lời ngay trong cùng một request), hỏng thì sao (hàng đợi đầy hoặc chết), đánh đổi (thêm độ trễ và thêm một thành phần để vận hành).
:::

## Đích đến: năm năng lực

Sau khi học xong, đích không phải một danh sách công nghệ đã biết mà là những **năng lực** có thể mang sang bài toán mới (năm năng lực HLD đã gặp ở bài quy trình; ở đây đặt cạnh năm năng lực của LLD).

:::compare
| | Cốt lõi của HLD (5 năng lực) | Cốt lõi của LLD (5 năng lực) |
|---|---|---|
| 1 | Thiết kế **kiến trúc**: thành phần nào, quan hệ ra sao | **Abstraction**: trừu tượng hoá đối tượng và hành vi |
| 2 | Thiết kế **dữ liệu**: lưu gì, ở đâu, nhất quán thế nào | **Responsibility**: chia trách nhiệm giữa các class |
| 3 | Thiết kế **giao tiếp**: API, giao thức, luồng gọi | **Dependency**: quản lý sự phụ thuộc giữa các thành phần |
| 4 | Thiết kế **khả năng mở rộng**: tải tăng ×10, ×100 | **Extensibility**: mở rộng khi nghiệp vụ thay đổi |
| 5 | Thiết kế **khả năng chịu lỗi**: thành phần hỏng vẫn chạy | **Testability**: code kiểm thử được độc lập |
:::

Hai mảng này gặp nhau ở hai track bài toán thực hành (một cho HLD, một cho LLD) và ở track Phỏng vấn. Mục tiêu cuối của LLD không phải áp dụng nhiều design pattern mà là giải được nghiệp vụ bằng cấu trúc code đơn giản, rõ ràng, dễ thay đổi.

:::aside
**Tài liệu đọc thêm (danh sách tham khảo; dùng để bổ sung, không thay các bài trong khoá):**

- *Designing Data-Intensive Applications* (Martin Kleppmann): database, replication, consistency, hệ phân tán; mức trung cấp đến nâng cao.
- *System Design Interview – An Insider's Guide* (Alex Xu): thiết kế qua bài toán thực tế; mức cơ bản đến trung cấp.
- *Clean Architecture* (Robert C. Martin) và *Domain-Driven Design* (Eric Evans): tổ chức code, nghiệp vụ phức tạp; mức trung cấp trở lên.
- Cho LLD: *Head First Design Patterns*, *Clean Code*, *Refactoring* (Martin Fowler), *A Philosophy of Software Design* (John Ousterhout).
- Miễn phí: System Design Primer (GitHub), roadmap.sh, kênh ByteByteGo, High Scalability, AWS Architecture Center, Refactoring Guru, trang của Martin Fowler.

Ấn bản, nội dung và mức độ của các tài liệu này chưa được kiểm chứng lại; hãy xem qua trước khi bỏ nhiều giờ vào một cuốn.
:::

## Cái giá của cách học này

:::tradeoff
- **Theo thứ tự mặc định** (nền trước) đổi *tốc độ có ích ngay* lấy *nền chắc*. **Theo nhu cầu công việc** (cần Kafka tuần sau thì học Kafka) cho kết quả nhanh nhưng dễ hổng nền. Cách cân bằng: học theo nhu cầu, nhưng ghi lại chỗ vấp và lấp nền đúng chỗ đó.
- **Học rộng** (nhiều chủ đề, mỗi chủ đề nông) giúp biết có gì, **học sâu** (ít chủ đề, kỹ) giúp giải được vấn đề thật. Quỹ thời gian hữu hạn buộc phải chọn; thường nên sâu ở nền và rộng có chọn lọc ở phần cao.
- **Bốn câu hỏi** tốn thời gian hơn học thuộc, đổi lại chuyển được sang tình huống mới. Không cần điền thẻ đầy đủ cho thứ quá nhỏ hoặc đã quen.
:::

:::failure
Việc học cũng có thể hỏng, theo bốn kiểu:

| Kiểu hỏng | Triệu chứng | Cách giảm thiểu |
|---|---|---|
| Kế hoạch quá tham (không có ngày nghỉ hay tuần bận) | Sau vài tuần bỏ dở vì không theo kịp | Chừa một khoảng thời gian đệm cho tuần bận hoặc ốm; nếu thiếu giờ thì cắt phần chọn lọc chứ không cắt nền |
| Đọc nhiều, không tự kiểm tra | Cảm giác "hiểu rồi" nhưng không giải được bài toán | Làm checkpoint trước khi xem đáp án; điền thẻ bằng lời của mình |
| Bỏ nền để học phần cao | Không hiểu vì sao một thứ tồn tại, phải học đi học lại | Nhìn chuỗi phụ thuộc; quay lấp đúng chủ đề nền |
| Chỉ học tên công nghệ | Gặp tình huống mới hoặc câu hỏi "nếu hỏng thì sao" là bí | Với mỗi công nghệ, luôn trả lời đủ bốn câu hỏi |
:::

:::checkpoint{id="cp-self" objective="4"}
**Câu hỏi.** Hai bạn cùng dành 5 giờ học Redis. X tạo thẻ ghi nhớ "Redis = kho key-value trong bộ nhớ". Y điền thẻ bốn câu hỏi cho Redis trong dịch vụ rút gọn link. Ai sẽ trả lời tốt hơn câu "nếu Redis chết thì sao?", và vì sao?

**Đáp án.** Y. Thẻ của X là một định nghĩa; nó không chứa gì về *hậu quả khi hỏng* hay *đánh đổi*. Y đã buộc mình trả lời "hỏng thì sao" gắn với một hệ thống cụ thể (lượt đọc rơi xuống database, nguy cơ sập dây chuyền). Đây là sự khác nhau giữa học để nhớ tên và học để hiểu quyết định.
:::

:::pitfall
- **"Phải biết mọi công nghệ trong danh sách."** Dễ tin vì các roadmap liệt kê rất dài. Thực ra cần hiểu nguyên lý, ưu nhược điểm, điều kiện áp dụng và cách kết hợp; công nghệ chỉ minh hoạ. Quay lại ví dụ Chi: 60 công nghệ là 4,5 giờ mỗi cái.
- **"Học công nghệ trước, nguyên lý sau."** Dễ tin vì công nghệ cho kết quả thấy ngay (chạy được). Thực ra công nghệ đổi nhanh còn nguyên lý bền; không có nguyên lý thì không biết khi nào *không* dùng.
- **"Đọc hoặc xem nhiều là đủ."** Dễ tin vì đọc xong thấy hiểu. Thực ra phải tự kiểm tra: trả lời checkpoint không nhìn đáp án và áp vào bài toán thực hành.
- **"LLD không cần cho người làm HLD, hoặc ngược lại."** Dễ tin vì hai track tách riêng. Thực ra cùng yêu cầu thường có lời giải ở cả hai mức, như chuyện không giao một xe cho hai khách ở bài đầu.
:::

:::takeaway
1. **Học theo thứ tự phụ thuộc**: nền trước (mạng, API, SQL, OOP, SOLID), chuyên sâu sau; chủ đề cao dùng chủ đề thấp, nên nhảy cóc sẽ vấp.
2. **Chọn lọc theo quỹ thời gian và mục tiêu**: 270 giờ chia cho 60 công nghệ chỉ được 4,5 giờ mỗi cái; sâu ở nền và rộng có chọn lọc ở phần cao.
3. **Với mỗi công nghệ, trả lời bốn câu hỏi**: tại sao cần, khi nào dùng và không dùng, hỏng thì sao, đánh đổi là gì. Biết nhiều công nghệ không bằng hiểu vì sao dùng chúng.
:::
