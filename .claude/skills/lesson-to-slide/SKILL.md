---
name: lesson-to-slide
description: Use when turning a finished course lesson (content/**/content.md) into an open-slide deck under slide/slides/, updating a deck after its content.md changed, or renaming decks after lessons were reordered. Covers deck naming with section codes (HLD 3.1.1), the sd.py slide-* commands, the shared kit, visual QA with screenshots, and the quality checklist.
---

# Từ bài học sang deck slide

Một bài học = một deck trong `slide/slides/`. Deck **dựng từ `content.md`**, không phải nguồn sự thật: nội dung đổi thì deck sửa theo. Tài liệu gốc: `docs/slide-guide.md` (phong cách, bảng khối→trang, quy ước tên). Kit dùng chung: `slide/kit/` (API: `slide/kit/README.md` nếu có, nếu chưa thì `slide/kit/index.ts`; deck mẫu: `slide/slides/kit-demo/`). Hình theo thời gian, cột dọc, sơ đồ tuần tự đã có trong kit (`Timeline`, `Columns`, `Sequence`); chỉ tự vẽ SVG trong deck khi kit thật sự không có. Quy tắc kỹ thuật của open-slide: `slide/AGENTS.md` và skill `slide-authoring` (`slide/.agents/skills/`).

## Quy tắc đặt tên (bắt buộc)

- **Mã mục** = tên track + các số `NN` từ sau track tới bài, bỏ số 0 đầu: `content/10-hld/03-scale-and-performance/01-scalability/01-scale-up-vs-out/` → **`HLD 3.1.1`**. Track: `HLD` `LLD` `HLD CASE` `LLD CASE` `INTERVIEW` `INTRO`.
- **`id` deck (thư mục)** = `<track>-<NN>-<NN>-…-<slug-bài>`, số giữ 2 chữ số: `hld-03-01-01-scale-up-vs-out`; cases: `hld-cases-01-01-url-shortener`.
- 4 dòng đầu `index.tsx` là header do công cụ quản lý (`// lesson:`, `// code:`, `// source:`, `// content-sha:`); `meta.title` = `3.1.1 · <tên bài>`; chân trang `defineStage({ code: 'HLD 3.1.1', module: 'Scalability' })`.
- **Không tự đặt tên tay**: dùng `sd.py slide-new`, và `sd.py slide-rename` khi thứ tự bài đổi (mã mục phụ thuộc thứ tự).

## Quy trình

1. **Chọn bài.** Điều kiện: status ≥ `reviewed` và `python3 tools/sd.py validate` sạch (0 lỗi, 0 cảnh báo). Xem trạng thái: `python3 tools/sd.py slides --module <id-module>` (cột SLIDE: `chưa có` · `mới` · `CŨ` · `LỆCH TÊN`).
2. **Tạo khung.** `python3 tools/sd.py slide-new <id-bài>` → `slide/slides/<id-deck>/index.tsx` (header, kit, 10 trang khung đánh dấu `// ✎`, `notes`). Từ chối nếu deck đã có.
3. **Lập danh sách trang** trước khi viết code: mỗi trang một dòng (vai trò, luận điểm, hình/số/cảnh). Theo bảng khối→trang trong `docs/slide-guide.md`: scenario → problem (thang cách ngây thơ) → analogy (nêu chỗ sai) → terms → figure → example có số → compare/tradeoff → failure → decision → pitfall → **mỗi checkpoint một trang** → takeaway. Khoảng 25–32 trang cho bài 35–45 phút.
4. **Viết deck** thay các trang `// ✎` bằng nội dung thật, bằng thành phần của kit (`Cover`, `Stat`, `Diagram`, `Bars`, `LineChart`, `QueueFlow`, `Compare`, `Table`, `Checkpoint`, cảnh SVG…; ảnh thật trong `slide/assets/photos/` import `@assets/photos/…`, ghi công bằng `Credits`). Số liệu **chép đúng `content.md`**, không thêm tuyên bố/số mới; hình Mermaid trong bài vẽ lại bằng kit; mỗi trang một luận điểm, tiêu đề là luận điểm, hình chiếm ≥ 55%, chữ ít. `notes` tiếng Việt, cùng số phần tử với số trang, là lời *nói*.
5. **Kiểm tra bằng mắt** (bắt buộc, không chỉ tin vào build). Dev server: `cd slide && pnpm dev` (mặc định `http://localhost:5173`). Chụp từ gốc repo (cần `npm i --prefix /tmp/shoot playwright-core` một lần):
   ```bash
   export NODE_PATH=/tmp/shoot/node_modules SHOOT_OUT=/tmp/slide-shots
   node tools/shoot-slide.mjs <id-deck>                       # mọi trang → pNN.png + sheet-pAA-BB.png (6 trang/sheet, tên theo dải trang)
   node tools/shoot-slide.mjs <id-deck> 5 5 --at=0,400,1200,2600   # dừng animation, tua tới từng mốc ms rồi chụp (thấy cả hiệu ứng vào trang); in số loại vòng lặp vô hạn
   ```
   Xem từng sheet (Read ảnh): chữ tràn, dấu tiếng Việt bị cắt, nhãn đè đường/nút, trang quá trống hoặc quá đặc, ảnh quá tối, hình chạm tiêu đề/chân trang. Sửa rồi chụp lại tới khi ổn; chụp lại một dải trang không ghi đè sheet của dải khác, lỗi tạm (`ERR_INSUFFICIENT_RESOURCES`) công cụ tự thử lại. Đặt `OSD_URL` nếu dev server không ở :5173. Không dùng Playwright MCP khi nhiều agent chạy song song (một trình duyệt dùng chung).
6. **Checklist chất lượng.**
   - [ ] mỗi trang một luận điểm; tiêu đề nêu luận điểm; hình ≥ 55%;
   - [ ] số liệu khớp `content.md` từng con số; không tuyên bố mới; số giả định ghi "giả định";
   - [ ] mọi `checkpoint` của bài có trang (câu hỏi lớn + đáp án hiện bằng bước kế tiếp); có `tradeoff`, `failure`, `takeaway`;
   - [ ] ≤ 2 loại vòng lặp vô hạn mỗi trang (`--at` báo); không chữ tràn; không trang trống > ~30%;
   - [ ] `notes` thẳng hàng với số trang;
   - [ ] ảnh có ghi công; `export const design` giữ palette/phông của kit; không sửa `kit/` khi chỉ làm một deck.
7. **Đóng dấu.** `python3 tools/sd.py slide-stamp <id-bài>` (ghi content-sha hiện tại vào header), rồi `python3 tools/sd.py validate` (không còn cảnh báo slide) và `cd slide && pnpm build` (chạy được).
8. **Báo cáo:** mã mục + id deck, số trang, danh sách trang (một dòng mỗi trang), vấn đề còn lại, thành phần kit còn thiếu/lỗi kit gặp, chỗ `content.md` sai/khó hiểu thấy khi dựng (sửa ở `content.md`, không sửa lệch ở slide). Không commit nếu chưa được yêu cầu.

## Khi `content.md` đổi

`validate` / `sd.py slides` báo deck **CŨ** (sha lệch). Đọc diff của `content.md` (git), sửa **chỉ các trang bị ảnh hưởng** (số liệu, trang, `notes`), chụp lại các trang đó, rồi `slide-stamp`. Đổi thứ tự bài ở `content/` (tiền tố `NN-`): `sd.py slide-rename` (kế hoạch) → `--apply`.

## Mẫu lời giao việc cho agent con

> Dựng deck slide cho bài **`<id-bài>`**. Chạy `python3 tools/sd.py slide-new <id-bài>` rồi hoàn thiện `slide/slides/<id-deck>/index.tsx`. Đọc trước: `.claude/skills/lesson-to-slide/SKILL.md`, `docs/slide-guide.md`, `slide/AGENTS.md`, `slide/kit/index.ts` (+ `slide/slides/kit-demo/index.tsx` làm mẫu), nội dung `content/…/<bài>/README.md` (`question`) và `content.md`. Làm đúng quy trình trong skill: lập danh sách trang trước, số liệu chép đúng `content.md`, mỗi checkpoint một trang, chụp kiểm tra bằng `tools/shoot-slide.mjs` (dev server đã chạy ở :5173, không khởi động lại), sửa tới khi thanh lịch. Chỉ sửa thư mục deck này; không sửa `slide/kit/`, deck khác, `content/`, `docs/`; không `pnpm build`; không commit. Báo cáo cuối theo mục 8 của skill.

## Lỗi hay gặp

- **Dấu tiếng Việt bị cắt:** tiêu đề serif cần `line-height ≥ 1.12`; đừng ép `overflow: hidden` quanh tiêu đề.
- **Trang trống nửa dưới / chữ quá nhỏ:** chữ thân ≥ 36px, bảng/chú thích ≥ 28px; dùng hình lớn thay vì thêm chữ; `Table` và `Compare` cố định cỡ nên bảng ít hàng sẽ để trống, cân nhắc thay bằng `Bars`/cảnh hoặc ghép hai ý thành một trang.
- **> 2 loại vòng lặp vô hạn trên một trang:** chọn bớt (xung sơ đồ + nhịp thở là tối đa); kiểm bằng `--at`.
- **Nhãn cạnh `Diagram` bị nút che / nhãn `Bars` xuống dòng:** giãn toạ độ, rút nhãn còn 1–3 từ, tăng `labelW`.
- **Ảnh quá tối sau grade (ảnh dày chi tiết):** đặt chữ ở vùng đã phủ gradient hoặc đổi sang cảnh SVG tự vẽ.
- **Số liệu lệch giữa trang:** hai con số giống nhau ở hai chỗ xa nhau dễ nhầm; nhắc rõ trong `notes`; số đổi ở `content.md` thì sửa mọi trang dùng nó.
- **Chữ `σ`, `κ` bị viết hoa** trong `Chip`: bọc `span` có `textTransform: 'none'`.
- **Header bị mất/lệch:** chạy `sd.py slide-stamp <id-bài>` để ghi lại 4 dòng chuẩn.
