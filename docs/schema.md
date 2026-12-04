# Schema frontmatter

Frontmatter là tập con YAML: `key: value`, danh sách inline `[a, b]` hoặc danh sách block (`- item` mỗi dòng), chuỗi có thể đặt trong `"…"`. **Không** hỗ trợ object lồng nhau. Chuỗi chứa `:`, `,`, `#` hoặc ký tự đặc biệt thì đặt trong dấu nháy kép. `tools/sd.py validate` báo lỗi nếu không đọc được.

Trường đánh dấu * là bắt buộc.

## track và area — `README.md`

| Trường | Kiểu | Ghi chú |
|--------|------|---------|
| `type`* | `track` hoặc `area` | `track` chỉ ở ngay dưới `content/`; `area` dưới track hoặc area khác |
| `id`* | đường dẫn | track: slug; area: `track/…/slug` |
| `title`* | chuỗi | |
| `summary` | chuỗi | 1 câu |
| `prerequisites` | danh sách id | tuỳ chọn |

Area **không** có `level`/`concepts`/`lesson_plan` (các trường đó thuộc module lá). Thân file có khối tự sinh `<!-- sd:begin modules -->` (bảng các mục con).

## module — `…/NN-slug/README.md`

| Trường | Kiểu | Ghi chú |
|--------|------|---------|
| `type`* | `module` | |
| `id`* | đường dẫn đầy đủ gồm area, vd `hld/data/relational-databases` | |
| `title`* | chuỗi | giữ tiêu đề roadmap nếu module nhận cả mục; module tách ra từ một mục thì đặt tên mới |
| `track`* | id **track gốc** (không phải area cha) | vd `hld` |
| `level`* | 1–5 | xem `structure.md` |
| `lesson_plan`* | `pending` \| `ready` | `ready` ⇒ có ≥ 1 bài và mọi concept có chủ |
| `prerequisites` | danh sách id | id module hoặc lesson; không được tạo vòng lặp |
| `technologies` | danh sách chuỗi | công nghệ gợi ý (Redis, Kafka…) |
| `sources` | danh sách | dạng `file#Lx-Ly` (có thể thêm ghi chú sau khoảng trắng); file phải tồn tại |
| `concepts` | danh sách chuỗi | **kho khái niệm** của module (từ roadmap + bổ sung). Chuỗi là khoá để `covers` khớp |
| `added_concepts` | danh sách chuỗi | tập con của `concepts`: khái niệm **bổ sung ngoài roadmap gốc** (hiện dấu `+` trong bảng coverage; có thể gỡ nếu không đồng ý) |
| `out_of_scope` | danh sách chuỗi | khái niệm cố ý **không có bài ở module này** (vì module khác là chủ, hoặc bỏ hẳn); phải nằm trong `concepts` |

Thân file: "Vai trò trong khoá học", "Ghi chú thiết kế", khối tự sinh `lessons` và `coverage`.

## lesson — `…/NN-slug/README.md` (brief)

| Trường | Kiểu | Ghi chú |
|--------|------|---------|
| `type`* | `lesson` | |
| `id`* | `track/module/slug` | |
| `title`* | chuỗi | |
| `module`* | id module | khớp thư mục cha |
| `kind`* | `concept` \| `case-study` \| `intro` | |
| `status`* | `planned`…`done` | xem `workflow.md` |
| `duration_min` | số nguyên | thời lượng giảng mục tiêu |
| `question`* (từ `briefed`) | chuỗi | **Câu hỏi trung tâm** của bài, một câu; học viên trả lời được sau bài |
| `roadmap_no` | số hoặc `null` | STT trong bảng bài toán của roadmap (case-study) |
| `prerequisites` | danh sách id | thứ cần biết *thêm* ngoài thứ tự mặc định; case-study ghi các module nó dùng |
| `covers` | danh sách chuỗi | khái niệm bài này chịu trách nhiệm; mỗi chuỗi phải có trong `concepts` của module |
| `focus` | danh sách chuỗi | (case-study) kiến thức trọng tâm theo roadmap |

## Các file còn lại của lesson

`storyline.md`, `content.md`, `research.md`, `exercises.md` có frontmatter tối thiểu `lesson: <id>`. Mỗi file có mẫu trong `templates/lesson/` (README và content có biến thể riêng cho `case-study`). `content.md` dùng các **khối có kiểu** — xem `content-format.md`; cách viết cho dễ hiểu — `content-style-guide.md`.

## Luật kiểm tra (`validate`)

- Loại node (`type`) hợp lệ với loại cha: track ⊃ area|module; area ⊃ area|module; module ⊃ lesson; lesson không chứa thư mục con (trừ `assets/`).
- Tên thư mục `NN-slug`; tiền tố không trùng trong cùng thư mục cha; id khớp đường dẫn và duy nhất.
- `type`, `track`, `module` khớp vị trí; `added_concepts` ⊆ `concepts`; enum hợp lệ; `prerequisites` trỏ id có thật và không vòng.
- `covers` ⊆ `concepts`; module `ready` phủ kín `concepts` (trừ `out_of_scope`). Khái niệm do nhiều bài nhận → cảnh báo.
- Trạng thái bài kéo theo file bắt buộc (bảng trong `workflow.md`) và **không còn `TODO`** trong các file đó.
- `storyline.md`, `content.md`, `research.md`, `exercises.md`: `lesson:` phải bằng id bài. `storyline.md`: loại khối của mỗi beat hợp lệ (lỗi). `content.md`: khối mở/đóng khớp và không lồng, `figure` có `kind`/`caption`/hình thật, `checkpoint` có đáp án, `id` duy nhất, đủ khối bắt buộc theo loại bài (lỗi); thiếu `analogy`/`terms`/`example` (cảnh báo). Chi tiết: `content-format.md`.
- Module `lesson_plan: ready` mà README còn `TODO` → cảnh báo.
- Cảnh báo cho file lạ trong thư mục bài/module/track.

Mã thoát `1` nếu có lỗi (cảnh báo không làm fail, trừ khi dùng `--strict`).
