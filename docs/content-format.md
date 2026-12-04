# Định dạng nội dung bài học (`content.md`)

`content.md` là **bài học viết ra**, độc lập với cách trình bày. Đích cuối là trang web (bài đọc có hình và tương tác); slide (open-slide, thư mục `slide/`) và PDF cũng sinh ra từ cùng file này. Vì vậy file chỉ dùng **Markdown thuần + các khối có kiểu**; không có cú pháp của công cụ nào (Slidev, MDX, Vue…).

## Cú pháp khối

```
:::loại{id="..." thuộc-tính="giá trị"}
nội dung Markdown bình thường
:::
```

- Dòng mở: `:::` + tên loại (chữ thường) + tuỳ chọn `{thuộc tính}`. Dòng đóng: `:::` một mình.
- **Không lồng khối.** Tiêu đề (`##`), đoạn văn, bảng, danh sách, code fence nằm *ngoài* khối là bình thường; khối dùng để gắn **vai trò** cho một đoạn.
- Thuộc tính: `tên="giá trị có khoảng trắng"` hoặc `tên=giátrịngắn`. **Không để dấu nháy kép bên trong giá trị** (caption không dùng `"`).
- `id` duy nhất trong bài (chữ thường, số, gạch ngang). Bắt buộc với `figure`, `checkpoint`, `interactive`, `example`.
- Nội dung trong code fence ``` không bị hiểu là khối.

## Các loại khối

| Loại | Vai trò | Ghi chú |
|------|---------|---------|
| `scenario` | Tình huống cụ thể mở đầu: ai, làm gì, chuyện gì xảy ra, con số giả định | Mở đầu bài; số phải ghi rõ là giả định |
| `requirements` | Yêu cầu (chức năng, phi chức năng, ngoài phạm vi) | Dùng cho case study |
| `problem` | Nỗi đau và các cách ngây thơ vì sao không đủ | Nêu ≥ 2 cách ngây thơ, mỗi cách hỏng một kiểu |
| `analogy` | Phép ví dụ đời thường | **Phải nêu chỗ phép ví dụ sai** |
| `concept` | Định nghĩa gọn của khái niệm chính | Chỉ đặt *sau* tình huống và nỗi đau |
| `terms` | Thuật ngữ mới, mỗi dòng `**thuật ngữ** — định nghĩa` | Đúng thứ tự sẽ dùng |
| `figure` | Một hình = một luận điểm | Thuộc tính bắt buộc: `id`, `kind`, `caption` |
| `example` | Ví dụ chạy tay có số, hoặc áp vào tình huống | Có `id`; số và đơn vị rõ ràng, nêu giả định |
| `steps` | Các bước có thứ tự (quy trình, cách làm đúng) | |
| `evolution` | Một phiên bản thiết kế: áp lực → thành phần thêm → cái giá | Case study; ≥ 3 phiên bản |
| `tradeoff` | Chọn vế nào khi nào, đổi lại mất gì | |
| `compare` | Bảng so sánh nhiều phương án theo tiêu chí | |
| `failure` | Nếu nó hỏng thì chuyện gì xảy ra, giảm thiểu thế nào | |
| `decision` | Công cụ chọn (bảng quyết định theo thứ tự) | Dùng thay flowchart nhiều nhánh |
| `pitfall` | Hiểu lầm phổ biến, *vì sao người ta tin vậy*, cách sửa | |
| `checkpoint` | Câu hỏi kiểm tra ngay tại chỗ | Có `id`, nên có `objective` (số mục tiêu học tập); phải có `**Đáp án.**` |
| `interactive` | Mô tả (spec) một widget tương tác cho web | Có `id`, `kind`; ghi mục đích, đầu vào, đầu ra, công thức |
| `takeaway` | 2–3 ý cần nhớ | Cuối bài |
| `aside` | Ghi chú phụ, tuỳ chọn | Không bắt buộc |

### Loại hình (`figure` `kind`)

`sequence` · `flow` · `architecture` · `state` · `timeline` · `chart` · `table` · `graph` · `illustration` · `interactive`.
Một `figure` phải chứa **một** trong: sơ đồ Mermaid (```mermaid), ảnh có alt-text (`![mô tả](assets/ten.svg)`), hoặc có `kind="table"` / `kind="interactive"`.

## Khối bắt buộc theo loại bài (khi status ≥ `drafted`)

| Loại bài (`kind`) | Bắt buộc (một trong mỗi nhóm) | Số `figure` tối thiểu | Nên có (cảnh báo) |
|-------------------|-------------------------------|------------------------|-------------------|
| `concept` | `scenario` · `problem` · `figure` · `tradeoff`\|`compare` · `failure` · `checkpoint` · `takeaway` | 1 | `analogy`, `terms`, `example` |
| `case-study` | `scenario` · `requirements` · `figure` · `evolution`\|`steps` · `tradeoff` · `failure` · `checkpoint` · `takeaway` | 2 | `example` |
| `intro` | `scenario` · `checkpoint` · `takeaway` | 0 | — |

Hai khối `tradeoff` và `failure` thể hiện "design-thinking checklist" (khi nào dùng/không, hỏng thì sao, đánh đổi) trong **nội dung**, không chỉ trong brief.

## Kiểm tra tự động (`python3 tools/sd.py validate`)

- Khối mở/đóng khớp, không lồng; loại khối hợp lệ; `id` duy nhất; code fence đóng đủ.
- `figure` có `kind` hợp lệ, `caption`, và có hình thật; ảnh có alt-text.
- `checkpoint` có phần `**Đáp án.**`.
- Đủ khối bắt buộc theo loại bài; đủ số figure.
- `storyline.md`: loại khối của từng beat hợp lệ; cảnh báo nếu beat có loại mà `content.md` chưa có.

Công cụ **không** kiểm tra được: nội dung đúng hay không, dễ hiểu hay không, hình có chứng minh đúng luận điểm không. Những thứ đó thuộc checklist review (`workflow.md`).

## Ví dụ tối thiểu

```markdown
:::scenario
Sàn thương mại điện tử đổi giá lúc 10:00; 10:05 khách vẫn thấy giá cũ (giả định 10.000 lượt xem/giây).
:::

:::figure{id="fig-race" kind="sequence" caption="Hai writer đồng thời làm cache giữ giá cũ"}
```mermaid
sequenceDiagram
  A->>DB: ghi 100
  B->>DB: ghi 90
  B->>Cache: SET 90
  A->>Cache: SET 100
```
:::

:::checkpoint{id="cp-1" objective="4"}
**Câu hỏi.** Vì sao nên xoá key thay vì SET?
**Đáp án.** Vì xoá là thao tác lặp lại được, thứ tự hoàn tất không còn quan trọng.
:::
```

Bài mẫu đầy đủ: `content/10-hld/03-scale-and-performance/03-caching/02-cache-patterns/content.md`.

## Hướng đến web

Nội dung được thiết kế để một trang web dựng được mà không phải viết lại: mỗi loại khối ↔ một thành phần giao diện (scenario/analogy thành khung nổi bật; checkpoint thành câu hỏi có nút "xem đáp án"; terms thành tooltip tự liên kết; figure có caption và alt-text; interactive thành widget theo spec). Đây là định hướng, chưa phải cam kết về công nghệ.
