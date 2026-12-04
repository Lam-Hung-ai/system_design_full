// lesson: {{lesson}}
// code: {{code}}
// source: {{source}}
// content-sha: {{sha}}
// Khung deck do `python3 tools/sd.py slide-new` sinh từ templates/slide/index.tsx. Quy trình: .claude/skills/lesson-to-slide/SKILL.md.
// Các dòng `// ✎` là chỗ phải viết: thay cả trang placeholder bằng nội dung thật (số liệu chép đúng content.md, không thêm tuyên bố mới).
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import {
  Checkpoint,
  Compare,
  Cover,
  Credits,
  Diagram,
  Em,
  Lede,
  Reveal,
  SceneBigVsMany,
  Stat,
  Text,
  defineStage,
} from '../../kit';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: '{{code}}', module: '{{module}}' };
const QUESTION = '{{question}}';
const Page_ = defineStage(FOOT);

// ✎ 1. Bìa: tiêu đề ngắn có từ then chốt <Em>, câu hỏi trung tâm (question trong README.md), ảnh/cảnh hợp chủ đề.
const P1: Page = () => (
  <Cover
    {...FOOT}
    index="01"
    kicker="{{code}}"
    title={
      <>
        Tiêu đề <Em>bài học</Em>
      </>
    }
    question={QUESTION}
    scene={<SceneBigVsMany width={1100} />}
  />
);

// ✎ 2. Tình huống (khối scenario): 2–3 con số giả định lớn, ghi rõ "giả định".
const P2: Page = () => (
  <Page_ eyebrow="Tình huống" glow="tr" title={<>Chuyện gì <Em>xảy ra</Em>?</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, marginTop: 36 }}>
      <Stat value={200} unit="req/s" label="Con số thứ nhất (giả định)" delay={200} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={3000} unit="req/s" label="Con số thứ hai (giả định)" tone="accent" delay={420} />
      </div>
    </div>
    <Reveal delay={900} style={{ marginTop: 72 }}>
      <Lede>Một câu nêu điều bất thường vì sao tình huống này đau.</Lede>
    </Reveal>
  </Page_>
);

// ✎ 3. Vấn đề (khối problem): các cách ngây thơ, mỗi cách hỏng một kiểu; kết bằng câu hỏi thật cần trả lời.
const P3: Page = () => (
  <Page_ eyebrow="Vấn đề" glow="bl" title={<>Mỗi cách ngây thơ hỏng <Em>một kiểu</Em></>}>
    <Text>Cách ngây thơ thứ nhất và vì sao hỏng.</Text>
  </Page_>
);

// ✎ 4. Trực giác (khối analogy): một phép ví dụ và CHỖ NÓ SAI. Thay bằng cảnh SceneKitchen / SceneQueue… nếu hợp.
const P4: Page = () => (
  <Page_ eyebrow="Trực giác" glow="c" title={<>Hãy nghĩ tới <Em>một phép ví dụ</Em></>}>
    <Text>Phép ví dụ đời thường. Chỗ phép ví dụ sai.</Text>
  </Page_>
);

// ✎ 5. Một sơ đồ chính (khối figure): một hình một luận điểm; tiêu đề trang là luận điểm đó. Xung ánh sáng chạy dọc cạnh.
const P5: Page = () => (
  <Page_ eyebrow="Hình" glow="c" title={<>Một hình, <Em>một luận điểm</Em></>}>
    <Diagram
      width={900}
      height={380}
      scale={1.6}
      nodes={[
        { id: 'a', x: 110, y: 190, label: 'Đầu vào', icon: 'user', size: 'sm' },
        { id: 'b', x: 450, y: 190, label: 'Thành phần', icon: 'server', tone: 'accent', size: 'sm' },
        { id: 'c', x: 790, y: 190, label: 'Đầu ra', icon: 'database', size: 'sm' },
      ]}
      edges={[
        { from: 'a', to: 'b', dur: 2.4 },
        { from: 'b', to: 'c', dur: 3.2 },
      ]}
    />
  </Page_>
);

// ✎ 6. Ví dụ chạy tay có số (khối example): từng bước tính, kết quả nhấn mạnh. Dùng Bars/LineChart/Meter/Table của kit khi hợp.
const P6: Page = () => (
  <Page_ eyebrow="Ví dụ chạy tay" glow="tl" title={<>Tính tay <Em>từng bước</Em></>}>
    <Text>Phép tính với số giả định, kết quả cuối.</Text>
  </Page_>
);

// ✎ 7. Đánh đổi (khối tradeoff/compare): hai cột được/mất, hoặc bảng ≤ 5 hàng.
const P7: Page = () => (
  <Page_ eyebrow="Đánh đổi" glow="tr" title={<>Được gì, <Em>mất gì</Em></>}>
    <Compare
      left={{ label: 'Phương án A', tone: 'ok', children: <Text>Được gì.</Text> }}
      right={{ label: 'Phương án B', tone: 'bad', children: <Text>Mất gì.</Text> }}
    />
  </Page_>
);

// ✎ 8. Nếu hỏng thì sao (khối failure): hỏng thế nào, giảm thiểu thế nào.
const P8: Page = () => (
  <Page_ eyebrow="Hỏng thì sao" glow="bl" title={<>Nếu nó hỏng, <Em>chuyện gì xảy ra</Em>?</>}>
    <Text>Kịch bản hỏng và cách giảm thiểu.</Text>
  </Page_>
);

// ✎ 9. Checkpoint (mỗi checkpoint trong content.md MỘT trang): câu hỏi lớn, đáp án hiện bằng bước kế tiếp.
const P9: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Tính tay, rồi bấm <Em>→</Em></>}>
    <Checkpoint question="Câu hỏi checkpoint (chép từ content.md)." answer={<>Đáp án và vì sao các phương án sai lại sai.</>} />
  </Page_>
);

// ✎ 10. Ba điều mang về (khối takeaway) + ghi công ảnh đã dùng (credits.json trong slide/assets/photos/). Xoá Credits nếu không dùng ảnh.
const P10: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Reveal delay={200}>
      <Lede>Ý cần nhớ thứ nhất.</Lede>
    </Reveal>
    <Credits items={[{ title: 'Ảnh/nguồn đã dùng', license: 'xem slide/assets/photos/CREDITS.md' }]} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '{{num}} · {{title}}',
  createdAt: '{{created}}',
};

// ✎ Ghi chú diễn giả: tiếng Việt, mỗi phần tử một trang cùng thứ tự với `export default`; là lời NÓI, không chép chữ trên slide.
export const notes: (string | undefined)[] = [
  'Mở bài bằng câu hỏi trung tâm.',
  'Nêu tình huống và con số.',
  'Điểm qua các cách ngây thơ.',
  'Phép ví dụ và chỗ nó sai.',
  'Chỉ vào xung ánh sáng đi qua sơ đồ.',
  'Dẫn từng bước tính.',
  'So sánh được và mất.',
  'Nói rõ kịch bản hỏng.',
  'Cho học viên tính trước khi bấm tiếp.',
  'Chốt ba ý.',
];

export default [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10] satisfies Page[];
