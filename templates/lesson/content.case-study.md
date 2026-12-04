---
lesson: {{id}}
---

# {{title_plain}}

TODO: Một đoạn mở (1–2 câu): bài toán và câu hỏi trung tâm (lấy từ `question` trong README).

:::scenario
TODO: Sản phẩm và người dùng; một "ngày trong đời" của hệ thống để học viên hình dung.
:::

:::requirements
- **Chức năng:** TODO
- **Phi chức năng:** TODO
- **Ngoài phạm vi:** TODO
:::

:::example{id="ex-estimate"}
TODO: Ước lượng có số và đơn vị (QPS trung bình/đỉnh, dung lượng, băng thông); chỉ rõ con số nào quyết định lựa chọn kiến trúc. Ghi rõ đây là giả định.
:::

:::evolution
**v0 — bản đơn giản nhất.** TODO

:::

:::figure{id="fig-v0" kind="architecture" caption="TODO: kiến trúc v0 và điểm sẽ vỡ đầu tiên"}
```mermaid
flowchart LR
  C[Client] --> S[Server] --> D[(DB)]
```
:::

:::evolution
**v1 — áp lực: TODO → thêm: TODO → cái giá: TODO.**

:::

:::figure{id="fig-v1" kind="architecture" caption="TODO: kiến trúc v1 (cùng bố cục v0, phần thêm vào được nhấn mạnh)"}
```mermaid
flowchart LR
  C[Client] --> S[Server] --> D[(DB)]
```
:::

:::checkpoint{id="cp-todo" objective="1"}
**Câu hỏi.** TODO
**Đáp án.** TODO
:::

:::tradeoff
TODO: Quyết định khó nhất: các lựa chọn, tiêu chí, điều mất đi.
:::

:::failure
TODO: Kịch bản lỗi cụ thể và phản ứng của hệ thống.
:::

:::takeaway
TODO: 2–3 ý cần nhớ.
:::
