# Quy trình làm một bài

Đích của mỗi bài: một **bài học dễ hiểu** — bắt đầu từ tình huống và nỗi đau, đi qua trực giác, cơ chế, ví dụ có số, đánh đổi và cách hỏng — viết thành `content.md` độc lập với cách trình bày (web về sau). Cách viết: `content-style-guide.md`; định dạng khối: `content-format.md`.

## Giai đoạn 0 — Lập kế hoạch module (mức module)

Mục tiêu: chia `concepts` của module thành các bài, **không sót khái niệm nào**.

1. Đọc `source.md` của module và `README.md` (danh sách `concepts`; dấu `+` là khái niệm bổ sung). Đối chiếu nhanh với `docs/coverage-audit.md` xem còn thiếu mảng nào.
2. Nhóm các khái niệm thành bài ~30–45 phút. Quy tắc nhóm:
   - Một bài có **một câu hỏi trung tâm** ("ai nạp, ai ghi cache?"), không phải một "túi" khái niệm. Không viết được thành một câu → đang gom hai chủ đề, tách ra.
   - Khái niệm cùng giải một vấn đề thì cùng bài; tối đa ~8 khái niệm/bài.
   - Bài sau dựa vào bài trước: đặt `prerequisites` cho bài khi cần.
3. Tạo bài: `python3 tools/sd.py new-lesson <module-id> <slug> --title "…" --covers "…" --covers "…"` (thêm `--kind case-study` cho bài toán thiết kế).
4. Khi mọi khái niệm đều có chủ (hoặc vào `out_of_scope` có lý do), đặt `lesson_plan: ready` trong README module, điền "Vai trò trong khoá học", rồi `sync`/`validate`.

## Giai đoạn bài học: sáu trạng thái

| Status | Nghĩa | File & điều kiện (do `validate` kiểm tra) | Việc phải làm |
|--------|-------|-------------------------------------------|---------------|
| `planned` | Bài đã được đặt tên, có frontmatter | `README.md` hợp lệ | — |
| `briefed` | Brief xong | `README.md` hết `TODO`, có `question` | Tình huống mở đầu, nỗi đau, trực giác, mục tiêu, phạm vi, thuật ngữ, checklist 4 câu hỏi, hiểu lầm, kế hoạch trực quan |
| `outlined` | Có cốt truyện từng beat | thêm `storyline.md` hết `TODO`, loại khối hợp lệ | Lập bảng beat (loại khối, thông điệp, ý mới, hình, kiến thức cần có) và danh sách hình |
| `drafted` | Nội dung viết xong | thêm `content.md` hết `TODO`, đủ khối bắt buộc theo loại bài | Viết nội dung bằng các khối có kiểu; vẽ hình; ví dụ có số |
| `reviewed` | Đã kiểm chứng & review | thêm `research.md`, `exercises.md` hết `TODO` | Kiểm chứng tuyên bố, viết bài tập, cold read, rà theo checklist |
| `done` | Sẵn sàng dùng | như `reviewed` | **Con người** xác nhận |

Bắt đầu mỗi giai đoạn bằng `python3 tools/sd.py scaffold <lesson-id> --files storyline` (hoặc `content`, `research,exercises`). Mỗi file mới có dòng nháp bắt đầu bằng `TODO:` — thay hết (không còn chữ `TODO` nào trong file) thì mới nâng status. Template tự chọn theo loại bài (`concept`/`case-study`).

Cố ý **không** tạo sẵn đủ file cho mọi bài: file xuất hiện khi công việc bắt đầu, nên cây thư mục tự cho thấy bài đang ở đâu.

## Thứ tự viết trong một bài

1. **Brief** — viết *tình huống* và *nỗi đau* trước tiên (đây là phần quyết định bài có dễ hiểu không). Nếu chưa viết được một tình huống cụ thể, chưa nên viết gì tiếp.
2. **Storyline** — sắp các beat; kiểm tra mỗi beat một ý mới, thuật ngữ không dùng trước khi định nghĩa.
3. **Hình trước chữ** — vẽ các hình then chốt (visual brief) trước khi viết đoạn giải thích; nếu không vẽ được hình chứng minh luận điểm thì luận điểm chưa rõ.
4. **Nội dung** — viết `content.md`; điền con số bằng phép tính thật.
5. **Research** — mỗi tuyên bố kỹ thuật và mỗi con số: nguồn hoặc "giả định".
6. **Bài tập & cold read.**

## Checklist review (trước khi lên `reviewed`)

**Dễ hiểu**
- [ ] Bài bắt đầu bằng tình huống cụ thể; khái niệm chỉ có tên *sau* khi nỗi đau đã rõ.
- [ ] Có ≥ 2 cách ngây thơ trong `problem`, mỗi cách hỏng một kiểu.
- [ ] Mỗi mục chỉ một ý mới; không thuật ngữ nào dùng trước khi định nghĩa.
- [ ] Phép ví dụ (nếu có) nêu chỗ nó sai.
- [ ] Mỗi hình chứng minh **một** luận điểm nêu trong caption; hình phức tạp có đoạn "đọc hình".
- [ ] Có ví dụ chạy tay có số, người đọc tính lại được; mọi con số giả định đều ghi "giả định".
- [ ] **Cold read:** một người (hoặc agent) chỉ biết bài tiên quyết đã trả lời được các checkpoint mà không xem đáp án; chỗ họ vấp đã được sửa.

**Nội dung**
- [ ] Mỗi mục tiêu học tập có ít nhất một khối dạy và một `checkpoint` kiểm tra (`objective`).
- [ ] Không dạy thứ nằm trong "Ngoài bài".
- [ ] Mỗi khái niệm trong `covers` xuất hiện trong nội dung.
- [ ] Bốn câu hỏi design-thinking đều được trả lời trong **nội dung** (`tradeoff`, `failure`, và nói rõ khi nào không nên dùng).
- [ ] Mọi con số/tuyên bố kỹ thuật có dòng trong `research.md`, trạng thái `verified` (hoặc đúng là "giả định minh hoạ").

**Hình thức**
- [ ] Thuật ngữ theo `terminology.md`.
- [ ] Ảnh/hình đều có alt-text hoặc caption; Mermaid đã được xem hiển thị thật khi có công cụ dựng web.
- [ ] `python3 tools/sd.py validate` sạch; `sync` đã chạy.

## Làm việc song song (nhiều agent/nhiều người)

- Chia việc theo **bài** (hoặc module): mỗi người chỉ đụng thư mục của mình; `STATUS.md` và các khối `sd:` do `sync` sinh nên **không** sửa tay — nếu xung đột, chạy lại `sync`.
- Việc làm trên module (đổi `concepts`, `lesson_plan`) nên do một người tại một thời điểm, vì ảnh hưởng mọi bài trong module.
- Mỗi lần giao việc cho agent, nêu rõ: id bài/module, trạng thái đích, và file được phép sửa.

## Quy tắc commit

Một commit = một thay đổi có ý nghĩa (một bài lên một trạng thái, hoặc một thay đổi cấu trúc). Chạy `sync` + `validate` trước khi commit. Thông điệp gợi ý: `hld/scale-and-performance/caching/cache-patterns: drafted`.
