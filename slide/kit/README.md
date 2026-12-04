# Kit slide dùng chung

Bộ thành phần, cảnh minh hoạ và CSS cho mọi deck của khoá System Design ("Quiet technical editorial": nền tối, serif biên tập, một màu nhấn). Deck vẫn là `slides/<id>/index.tsx` + `assets/`; import kit bằng đường dẫn tương đối:

```tsx
import { defineStage, Em, Fit, Diagram, Bars, Checkpoint } from '../../kit';
```

Mẫu chuẩn: `slides/kit-demo/index.tsx` (mỗi thành phần xuất hiện ít nhất một lần). Quy ước đặt tên deck, quy trình và checklist: `docs/slide-guide.md` ở gốc repo. **Không sửa `kit/` khi chỉ làm một deck**; muốn đổi giao diện chung thì sửa kit rồi chụp lại các deck (`tools/shoot-slide.mjs`).

## Quy tắc tương thích

- Không xoá hay đổi tên export/prop đang dùng; chỉ **thêm prop tuỳ chọn** và cải thiện mặc định. Deck cũ phải build được và nhìn không vỡ.
- Vòng ba (thêm, không đổi API cũ): `Timeline`, `Columns`, `Sequence`, `Scaled`; `StackedBars` có `sub`, `showValues`, `segment.label`, `marks`, `labelSize` và các hàng luôn thẳng cột khi có hàng ghi `text`; `Diagram` có `fromSide`/`toSide`, chữ `label`/`sub` của nút tự xuống dòng trong nút; `LineChart` có `series.step`, `xlabel` đặt giữa dưới hàng mốc (vùng vẽ thấp đi 40 px khi có `xlabel`); chữ giá trị của `Bars` nằm ngoài thanh có viền tối nên vạch ngưỡng không cắt ngang; nhãn `Compare` dài xuống dòng không chồng nhau.
- Mặc định đã đổi ở vòng hai (ảnh hưởng deck cũ): `Photo` mặc định `tone="mid"` (sáng hơn bản cũ `deep`) và gradient chỉ phủ phía chữ; `Compare` không còn `minHeight` 520; `Credits` nằm trong luồng của trang (không còn `position:absolute`); chữ phụ `faint` sáng hơn (≥ 4.5:1); `Table` có `text-wrap: balance`; nhãn cạnh của `Diagram` có viền nền và tự tránh nút.
- Mọi chuyển động chỉ chạy khi trang đang được xem (`useLive()`); thumbnail/preview/in ra trạng thái cuối, tĩnh. `prefers-reduced-motion` tắt hết.
- Tối đa **2 vòng lặp** chuyển động đồng thời mỗi trang (xung, LED, thở, trôi...). Quầng sáng nền trôi chậm là *ambient*, **không tính** vào giới hạn đó.

## Mẹo kích thước

- Canvas 1920×1080, lề 120 px. Hình/sơ đồ/cảnh nên chiếm **≥ 55%** diện tích trang; chữ thân ≥ 36 px, chú thích ≥ 24 px.
- Dùng `<Stage fill>` (hoặc `<Fit>`) cho trang có **một hình lớn**: hình tự co/phóng/giãn cho vừa phần còn lại, không còn khoảng trống ~30% phía dưới.
- Con trực tiếp của `<Fit>` bị căn giữa theo chiều ngang; thành phần cần rộng hết hàng thì tự đặt `width: '100%'`.
- Tiêu đề hai dòng ăn ~100 px chiều cao hơn tiêu đề một dòng: ưu tiên tiêu đề ngắn có từ nghiêng `<Em>`.
- Hình tự vừa `Fit` (`Diagram`, `Timeline`, `Sequence`, `Columns`…) đặt trong **một ô lưới** của trang `fill` sẽ lấy kích thước của cả trang, không phải của ô: bọc thêm `<Fit style={{ height: '100%' }}>` trong ô đó.
- Nhãn cạnh `Diagram` cần khe giữa hai nút rộng hơn chữ nhãn; khe hẹp thì nhãn rơi về giữa cạnh và đè lên nút: giãn toạ độ hoặc rút nhãn.
- `Bars` có `marks` được đệm thêm 52 px phía trên cho nhãn vạch: hai `Bars` đặt cạnh nhau thì cho cả hai cùng có `marks` (hoặc cùng không) để các hàng thẳng nhau.

## Khung trang

| Export | Mục đích | Props chính (mặc định) |
|---|---|---|
| `defineStage(spec)` | gắn chân trang cho cả deck; trả về component trang kèm `Page_.Opener`, `Page_.Cover` | `spec`: `{ code, module }` (khuyên dùng) hoặc chuỗi `'SCALABILITY · BÀI 01'` (cách cũ) |
| `Stage` | một trang: nền, eyebrow, tiêu đề, vùng nội dung, chân trang | `code`, `module`, `section` (cũ), `eyebrow`, `title`, `titleSize` (`'md'`\|`'sm'`), `glow` (`'tl'`\|`'tr'`\|`'bl'`\|`'br'`\|`'c'`; `'tl'`), `align` (`'center'`\|`'top'`; `'center'`), `bleed` (false), `fill` (false) |
| `Cover` | bìa: ảnh/cảnh, tiêu đề hero, câu hỏi trung tâm | `kicker`, `title`, `question`, `photo`, `alt`, `scene`, `index`, `tone`, `textSide`, `code`/`module`/`section` |
| `Opener` | trang mở chương (ảnh hoặc cảnh + nhãn + tiêu đề lớn) | `label`, `title`, `photo`, `alt`, `scene`, `tone` (`'mid'`), `textSide` (`'left'`), `glow` (`'c'`), `eyebrow` (`'Mở chương'`) |
| `Fit` | vùng lấp khoảng trống, báo kích thước hộp cho thành phần bên trong | `style` |
| `useFitBox()` / `useFitScale(w,h,max?,min?)` | hộp `{w,h}` của `Fit` gần nhất / hệ số phóng | trả `null`/`1` nếu không nằm trong `Fit` |
| `Scaled` | phóng một khung soạn tay `w × h` (SVG tự vẽ, sơ đồ đặt toạ độ px) cho vừa `Fit`, giữ tỉ lệ | `w`, `h`, `max` (1.35), `min` (0.6); thành phần kit bên trong đặt `scale={1}` |
| `Photo` | ảnh phủ kín, grade duotone | `src`, `alt`, `tone` (`'light'`\|`'mid'`\|`'deep'`; `'mid'`), `textSide` (`'left'`\|`'right'`\|`'bottom'`\|`'all'`\|`'none'`; `'left'`), `position`, `shade` (true; `false` = `textSide="none"`) |
| `SceneBackdrop` | đặt một cảnh vẽ làm nền một bên của bìa | `side`, `width` |
| `kitTransition`, `kitCoverTransition` | họ chuyển trang tiết chế (fade-in + nhích 8/12 px, 260/280 ms) | dùng: `export const transition = kitTransition;` và (tuỳ chọn) `Cover.transition = kitCoverTransition;` |

Chân trang: trái `HLD 3.1.1 · SCALABILITY` (mã mục sáng hơn, tên module), phải `NN / TT`. Với `defineStage({ code, module })` mọi trang của deck dùng cùng nhãn.

## Chữ, số, nhãn

| Export | Mục đích | Props chính |
|---|---|---|
| `Em` | từ then chốt: serif nghiêng + màu nhấn (trong tiêu đề) | — |
| `Num` | số/giá trị mono tabular | `tone` |
| `Lede`, `Text`, `Label` | đoạn dẫn 44 px mờ / đoạn thân 38 px / nhãn mono hoa | `style` |
| `Chip` | viên thuốc nhãn | `tone` (`'accent'`), `raw`/`keepCase` (giữ chữ hoa/thường: σ, κ, `req/s`) |
| `Stat` | số lớn serif + đơn vị + nhãn, đếm lên | `value`, `unit`, `label`, `tone`, `decimals`, `prefix`, `delay`, `size`, `labelW` |
| `CountUp`, `formatVi` | đếm số; định dạng số kiểu Việt (`1.234,5`) | `value`, `decimals`, `prefix`, `suffix`, `dur`, `delay` |
| `Reveal` | vào trang theo tầng | `delay`, `from` (`'up'`), `distance` |
| `Glass` | hộp kính | `tone`, `delay`, `style` |
| `Icon` | 33 icon đường nét (`ICON_NAMES`) | `name`, `size`, `tone`, `stroke`, `glow` |
| `cv`, `K`, `FONT`, `toneColor` | trợ giúp CSS custom property, token màu, phông | — |

Tone: `'accent'` (periwinkle, ánh sáng/từ khoá), `'ok'` (tốt, đúng), `'warn'` (cảnh báo, ngưỡng), `'bad'` (hỏng, quá tải), `'dim'`, `'plain'`.

## Hình lớn

| Export | Mục đích | Props chính (mặc định) |
|---|---|---|
| `Diagram` | sơ đồ nút–cạnh, xung sáng chạy dọc cạnh; toạ độ px trong khung `width × height` | `nodes` (`id`,`x`,`y`,`label`,`sub`,`icon`,`tone`,`size`,`w`,`h`,`breathe`), `edges` (`from`,`to`,`tone`,`pulse`,`dur`,`delay`,`label`,`dashed`,`plain`,`curve`, `fromSide`/`toSide` = `'l'`\|`'r'`\|`'t'`\|`'b'`: chọn cạnh của nút để đi ra/vào, dùng cho vòng ba nút hay khi hai đường chung một điểm), `width` (1680), `height` (560), `scale` (bỏ trống: 1, hoặc tự vừa `Fit`), `maxScale` (1.7) |
| `LoadBalancerDiagram` | mẫu: người dùng → LB → N server → DB | `servers` (1–5), `serverSub`, `serverTone`, `dbLabel`, `dbSub` |
| `Bars` | thanh ngang mọc ra, vạch ngưỡng | `items` (`label`,`value`,`tone`,`text`), `max`, `marks` (`value`,`label`,`tone`,`side`), `labelW` (520 hoặc `'auto'`), `nowrap`, `rowH` (116; trong `Fit` tự giãn 84–150), `unit` |
| `LineChart` | đường vẽ dần, lưới hairline, điểm đánh dấu | `series` (`name`,`pts`,`tone`,`dashed`,`label`,`step` = bậc thang), `xmax`, `ymax`, `xticks`, `yticks`, `xfmt`, `yfmt`, `marks`, `width`, `height`, `xlabel` (tên trục x, đặt giữa dưới hàng mốc) |
| `Meter` | đồng hồ nửa vòng (chữ co theo `size`) | `value`, `max`, `unit`, `threshold`, `tone`, `label`, `size` (640), `decimals` |
| `QueueFlow` | hàng đợi: chấm trôi vào, ô backlog, worker | `arrival`, `service`, `backlog`, `capacity`, `workers`, `scale` (bỏ trống: 1, hoặc tự vừa `Fit`) |
| `StackedBars` | thanh xếp chồng nhiều đoạn; ghi số trong đoạn, vạch ngưỡng xuyên hàng | `rows` (`label`,`sub`,`segments[{value,tone,label}]`,`text`,`textTone`), `max`, `labelW` (190), `barW` (giãn), `barH` (58), `textW` (190), `showValues` (false), `marks` (`value`,`label`,`tone`), `labelSize` (30) |
| `Compare` | hai cột trước/sau cùng bố cục | `left`/`right` (`label`,`tone`,`children`), `icon`, `fill` (tự bật trong `Fit`), `height`, `minHeight`, `maxH` (780) |
| `Table` | bảng không viền ô, tiêu đề mono, số tabular | `head`, `rows`, `hi`, `widths`, `size` (36), `compact` (30 px), `rowH` (trong `Fit` tự giãn tối đa 150), `balance` (true) |
| `Timeline` | trục thời gian nhiều làn chung trục x: đoạn (cửa sổ, vùng sự cố), cột theo thời điểm (đợt request), chấm (từng request; `tick`, `cross`), đường giá trị (`step`), đường ngưỡng; vạch dọc `marks`, ngoặc `brackets` ở trên | `tmin` (0), `tmax`, `ticks`, `tfmt`, `lanes[]` (`title`,`name`,`tone`,`h`,`spans`,`bars`,`dots` (`t`,`tone`,`stack` = lệch dọc theo bậc 26 px, nhận số âm/lẻ,`tick`,`cross`,`from` = bay từ mốc này tới `t`),`line`,`max`,`levels` (`labelAt: 'start'` khi nhãn dài hơn lề phải),`yticks`,`yfmt`,`legend`,`axis`,`guide`,`dotAlign` (`'center'`\|`'bottom'`),`keepCase`,`ticks`), `marks` (`t`,`label`,`tone`,`dashed`), `brackets` (`from`,`to`,`label`,`tone`), `width` (1680), `gutter` (120), `right` (200), `scale`, `maxScale` (1.35). Trong `Fit`: tự phóng; làn không đặt `h` tự giãn cao cho lấp hộp (làn cột/đường nhiều hơn, làn chấm/đoạn ít hơn); ngoặc tự chừa chỗ cho nhãn cột của làn đầu |
| `Columns` | cột dọc mọc lên; chữ giá trị trên đỉnh, nhãn + dòng phụ dưới chân; cột bị cắt (vd trước cap) vẽ khung đứt tới giá trị "lẽ ra" | `items` (`value`,`label`,`sub`,`tone`,`text`,`over`,`overText`), `max`, `marks` (`value`,`label`,`tone`), `unit`, `width` (1600), `height` (560), `colW`, `top` (70; nhỏ cho hình mini không chữ), `scale`, `maxScale` |
| `Sequence` | sơ đồ tuần tự: các bên, đường sống, thông điệp hiện lần lượt từ trên xuống, hộp kết luận | `actors`, `msgs` (`from`,`to`,`text`,`tone`,`ret` = trả về, nét đứt), `note`, `noteTone` (`'bad'`), `width` (1500), `rowH` (76), `scale`, `maxScale` |

## Khối giao diện dùng lại

| Export | Mục đích | Props chính |
|---|---|---|
| `Stack` | danh sách dọc tự nới khoảng đệm để lấp `Fit` | `est` (130), `maxPad` (64) |
| `Grid` | lưới `cols` cột, trong `Fit` cao bằng hộp, hàng chia đều | `cols` (2), `gap` (32), `maxH` (760) |
| `Bullet` | một dòng ưu/nhược: icon + câu | `icon`, `tone`, `size` (38), `delay` |
| `Row` | hàng: vòng icon + tiêu đề serif + ghi chú | `icon`, `tone`, `title`, `body`, `delay`, `titleSize` (56) |
| `Point` | ý chốt đánh số (trang cuối) | `n`, `title`, `body`, `delay` |
| `Myth` | hiểu lầm: ý sai gạch ngang → sự thật (+ `why`) | `myth`, `truth`, `why`, `delay`, `variant` (`'row'`\|`'stack'`\|`'card'`) |
| `Quote` | câu trích serif nghiêng, vạch bên trái | `children`, `cite`, `tone`, `size` (64), `delay` |
| `Fact` | mệnh đề có nhãn (thẻ kính) | `tag`, `tone`, `delay`, `size` (42) |
| `IconCard` | thẻ kính icon lớn + tiêu đề + mô tả | `icon`, `tone`, `title`, `body`, `delay`, `minHeight` |
| `Toast` | hộp thông báo trượt từ trái | `icon`, `tone`, `title`, `sub`, `delay` |
| `Divider` | đường kẻ mờ hai đầu, điểm sáng giữa | `vertical`, `length`, `tone` |
| `ServerRow` | hàng server (có thể có server hỏng) | `n`, `down` (số hoặc mảng), `size` (92), `delay` |
| `Ladder` / `Rung` | bậc thang đi lên (cột cao dần); tự cao theo `Fit` | `steps` (`title`,`note`,`icon`,`tone`,`n`), `minH`, `maxH`, `w`, `label`, `gap` |
| `ToolCard` | thẻ lựa chọn A/B/C: giải quyết gì, không giải quyết gì, giá | `letter`, `title`, `solves`, `notSolves`, `price`, `tone`, `delay`, `minHeight` |

## Checkpoint và ghi công

| Export | Mục đích | Props chính |
|---|---|---|
| `Checkpoint` / `QA` | câu hỏi hiện ngay, đáp án hiện khi bấm → (`<Step>`); dùng với `<Stage align="top">` | `question`/`q`, `answer`/`a`, `extra`, `qSize`, `aSize`; mặc định tự co theo độ dài: câu hỏi 74 → 50 px, đáp án 44 → 32 px |
| `Beats`, `Beat` | `Steps`/`Step` của framework để tự ghép reveal | — |
| `Credits` | ghi công ảnh; nằm trong luồng ngay sau nội dung, không đè | `items` (`title`,`author`,`license`,`url`), `label` (`'Ảnh'`) |

## Cảnh vẽ tay (SVG)

`SceneRacks`, `SceneBigVsMany`, `SceneKitchen`, `SceneQueue`, `SceneHourglass`, `SceneShelves`, `SceneFunnel`, `ScenePhone` (mỗi cảnh: `tone`, `width`, `style`). `FitScene` (`name`, `tone`, `maxW`) tự vừa hộp `Fit`; `SCENES`, `SCENE_ASPECT` là bảng tra. Cảnh làm nền bìa: `<Cover scene={<SceneRacks width={1260} />} />`. Chuyển động nhẹ (LED, phiếu đung đưa, cát chảy, sóng) chỉ chạy khi trang đang xem.

## Icon

`user`, `users`, `phone`, `server`, `rack`, `database`, `queue`, `balancer`, `cloud`, `lock`, `clock`, `timer`, `bolt`, `chart`, `gauge`, `key`, `shield`, `cache`, `chip`, `worker`, `gear`, `file`, `copy`, `split`, `layers`, `expand`, `plus`, `minus`, `check`, `cross`, `alert`, `arrow`, `globe`.

## Ghi công

Kỹ thuật hạt nhiễu SVG (feTurbulence) và xung chạy dọc đường (stroke-dashoffset) học từ taste-skill (https://github.com/leonxlnx/taste-skill, MIT, © 2026 Leonxlnx); chỉ lấy nguyên tắc, không chép mã.
