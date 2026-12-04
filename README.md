# Khoá học System Design — kho nội dung

Kho này là **nguồn sự thật** cho nội dung khoá học System Design (tiếng Việt): kế hoạch, nghiên cứu, nội dung bài học, bài tập. Nội dung viết độc lập với cách trình bày; web (`web/`) và slide (`slide/`) là hai dự án riêng dựng từ nội dung. Cả người và AI agent cùng làm việc trên đó, nên mọi thứ là file văn bản (Markdown) trong một cây thư mục có quy ước chặt.

## Cấu trúc trong 30 giây

```
content/                              # TOÀN BỘ nội dung khoá học
  00-intro/                           # track: Nhập môn (3 module)
  10-hld/                             # track: High-Level Design
    03-scale-and-performance/         #   area  : thư mục lớn gom các module cùng chủ đề (8 area HLD, gồm `08-ai-systems`)
      03-caching/                     #   module: nhóm kiến thức (README = kế hoạch, source.md = nguyên liệu gốc)
        02-cache-patterns/            #   lesson: MỘT bài học (README=brief, storyline, content, research, exercises)
  20-lld/                             # track: Low-Level Design (5 area, vd 03-design-patterns/)
  30-hld-cases/  40-lld-cases/        # track: bài toán thực hành (module = nhóm chủ đề, lesson = một bài toán)
  50-interview/                       # track: phỏng vấn System Design (HLD, LLD, AI, luyện tập)
docs/        quy ước, quy trình, style guide, báo cáo độ phủ
templates/   khuôn cho track / area / module / lesson
tools/sd.py  công cụ: validate, sync, tree, new-area, new-module, new-lesson, scaffold, slides, slide-new, slide-stamp, slide-rename
STATUS.md    bảng tiến độ (tự sinh)
web/         dự án web (Next.js) — mới khởi tạo, chưa code
slide/       dự án slide (open-slide): mỗi bài một deck, hiện có 4 deck module scalability
```

**Bốn loại node: track → area → module → lesson**, độ sâu linh hoạt: `area` là thư mục lớn chỉ chứa module/area khác; `module` là nhóm kiến thức chứa bài học; mỗi `lesson` = một bài học ~30–45 phút.

## Bắt đầu

```bash
python3 tools/sd.py tree                 # xem cây (thêm --lessons để thấy bài)
python3 tools/sd.py validate             # kiểm tra cấu trúc (chạy trước khi commit)
python3 tools/sd.py new-lesson hld/scale-and-performance/caching cache-patterns --title "..." --covers "Cache Aside"
python3 tools/sd.py scaffold hld/scale-and-performance/caching/cache-patterns   # sinh storyline/content/research/exercises
python3 tools/sd.py sync                 # cập nhật STATUS.md và các bảng tự sinh
python3 tools/sd.py slides               # mã mục (vd HLD 3.1.1) và trạng thái deck slide của từng bài (--module / --track để lọc)
python3 tools/sd.py slide-new <id-bài>   # tạo deck slide/slides/hld-03-01-01-.../ từ templates/slide/ (còn: slide-stamp, slide-rename)
```

Bài mẫu đầy đủ (đọc để thấy cấu trúc nội dung): [content.md của cache-patterns](content/10-hld/03-scale-and-performance/03-caching/02-cache-patterns/content.md). Web mới khởi tạo, chưa code (`web/README.md`). Slide: xem `docs/slide-guide.md`; deck mẫu hoàn chỉnh ở `slide/slides/hld-03-01-*` (HLD 3.1.1–3.1.4).

## Đọc tiếp

| Bạn muốn… | Đọc |
|-----------|-----|
| Hiểu vì sao cấu trúc như vậy, quy tắc đặt tên, id | [docs/structure.md](docs/structure.md) |
| Biết từng file cần những trường gì | [docs/schema.md](docs/schema.md) |
| Biết một bài đi từ ý tưởng đến "xong" thế nào | [docs/workflow.md](docs/workflow.md) |
| Viết nội dung cho dễ hiểu, trực quan | [docs/content-style-guide.md](docs/content-style-guide.md) |
| Định dạng nội dung (các khối có kiểu) | [docs/content-format.md](docs/content-format.md) |
| Làm slide từ nội dung bài (open-slide): quy trình, đặt tên deck theo mã mục `HLD 3.1.1` | [docs/slide-guide.md](docs/slide-guide.md), skill [lesson-to-slide](.claude/skills/lesson-to-slide/SKILL.md) |
| Thống nhất thuật ngữ Việt/Anh | [docs/terminology.md](docs/terminology.md) |
| Biết nguồn gốc & cách dùng tài liệu gốc | [docs/sources.md](docs/sources.md) |
| Kế hoạch bài học: quy mô, điểm cần review | [docs/lesson-plans.md](docs/lesson-plans.md) |
| Đọc thêm: papers, bài báo kỹ thuật | [docs/reading-list.md](docs/reading-list.md) |
| Đối chiếu với repo awesome-system-design-resources | [docs/awesome-coverage.md](docs/awesome-coverage.md) |
| Xem nội dung đã bao phủ hết System Design chưa, Napkin Math/CAP, các khái niệm bổ sung | [docs/coverage-audit.md](docs/coverage-audit.md) |
| Làm việc cùng AI agent | [AGENTS.md](AGENTS.md) |
| Xem tiến độ | [STATUS.md](STATUS.md) |

## Nguồn gốc

Khung nội dung lấy từ `System-Design_roadmap.md` (đoạn hội thoại ChatGPT: roadmap tổng, HLD 20 nhóm, LLD 20 nhóm, danh sách bài toán). Mỗi module giữ lại bản trích nguyên văn đoạn tương ứng ở `source.md` để truy vết.
