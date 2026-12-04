# Làm slide từ nội dung bài học

Slide nằm ở `slide/` (dự án **open-slide**, https://open-slide.dev). **Một bài học = một deck.** Deck dựng từ `content.md` của bài, không phải nguồn sự thật: khi `content.md` đổi thì deck phải cập nhật theo (chưa có công cụ tự sinh).

Đọc trước khi làm: `slide/AGENTS.md` và skill `slide-authoring` (`slide/.agents/skills/slide-authoring/SKILL.md`) — quy tắc kỹ thuật của open-slide (canvas 1920×1080, `export default` là mảng trang, `notes`, `<Steps>`). Tài liệu này nói phần *riêng của khoá học*: phong cách, **kit dùng chung `slide/kit/`**, quy ước và quy trình.

> **Lệch có chủ ý khỏi quy ước open-slide:** open-slide muốn "một deck = một `index.tsx`". Khoá học này có `slide/kit/` dùng chung để cả ~300 bài có *một* giao diện nhất quán và đổi phong cách một lần là mọi deck đổi theo. Deck vẫn là `slides/<id>/index.tsx` + `assets/`, chỉ khác là import kit bằng `../../kit`. Không thêm dependency, không sửa `package.json`/`open-slide.config.ts`.

## Phong cách: "Quiet technical editorial"

Tối, biên tập, tĩnh lặng. Học từ [taste-skill](https://github.com/leonxlnx/taste-skill) (MIT): một hệ thống thiết kế duy nhất, chữ ít, hình lớn, ánh sáng chạy dọc đường nối, chuyển động có chủ đích, luôn kiểm tra bằng trình duyệt thật.

| Mục | Quy định |
|-----|----------|
| Nền | `#07080B` + hai quầng sáng mờ (accent ~14%, tím sẫm ~10%; prop `glow`) + lưới chấm mờ ra rìa + vignette + hạt nhiễu; thuần CSS |
| Màu | chữ ấm `#F2EFE9`, phụ `#9A9CA6`, mờ `#5C5F6B`; **một** màu nhấn periwinkle `#8FA8FF`; ngữ nghĩa dịu: tốt `#7FE3B5`, cảnh báo `#FFC670`, hỏng `#FF7A7A` |
| Chữ | tiêu đề **Newsreader** (serif, từ then chốt nghiêng + màu nhấn), thân **Be Vietnam Pro**, số/nhãn **JetBrains Mono**; cả ba có subset tiếng Việt; line-height tiêu đề ≥ 1.1 để dấu không bị cắt |
| Cỡ chữ | hero 176 · tiêu đề trang 80–92 · lede 44 · thân ≥ 38 · nhãn mono ≥ 24 (chữ hoa, tracking .14em) |
| Bố cục | lề 120px hai bên; **một luận điểm một trang**; hình chiếm **≥ 55%** diện tích trang; nội dung căn giữa theo chiều dọc (`align="top"` cho checkpoint); hạn chế khung viền (`Glass` tối đa ~3/trang) |
| Hình | (1) **cảnh SVG tự vẽ** (`kit/scenes.tsx`) — hạng nhất, ngang ảnh thật; (2) **sơ đồ có xung ánh sáng**; (3) ảnh thật có duotone cho bìa/trang mở chương khi có và hợp; (4) icon đường nét thống nhất. Không nhãn/chú thích dưới hình: luận điểm nằm trong tiêu đề trang |
| Chuyển động | CSS thuần; vào trang theo tầng (fade + dịch 20–28px, 0,5–0,7s); số đếm lên, thanh mọc, đường vẽ dần, xung chạy, LED nhấp nháy; **≤ 2 loại vòng lặp mỗi trang**; `prefers-reduced-motion` → tĩnh; chỉ chạy khi trang đang được xem và **chạy lại mỗi lần trang trở thành trang đang xem** |

Màu có nghĩa cố định: **xanh dương/accent = thành phần, luồng bình thường · xanh lá = tốt/đúng/kết quả · vàng = cảnh báo/ngưỡng · đỏ = hỏng/quá tải/nút cổ chai**.

## Kit (`slide/kit/`)

`import { … } from '../../kit'` trong deck. File: `style.ts` (tokens, CSS và nạp phông, tiêm một lần), `stage.tsx`, `icons.tsx`, `diagram.tsx`, `charts.tsx`, `timeline.tsx`, `scenes.tsx`, `index.ts`. Danh mục đầy đủ props: `slide/kit/README.md`. Mẫu chuẩn và nơi xem tất cả thành phần: deck **`slide/slides/kit-demo/`** (`cd slide && pnpm dev`, mở `/s/kit-demo`).

| Thành phần | Để làm gì (props chính) |
|------------|--------------------------|
| `defineStage(section)` → `Page_` | trang chuẩn: `eyebrow`, `title` (ReactNode, dùng `<Em>`), `titleSize="sm"`, `glow` (`tl tr bl br c`), `align` (`center`\|`top`), `bleed` (nội dung phủ kín). Chân trang có nhãn module/bài, số trang, thanh tiến độ |
| `Cover` | bìa: `section`, `kicker`, `title`, `question` (câu hỏi trung tâm của bài), `index`, `photo?`, `scene?` |
| `Em` `Num` `Lede` `Text` `Label` | từ nhấn nghiêng accent · số mono · câu dẫn 44px · thân · nhãn mono |
| `Reveal` | vào trang có trễ: `delay` (ms), `from`, `distance` |
| `Glass` `Chip` | hộp kính (`tone`, `delay`) · nhãn tròn có chấm màu |
| `Stat` `CountUp` | số lớn serif đếm lên (`value`, `unit`, `label`, `tone`, `decimals`) |
| `Checkpoint` | `question` + `answer` (đáp án hiện khi bấm →; dùng với `align="top"`) |
| `Beats` `Beat` | `Steps`/`Step` của framework để tự ghép |
| `Diagram` | nút–đường nối: `nodes` (`id x y label sub icon tone size breathe`), `edges` (`from to tone pulse dur delay label dashed`), `width height scale` |
| `LoadBalancerDiagram` | ví dụ chuẩn người dùng → LB → N server → database (`servers`, `serverTone`, `dbLabel`) |
| `Bars` | thanh ngang mọc ra; `items`, `max`, `marks` (vạch ngưỡng, `side:'bottom'` nếu hai nhãn gần nhau), `unit` |
| `LineChart` | đường vẽ dần: `series`, `xmax`, `ymax`, `xticks`, `yticks`, `marks`, `xfmt`, `yfmt` |
| `Meter` | đồng hồ nửa vòng mức sử dụng: `value`, `threshold`, `label` |
| `QueueFlow` | cảnh hàng đợi: chấm trôi vào, ô backlog, chấm ra, worker (`arrival service backlog capacity workers scale`) |
| `Compare` | hai cột trước/sau trong hộp kính (`left`, `right`: `{label, tone, children}`) |
| `Table` | bảng thanh lịch: `head`, `rows`, `hi` (hàng nhấn) |
| `Timeline` | trục thời gian nhiều làn: đoạn (cửa sổ, vùng sự cố), cột theo thời điểm, chấm (từng request), đường giá trị, đường ngưỡng, vạch dọc `marks`, ngoặc `brackets` (`tmax`, `ticks`, `tfmt`, `lanes`) |
| `Columns` | cột dọc + vạch cap; cột bị cắt có khung đứt tới giá trị "lẽ ra" (`items`, `max`, `marks`) |
| `Sequence` | sơ đồ tuần tự (`actors`, `msgs`, `note`): race đọc-rồi-ghi, giao thức nhiều bước |
| `Scaled` | phóng một khung soạn tay `w × h` cho vừa `Fit` |
| `Photo` `SceneBackdrop` `Credits` | ảnh duotone phủ kín · đặt cảnh làm nền một bên · danh sách ghi công ảnh (trang cuối) |
| `Icon` | icon đường nét (`ICON_NAMES`): user, users, phone, server, rack, database, queue, balancer, cloud, lock, clock, timer, bolt, chart, gauge, key, shield, cache, chip, worker, gear, file, copy, split, layers, expand, plus, minus, check, cross, alert, arrow, globe |

### Cảnh minh hoạ tự vẽ

Mỗi cảnh là một component SVG (`tone`, `width`; chiều cao theo tỉ lệ), dùng làm hình chính của trang hoặc nền bìa (`<Cover scene={<SceneRacks width={1260} />} />`). Chiều cao thực = `width × tỉ lệ`; **kiểm tra không tràn vùng nội dung** (~1680×700px dưới tiêu đề hai dòng).

| Cảnh | Tỉ lệ (rộng:cao) | Dùng cho |
|------|------------------|----------|
| `SceneRacks` | 1200:700 | data center, hạ tầng, bìa mảng vận hành |
| `SceneBigVsMany` | 1200:640 | scale up vs scale out |
| `SceneKitchen` | 1200:640 | hàng đợi, xử lý theo nhịp của worker |
| `SceneQueue` | 1200:560 | chờ đợi, tải đến nhanh hơn xử lý |
| `SceneHourglass` | 760:820 | thời gian chờ, thời gian khởi động |
| `SceneShelves` | 1000:700 | chia dữ liệu, shard, bản sao |
| `SceneFunnel` | 1200:520 | nút cổ chai, thông lượng |
| `ScenePhone` | 700:780 | tải đến từ người dùng, thông báo, sự kiện |

Thêm cảnh mới: viết component trong `scenes.tsx`, dùng chung hằng `LINE`/`LINE_SOFT`, gradient mờ, accent theo `tone`; LED/chuyển động qua lớp CSS có sẵn (`k-led`, `k-sway`, `k-bob`, `k-ripple`, `k-fallflow`, `k-breathe`, `k-comet`) — các lớp đó chỉ chạy khi trang đang xem. Đừng đặt chữ giải thích trong cảnh.

## Taste-skill (plugin thiết kế, đã cài ở phạm vi dự án)

Dự án khai báo plugin **taste-skill** (https://github.com/Leonxlnx/taste-skill, MIT) trong `.claude/settings.json` (marketplace `taste-skill`, plugin `taste-skill@taste-skill`, skill `design-taste-frontend`). Nó dạy agent làm giao diện "có gu": một hệ thống thiết kế, chữ ít, hình thật hoặc UI thật, sơ đồ có ánh sáng chạy dọc đường, vi chuyển động tiết chế, kiểm tra bằng trình duyệt thật. Skill viết cho **website**, nên với slide chỉ dùng phần nguyên tắc, không dùng quy trình trang web:

| Dùng | Không dùng |
|------|------------|
| Tinh thần chung: một hệ thống, chữ ít, hình lớn, mỗi hình có ý, kiểm tra bằng mắt thật | `starter.html`, `system.css`, thanh điều hướng, footer, "một section mỗi màn hình 1440×900", cổng `gate.mjs` |
| `references/diagrams.md` (sơ đồ node–line, xung ánh sáng), `references/motion.md` (vào trang, hover, nhịp 2.5–4 s), `references/effects-usage.md` và `backgrounds.md` (nền, nhưng chỉ bản CSS, không WebGL trong slide), `references/layout-v4.md`, `system.md` (nhịp, lề, phân cấp) | quy tắc viết quảng cáo (`copy*.md`), địa chỉ/liên hệ, ảnh cho cửa hàng/quán |
| Cách làm việc: chọn hướng thẩm mỹ rồi giữ nhất quán | thay bảng màu/phông của kit |

Cách dùng: trong phiên làm việc mới (plugin chỉ nạp khi bắt đầu phiên), gọi skill `taste-skill:design-taste-frontend` để đọc, hoặc đọc thẳng các tệp `references/` của nó (trong thư mục cache plugin của Claude Code). Mọi cải tiến thẩm mỹ chung đưa vào `slide/kit/` để cả khoá hưởng; không chép mã từ plugin vào deck.

## Ảnh thật

Dùng cho bìa/trang mở chương khi hợp (`<Cover photo={…}>` hoặc `<Photo>`): bỏ file vào `slide/assets/photos/`, `import x from '@assets/photos/ten.jpg'`, **ghi công** (tác giả, giấy phép, nguồn) ở `slide/assets/photos/CREDITS.md` và `<Credits>` ở trang cuối deck. Chỉ dùng ảnh có giấy phép cho phép (CC0, public domain, CC BY, CC BY-SA kèm ghi công); ≤ ~350KB mỗi ảnh (rộng ≤ 1920px). Ảnh được grade duotone tự động. Khi ảnh không hợp thì dùng cảnh vẽ.

## Đặt tên và mã mục

Mỗi deck mang **mã mục** cho biết bài nằm ở đâu trong khoá học: `HLD 3.1.1` = track HLD, area 3 (`03-scale-and-performance`), module 1 (`01-scalability`), bài 1 (`01-scale-up-vs-out`). Mã suy ra từ các tiền tố `NN-` của thư mục trong `content/`, nên **đổi thứ tự bài thì mã đổi theo**.

| Thành phần | Quy tắc | Ví dụ |
|------------|---------|-------|
| Mã mục (hiển thị trên slide) | tên track + các số `NN` từ sau track tới bài, bỏ số 0 đầu, nối bằng dấu chấm | `HLD 3.1.1` |
| Tên track hiển thị | `hld`→`HLD` · `lld`→`LLD` · `hld-cases`→`HLD CASE` · `lld-cases`→`LLD CASE` · `interview`→`INTERVIEW` · `intro`→`INTRO` | |
| `id` deck (thư mục) | slug track + mọi số `NN` (**giữ 2 chữ số**, khớp tiền tố thư mục) + slug bài, `kebab-case` | `hld-03-01-01-scale-up-vs-out` |
| Header (dòng 1–4 của `index.tsx`) | `// lesson: <id bài>` · `// code: <mã mục>` · `// source: content/.../content.md` · `// content-sha: <12 hex sha256 của content.md>` | |
| `meta.title` | `<số mục> · <tên bài>` (số, không kèm tên track) để danh sách deck của open-slide hiện số | `3.1.1 · Scale up hay scale out: …` |
| Chân trang | `defineStage({ code: 'HLD 3.1.1', module: 'Scalability' })` → `HLD 3.1.1 · SCALABILITY` | |

Ví dụ theo từng loại track (độ sâu khác nhau; luôn là mọi số NN dọc đường từ sau track tới bài):

| Bài | Mã | `id` deck |
|-----|----|-----------|
| `hld/scale-and-performance/scalability/scale-up-vs-out` (track › area 03 › module 01 › bài 01) | `HLD 3.1.1` | `hld-03-01-01-scale-up-vs-out` |
| `lld/design-patterns/creational-patterns/builder` (track › area 03 › module 01 › bài 02) | `LLD 3.1.2` | `lld-03-01-02-builder` |
| `hld-cases/core-building-blocks/url-shortener` (track không có area: module 01 › bài 01) | `HLD CASE 1.1` | `hld-cases-01-01-url-shortener` |
| `intro/design-process/design-framework` | `INTRO 2.1` | `intro-02-01-design-framework` |

**Khi thứ tự bài đổi** (đổi tiền tố `NN-` ở `content/`): `python3 tools/sd.py validate` cảnh báo "tên thư mục lệch" cho deck liên quan; `python3 tools/sd.py slide-rename` in kế hoạch, `--apply` đổi tên thư mục, đổi mã trong header, chân trang và `meta.title` của deck. Khi `content.md` đổi nội dung: `validate` và `sd.py slides` báo deck **cũ** (sha lệch); sửa phần đổi rồi `sd.py slide-stamp <id-bài>` để xác nhận deck đã khớp. Deck không có header `// lesson:` (`kit-demo`, `getting-started`) không bị kiểm tra.

## Quy ước

| Mục | Quy ước |
|-----|---------|
| Vị trí | `slide/slides/<id>/index.tsx` (+ `assets/` nếu có ảnh). Không tạo `.tsx` khác trong thư mục deck, không `README.md` |
| `id` deck | `<track>-<NN>-<NN>-…-<slug-bài>`: tên thư mục kèm số mục, vd `hld-03-01-01-scale-up-vs-out` (xem mục **Đặt tên và mã mục** ngay dưới) |
| Header | 4 dòng đầu `index.tsx` do `sd.py` quản lý: `// lesson:` · `// code:` · `// source:` · `// content-sha:`. `meta.title` = `<số mục> · <tên bài>`, vd `3.1.1 · Scale up hay scale out…` |
| `design` | `export const design: DesignSystem = {…}` giữ đúng palette/phông của kit (xem `kit-demo`) để Design panel hoạt động |
| Ngôn ngữ | tiếng Việt; thuật ngữ kỹ thuật giữ tiếng Anh (`docs/terminology.md`); dùng `req/s` nhất quán |
| Số liệu | **chép đúng từ `content.md`**; không thêm tuyên bố hay số mới; số giả định vẫn ghi "giả định" |
| Hình | vẽ lại bằng kit (không nhúng Mermaid); tiêu đề trang = luận điểm của figure |
| Tương tác | khối `interactive` của bài dành cho web: trong slide chỉ trình bày kết quả tĩnh |
| Ghi chú diễn giả | `export const notes` (cùng thứ tự trang), tiếng Việt, là lời *nói* chứ không chép chữ trên slide |

## Từ khối nội dung sang trang slide

| Khối trong `content.md` | Trang slide |
|-------------------------|-------------|
| `scenario` | trang riêng sau bìa; con số lớn (`Stat`) hoặc một cảnh vẽ; chữ ít |
| `problem` | mỗi cách ngây thơ một trang hoặc `Compare`; trang cuối nêu câu hỏi thật sự cần trả lời |
| `analogy` | một cảnh vẽ + chỗ phép ví dụ sai (`Compare`) |
| `terms` | tách theo trang cần dùng; đừng dựng "trang từ điển" nếu quá 5 từ |
| `concept` | một câu định nghĩa lớn, đặt *sau* nỗi đau |
| `figure` | một trang, hình lớn (`Diagram`/`Bars`/`LineChart`/cảnh…), tiêu đề = luận điểm; `<Steps>` nếu thứ tự là ý chính |
| `example` | các bước tính, mỗi bước một dòng có số; `Stat`/`Bars`/`Table` cho kết quả |
| `compare` / `tradeoff` / `decision` | `Compare`, hoặc `Table` ≤ 5 hàng; bảng dài thì tách trang |
| `failure` | trang riêng: hỏng thế nào, giảm thiểu thế nào |
| `pitfall` | "Hiểu lầm → vì sao ai cũng tin → thực tế" |
| `checkpoint` | `Checkpoint` (mỗi câu một trang) |
| `takeaway` | trang cuối, 3 ý lớn |
| `aside` | bỏ qua (hoặc vào ghi chú diễn giả) |

Số trang: thực tế 25–35 cho một bài ~35–45 phút (mỗi checkpoint một trang, bảng dài tách đôi). Mỗi trang vẫn một luận điểm.

## Quy trình chuẩn (từ bài học đến deck)

Quy trình đầy đủ để giao cho agent: skill `.claude/skills/lesson-to-slide/SKILL.md` (kèm mẫu lời giao việc). Các lệnh:

```bash
python3 tools/sd.py slides --module hld/scale-and-performance/scalability   # mã mục, status bài, deck có chưa, mới hay cũ, số trang
python3 tools/sd.py slide-new <id-bài>      # tạo slide/slides/<id-deck>/index.tsx từ templates/slide/index.tsx (header, kit, 10 trang khung `// ✎`)
python3 tools/sd.py slide-stamp <id-bài>    # ghi content-sha hiện tại vào header: "deck đã khớp nội dung"
python3 tools/sd.py slide-rename [--apply]  # đổi tên deck khi số mục đổi
```

Điều kiện nên có trước khi dựng: bài ở status `reviewed` trở lên và `validate` sạch (bài chưa `reviewed` vẫn dựng được nhưng `slide-new` cảnh báo vì nội dung còn có thể đổi).


1. `slide-new` rồi đọc `README.md` (brief, `question`) và `content.md` của bài; **liệt kê các trang** (vai trò, luận điểm, hình/số/cảnh) theo bảng khối→trang trước khi viết code.
2. Chọn hình cho mỗi trang: ưu tiên cảnh vẽ/sơ đồ có chuyển động khi nó *chứng minh luận điểm*; đừng thêm hình trang trí. Một deck dùng mỗi cảnh vài lần là đủ.
3. Viết `slide/slides/<id>/index.tsx` bằng kit; đủ `notes`.
4. **Kiểm tra bằng mắt**: `cd slide && pnpm dev`, rồi từ gốc repo:
   ```bash
   # cần playwright-core: npm i --prefix /tmp/shoot playwright-core
   NODE_PATH=/tmp/shoot/node_modules node tools/shoot-slide.mjs <id>            # ảnh trạng thái cuối: pNN.png + sheet-pAA-BB.png (6 trang/sheet)
   NODE_PATH=/tmp/shoot/node_modules node tools/shoot-slide.mjs <id> 3 3 --at=0,400,1200,2600   # chuyển động của trang 3
   ```
   Route preview cố ý hiển thị trạng thái cuối, tĩnh; `--at` mở trang ở chế độ đang xem (route `/embed`), dừng mọi animation rồi tua tới từng mốc ms trước khi chụp (thấy cả hiệu ứng vào trang, không phụ thuộc tốc độ máy) và in số loại vòng lặp vô hạn. Sheet đặt tên theo dải trang nên chụp lại một dải không ghi đè dải khác; lỗi tạm của trình duyệt được tự thử lại (tối đa 3 lần); `OSD_URL` đổi địa chỉ dev server. Xem ảnh, sửa chữ tràn, hình chạm tiêu đề/chân trang, trang quá trống/quá đặc, dấu tiếng Việt bị cắt.
5. Rà checklist:
   - [ ] một luận điểm mỗi trang, tiêu đề nêu luận điểm; hình chiếm ≥ 55%;
   - [ ] số liệu khớp `content.md` từng con số; không tuyên bố mới;
   - [ ] mọi `checkpoint` của bài có trang (câu hỏi + đáp án hiện sau); có `tradeoff`, `failure`, `takeaway`;
   - [ ] `notes` thẳng hàng với số trang;
   - [ ] ≤ 2 loại vòng lặp mỗi trang (`--at` báo); không chữ tràn;
   - [ ] ảnh (nếu có) có ghi công; `cd slide && pnpm build` chạy được.
6. `python3 tools/sd.py slide-stamp <id-bài>` rồi `python3 tools/sd.py validate` (không còn cảnh báo slide).
7. Không đổi `content.md` để chiều theo slide. Thấy nội dung sai/khó hiểu khi dựng slide thì ghi lại và sửa ở `content.md`, rồi dựng lại.

## Ghi chú kỹ thuật

- Mỗi trang là một React component; `useIsActivePage()` chỉ true với bản khán giả đang xem. `Stage` bọc nội dung trong lớp `key` đổi theo trạng thái đó, nên animation chạy lại mỗi lần vào trang, còn thumbnail/overview/in/preview thấy trạng thái cuối.
- Phông nạp từ Google Fonts (cần mạng); không có mạng thì rơi về phông hệ thống cùng loại (serif/sans/mono) — bố cục vẫn chạy, chữ có thể khác nhẹ.
- Xuất PDF/HTML của open-slide dùng trạng thái tĩnh (như thumbnail), chưa kiểm tra riêng cho kit.
- Module đầu tiên làm xong: 4 deck `slide/slides/hld-03-01-0N-*` (mã `HLD 3.1.1`–`3.1.4`), dựng bằng kit này.
