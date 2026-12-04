# Cấu trúc kho nội dung

## Mục tiêu thiết kế

1. **Người và agent cùng hiểu** chỉ bằng cách đọc cây thư mục và vài file ngắn.
2. **Nội dung tách khỏi cách trình bày**: nguồn là Markdown thuần với các khối có kiểu; trang web (và nếu cần slide/PDF) chỉ là lớp hiển thị dựng sau.
3. **Truy vết được**: mỗi module trỏ về đúng dòng trong roadmap gốc; mỗi tuyên bố trong nội dung trỏ về nguồn.
4. **Không sót, không trùng**: mỗi khái niệm của roadmap có đúng một bài chịu trách nhiệm; công cụ kiểm tra tự động.
5. **Tiến độ đọc được bằng máy**: trạng thái nằm trong frontmatter, `STATUS.md` được sinh ra từ đó.

## Cây: track → area → module → lesson

| Loại | Là gì | Chứa | File chính |
|------|-------|------|-----------|
| **track** | Một mảng lớn của khoá học | area hoặc module | `README.md` |
| **area** | Thư mục lớn gom các module cùng chủ đề (lồng được) | area hoặc module (không chứa bài) | `README.md` |
| **module** | Một nhóm kiến thức có cùng câu hỏi trung tâm | **chỉ lesson** | `README.md`, `source.md`, `assets/` |
| **lesson** | Một bài học (30–45 phút giảng hoặc đọc) | — | `README.md` (brief), `storyline.md`, `content.md`, `research.md`, `exercises.md`, `assets/` |

**Vì sao có `area`.** Ban đầu cây chỉ có ba cấp cố định (track → module → lesson). Khi một chủ đề gồm nhiều module con — Design Patterns gồm Creational, Structural, Behavioral — công cụ buộc phải đặt cả ba ngang hàng với OOP, SOLID, UML. Người xem cây không thấy "Design Patterns" là một chủ đề, và danh sách phẳng trộn các đơn vị khác cỡ. `area` giải quyết đúng chỗ đó. Độ sâu **không cố định**: track bài toán thực hành không cần area (module = nhóm chủ đề, lesson = một bài toán); track lý thuyết dùng area để gom nhóm.

**Quy tắc đặt `area` và `module`:**
- Một **module** trả lời *một* câu hỏi trung tâm và vừa 2–6 bài. Module có > ~15 khái niệm hoặc trộn nhiều câu hỏi (vd "Distributed Systems" gồm nhất quán, thời gian, đồng thuận, thành viên cụm) thì **tách** thành nhiều module trong một area.
- Một **area** gom ≥ 2 module cùng chủ đề lớn. Area chỉ có một con thì không cần area.
- Module không chứa module; area không chứa bài.
- Ranh giới chọn theo *câu hỏi người học đặt ra*, không theo thứ tự của roadmap gốc.

## Các track hiện có

| Track | Nội dung | Area |
|-------|----------|------|
| `00-intro` | System Design là gì, quy trình thiết kế, lộ trình học | — (3 module) |
| `10-hld` | High-Level Design | foundations · data · scale-and-performance · distributed-systems · architecture-and-integration · security · operations · **ai-systems** (ML, LLM serving, RAG, ứng dụng LLM) |
| `20-lld` | Low-Level Design | foundations · code-quality · design-patterns · application-design · runtime-and-performance |
| `30-hld-cases` | 48 bài toán HLD (20 từ roadmap + 28 bổ sung, gồm 5 bài AI), gom 6 nhóm | — |
| `40-lld-cases` | 31 bài toán LLD (25 từ roadmap + 6 bổ sung), gom 6 nhóm | — |
| `50-interview` | Phỏng vấn System Design: HLD, LLD, AI, chuẩn bị và luyện tập | — (4 module) |

**Track `50-interview` khác `intro/design-process` thế nào:** `design-process` là *phương pháp thiết kế* (8/10/12 bước); `interview` là *cách trình diễn phương pháp đó* trong 45 phút có người đối thoại (rubric, thời gian, giao tiếp, lỗi thường gặp). Roadmap gốc chỉ có phần đầu; phần phỏng vấn là bổ sung.

Hai track `*-cases` tách khỏi lý thuyết vì chúng *kết hợp* nhiều module; mỗi bài khai báo `prerequisites` để biết cần học module nào trước.

## Đặt tên & id

- Thư mục: `NN-slug` — `NN` là thứ tự (01…99), `slug` là `kebab-case` tiếng Anh. Track dùng bước 10 (`00, 10, 20…`) để chừa chỗ chèn; module/bài dùng bước 1.
- **id = đường dẫn bỏ tiền tố số**, nối bằng `/`: `hld/scale-and-performance/caching/cache-patterns`. Frontmatter phải khai đúng id này (công cụ kiểm tra). Id dài hơn vì có area, nhưng luôn truy ra được từ đường dẫn.
- **Thứ tự ≠ danh tính.** Muốn sắp lại bài giảng: đổi tiền tố `NN-` (id không đổi). **Di chuyển node sang area khác thì id đổi** → phải sửa mọi `prerequisites`, `id`, `module`, `lesson:` liên quan.
- Thứ tự area/module hiện theo mạch học hợp lý (nền tảng → dữ liệu → mở rộng → phân tán → kiến trúc → bảo mật → vận hành), không còn 1:1 với thứ tự mục trong roadmap; truy vết bằng `sources` và `source.md`. Thứ tự *dạy* tối ưu có thể khác (vd `lld/clean-code` level 1 đang nằm sau các nhóm design pattern) — dùng `level` và `prerequisites` để suy ra, và đổi tiền tố khi chốt giáo trình.

## Level (độ ưu tiên) của module

Chỉ module có `level`. Lấy từ bảng "mức độ ưu tiên" của roadmap: `1` Bắt buộc · `2` Rất quan trọng · `3` Trung cấp · `4` Nâng cao · `5` Chuyên sâu. Dùng để chọn lộ trình cho từng đối tượng học viên, không quyết định thứ tự thư mục.

## Vòng đời một module

```
[pending] ──chia bài, mọi concept có chủ──▶ [ready] ──các bài đi qua planned→…→done
```

`lesson_plan: pending` = chưa chia bài. `ready` = đã chia, và `validate` đảm bảo mọi khái niệm trong `concepts` đều nằm trong `covers` của một bài hoặc trong `out_of_scope`. (Khái niệm trùng giữa hai module cùng track: một module là chủ, module kia đưa vào `out_of_scope` — xem `coverage-audit.md`.)

## Nguyên liệu gốc: `source.md`

Mỗi module có `source.md` chứa **trích nguyên văn** đoạn roadmap tương ứng (module nhận một *phần* của mục roadmap thì chứa cả mục, kèm ghi chú) (kèm đoạn tổng quan §2.x nếu có), và con trỏ dòng vào transcript video. Đây là nguyên liệu chỉ đọc, phục vụ truy vết; nội dung "chuẩn" nằm ở README và các bài. Các sơ đồ SVG/Mermaid có trong roadmap gốc được tách ra `assets/` của module làm hạt giống cho diagram.

## Tầng hiển thị (web và slide)

- Nguồn của mỗi bài là `content.md`: Markdown thuần + các khối có kiểu (`scenario`, `problem`, `figure`, `checkpoint`, `interactive`…, xem `content-format.md`). Không có cú pháp của công cụ trình bày nào trong nội dung.
- Mỗi loại khối tương ứng một thành phần giao diện sau này (tình huống và trực giác thành khung nổi bật, checkpoint thành câu hỏi có nút xem đáp án, thuật ngữ thành tooltip, figure có caption và alt-text, `interactive` thành widget theo spec). Nếu cần slide hoặc PDF thì sinh từ cùng nguồn.
- Trang web (mục lục theo track/area/module, tìm kiếm, tiến độ, hiển thị bài) dựng được từ frontmatter và `content.md`; cố ý **chưa** code để tập trung vào nội dung.
- Hai dự án riêng ở gốc repo, mỗi dự án có `package.json` và trình quản lý gói pnpm riêng: `web/` (Next.js, App Router, TypeScript, Tailwind; khởi tạo bằng `create-next-app`) và `slide/` (open-slide, https://open-slide.dev, mỗi deck là `slide/slides/<id>/index.tsx` trên canvas 1920×1080; khởi tạo bằng `npx @open-slide/cli init`). Cả hai chỉ đọc `content/`, không ghi vào đó. Slidev đã được thử ở giai đoạn đầu và **đã bỏ**.

## Thứ không nằm trong `content/`

| Thư mục | Vai trò |
|---------|---------|
| `docs/` | quy ước chung cho cả dự án |
| `templates/` | khuôn file mới (placeholder `{{…}}` và dòng nháp `TODO:`); `templates/slide/index.tsx` là khung deck slide (dùng bởi `sd.py slide-new`, dòng nháp `// ✎`) |
| `tools/` | `sd.py` — công cụ dòng lệnh (chỉ cần Python ≥ 3.9, không phụ thuộc thư viện ngoài); `shoot-slide.mjs` — chụp trang slide để kiểm tra bằng mắt |
| `STATUS.md` | bảng tiến độ tự sinh |
| `web/` | dự án web Next.js (mới khởi tạo, chưa code); đọc `content/` |
| `slide/` | dự án slide open-slide: mỗi bài một deck `slide/slides/<track>-<NN>-…-<slug-bài>/` (vd `hld-03-01-01-scale-up-vs-out`, mã mục `HLD 3.1.1`; quy ước và lệnh `sd.py slide-*` ở `slide-guide.md`); đọc `content/` |
