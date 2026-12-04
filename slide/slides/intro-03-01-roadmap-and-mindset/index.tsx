// lesson: intro/learning-roadmap/roadmap-and-mindset
// code: INTRO 3.1
// source: content/00-intro/03-learning-roadmap/01-roadmap-and-mindset/content.md
// content-sha: 68136c3b39c7
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng content.md; không thêm tuyên bố mới.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import type { IconName, Tone } from '../../kit';
import {
  Bars,
  Beat,
  Beats,
  Chip,
  Compare,
  Credits,
  Diagram,
  Em,
  Fit,
  Glass,
  Icon,
  Grid,
  IconCard,
  Label,
  Lede,
  Myth,
  Num,
  Point,
  QA,
  Reveal,
  Row,
  SceneKitchen,
  Stack,
  Stat,
  Table,
  Toast,
  defineStage,
  kitCoverTransition,
  kitTransition,
} from '../../kit';
import stacks from '@assets/photos/library-stacks-tower.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const Page_ = defineStage({ code: 'INTRO 3.1', module: 'Lộ trình học' });

/* ------------------------------------------------------------------ thành phần riêng của deck */

/** Một dòng phép tính: đại lượng · phép tính (mono) · kết quả (serif lớn). */
const Calc = ({ what, calc, res, unit, tone = 'plain', delay = 0 }: { what: ReactNode; calc: ReactNode; res: ReactNode; unit: ReactNode; tone?: 'plain' | 'ok' | 'bad' | 'accent'; delay?: number }) => (
  <Reveal delay={delay}>
    <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr 1fr', alignItems: 'baseline', gap: 40, padding: '22px 0', borderBottom: '1px solid var(--k-line)' }}>
      <div style={{ fontSize: 38, color: 'var(--k-soft)', lineHeight: 1.3 }}>{what}</div>
      <div className="k-num" style={{ fontSize: 38, color: 'var(--k-muted)', whiteSpace: 'nowrap' }}>
        {calc}
      </div>
      <div style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
        <span className="k-serif" style={{ fontSize: 76, lineHeight: 1.1, color: tone === 'plain' ? 'var(--k-text)' : `var(--k-${tone})` }}>
          {res}
        </span>
        <span style={{ fontSize: 30, color: 'var(--k-muted)', marginLeft: 12 }}>{unit}</span>
      </div>
    </div>
  </Reveal>
);

/** Nhãn hai dòng cho thanh: tên + ghi chú nhỏ. */
const BarLabel = ({ a, b }: { a: string; b: string }) => (
  <div>
    <div>{a}</div>
    <div style={{ fontSize: 26, color: 'var(--k-muted)', fontFamily: 'var(--k-mono)', letterSpacing: '.03em', marginTop: 6 }}>{b}</div>
  </div>
);

/** Dải sáu tháng, mỗi tháng 45 giờ; tô sáng các tháng đang nói. */
const Months = ({ on }: { on: number[] }) => (
  <Reveal delay={100}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr) auto', gap: 12, alignItems: 'stretch' }}>
      {[1, 2, 3, 4, 5, 6].map((m) => {
        const hot = on.includes(m);
        return (
          <div
            key={m}
            style={{
              borderRadius: 14,
              padding: '10px 14px',
              border: `1px solid ${hot ? 'color-mix(in oklab, var(--k-accent) 60%, transparent)' : 'var(--k-line)'}`,
              background: hot ? 'color-mix(in oklab, var(--k-accent) 14%, transparent)' : 'transparent',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: 14,
              whiteSpace: 'nowrap',
              color: hot ? 'var(--k-text)' : 'var(--k-faint)',
            }}
          >
            <span style={{ fontSize: 26 }}>Tháng {m}</span>
            <span className="k-num" style={{ fontSize: 24, color: hot ? 'var(--k-accent)' : 'inherit' }}>
              45 giờ
            </span>
          </div>
        );
      })}
      <div className="k-num" style={{ fontSize: 30, color: 'var(--k-muted)', alignSelf: 'center', paddingLeft: 12 }}>
        = 270 giờ
      </div>
    </div>
  </Reveal>
);

/** Thẻ một tháng của lộ trình. */
const Month = ({ m, level, focus, check, delay }: { m: number; level: string; focus: ReactNode; check: ReactNode; delay: number }) => (
  <Reveal delay={delay} style={{ height: '100%' }}>
    <Glass style={{ padding: '28px 34px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
        <span className="k-serif" style={{ fontSize: 52, lineHeight: 1.12 }}>
          Tháng <Em>{m}</Em>
        </span>
        <Chip tone="accent" raw>
          mức {level}
        </Chip>
      </div>
      <div style={{ fontSize: 31, lineHeight: 1.4, color: 'var(--k-soft)', marginTop: 20, flex: 1, textWrap: 'pretty' }}>{focus}</div>
      <div style={{ borderTop: '1px solid var(--k-line)', paddingTop: 16, marginTop: 16 }}>
        <div className="k-label" style={{ color: 'var(--k-ok)' }}>
          Kiểm tra bằng
        </div>
        <div style={{ fontSize: 30, lineHeight: 1.36, marginTop: 6, color: 'var(--k-text)' }}>{check}</div>
      </div>
    </Glass>
  </Reveal>
);

/** Hai vế "đổi lại / giá phải trả" trong thẻ đánh đổi. */
const Trade = ({ give, cost }: { give: ReactNode; cost: ReactNode }) => (
  <div style={{ display: 'grid', gap: 20 }}>
    <div>
      <span className="k-label" style={{ color: 'var(--k-ok)' }}>
        Đổi lại
      </span>
      <div style={{ marginTop: 6 }}>{give}</div>
    </div>
    <div>
      <span className="k-label" style={{ color: 'var(--k-warn)' }}>
        Giá phải trả
      </span>
      <div style={{ marginTop: 6 }}>{cost}</div>
    </div>
  </div>
);

/** Một năng lực trong cột HLD/LLD. */
const Skill = ({ n, name, note }: { n: number; name: string; note: string }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '48px 1fr', gap: 18, alignItems: 'baseline', padding: '13px 0', borderBottom: '1px solid var(--k-line)' }}>
    <span className="k-num" style={{ fontSize: 28, color: 'var(--k-faint)' }}>
      {n}
    </span>
    <div style={{ fontSize: 34, lineHeight: 1.3 }}>
      <b style={{ fontWeight: 600 }}>{name}</b>
      <span style={{ color: 'var(--k-muted)', fontWeight: 300 }}> · {note}</span>
    </div>
  </div>
);

/** Thẻ tên công nghệ "nhớ được" (mờ, mono). */
const TechTag = ({ children }: { children: ReactNode }) => (
  <span className="k-num" style={{ fontSize: 44, padding: '14px 30px', borderRadius: 999, border: '1px solid var(--k-line)', color: 'var(--k-soft)' }}>
    {children}
  </span>
);

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="3.1"
    kicker="INTRO 3.1 · Lộ trình học"
    title={
      <>
        Học theo <Em>thứ tự</Em>, hỏi bằng <Em>bốn câu</Em>
      </>
    }
    question="Nên học System Design theo thứ tự nào, và tư duy nào giúp kiến thức không rơi rụng thành một danh sách tên công nghệ?"
    photo={stacks}
    alt="Nhiều tầng kệ sách giống hệt nhau trong thư viện"
    tone="deep"
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống: con số */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống" glow="tr" title={<>Sáu tháng, <Em>270 giờ</Em>, một danh sách dài</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 24 }}>
      <Stat value={60} unit="công nghệ" label="trong danh sách Chi lưu (giả định)" delay={200} labelW={440} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={1.5} decimals={1} unit="giờ/ngày" label="trong sáu tháng ≈ 180 ngày" tone="accent" delay={440} labelW={440} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={270} unit="giờ" label="Chi đã dành để học" tone="warn" delay={680} labelW={440} />
      </div>
    </div>
    <Reveal delay={1000} style={{ marginTop: 80 }}>
      <Lede>
        Chi, lập trình viên backend, bắt đầu với <b>Kubernetes</b> vì đang hot. Sáu tháng sau, giờ đã đi đâu?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · tình huống: câu hỏi */

const P3: Page = () => (
  <Page_ eyebrow="Tình huống" glow="bl" title={<>Kể được tên, nhưng <Em>không trả lời được</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 80, alignItems: 'center', marginTop: 12 }}>
      <div>
        <Reveal delay={150}>
          <Label style={{ marginBottom: 30 }}>Chi kể được tên</Label>
        </Reveal>
        <Reveal delay={300} style={{ display: 'flex', flexWrap: 'wrap', gap: 22 }}>
          <TechTag>Kafka</TechTag>
          <TechTag>Redis</TechTag>
          <TechTag>Cassandra</TechTag>
          <TechTag>gRPC</TechTag>
        </Reveal>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Reveal delay={500}>
          <Label style={{ marginBottom: 4 }}>Đồng nghiệp hỏi</Label>
        </Reveal>
        <Toast icon="alert" tone="warn" title="Ở hệ thống này, vì sao cần Redis?" delay={650} />
        <Toast icon="cross" tone="bad" title="Nếu Redis chết thì sao?" delay={900} />
      </div>
    </div>
    <Reveal delay={1300} style={{ marginTop: 72 }}>
      <Lede>Chi không trả lời được, dù đã dùng Redis nhiều lần.</Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · vấn đề */

const P4: Page = () => (
  <Page_ eyebrow="Ba cách học quen thuộc" glow="tl" title={<>Mỗi cách hỏng <Em>một kiểu</Em></>}>
    <div style={{ width: '100%', marginTop: -8 }}>
        <Stack>
          <Row icon="bolt" tone="warn" delay={200} titleSize={50} title={<>Học theo <Em>độ hot</Em>: hỏng ở thứ tự</>} body="Kubernetes khi chưa hiểu mạng, HTTP: mỗi chỗ vấp lại phải quay đi học nền khác." />
          <Row icon="layers" tone="bad" delay={420} titleSize={50} title={<>Học <Em>hết danh sách</Em>: hỏng ở độ sâu</>} body="270 ÷ 60 = 4,5 giờ/công nghệ: đủ nhớ tên, không đủ hiểu khi nào không nên dùng." />
          <Row icon="file" tone="accent" delay={640} titleSize={50} title={<>Học thuộc <Em>“X dùng cho Y”</Em>: hỏng ở áp dụng</>} body="Gặp tình huống mới, hoặc bị hỏi “nếu X hỏng thì sao”, là bí." />
        </Stack>
    </div>
    <Reveal delay={1000} style={{ marginTop: 44 }}>
      <Lede style={{ fontSize: 38, maxWidth: 'none' }}>
        Câu hỏi thật: <b>học thứ gì trước</b>, và <b>học mỗi thứ để trả lời những câu hỏi nào</b>?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · trực giác */

const P5: Page = () => (
  <Page_ eyebrow="Trực giác" glow="bl" title={<>Công nghệ là <Em>công thức</Em>, bốn câu hỏi là <Em>kỹ thuật</Em></>} titleSize="sm">
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 64, alignItems: 'center', marginTop: 8 }}>
        <Reveal delay={150} from="none">
          <SceneKitchen width={960} />
        </Reveal>
        <div>
          <Reveal delay={500}>
            <Lede style={{ fontSize: 38 }}>
              Thuộc công thức 60 món: gặp nguyên liệu lạ là bí. Hiểu <b>vì sao</b> xào cần lửa lớn, kho cần lửa nhỏ: nấu được cả món chưa từng thấy.
            </Lede>
          </Reveal>
          <Beat>
            <Lede style={{ fontSize: 36, color: 'var(--k-warn)', marginTop: 36 }}>
              Chỗ phép ví dụ sai: nấu hỏng một bữa thì rẻ, thử sai hệ thống thật thì rất đắt. Nên ta <b style={{ color: 'var(--k-warn)' }}>thử sai trên giấy</b>: ước tính con số và bốn câu hỏi.
            </Lede>
          </Beat>
        </div>
      </div>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · năm mức ưu tiên */

const P6: Page = () => (
  <Page_ eyebrow="Thứ tự: năm mức ưu tiên" glow="tl" title={<>Năm mức: <Em>nền trước</Em>, chuyên sâu sau</>}>
    <Fit>
      <Table
        compact
        head={['Mức', 'Tên', 'HLD', 'LLD']}
        widths={['8%', '19%', '39%', '34%']}
        hi={0}
        rows={[
          [<Num tone="ok">1</Num>, 'Bắt buộc', 'Networking, API, SQL, Database Design, OOP, SOLID', 'OOP, SOLID, UML, Clean Code'],
          [<Num>2</Num>, 'Rất quan trọng', 'Caching, Load Balancing, Message Queue, Scalability', 'Design Patterns, Refactoring, Dependency Injection'],
          [<Num>3</Num>, 'Trung cấp', 'Microservices, Security, Docker, Clean Architecture', 'Repository, Unit of Work, Clean Architecture, Testing'],
          [<Num>4</Num>, 'Nâng cao', 'Distributed Systems, DDD, Saga, CQRS, Kubernetes', 'DDD, CQRS, State Machine, Concurrency'],
          [<Num>5</Num>, 'Chuyên sâu', 'Consensus, Multi-region, Disaster Recovery, Cost Optimization', 'Rule Engine, Workflow Engine, Performance Optimization, Enterprise Patterns'],
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 12 }}>
      <Chip tone="accent" raw>gợi ý thứ tự học phổ biến, không phải chuẩn</Chip>
      <Chip tone="plain" raw>OOP, SOLID, Clean Architecture: nền chung của hai mảng</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · chuỗi phụ thuộc */

const P7: Page = () => (
  <Page_ eyebrow="Vì sao có thứ tự" glow="c" title={<>Chủ đề cao <Em>dùng</Em> chủ đề nền</>}>
    <Fit>
      <Diagram
        width={1680}
        height={700}
        nodes={[
          { id: 'f', x: 175, y: 110, label: 'Fundamentals', sub: 'mức 1', icon: 'gauge', tone: 'ok', size: 'md', w: 300, h: 140 },
          { id: 'api', x: 175, y: 380, label: 'API Design', sub: 'mức 1', icon: 'globe', tone: 'ok', size: 'md', w: 300, h: 140 },
          { id: 'sc', x: 600, y: 110, label: 'Scalability', sub: 'mức 2', icon: 'expand', size: 'md', w: 290, h: 140 },
          { id: 'cap', x: 600, y: 492, label: 'Consistency & CAP', sub: 'mức 4', icon: 'database', tone: 'dim', size: 'sm', w: 320, h: 124 },
          { id: 'time', x: 600, y: 632, label: 'Time & Ordering', sub: 'mức 4', icon: 'clock', tone: 'dim', size: 'sm', w: 320, h: 124 },
          { id: 'msg', x: 1050, y: 110, label: 'Messaging', sub: 'mức 2', icon: 'queue', size: 'md', w: 290, h: 140 },
          { id: 'as', x: 1050, y: 340, label: 'Architecture Styles', sub: 'mức 3', icon: 'split', size: 'md', w: 330, h: 140 },
          { id: 'con', x: 1050, y: 570, label: 'Consensus', sub: 'mức 4', icon: 'check', size: 'md', w: 290, h: 140 },
          { id: 'dp', x: 1505, y: 340, label: 'Distributed Patterns', sub: 'Saga · mức 4', icon: 'layers', tone: 'accent', size: 'md', w: 330, h: 170, breathe: true },
        ]}
        edges={[
          { from: 'f', to: 'sc', dur: 2.6 },
          { from: 'sc', to: 'msg', dur: 2.6, delay: -0.4 },
          { from: 'sc', to: 'as', dur: 2.6, delay: -0.8 },
          { from: 'api', to: 'msg', dur: 3.2, delay: -1.2 },
          { from: 'api', to: 'as', dur: 3, delay: -1.6 },
          { from: 'cap', to: 'con', tone: 'dim', dashed: true, pulse: false },
          { from: 'time', to: 'con', tone: 'dim', dashed: true, pulse: false },
          { from: 'msg', to: 'dp', tone: 'accent', dur: 2.8, delay: -0.2 },
          { from: 'as', to: 'dp', tone: 'accent', dur: 2.8, delay: -1 },
          { from: 'con', to: 'dp', tone: 'accent', dur: 2.8, delay: -1.8 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 24 }}>
      <Chip tone="accent" raw>mũi tên: học trước → học sau</Chip>
      <Chip tone="plain" raw>đọc ngược từ phải sang trái để thấy một chủ đề cần gì</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 8 · checkpoint 1 */

const P8: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Muốn học <Em>Saga</Em> ngay</>}>
    <QA
      q="Công ty bạn đang dùng microservices và bạn muốn học Saga ngay. Dựa vào hình phụ thuộc, nêu ba chủ đề trực tiếp cần chắc trước, và một chủ đề ở mức 1 đứng sau chúng."
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>Messaging, Architecture Styles</b> (nơi có microservices) và <b style={{ color: 'var(--k-ok)' }}>Consensus</b>. Mức 1: <b>API Design</b> hoặc <b>Fundamentals</b>. Cần Saga ngay tuần này thì vẫn đọc trước được, nhưng ghi lại chỗ không hiểu và quay về lấp đúng chủ đề nền ở mũi tên tương ứng.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 9 · quỹ thời gian */

const P9: Page = () => (
  <Page_ eyebrow="Ví dụ chạy tay: quỹ thời gian" glow="tr" title={<>Có <Em>270 giờ</Em>: chia thế nào?</>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Calc delay={200} what="Tổng quỹ thời gian" calc="180 ngày × 1,5 giờ" res="270" unit="giờ" tone="accent" />
        <Calc delay={450} what="Học hết danh sách 60 công nghệ" calc="270 ÷ 60" res="4,5" unit="giờ/công nghệ" tone="bad" />
        <Calc delay={700} what="Chỉ chọn 15 chủ đề trọng tâm" calc="270 ÷ 15" res="18" unit="giờ/chủ đề" tone="ok" />
        <Calc delay={950} what="Mỗi tháng" calc="270 ÷ 6" res="45" unit="giờ/tháng" />
      </div>
    </Fit>
    <Reveal delay={1250} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8 }}>
      <Chip tone="warn" raw>giả định: 1,5 giờ/ngày · 6 × 30 = 180 ngày, chưa trừ ngày nghỉ · 60 công nghệ</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · chọn lọc */

const P10: Page = () => (
  <Page_ eyebrow="Đọc kết quả" glow="bl" title={<>Chọn lọc <Em>không phải lười</Em>: đó là cách có chiều sâu</>} titleSize="sm">
    <Fit>
      <Bars
        labelW="auto"
        max={20}
        rowH={190}
        items={[
          { label: <BarLabel a="Học hết 60 công nghệ" b="chỉ đủ biết tên" />, value: 4.5, tone: 'bad', text: '4,5 giờ' },
          { label: <BarLabel a="Chọn 15 chủ đề trọng tâm" b="đọc bài, làm checkpoint, áp vào bài toán nhỏ" />, value: 18, tone: 'ok', text: '18 giờ' },
        ]}
      />
    </Fit>
    <Reveal delay={1100}>
      <Lede style={{ fontSize: 38 }}>Cùng 270 giờ. Số giờ cho mỗi chủ đề gấp bốn lần khi bạn chọn lọc.</Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 11 · lộ trình: tháng 1–3 */

const P11: Page = () => (
  <Page_ eyebrow="Lộ trình sáu tháng gợi ý" glow="tl" title={<>Tháng 1–3: <Em>nền</Em> mức 1–2</>}>
    <Months on={[1, 2, 3]} />
    <Fit style={{ marginTop: 28 }}>
      <Grid cols={3} maxH={640}>
        <Month m={1} level="1" delay={250} focus={<><b>HLD:</b> yêu cầu và chỉ số hiệu năng, mạng, API, SQL và thiết kế database</>} check="Thẻ bốn câu hỏi cho từng chủ đề" />
        <Month m={2} level="1–2" delay={450} focus={<><b>LLD:</b> OOP, SOLID, UML, Clean Code. <b>HLD:</b> ước tính tải, tư duy đánh đổi, Scalability</>} check="Ước tính tải cho một đề bất kỳ" />
        <Month m={3} level="2" delay={650} focus={<><b>HLD:</b> Caching, Load Balancing, Message Queue. <b>LLD:</b> Design Patterns, Refactoring</>} check="2–3 bài toán thực hành nền tảng" />
      </Grid>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · lộ trình: tháng 4–6 */

const P12: Page = () => (
  <Page_ eyebrow="Lộ trình sáu tháng gợi ý" glow="tr" title={<>Tháng 4–6: <Em>chọn lọc</Em>, rồi luyện tập</>}>
    <Months on={[4, 5, 6]} />
    <Fit style={{ marginTop: 32 }}>
      <Grid cols={3} maxH={640}>
        <Month m={4} level="3" delay={250} focus={<><b>HLD:</b> kiến trúc (microservices), Security, Docker. <b>LLD:</b> Testing, Clean Architecture, Repository</>} check="Bài toán thực hành, viết lý do chọn" />
        <Month m={5} level="4, chọn lọc" delay={450} focus={<>Hệ phân tán (gồm Consensus), Saga, CQRS, Kubernetes; <b>LLD:</b> DDD, State Machine, Concurrency. Chỉ những gì cần</>} check="Bài toán thực hành lớn hơn" />
        <Month m={6} level="5, chọn lọc" delay={650} focus="Chuyên sâu theo mục tiêu; ôn tập; mô phỏng phỏng vấn" check="Mô phỏng phỏng vấn, nhờ người nhận xét" />
      </Grid>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · chọn theo mục tiêu */

const P13: Page = () => (
  <Page_ eyebrow="Cách chọn" glow="br" title={<>Mục tiêu khác thì <Em>trọng tâm</Em> khác</>}>
    <Fit>
      <Table
        head={['Mục tiêu', 'Trọng tâm', 'Nên rút gọn']}
        widths={['30%', '40%', '30%']}
        rows={[
          ['Phỏng vấn trong vài tháng tới', 'Mức 1–2 thật chắc, ước tính tải, bài toán thực hành, track Phỏng vấn', 'Chuyên sâu mức 5'],
          ['Làm backend hằng ngày, gặp vấn đề thật', 'Mức 1–3, học theo vấn đề đang gặp; vẫn lấp nền song song', 'Chủ đề chưa dính tới công việc'],
          ['Hướng tới thiết kế hệ thống lớn', 'Đủ nền mức 1–3, rồi đào sâu mức 4–5', 'Bớt giờ LLD nếu ít viết code (không bỏ hẳn OOP, SOLID)'],
        ]}
      />
    </Fit>
    <Reveal delay={900} style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
      <Chip tone="warn" raw>gợi ý, không phải quy tắc cứng</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 14 · checkpoint 2 */

const P14: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Chỉ có <Em>1 giờ</Em> mỗi ngày</>}>
    <QA
      q="Lộ trình cần 270 giờ. (a) Mất bao lâu? (b) Nếu vẫn muốn xong trong 6 tháng (180 ngày), bạn có bao nhiêu giờ, thiếu bao nhiêu, và nên cắt phần nào?"
      a={
        <>
          (a) 270 ÷ 1 = <b style={{ color: 'var(--k-ok)' }}>270 ngày ≈ 9 tháng</b>. (b) 180 × 1 = <b>180 giờ</b>, thiếu 270 − 180 = <b style={{ color: 'var(--k-bad)' }}>90 giờ</b>, đúng hai tháng cuối. Cắt phần <b>chọn lọc mức 4–5</b>, không cắt nền mức 1–2; mục tiêu là phỏng vấn thì giữ luyện tập và mô phỏng phỏng vấn.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 15 · bốn câu hỏi */

/** Một câu hỏi của thẻ: icon + câu hỏi serif + câu phụ. */
const QCard = ({ icon, tone, q, sub, delay }: { icon: IconName; tone: Tone; q: ReactNode; sub: ReactNode; delay: number }) => (
  <Reveal delay={delay} style={{ height: '100%' }}>
    <Glass tone={tone} style={{ padding: '34px 40px', height: '100%', display: 'flex', gap: 30, alignItems: 'center' }}>
      <Icon name={icon} size={64} tone={tone} glow />
      <div>
        <div className="k-serif" style={{ fontSize: 54, lineHeight: 1.12 }}>{q}</div>
        <div style={{ fontSize: 32, color: 'var(--k-muted)', fontWeight: 300, marginTop: 10 }}>{sub}</div>
      </div>
    </Glass>
  </Reveal>
);

const P15: Page = () => (
  <Page_ eyebrow="Tư duy" glow="c" title={<>Mọi công nghệ, <Em>bốn câu hỏi</Em></>}>
    <Fit>
      <Grid cols={2} gap={28} maxH={480}>
        <QCard icon="key" tone="accent" delay={150} q="1 · Tại sao cần nó?" sub="Vấn đề gì xuất hiện nếu không có nó?" />
        <QCard icon="split" tone="accent" delay={300} q="2 · Khi nào dùng?" sub="Và khi nào không nên dùng?" />
        <QCard icon="alert" tone="bad" delay={450} q="3 · Hỏng thì sao?" sub="Nếu nó hỏng, chuyện gì xảy ra?" />
        <QCard icon="gauge" tone="warn" delay={600} q="4 · Đánh đổi là gì?" sub="Chọn nó thì mất gì?" />
      </Grid>
    </Fit>
    <Reveal delay={1000} style={{ marginTop: 32 }}>
      <Lede style={{ fontSize: 36 }}>
        Biết Redis là gì chưa đủ: vì sao hệ thống cần Redis, Redis lỗi thì sao, dữ liệu trong Redis <b>không khớp</b> database thì xử lý thế nào?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 16 · thẻ Redis: tại sao cần */

const P16: Page = () => (
  <Page_ eyebrow="Thẻ cho Redis trong rút gọn link · câu 1" glow="tr" title={<>Tại sao cần: link được <Em>bấm lặp lại</Em></>}>
    <Fit>
      <Diagram
        width={1260}
        height={300}
        nodes={[
          { id: 'u', x: 165, y: 150, label: 'Lượt chuyển hướng', sub: 'đọc ≈ 100 × ghi', icon: 'users', size: 'md', w: 310, h: 180 },
          { id: 'c', x: 630, y: 150, label: 'Redis (cache)', sub: '1 ms', icon: 'cache', tone: 'accent', size: 'md', w: 270, h: 180, breathe: true },
          { id: 'd', x: 1105, y: 150, label: 'Database', sub: '20 ms', icon: 'database', tone: 'warn', size: 'md', w: 270, h: 180 },
        ]}
        edges={[
          { from: 'u', to: 'c', label: 'cache hit', dur: 2.2 },
          { from: 'c', to: 'd', tone: 'warn', dashed: true, label: 'miss', dur: 4.2 },
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8 }}>
      <Chip tone="warn" raw>1 ms và 20 ms: giả định minh hoạ</Chip>
      <Chip tone="ok" raw>trúng cache nhiều → tải đọc xuống database giảm mạnh</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 17 · thẻ Redis: ba câu còn lại */

const P17: Page = () => (
  <Page_ fill eyebrow="Thẻ cho Redis · câu 2, 3, 4" glow="bl" title={<>Mỗi ô là <Em>lý do</Em> hoặc <Em>hậu quả</Em>, không phải định nghĩa</>} titleSize="sm">
    <Grid cols={3} maxH={660}>
      <IconCard
        icon="split"
        tone="accent"
        delay={150}
        title="Khi nào dùng / không?"
        body="Dùng khi dữ liệu được đọc lặp lại và ít đổi. Không dùng khi mỗi lần đọc một khác, hoặc dữ liệu luôn phải tuyệt đối mới (vd số dư tài khoản)."
      />
      <IconCard
        icon="alert"
        tone="bad"
        delay={320}
        title="Hỏng thì sao?"
        body="Cache chết: mọi lượt đọc rơi xuống database. Database không chịu nổi thì sập dây chuyền. Cần biết trước database chịu được bao nhiêu tải."
      />
      <IconCard
        icon="gauge"
        tone="warn"
        delay={490}
        title="Đánh đổi?"
        body="Đổi độ tươi của dữ liệu (có thể cũ) và một thành phần phải vận hành, lấy tốc độ và giảm tải database. Redis lệch database (vd link vừa hết hạn): database giữ giá trị đúng."
      />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 18 · vòng học */

const P18: Page = () => (
  <Page_ eyebrow="Vòng học cho mỗi chủ đề · khoảng một buổi" glow="br" title={<>Tự kiểm tra <Em>trước</Em> khi xem đáp án</>}>
    <Fit>
      <Diagram
        width={1400}
        height={500}
        nodes={[
          { id: 's1', x: 210, y: 95, label: '1 · Đọc tình huống', sub: 'dự đoán chủ đề giải gì', icon: 'file', size: 'md', w: 360, h: 150 },
          { id: 's2', x: 700, y: 95, label: '2 · Làm checkpoint', sub: 'trước khi xem đáp án', icon: 'check', tone: 'accent', size: 'md', w: 360, h: 150 },
          { id: 's3', x: 1190, y: 95, label: '3 · Điền thẻ', sub: 'bằng lời của bạn', icon: 'key', size: 'md', w: 360, h: 150 },
          { id: 's4', x: 960, y: 405, label: '4 · Áp vào bài toán', sub: 'bài toán thực hành', icon: 'gear', size: 'md', w: 360, h: 150 },
          { id: 's5', x: 440, y: 405, label: '5 · Tự trả lời “hỏng thì sao”', sub: 'không nhìn ghi chú', icon: 'clock', tone: 'ok', size: 'md', w: 480, h: 150 },
        ]}
        edges={[
          { from: 's1', to: 's2', dur: 2.4 },
          { from: 's2', to: 's3', dur: 2.4, delay: -0.6 },
          { from: 's3', to: 's4', dur: 2.4, delay: -1.2 },
          { from: 's4', to: 's5', dur: 2.4, delay: -1.8 },
          { from: 's5', to: 's1', tone: 'ok', dashed: true, pulse: false, label: 'sau một thời gian' },
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · checkpoint 3 */

const P19: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Ghi chú này <Em>thiếu gì</Em>?</>}>
    <QA
      q="Ghi chú về message queue: “Message queue là hàng đợi lưu tin nhắn giữa các dịch vụ. Ví dụ RabbitMQ, Kafka.” Thiếu câu nào trong bốn câu, và với câu 1 bạn bổ sung ý gì? (Dùng hiểu biết hiện có.)"
      a={
        <>
          <b style={{ color: 'var(--k-bad)' }}>Thiếu cả bốn</b>: chỉ định nghĩa và nêu tên. Câu 1: bên gửi nhanh hơn bên nhận, hoặc bên nhận tạm chết, gọi trực tiếp thì mất tin hoặc người gửi bị chặn; hàng đợi cho hai bên <b style={{ color: 'var(--k-ok)' }}>không phải sống cùng nhịp</b>. Còn lại: không cần khi phải trả lời ngay trong request; hàng đợi đầy hoặc chết; thêm độ trễ và một thành phần vận hành.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 20 · năm năng lực */

const P20: Page = () => (
  <Page_ eyebrow="Đích đến" glow="tl" title={<>Đích là <Em>năng lực</Em>, không phải danh sách</>}>
    <Fit>
      <Compare
        icon="plus"
        left={{
          label: 'Cốt lõi của HLD',
          tone: 'accent',
          children: (
            <div>
              <Skill n={1} name="Kiến trúc" note="thành phần nào, quan hệ ra sao" />
              <Skill n={2} name="Dữ liệu" note="lưu gì, ở đâu, nhất quán thế nào" />
              <Skill n={3} name="Giao tiếp" note="API, giao thức, luồng gọi" />
              <Skill n={4} name="Khả năng mở rộng" note="tải tăng ×10, ×100" />
              <Skill n={5} name="Khả năng chịu lỗi" note="thành phần hỏng vẫn chạy" />
            </div>
          ),
        }}
        right={{
          label: 'Cốt lõi của LLD',
          tone: 'ok',
          children: (
            <div>
              <Skill n={1} name="Abstraction" note="trừu tượng hoá đối tượng, hành vi" />
              <Skill n={2} name="Responsibility" note="chia trách nhiệm giữa các class" />
              <Skill n={3} name="Dependency" note="quản lý sự phụ thuộc" />
              <Skill n={4} name="Extensibility" note="mở rộng khi nghiệp vụ đổi" />
              <Skill n={5} name="Testability" note="code kiểm thử được độc lập" />
            </div>
          ),
        }}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 21 · đánh đổi */

const P21: Page = () => (
  <Page_ eyebrow="Đánh đổi" glow="tr" title={<>Cách học này cũng có <Em>cái giá</Em></>}>
    <Fit>
      <Grid cols={3} maxH={620}>
        <IconCard icon="layers" tone="accent" delay={150} title="Thứ tự mặc định" body={<Trade give="nền chắc" cost="chậm có ích ngay; theo nhu cầu thì nhanh nhưng dễ hổng nền" />} />
        <IconCard icon="expand" tone="ok" delay={300} title="Rộng hay sâu" body={<Trade give="rộng: biết có gì · sâu: giải được vấn đề thật" cost="quỹ giờ hữu hạn buộc phải chọn" />} />
        <IconCard icon="key" tone="warn" delay={450} title="Bốn câu hỏi" body={<Trade give="chuyển được sang tình huống mới" cost="tốn thời gian hơn học thuộc; bỏ qua với thứ quá nhỏ hoặc đã quen" />} />
      </Grid>
    </Fit>
    <Reveal delay={900} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 16 }}>
      <Chip tone="accent" raw>học theo nhu cầu, ghi chỗ vấp, lấp nền đúng chỗ đó</Chip>
      <Chip tone="ok" raw>sâu ở nền, rộng có chọn lọc ở phần cao</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · hỏng thế nào */

const Fix = ({ sym, fix }: { sym: string; fix: string }) => (
  <>
    {sym} <span style={{ color: 'var(--k-ok)' }}>→ {fix}</span>
  </>
);

const P22: Page = () => (
  <Page_ fill eyebrow="Hỏng thế nào" glow="bl" title={<>Việc học cũng <Em>hỏng</Em> theo bốn kiểu</>}>
    <div style={{ width: '100%' }}>
      <Stack est={160}>
        <Row icon="clock" tone="warn" delay={200} titleSize={50} title={<>Kế hoạch <Em>quá tham</Em></>} body={<Fix sym="Vài tuần là bỏ dở." fix="chừa thời gian đệm; thiếu giờ thì cắt phần chọn lọc, không cắt nền" />} />
        <Row icon="file" tone="warn" delay={380} titleSize={50} title={<>Đọc nhiều, <Em>không tự kiểm tra</Em></>} body={<Fix sym="“Hiểu rồi” mà không giải được bài." fix="làm checkpoint trước khi xem đáp án; điền thẻ bằng lời mình" />} />
        <Row icon="layers" tone="bad" delay={560} titleSize={50} title={<>Bỏ nền để học <Em>phần cao</Em></>} body={<Fix sym="Không hiểu vì sao nó tồn tại, học đi học lại." fix="nhìn chuỗi phụ thuộc, lấp đúng chủ đề nền" />} />
        <Row icon="cross" tone="bad" delay={740} titleSize={50} title={<>Chỉ học <Em>tên công nghệ</Em></>} body={<Fix sym="Gặp “nếu hỏng thì sao” là bí." fix="mỗi công nghệ, trả lời đủ bốn câu hỏi" />} />
      </Stack>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · checkpoint 4 */

const P23: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Cùng 5 giờ, <Em>ai</Em> trả lời tốt hơn?</>}>
    <QA
      q="Hai bạn cùng học Redis 5 giờ. X tạo thẻ “Redis = kho key-value trong bộ nhớ”. Y điền thẻ bốn câu hỏi cho Redis trong dịch vụ rút gọn link. Ai trả lời tốt hơn câu “nếu Redis chết thì sao?”, vì sao?"
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>Y.</b> Thẻ của X là một định nghĩa, không chứa gì về hậu quả khi hỏng hay đánh đổi. Y đã buộc mình trả lời “hỏng thì sao” gắn với một hệ thống cụ thể: lượt đọc rơi xuống database, nguy cơ sập dây chuyền. Đó là khác nhau giữa <b>nhớ tên</b> và <b>hiểu quyết định</b>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24 · hiểu lầm */

const P24: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="br" title={<>Bốn điều nghe <Em>có lý</Em> nhưng sai</>}>
    <Grid cols={2}>
      <Myth variant="card" delay={150} myth="Phải biết mọi công nghệ trong danh sách" truth="Cần nguyên lý, ưu nhược, điều kiện áp dụng, cách kết hợp. 60 công nghệ là 4,5 giờ mỗi cái." />
      <Myth variant="card" delay={300} myth="Học công nghệ trước, nguyên lý sau" truth="Công nghệ đổi nhanh, nguyên lý bền; thiếu nguyên lý thì không biết khi nào không dùng." />
      <Myth variant="card" delay={450} myth="Đọc hoặc xem nhiều là đủ" truth="Phải tự kiểm tra: checkpoint không nhìn đáp án, áp vào bài toán thực hành." />
      <Myth variant="card" delay={600} myth="LLD không cần cho người làm HLD (hoặc ngược lại)" truth="Cùng yêu cầu thường có lời giải ở cả hai mức, như không giao một xe cho hai khách." />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 25 · đọc thêm */

/** Một mục tài liệu: tên (nghiêng) + ghi chú mờ. */
const Book = ({ title, note, delay }: { title: ReactNode; note?: ReactNode; delay: number }) => (
  <Reveal delay={delay}>
    <div style={{ padding: '18px 0', borderBottom: '1px solid var(--k-line)' }}>
      <div style={{ fontSize: 34, lineHeight: 1.3 }}>{title}</div>
      {note ? <div style={{ fontSize: 28, lineHeight: 1.35, color: 'var(--k-muted)', marginTop: 6, fontWeight: 300 }}>{note}</div> : null}
    </div>
  </Reveal>
);

const P25: Page = () => (
  <Page_ eyebrow="Đọc thêm" glow="tl" title={<>Tài liệu <Em>bổ sung</Em>, không thay bài học</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 80, marginTop: 8 }}>
      <div>
        <Book delay={150} title={<><i>Designing Data-Intensive Applications</i> · Kleppmann</>} note="database, replication, consistency, hệ phân tán · trung cấp → nâng cao" />
        <Book delay={300} title={<><i>System Design Interview – An Insider’s Guide</i> · Alex Xu</>} note="thiết kế qua bài toán thực tế · cơ bản → trung cấp" />
        <Book delay={450} title={<><i>Clean Architecture</i> · Robert C. Martin; <i>Domain-Driven Design</i> · Eric Evans</>} note="tổ chức code, nghiệp vụ phức tạp · trung cấp trở lên" />
      </div>
      <div>
        <Book delay={600} title={<><span className="k-label" style={{ color: 'var(--k-accent)' }}>Cho LLD</span></>} note={<><i>Head First Design Patterns</i> · <i>Clean Code</i> · <i>Refactoring</i> (Fowler) · <i>A Philosophy of Software Design</i> (Ousterhout)</>} />
        <Book delay={750} title={<><span className="k-label" style={{ color: 'var(--k-ok)' }}>Miễn phí</span></>} note="System Design Primer (GitHub) · roadmap.sh · ByteByteGo · High Scalability · AWS Architecture Center · Refactoring Guru · trang của Martin Fowler" />
      </div>
    </div>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', marginTop: 48 }}>
      <Chip tone="warn" raw>ấn bản, nội dung và mức độ chưa kiểm chứng lại: xem qua trước khi bỏ nhiều giờ</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · điều cần nhớ + ghi công */

const P26: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" align="top" title={<>Ba điều <Em>mang về</Em></>}>
    <div>
      <Point n="01" delay={200} title="Học theo thứ tự phụ thuộc" body="Nền trước (mạng, API, SQL, OOP, SOLID), chuyên sâu sau. Chủ đề cao dùng chủ đề thấp, nhảy cóc sẽ vấp." />
      <Point n="02" delay={420} title="Chọn lọc theo quỹ thời gian và mục tiêu" body="270 giờ chia cho 60 công nghệ chỉ được 4,5 giờ mỗi cái. Sâu ở nền, rộng có chọn lọc ở phần cao." />
      <Point n="03" delay={640} title="Mỗi công nghệ, bốn câu hỏi" body="Tại sao cần, khi nào dùng và không dùng, hỏng thì sao, đánh đổi là gì. Biết nhiều công nghệ không bằng hiểu vì sao dùng chúng." />
    </div>
    <Credits items={[{ title: 'OSU William Oxley Thompson Memorial Library Stacks', author: 'Ibagli', license: 'Public domain' }]} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.1 · Lộ trình học & tư duy đúng khi học System Design',
  createdAt: '2026-12-04T07:07:26.000Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Đây là bài cuối của phần nhập môn. Bài này không dạy kỹ thuật mới, mà dạy cách học cả khoá: học theo thứ tự nào, và học mỗi thứ bằng những câu hỏi nào. Đọc câu hỏi trên màn hình, rồi vào câu chuyện của Chi.`,
  `Chi là lập trình viên backend, quyết tâm học System Design trong sáu tháng, mỗi ngày khoảng một tiếng rưỡi. Chi lưu một danh sách 60 công nghệ từ một bài lộ trình trên mạng, con số 60 là giả định. Rồi bắt đầu với Kubernetes vì đang hot. Sáu tháng, khoảng 270 giờ. Hỏi học viên: giờ đã đi đâu?`,
  `Sáu tháng sau, Chi kể được tên Kafka, Redis, Cassandra, gRPC. Nhưng đồng nghiệp hỏi hai câu rất bình thường: ở hệ thống này vì sao cần Redis, và nếu Redis chết thì sao. Chi không trả lời được, dù đã dùng Redis nhiều lần. Đó là nỗi đau của bài: biết tên mà không hiểu quyết định.`,
  `Ba cách học quen thuộc, mỗi cách hỏng một kiểu. Học theo độ hot thì hỏng ở thứ tự: học Kubernetes khi chưa hiểu mạng và HTTP. Học lần lượt hết danh sách thì hỏng ở độ sâu: 270 giờ chia 60 là 4,5 giờ mỗi công nghệ. Học thuộc "X dùng cho Y" thì hỏng ở khả năng áp dụng. Vậy câu hỏi thật có hai vế: học gì trước, và học mỗi thứ để trả lời câu hỏi nào.`,
  `Nghĩ đến học nấu ăn. Người thuộc công thức 60 món gặp nguyên liệu lạ là bí; người hiểu kỹ thuật, vì sao xào lửa lớn, kho lửa nhỏ, nấu được cả món chưa từng thấy. Công nghệ là công thức; vì sao cần, khi nào dùng, hỏng thì sao, đổi lấy gì mới là kỹ thuật. Bấm tiếp để nói chỗ phép ví dụ sai: nấu hỏng một bữa thì rẻ, còn thử sai một hệ thống thật thì rất đắt, nên ta thử sai trên giấy bằng ước tính con số ở bài trước và bốn câu hỏi ở bài này.`,
  `Vế thứ nhất: thứ tự. Mức ưu tiên là một trong năm mức, 1 là bắt buộc, 5 là chuyên sâu. Đây là gợi ý thứ tự học phổ biến; khoá học dựa vào đó để gắn mức cho từng module, và có vài chủ đề gộp hoặc lệch một mức, ví dụ Consensus ở bảng là mức 5 nhưng module Consensus trong khoá là mức 4. OOP, SOLID và Clean Architecture có ở cả hai cột vì là nền chung. Điều đáng hiểu hơn bảng là vì sao có thứ tự này.`,
  `Đây là một chuỗi phụ thuộc có thật trong khoá học, dùng tên và mức của module, không phải mức trong bảng trước. Mũi tên chỉ hướng học, từ thứ học trước sang thứ học sau. Muốn biết một chủ đề cần gì thì đọc ngược từ phải sang trái: Distributed Patterns, nơi có Saga, cần Messaging, Architecture Styles và Consensus. Messaging lại cần API Design và Scalability; Scalability cần Fundamentals. Hình đã rút gọn: Consensus còn cần hai module mức 4 là Consistency & CAP và Time & Ordering, vẽ mờ ở góc dưới. Saga là mẫu thiết kế giữ dữ liệu nhất quán khi một thao tác đi qua nhiều dịch vụ. Nhảy thẳng tới Saga thì sẽ vấp ở từng mũi tên đi vào.`,
  `Cho học viên tự trả lời dựa vào hình vừa rồi, rồi mới bấm. Ba chủ đề trực tiếp: Messaging, Architecture Styles và Consensus. Ở mức 1: API Design hoặc Fundamentals. Nhấn mạnh phần cuối: cần Saga ngay thì vẫn đọc được, nhưng ghi lại chỗ không hiểu và quay lấp đúng nền ở mũi tên tương ứng, thay vì cố đọc tiếp.`,
  `Thứ tự chưa đủ, còn phải tính quỹ thời gian. Giả định học 1 đến 2 giờ mỗi ngày, ta lấy 1,5 giờ; sáu tháng khoảng 180 ngày, chưa trừ ngày nghỉ. Tổng là 270 giờ. Chia cho 60 công nghệ được 4,5 giờ mỗi cái. Nếu chỉ chọn 15 chủ đề trọng tâm thì được 18 giờ mỗi chủ đề. Và mỗi tháng là 45 giờ.`,
  `Đọc kết quả: 4,5 giờ chỉ đủ biết tên; 18 giờ đủ để đọc bài, làm checkpoint và áp vào một bài toán nhỏ. Cùng 270 giờ, chọn lọc cho mỗi chủ đề gấp bốn lần thời gian. Chọn lọc không phải lười: đó là cách duy nhất có chiều sâu trong quỹ thời gian hữu hạn.`,
  `Lộ trình sáu tháng gợi ý, mỗi tháng 45 giờ, gộp cả HLD và LLD. Ba tháng đầu là nền: tháng 1 HLD nền, tháng 2 LLD nền cộng ước tính tải và Scalability, tháng 3 các khối mức 2 và design pattern. Chỉ vào dòng "kiểm tra bằng": tháng nào cũng có cách tự kiểm tra, không chỉ đọc. Bài toán thực hành là một bài thiết kế trọn vẹn, như rút gọn link, dùng để áp nhiều chủ đề cùng lúc.`,
  `Ba tháng sau: tháng 4 mức 3, kiến trúc, bảo mật, Docker, và Testing, Clean Architecture bên LLD. Tháng 5 và 6 là chọn lọc: chỉ học những gì cần ở mức 4 và 5, rồi ôn tập và mô phỏng phỏng vấn. Nhắc: đây là gợi ý của khoá học dựa trên năm mức, không phải chuẩn; ưu tiên một mảng thì dồn giờ của mảng kia sang.`,
  `Chọn trọng tâm theo mục tiêu. Phỏng vấn trong vài tháng: mức 1–2 thật chắc, ước tính tải, bài toán thực hành, rút gọn phần chuyên sâu mức 5. Làm backend hằng ngày: mức 1–3, học theo vấn đề đang gặp nhưng vẫn lấp nền. Hướng tới thiết kế hệ thống lớn: đủ nền rồi đào sâu mức 4–5, có thể bớt giờ LLD nếu ít viết code nhưng không bỏ hẳn OOP và SOLID. Đây là gợi ý, không phải quy tắc cứng.`,
  `Cho học viên tính. Một giờ mỗi ngày thì 270 giờ là 270 ngày, khoảng 9 tháng. Muốn xong trong 180 ngày thì chỉ có 180 giờ, thiếu 90 giờ, đúng bằng hai tháng cuối. Cắt phần chọn lọc mức 4–5, không cắt nền mức 1–2, vì phần cao dùng phần nền. Mục tiêu phỏng vấn thì giữ phần luyện tập và mô phỏng phỏng vấn, cắt phần chuyên sâu. Cắt nền để giữ phần nâng cao là làm hỏng chuỗi phụ thuộc vừa xem.`,
  `Vế thứ hai: tư duy. Thẻ bốn câu hỏi áp lên mọi khái niệm, mọi công nghệ: tại sao cần, khi nào dùng và khi nào không, hỏng thì sao, đánh đổi là gì. Mọi bài trong khoá học này đều quay về bốn câu này. Quay lại Chi: biết Redis là gì chưa đủ; phải trả lời được vì sao cần, lỗi thì sao, lệch dữ liệu với database thì xử lý thế nào.`,
  `Điền thẻ cho Redis làm bộ nhớ đệm trong dịch vụ rút gọn link của bài trước. Redis là kho key-value trong bộ nhớ nên rất nhanh, hay dùng làm cache. Câu 1, tại sao cần: lượt chuyển hướng đọc nhiều hơn ghi khoảng 100 lần, và cùng một link được bấm lặp lại. Giả định đọc cache 1 ms, đọc database 20 ms; phần lớn lượt đọc trúng cache thì tải đọc xuống database giảm mạnh.`,
  `Ba câu còn lại. Khi nào dùng: dữ liệu đọc lặp lại, ít đổi; không dùng khi mỗi lần đọc một khác hoặc dữ liệu luôn phải mới tuyệt đối như số dư tài khoản. Hỏng thì sao: cache chết thì mọi lượt đọc rơi xuống database, database không chịu nổi thì sập dây chuyền. Đánh đổi: độ tươi dữ liệu và một thành phần phải vận hành, đổi lấy tốc độ và giảm tải. Khi dữ liệu trong Redis lệch với database, ví dụ link vừa hết hạn, thì database là nơi giữ giá trị đúng; cách giữ hai bên khớp nhau học ở module Caching. Chi tiết từng ô là chuyện của module Caching; ở đây để ý hình dạng câu trả lời: ô nào cũng là lý do hoặc hậu quả.`,
  `Vòng học cho mỗi chủ đề, khoảng một buổi. Đọc tình huống và đoán chủ đề giải gì. Đọc giải thích và làm checkpoint trước khi xem đáp án. Điền thẻ bằng lời của mình cho một công nghệ cụ thể. Áp vào một bài toán thực hành. Rồi sau một thời gian quay lại tự trả lời câu "hỏng thì sao" mà không nhìn ghi chú.`,
  `Khoá học chưa dạy message queue, nên dùng hiểu biết hiện có; mục tiêu là nhận ra ghi chú thiếu gì. Đáp án: thiếu cả bốn, ghi chú chỉ định nghĩa và nêu tên. Câu 1 có thể bổ sung: khi bên gửi nhanh hơn bên nhận, hoặc bên nhận tạm chết, gọi trực tiếp thì mất tin hoặc người gửi bị chặn; hàng đợi cho hai bên không phải sống cùng nhịp. Ba câu kia: không cần khi phải trả lời ngay trong cùng request; hàng đợi đầy hoặc chết; thêm độ trễ và một thành phần để vận hành.`,
  `Học xong thì đích là năng lực mang sang bài toán mới, không phải một danh sách công nghệ. Năm năng lực HLD đã gặp ở bài quy trình: kiến trúc, dữ liệu, giao tiếp, mở rộng, chịu lỗi. Bên cạnh là năm năng lực LLD: abstraction, responsibility, dependency, extensibility, testability. Hai mảng gặp nhau ở hai track bài toán thực hành và track Phỏng vấn. Mục tiêu cuối của LLD không phải dùng nhiều design pattern mà là giải nghiệp vụ bằng cấu trúc code đơn giản, dễ đổi.`,
  `Cách học này cũng có giá. Theo thứ tự mặc định thì nền chắc nhưng chậm có ích ngay; theo nhu cầu thì nhanh nhưng dễ hổng nền, nên cân bằng bằng cách học theo nhu cầu, ghi chỗ vấp và lấp nền đúng chỗ đó. Rộng thì biết có gì, sâu thì giải được vấn đề thật; thường nên sâu ở nền, rộng có chọn lọc ở phần cao. Bốn câu hỏi tốn thời gian hơn học thuộc nhưng chuyển được sang tình huống mới; không cần điền đầy đủ cho thứ quá nhỏ hay đã quen.`,
  `Việc học cũng hỏng theo bốn kiểu. Kế hoạch quá tham, không có ngày nghỉ hay tuần bận, thì vài tuần là bỏ. Đọc nhiều mà không tự kiểm tra thì có cảm giác hiểu mà không giải được bài. Bỏ nền học phần cao thì phải học đi học lại. Chỉ học tên công nghệ thì gặp câu "nếu hỏng thì sao" là bí. Màu xanh là cách giảm thiểu cho từng kiểu.`,
  `Cho học viên trả lời. Y trả lời tốt hơn. Thẻ của X là một định nghĩa, không có gì về hậu quả khi hỏng hay đánh đổi. Y đã buộc mình trả lời "hỏng thì sao" gắn với một hệ thống cụ thể: lượt đọc rơi xuống database, nguy cơ sập dây chuyền. Cùng 5 giờ, khác nhau ở chỗ học để nhớ tên hay học để hiểu quyết định.`,
  `Bốn hiểu lầm. Phải biết mọi công nghệ: dễ tin vì roadmap liệt kê rất dài, nhưng 60 công nghệ là 4,5 giờ mỗi cái. Học công nghệ trước: dễ tin vì chạy được ngay, nhưng công nghệ đổi nhanh còn nguyên lý bền. Đọc nhiều là đủ: dễ tin vì đọc xong thấy hiểu. LLD không cần cho người làm HLD, hoặc ngược lại: dễ tin vì hai track tách riêng, nhưng như chuyện không giao một xe cho hai khách ở bài đầu, cùng yêu cầu có lời giải ở cả hai mức.`,
  `Vài tài liệu đọc thêm, dùng để bổ sung chứ không thay bài trong khoá. Nói rõ: ấn bản, nội dung và mức độ của các tài liệu này chưa được kiểm chứng lại, nên xem qua trước khi bỏ nhiều giờ vào một cuốn.`,
  `Ba điều mang về. Một: học theo thứ tự phụ thuộc, nền trước, chuyên sâu sau. Hai: chọn lọc theo quỹ thời gian và mục tiêu; 270 giờ cho 60 công nghệ chỉ là 4,5 giờ mỗi cái. Ba: với mỗi công nghệ, trả lời đủ bốn câu hỏi. Biết nhiều công nghệ không bằng hiểu vì sao dùng chúng. Từ bài sau, mọi bài trong khoá đều trả lời bốn câu này.`,
];

export default [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P21, P22, P23, P24, P25, P26] satisfies Page[];
