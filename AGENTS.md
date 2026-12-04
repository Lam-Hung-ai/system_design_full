# AGENTS.md — hướng dẫn cho AI agent

Repo này soạn **nội dung khoá học System Design (tiếng Việt)**, dễ hiểu và trực quan; có hai lớp trình bày dựng từ nội dung: **web** (`web/`, Next.js) và **slide** (`slide/`, open-slide). Nguồn sự thật là cây thư mục `content/`; `web/` và `slide/` chỉ là lớp hiển thị: `web/` mới khởi tạo, chưa có code; `slide/` đã có deck cho module `scalability` (dựng thủ công từ `content.md`, phải cập nhật khi nội dung đổi). "Sản phẩm" chính vẫn là Markdown + công cụ kiểm tra `tools/sd.py`.

## Việc đầu tiên mỗi phiên

```bash
python3 tools/sd.py validate     # phải 0 lỗi trước và sau khi bạn sửa
python3 tools/sd.py tree         # nắm cây và trạng thái hiện tại
```

Rồi đọc `docs/workflow.md` (quy trình & điều kiện "xong"); nếu sắp viết nội dung bài thì đọc thêm `docs/content-style-guide.md` (cách viết cho dễ hiểu) và `docs/content-format.md` (các khối có kiểu).

## Mô hình

- **Bốn loại node:** `track` (mảng lớn) → `area` (thư mục lớn, chỉ chứa module/area khác, lồng được) → `module` (nhóm kiến thức, **chỉ module chứa bài học**) → `lesson`. Track khác nhau có độ sâu khác nhau (vd `lld/design-patterns/creational-patterns/builder` có area, `hld-cases/core-building-blocks/url-shortener` thì không). Thư mục dạng `NN-slug` (NN = thứ tự, 2 chữ số).
- **Quy tắc đặt `area`:** khi một chủ đề của roadmap gồm nhiều module con (vd Design Patterns = Creational + Structural + Behavioral) thì chủ đề đó là một **area**, các nhóm con là **module** bên trong — đừng để chúng ngang hàng với các chủ đề không liên quan.
- **id** của một node = đường dẫn bỏ tiền tố số: `content/10-hld/03-scale-and-performance/03-caching/02-cache-patterns/` → `hld/scale-and-performance/caching/cache-patterns`. id ổn định khi đổi thứ tự; luôn dùng id (không dùng đường dẫn) trong `prerequisites`.
- **Lesson = một bài học** (~30–45 phút). Gồm: `README.md` (brief + frontmatter, có `question`) · `storyline.md` (cốt truyện các beat) · `content.md` (nội dung, các khối có kiểu) · `research.md` · `exercises.md` · `assets/`. Có hai biến thể template: `concept` và `case-study`.
- **Module** có `README.md` (khái niệm `concepts`, kế hoạch bài) + `source.md` (trích nguyên văn roadmap gốc, **chỉ đọc**).
- **Trạng thái bài:** `planned → briefed → outlined → drafted → reviewed → done`. Mỗi trạng thái đòi hỏi file tương ứng tồn tại và **không còn từ `TODO`**; `validate` kiểm tra điều đó.

## Quy tắc bắt buộc

1. **Dùng `tools/sd.py`** để tạo module/bài (`new-area`, `new-module`, `new-lesson`, `scaffold`), không tạo thư mục tay. `new-area`/`new-module`/`new-lesson` tự chạy `sync` và kiểm tra đầu vào trước khi ghi (sai thì không tạo gì). Sau khi **sửa tay** frontmatter (vd `lesson_plan`, `covers`) hoặc xoá/đổi tên thư mục: chạy `sync` rồi `validate`.
2. **Không sửa** nội dung giữa `<!-- sd:begin … -->` và `<!-- sd:end … -->` (tự sinh), `STATUS.md` (tự sinh), `source.md` (trích gốc), hai file nguồn ở gốc repo (`System-Design_roadmap.md`, `System Design Course.txt`).
3. **Đừng nâng `status` mà chưa đạt điều kiện** (xem `docs/workflow.md`). Chưa chắc thì để mức thấp hơn. Chỉ con người mới đặt `done`, sau khi đã review.
4. **Mọi khái niệm của module phải có chủ** (kể cả khái niệm bổ sung `added_concepts`): bài nào "nhận" khái niệm thì ghi vào `covers` (chuỗi khớp **chính xác** với `concepts` của module). Khái niệm cố ý bỏ → `out_of_scope`. Module `lesson_plan: ready` mà còn khái niệm chưa có chủ là lỗi.
5. **Roadmap gốc do AI sinh nên có thể sai.** Mọi số liệu/tuyên bố kỹ thuật dùng trong nội dung phải ghi vào `research.md` với nguồn; không tự bịa số liệu, URL, trích dẫn. Chưa mở nguồn thì để `unverified`.
6. **Transcript video (`System Design Course.txt`) là nội dung của bên thứ ba:** chỉ tham khảo ý tưởng/thứ tự, **không sao chép câu chữ** vào nội dung bài.
7. **Ngôn ngữ:** nội dung tiếng Việt; thuật ngữ kỹ thuật giữ tiếng Anh (xem `docs/terminology.md`). Tên thư mục/slug/id/khoá frontmatter bằng tiếng Anh `kebab-case`.
8. **Mỗi bài phải trả lời 4 câu** (mục "Design-thinking checklist" trong brief): Tại sao cần? Khi nào dùng/không dùng? Hỏng thì sao? Đánh đổi là gì? Đây là điểm khác biệt của khoá học — đừng bỏ qua.
9. **Dễ hiểu là tiêu chí số một.** Bắt đầu bằng *tình huống cụ thể* và *nỗi đau*, không bằng định nghĩa; một ý mới mỗi mục; định nghĩa trước khi dùng; ví dụ có số; mỗi hình chứng minh một luận điểm (caption). Bài nào cũng có `tradeoff` và `failure`. Chi tiết: `docs/content-style-guide.md`.
10. Đổi thứ tự = đổi tiền tố `NN-` của thư mục (id không đổi). Đổi `slug` = đổi id → phải sửa thủ công: tên thư mục, `id` trong README, `lesson:` trong storyline/content/research/exercises, mọi `prerequisites` trỏ tới nó, và các chỗ nhắc slug trong văn xuôi (`validate` bắt được mọi thứ trừ phần văn xuôi; chưa có lệnh rename).

## Mặc định cần biết

- **Khái niệm trùng giữa hai module cùng track:** chỉ một module là chủ; module kia ghi khái niệm đó vào `out_of_scope` (bảng chủ sở hữu trong `docs/coverage-audit.md`). Trùng giữa HLD và LLD thì giữ cả hai (khác tầng trừu tượng).
- **Slug bài:** ngắn, tiếng Anh, `kebab-case`, **không lặp tên module** (`cache-patterns`, không phải `caching-cache-patterns`).
- **"Còn `TODO`"** nghĩa là còn chữ `TODO` nguyên văn trong file (không phân biệt chỗ). Mọi dòng nháp trong template bắt đầu bằng `TODO:`; thay cả dòng bằng nội dung thật. Đừng viết chữ `TODO` vào nội dung giảng.
- **`prerequisites`:** của *module* được kế thừa cho mọi bài trong module; của *bài* chỉ ghi thêm thứ cần biết ngoài đó (vd bài trước trong cùng module, hoặc module khác với bài case-study).
- **Thứ tự bài trong module** = tiền tố `NN-` (tạo tự động theo thứ tự `new-lesson`).
- **Module `ready` còn `TODO`** trong "Vai trò trong khoá học" chỉ bị cảnh báo, nhưng hãy điền.
- `content.md` dùng **khối có kiểu** (`:::scenario … :::`). `validate` **lỗi** nếu thiếu khối bắt buộc theo loại bài (concept: scenario, problem, figure, tradeoff|compare, failure, checkpoint, takeaway), figure thiếu `caption`/hình, checkpoint thiếu `**Đáp án.**`, id trùng, khối lồng nhau hay loại khối sai; **cảnh báo** nếu thiếu `analogy`/`terms`/`example`. Xem `docs/content-format.md`.
- **Nội dung không chứa cú pháp của công cụ trình bày** (open-slide, Next.js, MDX, Slidev…). `web/` và `slide/` là hai dự án riêng, **không sửa `content/` để chiều theo chúng**; nếu cần thêm thông tin cho giao diện thì đổi định dạng khối ở `docs/content-format.md` rồi cập nhật `tools/sd.py`. Mỗi dự án có `AGENTS.md` riêng (do công cụ sinh); khi làm trong thư mục đó, đọc file đó trước.

## Việc thường gặp

| Việc | Cách làm |
|------|----------|
| Chia module thành các bài | Sửa `concepts` nếu cần → `new-lesson <module-id> <slug> --title … --covers …` (lặp `--covers`) → khi mọi khái niệm đã có chủ, đặt `lesson_plan: ready` |
| Viết brief | Điền `README.md` của bài (hết `TODO`) → `status: briefed` |
| Lập storyline / viết nội dung | `scaffold <lesson-id> --files storyline` (rồi `content`, `research,exercises`) → điền → nâng status |
| Thêm area / module mới | `new-area <track-or-area-id> <slug> --title …` · `new-module <track-or-area-id> <slug> --title … --level N` |
| Tìm tài liệu đọc thêm cho một module | `docs/reading-list.md` (papers, bài báo; **chưa kiểm chứng**, ghi vào `research.md` khi dùng) |
| Mảng AI/LLM và phỏng vấn | không có trong roadmap gốc; nguồn và mức tin cậy ở `docs/coverage-audit.md` mục 6b — số liệu/tên công nghệ AI phải kiểm chứng kỹ vì đổi nhanh |
| Kiểm tra độ phủ so với nguồn chuẩn | `docs/coverage-audit.md` (khái niệm có dấu `+` là bổ sung ngoài roadmap gốc, nằm trong `added_concepts`) |
| Làm slide cho một bài | skill `lesson-to-slide` (`.claude/skills/lesson-to-slide/SKILL.md`) + `docs/slide-guide.md`: `sd.py slides` (xem trạng thái) → `sd.py slide-new <id-bài>` (tạo `slide/slides/hld-03-01-01-scale-up-vs-out/` kèm header) → viết deck bằng kit → chụp kiểm tra `tools/shoot-slide.mjs` → `sd.py slide-stamp <id-bài>`. **Tên deck và mã mục (`HLD 3.1.1`) do công cụ đặt, đừng đặt tay**; đổi thứ tự bài thì `sd.py slide-rename --apply` |
| Kiểm tra hình | Mermaid chỉ lỗi khi **hiển thị**: khi có công cụ dựng web phải xem thật từng hình; `validate` chỉ kiểm cú pháp khối |

## Phạm vi thay đổi

Chỉ sửa trong phạm vi được giao (một bài, một module). Không đổi cấu trúc chung (`docs/`, `templates/`, `tools/sd.py`) trừ khi được yêu cầu — những thứ đó ảnh hưởng mọi bài. Không commit/push nếu chưa được yêu cầu.
