---
lesson: intro/design-process/design-framework
---

# Research — Quy trình phân tích & thiết kế một hệ thống

> Nguồn & kiểm chứng. Roadmap gốc do AI sinh ra nên **mọi số liệu, tuyên bố kỹ thuật** dùng trong nội dung phải có dòng ở đây.
> Điền hết và mọi dòng quan trọng đã `verified` thì mới được lên `reviewed`.

## Nguồn

| ID | Nguồn | URL / vị trí | Dùng cho | Loại |
|----|-------|--------------|----------|------|
| S1 | System-Design_roadmap.md, dòng 248–304 | repo gốc (do ChatGPT sinh) | Quy trình 8 bước; ví dụ tính tải (DAU, request/người, KB, hệ số cao điểm ×3, các đại lượng đầu ra) và câu lưu ý "ước tính sơ bộ" | secondary — cần đối chiếu |
| S2 | System-Design_roadmap.md, dòng 875–905 | repo gốc | Quy trình HLD 10 bước, mười câu hỏi cần trả lời được, năm năng lực cốt lõi của HLD | secondary — cần đối chiếu |
| S3 | System-Design_roadmap.md, dòng 1461–1478 | repo gốc | Quy trình LLD 12 bước | secondary — cần đối chiếu |
| S4 | RFC 9110 — HTTP Semantics (mục về mã trạng thái 201, 302, 400, 404, 410) | https://www.rfc-editor.org/rfc/rfc9110 | Ý nghĩa các mã trạng thái dùng trong API rút gọn link | primary — chưa mở để đối chiếu |
| S5 | Alex Xu, *System Design Interview – An Insider's Guide* (chương về ước tính và bài toán URL shortener) | sách | Đối chiếu cách đặt giả định và bậc độ lớn của bài rút gọn link | secondary — chưa mở lại |

## Tuyên bố cần kiểm chứng

| # | Tuyên bố trong nội dung | Khối (id) | Nguồn | Trạng thái |
|---|----------------------|-------|-------|------------|
| 1 | Quy trình tổng quát gồm 8 bước: Requirement Analysis, Capacity Estimation, API Design, Database Design, High-Level Design, Detailed Design, Scaling & Reliability, Trade-off Analysis | fig-eight-steps | S1 | unverified |
| 2 | Quy trình HLD gồm 10 bước (từ Requirement Analysis đến Final Architecture) | fig-loop, fig-phases | S2 | unverified |
| 3 | Quy trình LLD gồm 12 bước (từ Requirement Analysis đến Refactoring) | fig-phases | S3 | unverified |
| 4 | Mười câu hỏi tự kiểm và năm năng lực cốt lõi của HLD | aside | S2 | unverified |
| 5 | Ước tính chỉ cần đúng bậc độ lớn; nên dùng giả định nêu rõ và nhớ rằng đây là ước tính sơ bộ (chưa tính overhead mạng, tải ghi, biến động tải) | ex-estimate, calc-load | S1, S5 | unverified |
| 6 | Mã trạng thái: `201` tạo thành công; `302` chuyển hướng tạm thời (header `Location`); `400` yêu cầu không hợp lệ; `404` không tồn tại; `410` đã hết hạn/không còn | steps (API) | S4 | verified (đã mở RFC 9110 bản .txt, mục 15.3.2, 15.4.3, 15.5.1, 15.5.5, 15.5.11; 410 là "likely to be permanent", phù hợp link hết hạn có chủ ý) |
| 7 | Cách *nhóm* 8/10/12 bước thành năm pha (hiểu, đo, định hình, thử dưới áp lực, cân nhắc và chốt) là cách nhóm của khoá học, không phải chuẩn công nghiệp | fig-phases | nhận định của người soạn | unverified — đã ghi rõ trong nội dung |
| 8 | Quy trình thực tế thường quay lại các bước trước (không đi một chiều) | fig-loop, pitfall | nhận định của người soạn; nên đối chiếu một nguồn về thiết kế lặp | unverified |
| 9 | Bộ nhớ đệm có thể trả dữ liệu cũ (stale) và là một thành phần phải vận hành | tradeoff (bước 8) | sẽ được kiểm chứng kỹ ở module Caching (bài cache-patterns) | unverified |
| 10 | Database đơn lẻ của v0 "chịu được cỡ 1.000 RPS đọc theo khoá" (dư cho 350 RPS, thiếu cho 3.500 RPS) | bước 7, cp-pressure | **giả định minh hoạ**, không phải số đo; số thật phụ thuộc phần cứng, loại database, kích thước dữ liệu | giả định minh hoạ — đã ghi rõ trong nội dung (đã sửa từ "vài trăm RPS" vì mâu thuẫn với 350 RPS của v0) |
| 11 | Không gian mã 62^7 ≈ 3,5 nghìn tỉ lớn hơn nhiều so với 182,5 triệu link nên xác suất trùng thấp; sinh ngẫu nhiên rồi kiểm tra trùng là một hướng khả dĩ | steps (bước 6) | tính toán; hướng giải là ví dụ minh hoạ, bài toán đầy đủ ở track bài toán thực hành HLD | `62^7 = 3.521.614.606.208` (đã kiểm); phần hướng giải chưa đối chiếu nguồn |
| 12 | Nếu giả định bộ nhớ đệm trả 90% lượt đọc thì còn 350 RPS rơi xuống database | bước 7 (kiểm tra nhanh) | số học trên giả định 90% | `3.500 × 10% = 350` (đã kiểm); 90% là giả định |

`Trạng thái`: `unverified` → `verified` (đã mở nguồn và đối chiếu) → `rejected` (sai, đã sửa nội dung).

## Số liệu / ước lượng

Mọi con số là **giả định minh hoạ**, gắn nhãn "giả định" trong nội dung. Các phép tính đã kiểm bằng tay:

- Giả định: 1.000.000 người dùng/ngày, 10 lượt bấm/người, phản hồi 1 KB, tỉ lệ đọc/ghi 100:1, bản ghi 500 byte, lưu 5 năm, hệ số cao điểm ×3.
- `1.000.000 × 10 = 10.000.000` lượt/ngày; `10.000.000 ÷ 86.400 = 115,74 ≈ 116` RPS; `116 × 3 = 348 ≈ 350` RPS (làm tròn khi dùng).
- `10.000.000 × 1 KB = 10.000.000 KB = 10 GB/ngày` (thập phân, 1 GB = 10^6 KB).
- Băng thông: `10 GB ÷ 86.400 s = 10^10 B ÷ 86.400 ≈ 115.740 B/s ≈ 116 KB/s`; `× 8 ≈ 0,93 Mbit/s`; cao điểm `× 3 ≈ 350 KB/s ≈ 2,8 Mbit/s`.
- `62^7 = 3.521.614.606.208 ≈ 3,5 nghìn tỉ`; so với `182.500.000` link của 5 năm.
- `10.000.000 ÷ 100 = 100.000` link/ngày; `100.000 ÷ 86.400 = 1,157 ≈ 1,2` link/giây.
- `100.000 × 365 × 5 = 182.500.000` link; `182.500.000 × 500 byte = 91.250.000.000 byte ≈ 91 GB`.
- Tải ×10: `350 × 10 = 3.500` RPS cao điểm.
- Checkpoint: `300.000 × 20 = 6.000.000`; `6.000.000 ÷ 86.400 = 69,4 ≈ 69`; `69 × 3 ≈ 208`; `6.000.000 × 2 KB = 12 GB`.

Không dùng các số này như số đo của một dịch vụ rút gọn link thật. Kích thước phản hồi 1 KB và bản ghi 500 byte là con số tròn để dễ tính, chưa đối chiếu với số đo.

## Câu hỏi còn mở

- Cách gom năm pha có hợp lý cho LLD không (đặc biệt việc xếp "Implement Business Logic" vào pha định hình)? Nên hỏi người có kinh nghiệm LLD.
- Các hình Mermaid (`fig-v0`, `fig-v1`, `fig-loop`) đã được dựng thử bằng mermaid 11.4.0 trong trình duyệt. Đã phát hiện và sửa một lỗi hiển thị: nhãn bắt đầu bằng `1. ` bị hiểu là danh sách markdown ("Unsupported markdown: list"), nay đổi thành `Bước 1: …`. Quy tắc cho các bài sau: không bắt đầu nhãn nút Mermaid bằng `số.` + dấu cách. Vẫn cần xem lại khi web/ dựng xong; `fig-v1` đã gom hai máy chủ ứng dụng vào một khung để mũi tên không cắt nhau.
- Giả định "database chịu cỡ 1.000 RPS" vẫn là con số tuyệt đối có thể gây hiểu lầm với người biết database hiện đại chịu nhiều hơn; nội dung đã nói rõ đây là giả định minh hoạ và cách suy luận không đổi nếu số thật lớn hơn.
- Có cần một khối `decision` chung "chọn bước nào để đào sâu" cho phỏng vấn không, hay để track Phỏng vấn lo?

## Nhật ký review

- **Đối chiếu với `source.md`:** mọi tên bước, tên chủ đề, tên sách trong nội dung đã được so khớp bằng script với `source.md` của module — không có chỗ chép sai. Đây mới là đối chiếu với roadmap gốc (do AI sinh), **chưa** phải nguồn độc lập.
- **Dựng hình:** các sơ đồ Mermaid dựng bằng mermaid 11.4.0 trong trình duyệt, không còn lỗi.
- **Cold read:** một agent (đóng vai học viên mới, chỉ thấy bản đã bỏ đáp án) trả lời các checkpoint và soát nội dung. Kết quả: trả lời được mọi checkpoint; mọi phép tính đúng; các mâu thuẫn và thuật ngữ chưa định nghĩa agent chỉ ra đã được sửa (xem dưới).
- **Đã sửa sau cold read:** (1) mâu thuẫn giả định database: nay là "cỡ 1.000 RPS" (dư cho 350, thiếu cho 3.500) và có phép kiểm tra nhanh với hit ratio giả định 90% → 350 RPS xuống database; (2) làm rõ hai hệ đánh số (8 bước và 10 bước của hình) và thêm mũi tên "số đo không đạt yêu cầu" cho `fig-loop`; (3) thêm băng thông vào `ex-estimate` (đầu ra đã hứa ở bước 2); (4) thêm ví dụ lựa chọn cho bước 6 (62^7) và phân tích giá của bộ chia tải, bản sao database cạnh bộ nhớ đệm; (5) yêu cầu chịu lỗi nói rõ "máy chủ ứng dụng" và ghi nhận v1 còn SPOF; (6) bỏ chi tiết "link bị xoá" (không có trong yêu cầu/API) → "hết hạn"; (7) định nghĩa bậc độ lớn, endpoint, mã trạng thái HTTP, khoá chính và tên các bước LLD tại chỗ dùng; (8) `fig-v1` gom hai máy chủ để không cắt mũi tên.
- **Không sửa (cố ý):** khối `interactive` có giọng "spec" vì theo `docs/content-format.md` đó là mô tả cho người dựng web, không phải bài tập học viên.
