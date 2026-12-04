// lesson: hld/scale-and-performance/scalability/scaling-the-data
// code: HLD 3.1.3
// source: content/10-hld/03-scale-and-performance/01-scalability/03-scaling-the-data/content.md
// content-sha: fc51b8b0b548
// Dựng bằng kit dùng chung slide/kit, vòng hai (xem slide/kit/README.md, docs/slide-guide.md). Số liệu chép đúng từ content.md.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Bullet,
  Chip,
  Compare,
  Credits,
  Diagram,
  Em,
  Fact,
  Fit,
  Grid,
  Label,
  Ladder,
  Lede,
  LineChart,
  Meter,
  Myth,
  Point,
  QA,
  Reveal,
  ScenePhone,
  StackedBars,
  Stat,
  ToolCard,
  defineStage,
  formatVi,
  kitCoverTransition,
  kitTransition,
} from '../../kit';
import archiveAisle from '@assets/photos/archive-aisle.jpg';
import cardCatalog from '@assets/photos/card-catalog.jpg';
import libraryStacks from '@assets/photos/library-stacks-tower.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const Page_ = defineStage({ code: 'HLD 3.1.3', module: 'Scalability' });

const G = ({ children }: { children: ReactNode }) => <b style={{ color: 'var(--k-ok)' }}>{children}</b>;
const list = { display: 'flex', flexDirection: 'column', gap: 34 } as const;

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="3.1.3"
    kicker="Scalability · Bài 03"
    photo={archiveAisle}
    alt="Hành lang kệ lưu trữ với nhiều hộp hồ sơ giống nhau"
    title={
      <>
        Mở rộng tầng <Em>dữ liệu</Em>
      </>
    }
    question="Vì sao thêm bản sao database giúp đọc được nhiều hơn mà không giúp ghi được nhiều hơn, và khi ghi quá tải thì muốn mở rộng phải trả giá gì?"
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống */

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Quảng cáo đẩy tải lên <Em>2,55 lần</Em> sức một database
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '540px 1fr', gap: 120, alignItems: 'center' }}>
      <Reveal delay={150} from="none">
        <ScenePhone width={500} />
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
        <Stat value={5300} unit="thao tác/s" label="Ngày thường: 5.000 đọc + 300 ghi" size={150} delay={300} labelW={760} />
        <Stat value={25500} unit="thao tác/s" label="Sau quảng cáo: 24.000 đọc + 1.500 ghi" tone="bad" size={150} delay={650} labelW={760} />
        <Reveal delay={1100}>
          <Chip tone="warn">một máy chịu ~10.000 thao tác/s · giả định</Chip>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · thêm server ứng dụng không giúp */

const P3: Page = () => (
  <Page_
    fill
    eyebrow="Nỗi đau"
    glow="c"
    titleSize="sm"
    title={
      <>
        Thêm 4 server ứng dụng: tất cả vẫn dồn vào <Em>một</Em> database
      </>
    }
  >
    <Diagram
      width={1060}
      height={450}
      nodes={[
        { id: 's1', x: 190, y: 62, w: 230, h: 92, label: 'Server 1', icon: 'server', size: 'sm' },
        { id: 's2', x: 190, y: 174, w: 230, h: 92, label: 'Server 2', icon: 'server', size: 'sm' },
        { id: 's3', x: 190, y: 286, w: 230, h: 92, label: 'Server 3', icon: 'server', size: 'sm' },
        { id: 's4', x: 190, y: 398, w: 230, h: 92, label: 'Server 4', icon: 'server', size: 'sm' },
        { id: 'db', x: 830, y: 225, label: 'Database', sub: 'CPU 100%', icon: 'database', tone: 'bad', size: 'lg', breathe: true },
      ]}
      edges={[
        { from: 's1', to: 'db', tone: 'bad', dur: 2.6, delay: 0 },
        { from: 's2', to: 'db', tone: 'bad', dur: 2.6, delay: -0.65 },
        { from: 's3', to: 'db', tone: 'bad', dur: 2.6, delay: -1.3 },
        { from: 's4', to: 'db', tone: 'bad', dur: 2.6, delay: -1.95 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 4 · hai cách ngây thơ */

const P4: Page = () => (
  <Page_
    fill
    eyebrow="Hai cách đầu tiên"
    glow="tl"
    title={
      <>
        Hai cách ai cũng nghĩ tới, mỗi cách <Em>hỏng một kiểu</Em>
      </>
    }
  >
    <Compare
      left={{
        label: 'Mua database to hơn',
        tone: 'warn',
        children: (
          <div style={list}>
            <Bullet icon="check" tone="ok" size={42}>Chạy ngay, không đổi code</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Có trần phần cứng</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Vẫn một máy giữ mọi thứ: điểm lỗi đơn</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Chia tải ngẫu nhiên',
        tone: 'bad',
        children: (
          <div style={list}>
            <Bullet icon="cross" tone="bad" size={42}>Không sao chép gì giữa hai máy</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Mỗi máy giữ dữ liệu khác nhau</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Hỏng tính đúng đắn, không phải tốc độ</Bullet>
          </div>
        ),
      }}
      icon="alert"
    />
  </Page_>
);

/* ------------------------------------------------------------------ 5 · hai máy lệch dữ liệu */

const P5: Page = () => (
  <Page_
    fill
    eyebrow="Cách 2 hỏng thế nào"
    glow="br"
    titleSize="sm"
    title={
      <>
        Hai máy chia tải ngẫu nhiên giữ <Em>dữ liệu khác nhau</Em>
      </>
    }
  >
    <Diagram
      width={1100}
      height={450}
      nodes={[
        { id: 'u', x: 105, y: 225, label: 'Khách', icon: 'users', size: 'sm', w: 190 },
        { id: 'app', x: 395, y: 225, label: 'Ứng dụng', icon: 'server', size: 'sm' },
        { id: 'a', x: 950, y: 90, label: 'Database A', sub: 'có đơn #901', icon: 'database', tone: 'ok', size: 'md' },
        { id: 'b', x: 950, y: 360, label: 'Database B', sub: 'trống', icon: 'database', tone: 'bad', size: 'md' },
      ]}
      edges={[
        { from: 'u', to: 'app', dur: 2.4 },
        { from: 'app', to: 'a', tone: 'ok', label: 'đặt đơn #901', dur: 3.2 },
        { from: 'app', to: 'b', tone: 'bad', label: 'xem “đơn của tôi”', dur: 3.2, delay: -1.6 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 6 · phép ví dụ */

const P6: Page = () => (
  <Page_
    eyebrow="Phép ví dụ"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Photo thực đơn giúp người <Em>đọc</Em>, không giúp người <Em>sửa</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1500}
        height={470}
        nodes={[
          { id: 'g', x: 190, y: 235, label: 'Sổ gốc', sub: 'đổi giá ở đây', icon: 'file', tone: 'accent', size: 'md', breathe: true },
          { id: 'c1', x: 1290, y: 80, w: 270, h: 100, label: 'Bản photo', sub: 'bàn 1', icon: 'copy', size: 'sm' },
          { id: 'c2', x: 1290, y: 235, w: 270, h: 100, label: 'Bản photo', sub: 'bàn 2', icon: 'copy', size: 'sm' },
          { id: 'c3', x: 1290, y: 390, w: 270, h: 100, label: 'Bản photo', sub: 'bàn 3', icon: 'copy', size: 'sm' },
        ]}
        edges={[
          { from: 'g', to: 'c1', tone: 'warn', dur: 3.2 },
          { from: 'g', to: 'c2', tone: 'warn', dur: 3.2, delay: -0.5, label: 'sửa cả ba' },
          { from: 'g', to: 'c3', tone: 'warn', dur: 3.2, delay: -1 },
        ]}
      />
    </Fit>
    <Reveal delay={900} style={{ marginTop: 28 }}>
      <Lede>
        Mỗi lần đổi giá, <b>mọi bản photo</b> đều phải sửa lại.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · chỗ phép ví dụ sai */

const P7: Page = () => (
  <Page_
    fill
    eyebrow="Chỗ phép ví dụ sai"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Replica thật <Em>nhận chậm</Em>, và chia quầy không hề hiển nhiên
      </>
    }
  >
    <Compare
      left={{
        label: 'Trong quán',
        tone: 'ok',
        children: (
          <div style={list}>
            <Bullet icon="check" tone="ok" size={42}>Máy photo cho bản sao ngay lập tức</Bullet>
            <Bullet icon="check" tone="ok" size={42}>Chia nhóm khách cho các quầy là chuyện hiển nhiên</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Với database thật',
        tone: 'bad',
        children: (
          <div style={list}>
            <Bullet icon="cross" tone="bad" size={42}>Replica nhận thay đổi trễ một chút, có lúc còn cũ</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Chọn cách chia dữ liệu là quyết định khó nhất của bài</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8 · ba loại công cụ */

const P8: Page = () => (
  <Page_
    fill
    eyebrow="Bản đồ"
    glow="c"
    title={
      <>
        Ba loại công cụ, mỗi loại giải <Em>một phần</Em> khác nhau
      </>
    }
  >
    <Grid cols={3}>
      <ToolCard letter="A" title="Tối ưu, máy to hơn" solves="Đọc và ghi, ở mức một máy" notSolves="Trần phần cứng, điểm lỗi đơn" price="chi phí máy" tone="ok" delay={200} />
      <ToolCard letter="B" title="Thêm replica" solves="Đọc" notSolves="Ghi, dung lượng dữ liệu" price="máy thêm, replication lag" tone="accent" delay={400} />
      <ToolCard letter="C" title="Shard" solves="Ghi và dung lượng dữ liệu" notSolves="Truy vấn xuyên shard rẻ" price="phức tạp, hot shard, key khó đổi" tone="warn" delay={600} />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · mở chương: đọc */

const P9: Page = () => (
  <Page_.Opener
    photo={libraryStacks}
    alt="Nhiều tầng kệ sách giống hệt nhau"
    label="Chương 1"
    tone="mid"
    title={
      <>
        Đọc: <Em>nhân bản</Em> cho nhiều người cùng xem
      </>
    }
  />
);
P9.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 10 · replica */

const P10: Page = () => (
  <Page_
    fill
    eyebrow="Read scaling"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Replica chia <Em>việc đọc</Em>; mọi lượt ghi vẫn vào một primary
      </>
    }
  >
    <Diagram
      width={1220}
      height={560}
      nodes={[
        { id: 'app', x: 150, y: 280, w: 220, h: 104, label: 'Ứng dụng', icon: 'server', size: 'sm' },
        { id: 'pri', x: 960, y: 280, w: 340, h: 100, label: 'Primary', sub: 'ghi + một phần đọc', tone: 'accent', size: 'md', breathe: true },
        { id: 'r1', x: 960, y: 62, w: 340, h: 100, label: 'Replica 1', sub: 'chỉ đọc', tone: 'ok', size: 'md' },
        { id: 'r2', x: 960, y: 498, w: 340, h: 100, label: 'Replica 2', sub: 'chỉ đọc', tone: 'ok', size: 'md' },
      ]}
      edges={[
        { from: 'app', to: 'pri', label: 'ghi', dur: 3 },
        { from: 'app', to: 'r1', label: 'đọc', dur: 3, delay: -1 },
        { from: 'app', to: 'r2', label: 'đọc', dur: 3, delay: -2 },
        { from: 'pri', to: 'r1', tone: 'ok', dashed: true, label: 'sao chép', dur: 2.6 },
        { from: 'pri', to: 'r2', tone: 'ok', dashed: true, label: 'sao chép', dur: 2.6, delay: -1.3 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11 · ghi được nhân lên */

const P11: Page = () => (
  <Page_
    eyebrow="Vì sao replica không giúp ghi"
    glow="br"
    titleSize="sm"
    title={
      <>
        Một lần ghi thành <Em>một việc ghi trên mỗi node</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={460}
        nodes={[
          { id: 'w', x: 170, y: 230, label: 'Đơn mới', icon: 'file', size: 'sm', w: 230 },
          { id: 'p', x: 700, y: 230, w: 300, h: 146, label: 'Primary', sub: '1 việc ghi', icon: 'database', tone: 'accent', size: 'md', breathe: true },
          { id: 'r1', x: 1190, y: 80, w: 340, h: 146, label: 'Replica 1', sub: 'làm lại 1 việc ghi', icon: 'database', tone: 'warn', size: 'md' },
          { id: 'r2', x: 1190, y: 380, w: 340, h: 146, label: 'Replica 2', sub: 'làm lại 1 việc ghi', icon: 'database', tone: 'warn', size: 'md' },
        ]}
        edges={[
          { from: 'w', to: 'p', dur: 2.6 },
          { from: 'p', to: 'r1', tone: 'warn', dur: 2.8 },
          { from: 'p', to: 'r2', tone: 'warn', dur: 2.8, delay: -1.4 },
        ]}
      />
    </Fit>
    <Reveal delay={900} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, marginTop: 24 }}>
      <Stat value={3} unit="việc ghi" label="cho mỗi đơn, với 3 node" tone="warn" size={104} delay={900} labelW={560} />
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · C − W */

const P12: Page = () => (
  <Page_
    fill
    eyebrow="Quy luật"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Mỗi node làm lại <Em>mọi lần ghi</Em>, nên chỉ còn C − W để đọc
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 100, width: '100%' }}>
      <div>
        <Label style={{ color: 'var(--k-text)' }}>W = 1.500 ghi/s</Label>
        <div style={{ fontSize: 28, color: 'var(--k-muted)', margin: '10px 0 34px', fontWeight: 300 }}>sau quảng cáo · C = 10.000 mỗi node</div>
        <StackedBars
          max={10000}
          rows={[
            { label: 'Primary', segments: [{ value: 1500, tone: 'warn' }, { value: 8500, tone: 'accent' }], text: 'đọc 8.500', textTone: 'accent' },
            { label: 'Replica 1', segments: [{ value: 1500, tone: 'warn' }, { value: 8500, tone: 'accent' }], text: 'đọc 8.500', textTone: 'accent' },
            { label: 'Replica 2', segments: [{ value: 1500, tone: 'warn' }, { value: 8500, tone: 'accent' }], text: 'đọc 8.500', textTone: 'accent' },
          ]}
        />
      </div>
      <div>
        <Label style={{ color: 'var(--k-text)' }}>W = 9.000 ghi/s</Label>
        <div style={{ fontSize: 28, color: 'var(--k-muted)', margin: '10px 0 34px', fontWeight: 300 }}>ghi gần bằng cả sức một node</div>
        <StackedBars
          delay={300}
          max={10000}
          rows={[
            { label: 'Primary', segments: [{ value: 9000, tone: 'warn' }, { value: 1000, tone: 'bad' }], text: 'đọc 1.000', textTone: 'bad' },
            { label: 'Replica 1', segments: [{ value: 9000, tone: 'warn' }, { value: 1000, tone: 'bad' }], text: 'đọc 1.000', textTone: 'bad' },
            { label: 'Replica 2', segments: [{ value: 9000, tone: 'warn' }, { value: 1000, tone: 'bad' }], text: 'đọc 1.000', textTone: 'bad' },
          ]}
        />
      </div>
    </div>
    <Reveal delay={1300} style={{ display: 'flex', gap: 24, marginTop: 44 }}>
      <Chip tone="warn">phần ghi phải làm lại</Chip>
      <Chip tone="accent">còn cho việc đọc</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · n × (C − W) */

const readCap = (n: number, w: number) => n * (10000 - w);

const P13: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Thêm node nâng sức đọc <Em>chậm dần</Em> khi ghi tăng
      </>
    }
  >
    <LineChart
      width={1680}
      height={620}
      xmin={1}
      xmax={4}
      ymax={42000}
      xticks={[1, 2, 3, 4]}
      yticks={[0, 10000, 20000, 30000, 40000]}
      xfmt={(v) => `${v} node`}
      yfmt={(v) => formatVi(v)}
      series={[
        { name: 'need', label: 'cần 24.000', pts: [[1, 24000], [4, 24000]], tone: 'dim', dashed: true },
        { name: 'w300', label: 'W = 300', pts: [1, 2, 3, 4].map((n) => [n, readCap(n, 300)] as [number, number]), tone: 'ok' },
        { name: 'w1500', label: 'W = 1.500', pts: [1, 2, 3, 4].map((n) => [n, readCap(n, 1500)] as [number, number]), tone: 'accent' },
        { name: 'w5000', label: 'W = 5.000', pts: [1, 2, 3, 4].map((n) => [n, readCap(n, 5000)] as [number, number]), tone: 'warn' },
        { name: 'w9000', label: 'W = 9.000', pts: [1, 2, 3, 4].map((n) => [n, readCap(n, 9000)] as [number, number]), tone: 'bad' },
      ]}
      marks={[{ x: 3, y: 25500, label: '3 node: 25.500 ≥ 24.000', tone: 'accent', dy: 62, dx: -40 }]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 14, 15 · checkpoint */

const CP1: Page = () => (
  <Page_
    eyebrow="Checkpoint 1"
    glow="c"
    align="top"
    title={
      <>
        Thêm 10 replica có <Em>cứu</Em> primary không?
      </>
    }
  >
    <QA
      q="9.000 ghi + 500 đọc mỗi giây, máy chịu 10.000/s. Thêm 10 read replica thì primary ra sao?"
      a={
        <>
          <G>Gần như không đổi</G>: vẫn 9.000 ghi/s. Replica chỉ lấy tối đa 500 đọc (~5% tải) và chính chúng cũng phải làm lại 9.000 ghi. Vấn đề là <b>ghi</b>.
        </>
      }
    />
  </Page_>
);

const CP2: Page = () => (
  <Page_
    eyebrow="Checkpoint 2"
    glow="c"
    align="top"
    title={
      <>
        Cần tối thiểu <Em>bao nhiêu node</Em>?
      </>
    }
  >
    <QA
      q="C = 10.000/s, ghi W = 3.000/s, cần phục vụ 40.000 lượt đọc/s. Tối thiểu bao nhiêu node?"
      a={
        <>
          Mỗi node còn 10.000 − 3.000 = 7.000 để đọc. 40.000 ÷ 7.000 ≈ 5,7, làm tròn lên <G>6 node</G> (6 × 7.000 = 42.000; 5 node chỉ được 35.000).
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 16 · replication lag */

const P16: Page = () => (
  <Page_
    eyebrow="Replication lag"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Đọc từ replica ngay sau khi ghi có thể thấy <Em>dữ liệu cũ</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={470}
        nodes={[
          { id: 'k', x: 150, y: 235, w: 230, label: 'Khách', icon: 'users', size: 'sm' },
          { id: 'p', x: 1090, y: 80, w: 330, h: 140, label: 'Primary', sub: '#901 đã lưu', icon: 'database', tone: 'ok', size: 'md' },
          { id: 'r', x: 1090, y: 390, w: 330, h: 140, label: 'Replica', sub: 'chưa có #901', icon: 'database', tone: 'bad', size: 'md' },
        ]}
        edges={[
          { from: 'k', to: 'p', label: '1 · đặt đơn #901', dur: 3 },
          { from: 'k', to: 'r', tone: 'bad', label: '2 · xem “đơn của tôi”', dur: 3, delay: -1.5 },
          { from: 'p', to: 'r', tone: 'warn', dashed: true, label: '3 · đến sau ~200 ms', dur: 3.4 },
        ]}
      />
    </Fit>
    <Reveal delay={800} style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 30 }}>
      <Chip tone="warn">lag ≈ 200 ms · giả định</Chip>
      <Lede>
        Đơn <b>không mất</b>. Bản sao chưa kịp cập nhật.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 17 · đồng bộ / bất đồng bộ */

const P17: Page = () => (
  <Page_
    fill
    eyebrow="Sao chép đồng bộ"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Chờ replica xác nhận thì <Em>ít lag hơn</Em>, nhưng mỗi lần ghi chậm hơn
      </>
    }
  >
    <Compare
      left={{
        label: 'Bất đồng bộ',
        tone: 'accent',
        children: (
          <div style={list}>
            <Bullet icon="check" tone="ok" size={40}>Báo “đã lưu” ngay, ghi nhanh</Bullet>
            <Bullet icon="cross" tone="bad" size={40}>Replica nhận sau, nên có lag</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Nhiều hệ chọn cách này và chấp nhận lag</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Đồng bộ',
        tone: 'warn',
        children: (
          <div style={list}>
            <Bullet icon="check" tone="ok" size={40}>Chờ replica xác nhận, ít lag và ít mất dữ liệu hơn</Bullet>
            <Bullet icon="cross" tone="bad" size={40}>Ghi chậm; replica đồng bộ sập có thể kẹt ghi</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Thường chỉ vài replica được đồng bộ, replica khác vẫn lag</Bullet>
          </div>
        ),
      }}
      icon="clock"
    />
  </Page_>
);

/* ------------------------------------------------------------------ 18 · lag và dung lượng */

const P18: Page = () => (
  <Page_
    eyebrow="Lag và dung lượng"
    glow="br"
    titleSize="sm"
    title={
      <>
        Replica chạy sát trần thì lag <Em>tăng mãi</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '800px 1fr', gap: 90, alignItems: 'center' }}>
      <Meter value={95} tone="warn" size={780} label="mỗi node" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
        <Reveal delay={700}>
          <Lede>
            Áp dụng thay đổi không kịp, <b>giống hàng đợi</b> khi tốc độ đến lớn hơn tốc độ xử lý.
          </Lede>
        </Reveal>
        <Reveal delay={1000} style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          <Chip tone="warn">8.000 đọc + 1.500 ghi</Chip>
          <Chip tone="ok">dư sức cho replica, đừng chạy sát trần</Chip>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · read-your-writes */

const P19: Page = () => (
  <Page_
    eyebrow="Read-your-writes"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Dữ liệu <Em>vừa ghi</Em> thì đọc từ primary trong vài giây
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={440}
        nodes={[
          { id: 'a', x: 160, y: 220, w: 240, label: 'Ứng dụng', icon: 'server', size: 'sm' },
          { id: 'p', x: 1030, y: 75, w: 400, h: 136, label: 'Primary', sub: 'dữ liệu tôi vừa ghi', icon: 'database', tone: 'ok', size: 'md' },
          { id: 'r', x: 1030, y: 365, w: 480, h: 136, label: 'Replica', sub: 'thực đơn, hơi cũ cũng được', icon: 'database', tone: 'accent', size: 'md' },
        ]}
        edges={[
          { from: 'a', to: 'p', tone: 'ok', label: 'vừa ghi', dur: 3 },
          { from: 'a', to: 'r', label: 'còn lại', dur: 3, delay: -1.5 },
        ]}
      />
    </Fit>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, marginTop: 36 }}>
      <Fact tag="1 · Vừa ghi" tone="ok" delay={700} size={36}>
        Đọc từ <b>primary</b> vài giây
      </Fact>
      <Fact tag="2 · Không vừa sửa" tone="accent" delay={1000} size={36}>
        Đọc từ <b>replica</b>
      </Fact>
      <Fact tag="3 · Theo dõi lag" tone="warn" delay={1300} size={36}>
        Vượt ngưỡng thì đọc về primary
      </Fact>
    </div>
  </Page_>
);

const CP3: Page = () => (
  <Page_
    eyebrow="Checkpoint 3"
    glow="c"
    align="top"
    title={
      <>
        Khách thấy danh sách <Em>trống</Em>: nghi gì trước?
      </>
    }
  >
    <QA
      q="Đặt đơn xong, khách chuyển tới “đơn của tôi” và thấy trống. Nghi gì trước tiên, kiểm tra thế nào?"
      a={
        <>
          Nghi <G>replication lag</G>: đơn đã lưu ở primary nhưng replica chưa nhận. Đọc cùng đơn từ primary: nếu có thì không mất đơn. Sửa: đọc dữ liệu vừa ghi từ primary vài giây đầu.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 21 · mở chương: ghi */

const P21: Page = () => (
  <Page_.Opener
    photo={cardCatalog}
    alt="Tủ thẻ mục lục nhiều ngăn kéo"
    label="Chương 2"
    tone="light"
    title={
      <>
        Ghi: <Em>chia</Em> dữ liệu để chia việc
      </>
    }
  />
);
P21.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 22 · thang ghi */

const P22: Page = () => (
  <Page_
    fill
    eyebrow="Write scaling"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Ghi quá tải: đi từ <Em>rẻ đến đắt</Em>, dừng khi đã đủ
      </>
    }
  >
    <Ladder
      w={400}
      steps={[
        { title: 'Bớt việc ghi', note: 'bỏ index thừa, gom giao dịch, gộp bộ đếm', icon: 'minus', tone: 'ok' },
        { title: 'Làm phẳng đỉnh', note: 'hàng đợi trước database', icon: 'queue', tone: 'accent' },
        { title: 'Máy to hơn', note: 'có trần, vẫn một điểm lỗi', icon: 'server', tone: 'warn' },
        { title: 'Shard', note: 'xuyên shard, hot shard, key khó đổi', icon: 'split', tone: 'bad' },
      ]}
    />
    <Reveal delay={1200} style={{ display: 'flex', alignItems: 'center', gap: 28, width: '100%', marginTop: 8 }}>
      <Label style={{ color: 'var(--k-ok)' }}>rẻ · ít đổi cách làm</Label>
      <div style={{ flex: 1, height: 2, background: 'linear-gradient(90deg, #7FE3B5, #FFC670, #FF7A7A)', opacity: 0.75 }} />
      <Label style={{ color: 'var(--k-bad)' }}>đắt · gánh nặng lâu dài</Label>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · shard */

const P23: Page = () => (
  <Page_
    fill
    eyebrow="Shard"
    glow="c"
    titleSize="sm"
    title={
      <>
        Shard <Em>chia dữ liệu</Em>: router gửi mỗi lượt ghi tới đúng một shard
      </>
    }
  >
    <Diagram
      width={1400}
      height={520}
      nodes={[
        { id: 'a', x: 160, y: 260, w: 240, label: 'Ứng dụng', icon: 'server', size: 'sm' },
        { id: 'rt', x: 660, y: 260, label: 'Router', sub: 'theo shard key', icon: 'split', tone: 'accent', size: 'md', breathe: true },
        { id: 's1', x: 1190, y: 70, w: 300, h: 140, label: 'Shard 1', sub: 'khoá nhóm 1', icon: 'database', tone: 'ok', size: 'md' },
        { id: 's2', x: 1190, y: 260, w: 300, h: 140, label: 'Shard 2', sub: 'khoá nhóm 2', icon: 'database', tone: 'ok', size: 'md' },
        { id: 's3', x: 1190, y: 450, w: 300, h: 140, label: 'Shard 3', sub: 'khoá nhóm 3', icon: 'database', tone: 'ok', size: 'md' },
      ]}
      edges={[
        { from: 'a', to: 'rt', dur: 2.6 },
        { from: 'rt', to: 's1', dur: 3, delay: 0 },
        { from: 'rt', to: 's2', dur: 3, delay: -1 },
        { from: 'rt', to: 's3', dur: 3, delay: -2 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24 · hai shard key */

const P24: Page = () => (
  <Page_
    fill
    eyebrow="Chọn shard key"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Cùng 4 shard, cùng 12.000 ghi/s: <Em>shard key</Em> khác thì tải khác hẳn
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, width: '100%' }}>
      <div>
        <Reveal delay={100}>
          <Label style={{ color: 'var(--k-text)' }}>Key A · user_id (băm)</Label>
        </Reveal>
        <div style={{ marginTop: 22 }}>
          <Bars
            width={770}
            labelW={160}
            rowH={104}
            max={10000}
            marks={[{ value: 10000, label: 'sức một shard 10.000', tone: 'warn' }]}
            items={[
              { label: 'Shard 1', value: 3000, tone: 'ok' },
              { label: 'Shard 2', value: 3000, tone: 'ok' },
              { label: 'Shard 3', value: 3000, tone: 'ok' },
              { label: 'Shard 4', value: 3000, tone: 'ok' },
            ]}
          />
        </div>
      </div>
      <div>
        <Reveal delay={250}>
          <Label style={{ color: 'var(--k-text)' }}>Key B · restaurant_id (băm), quán hot 50%</Label>
        </Reveal>
        <div style={{ marginTop: 22 }}>
          <Bars
            width={770}
            labelW={160}
            rowH={104}
            max={10000}
            marks={[{ value: 10000, label: 'sức một shard 10.000', tone: 'warn' }]}
            items={[
              { label: 'Shard 1', value: 7500, tone: 'bad', text: '7.500 · hot' },
              { label: 'Shard 2', value: 1500, tone: 'ok' },
              { label: 'Shard 3', value: 1500, tone: 'ok' },
              { label: 'Shard 4', value: 1500, tone: 'ok' },
            ]}
          />
        </div>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 25 · hot shard */

const P25: Page = () => (
  <Page_
    eyebrow="Hot shard"
    glow="br"
    titleSize="sm"
    title={
      <>
        Có 4 shard nhưng chỉ chịu được <Em>40%</Em> sức lý thuyết
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>
      <Stat value={40000} unit="ghi/s" label="Key A · mọi shard chia đều: 4 × 10.000" tone="ok" size={190} delay={200} labelW={800} />
      <Stat value={16000} unit="ghi/s" label="Key B · shard hot đầy trước: 10.000 ÷ 0,625" tone="bad" size={190} delay={550} labelW={800} />
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 64 }}>
      <Fact tag="Khi W = 16.000" tone="warn" delay={1000} size={44}>
        Key B: shard hot 10.000 (đầy), ba shard kia chỉ 2.000
      </Fact>
      <Fact tag="Cách giảm" tone="accent" delay={1250} size={44}>
        Key ghép (thêm số 0–3) hoặc tách riêng quán hot
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · truy vấn xuyên shard */

const P26: Page = () => (
  <Page_
    fill
    eyebrow="Cái giá của key A"
    glow="tl"
    titleSize="sm"
    title={
      <>
        “Đơn của quán X” phải hỏi <Em>cả 4 shard</Em> rồi ghép lại
      </>
    }
  >
    <Diagram
      width={1500}
      height={540}
      nodes={[
        { id: 'app', x: 190, y: 270, w: 260, h: 116, label: 'Ứng dụng', sub: 'đơn của quán X', icon: 'server', size: 'sm' },
        { id: 's1', x: 760, y: 60, w: 240, h: 100, label: 'Shard 1', icon: 'database', tone: 'accent', size: 'sm' },
        { id: 's2', x: 760, y: 190, w: 240, h: 100, label: 'Shard 2', icon: 'database', tone: 'accent', size: 'sm' },
        { id: 's3', x: 760, y: 350, w: 240, h: 100, label: 'Shard 3', icon: 'database', tone: 'accent', size: 'sm' },
        { id: 's4', x: 760, y: 480, w: 240, h: 100, label: 'Shard 4', icon: 'database', tone: 'accent', size: 'sm' },
        { id: 'm', x: 1280, y: 270, w: 340, h: 156, label: 'Ghép kết quả', sub: 'chờ shard chậm nhất', icon: 'layers', tone: 'warn', size: 'md' },
      ]}
      edges={[
        { from: 'app', to: 's1', dur: 3, delay: 0 },
        { from: 'app', to: 's2', dur: 3, delay: -0.4 },
        { from: 'app', to: 's3', dur: 3, delay: -0.8 },
        { from: 'app', to: 's4', dur: 3, delay: -1.2 },
        { from: 's1', to: 'm', tone: 'warn', dur: 3, delay: -1.5 },
        { from: 's2', to: 'm', tone: 'warn', dur: 3, delay: -1.9 },
        { from: 's3', to: 'm', tone: 'warn', dur: 3, delay: -2.3 },
        { from: 's4', to: 'm', tone: 'warn', dur: 3, delay: -2.7 },
      ]}
    />
  </Page_>
);

const CP4: Page = () => (
  <Page_
    eyebrow="Checkpoint 4"
    glow="c"
    align="top"
    title={
      <>
        Shard theo <Em>ngày đặt đơn</Em>: vấn đề lớn nhất?
      </>
    }
  >
    <QA
      q="Shard bảng đơn theo ngày (chia theo khoảng, range) để báo cáo theo ngày nhanh. Vấn đề lớn nhất với tải ghi?"
      a={
        <>
          Mọi đơn mới của hôm nay vào cùng một shard: <G>toàn bộ ghi dồn vào một hot shard</G>, các shard ngày cũ nhàn rỗi, nên không chia được việc ghi. Chọn key rải đều, ví dụ băm user_id hoặc mã đơn.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 28 · so sánh và đánh đổi */

const P28: Page = () => (
  <Page_
    fill
    eyebrow="Đánh đổi"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Replica đổi <Em>tiền và độ tươi</Em> lấy sức đọc; shard đổi <Em>sự đơn giản</Em> lấy sức ghi
      </>
    }
  >
    <Compare
      left={{
        label: 'Replica · mở rộng đọc',
        tone: 'accent',
        children: (
          <div style={list}>
            <Bullet icon="check" tone="ok" size={38}>Dễ thêm bớt; không giúp dung lượng dữ liệu</Bullet>
            <Bullet icon="cross" tone="bad" size={38}>Mỗi node vẫn làm lại mọi lần ghi; đọc có thể cũ</Bullet>
            <Bullet icon="alert" tone="warn" size={38}>Đừng dùng khi nghẽn là ghi</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Shard · mở rộng ghi',
        tone: 'warn',
        children: (
          <div style={list}>
            <Bullet icon="check" tone="ok" size={38}>Ghi và dung lượng dữ liệu tăng theo số shard</Bullet>
            <Bullet icon="cross" tone="bad" size={38}>Xuyên shard, hot shard; đổi số shard 4 → 5 làm 80% khoá chuyển chỗ</Bullet>
            <Bullet icon="alert" tone="warn" size={38}>Đừng dùng khi nghẽn là đọc, hoặc một máy còn chịu được</Bullet>
          </div>
        ),
      }}
      icon="split"
    />
  </Page_>
);

/* ------------------------------------------------------------------ 29 · khi hỏng */

const FailNote = ({ children }: { children: ReactNode }) => (
  <div style={{ fontSize: 30, fontFamily: 'var(--k-body)', color: 'var(--k-muted)', marginTop: 14, lineHeight: 1.35 }}>{children}</div>
);

const P29: Page = () => (
  <Page_
    fill
    eyebrow="Nếu nó hỏng"
    glow="br"
    titleSize="sm"
    title={
      <>
        Mỗi thứ hỏng theo <Em>một kiểu</Em>, và cần một cách giảm thiểu
      </>
    }
  >
    <Grid cols={2} gap={28}>
      <Fact tag="Một replica" tone="warn" delay={150} size={44}>
        Còn 17.000 &lt; 24.000: node còn lại quá tải
        <FailNote>Giảm thiểu: dư thêm một node (N + 1)</FailNote>
      </Fact>
      <Fact tag="Primary" tone="bad" delay={300} size={44}>
        Ghi dừng đến khi failover; thay đổi cuối có thể mất
        <FailNote>Giảm thiểu: thiết kế failover, chọn mức đồng bộ</FailNote>
      </Fact>
      <Fact tag="Một shard" tone="bad" delay={450} size={44}>
        Khoảng 1/4 khách không đặt được đơn
        <FailNote>Giảm thiểu: replica và failover riêng cho mỗi shard</FailNote>
      </Fact>
      <Fact tag="Lag tăng vọt" tone="warn" delay={600} size={44}>
        Replica phục vụ dữ liệu ngày càng cũ
        <FailNote>Giảm thiểu: theo dõi lag; vượt ngưỡng thì đọc từ primary</FailNote>
      </Fact>
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 30 · hiểu lầm */

const P30: Page = () => (
  <Page_
    fill
    eyebrow="Hiểu lầm thường gặp"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Bốn điều nghe <Em>có lý</Em> nhưng không đúng
      </>
    }
  >
    <Grid cols={2}>
      <Myth variant="card" myth="Thêm replica thì database nhanh hơn nói chung." why="vì replica “chia tải”" truth="Chỉ chia phần đọc; mỗi replica vẫn làm lại mọi lần ghi." delay={150} />
      <Myth variant="card" myth="Replica luôn có dữ liệu giống primary." why="vì tên là “bản sao”" truth="Sao chép thường bất đồng bộ nên replica có thể trễ." delay={300} />
      <Myth variant="card" myth="Shard là cách mở rộng chuẩn khi database chậm." why="vì các hệ lớn đều shard" truth="Shard đắt nhất và khó quay lại; nhiều hệ chạy tốt với một máy mạnh cộng replica và cache." delay={450} />
      <Myth variant="card" myth="Chia đều dữ liệu là chia đều tải." why="vì số hàng mỗi shard bằng nhau" truth="Tải tính theo lượt truy cập: một quán khuyến mãi dồn vào một shard." delay={600} />
    </Grid>
  </Page_>
);

const CP5: Page = () => (
  <Page_
    eyebrow="Checkpoint 5"
    glow="c"
    align="top"
    title={
      <>
        Bước đầu tiên cho <Em>từng tình huống</Em>
      </>
    }
  >
    <QA
      q="(a) 85% CPU, 94% là đọc. (b) 9.000 ghi/s, trong đó 5.000 là bộ đếm lượt xem. (c) 9.500 ghi/s thật, đã tối ưu, sắp hết ổ đĩa."
      a={
        <>
          (a) <G>Replica hoặc cache</G>: đọc chiếm trên 90% tải. (b) <G>Bớt việc ghi</G>: gộp bộ đếm rồi ghi theo lô. (c) <G>Shard</G>: mọi bước rẻ đã dùng hết, dữ liệu sắp đầy một máy.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 32 · cần nhớ + ghi công */

const P32: Page = () => (
  <Page_
    eyebrow="Cần nhớ"
    glow="tl"
    title={
      <>
        Ba điều <Em>mang về</Em>
      </>
    }
  >
    <Point n="01" title="Dữ liệu khó mở rộng vì các bản sao phải giống nhau" body="Đọc và ghi phải được mở rộng bằng hai cách khác nhau." delay={200} />
    <Point n="02" title="Replica mở rộng đọc, không mở rộng ghi" body="Trong mô hình đơn giản: dung lượng đọc = n × (C − W)." delay={420} />
    <Point n="03" title="Ghi: thử rẻ trước, shard sau cùng" body="Bớt việc, làm đệm, máy to hơn; rồi mới shard, và trả giá." delay={640} />
    <Credits
      items={[
        { title: 'Archive storage (Unsplash)', author: 'Samuel Zeller', license: 'CC0' },
        { title: 'Card catalogue drawers', author: 'Carolina Prysyazhnyuk', license: 'CC BY-SA 2.0' },
        { title: 'OSU William Oxley Thompson Memorial Library Stacks', author: 'Ibagli', license: 'Public domain' },
      ]}
    />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.1.3 · Mở rộng tầng dữ liệu: đọc nhiều và ghi nhiều khác nhau thế nào',
  createdAt: '2026-12-04T06:19:13.057Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1
  'Mở bài bằng câu hỏi trung tâm. Ở bài trước ta thêm bớt server ứng dụng rất dễ; hôm nay là tầng dữ liệu, nơi các bản sao phải giống nhau, nên khó hơn nhiều.',
  // 2
  'Con số giả định: ngày thường 5.000 đọc và 300 ghi mỗi giây, tức khoảng 53% sức một máy. Sau quảng cáo là 24.000 đọc và 1.500 ghi, tổng 25.500, gấp hơn hai lần rưỡi. Nhắc: đây là số thao tác database mỗi giây của một lát cắt riêng, đừng quy đổi từ 3.000 request mỗi giây ở bài 01.',
  // 3
  'Đội thêm 4 server ứng dụng và không khá hơn, thậm chí tệ hơn, vì cả bốn chỉ gửi thêm việc đến cùng một database. Để học viên nhìn xung đỏ dồn vào một điểm.',
  // 4
  'Hai cách ai cũng nghĩ tới. Cách một: mua database to hơn, chạy ngay nhưng có trần và vẫn là một điểm lỗi, hợp lý như bước đầu chứ không phải lời giải cuối. Cách hai: dựng thêm một database và chia tải ngẫu nhiên, không sao chép gì. Hỏng tính đúng đắn, không phải tốc độ.',
  // 5
  'Khách đặt đơn ở máy A, lần sau trang đơn của tôi hỏi máy B và báo trống. Nói thêm: có kiến trúc cho nhiều máy cùng nhận ghi và đồng bộ với nhau, nhưng phải xử lý xung đột, đó là chuyện của module database-scaling. Câu hỏi thật: làm sao có nhiều bản sao mà dữ liệu vẫn giống nhau, và bản sao giúp phần nào của tải.',
  // 6
  'Phép ví dụ một quán có cuốn sổ gốc. Photo thực đơn thành nhiều bản phát cho các bàn: càng nhiều bản, càng nhiều người xem cùng lúc. Nhưng mỗi lần đổi giá, mọi bản photo phải sửa lại. Photo thêm giúp người đọc, không giúp người sửa.',
  // 7
  'Chỗ phép ví dụ sai: máy photo cho bản sao ngay lập tức, còn replica thật nhận thay đổi trễ một chút nên có lúc còn cũ. Và chia nhóm khách cho các quầy trong ví dụ là hiển nhiên, với dữ liệu thật chọn cách chia là quyết định khó nhất.',
  // 8
  'Bản đồ ba loại công cụ A, B, C. A: tối ưu và máy to hơn, giải cả đọc lẫn ghi ở mức một máy, giá là chi phí. B: replica, giải đọc, không giải ghi và dung lượng dữ liệu, giá là máy thêm và lag. C: shard, giải ghi và dung lượng, giá là phức tạp, hot shard, key khó đổi. Nếu đọc chiếm trên 90% tải thì cache hoặc replica thường đến trước.',
  // 9
  'Mở chương một: đọc. Ảnh nhiều tầng kệ giống hệt nhau: nhân bản.',
  // 10
  'Nét liền là lưu lượng của ứng dụng: ghi chỉ đi đến primary, đọc chia cho cả ba node. Nét đứt là việc nội bộ: primary gửi mọi thay đổi cho replica. Primary là node nhận ghi và giữ bản gốc, replica giữ bản sao và chỉ nhận đọc.',
  // 11
  'Điểm đi ngược trực giác: một đơn mới vào primary rồi cùng thay đổi đó được áp dụng lên từng replica. Với 3 node, một đơn thành 3 việc ghi. Ghi không được chia nhỏ, nó được nhân lên.',
  // 12
  'Mỗi node đều phải làm đủ W lượt ghi mỗi giây, bất kể có bao nhiêu node. Phần sức còn lại cho đọc luôn là C trừ W. Cột trái W bằng 1.500: còn 8.500 để đọc. Cột phải W bằng 9.000: chỉ còn 1.000. Giả định đơn giản hoá: một đọc, một ghi và một lần làm lại đều tính là một thao tác.',
  // 13
  'Dung lượng đọc tối đa bằng n nhân C trừ W. Hàng W bằng 1.500: với 2 node chỉ được 17.000, thiếu; với 3 node được 25.500, đủ cho 24.000. Quan sát: W tăng thì đường dẹt dần; ở W bằng 9.000 thêm node gần như vô nghĩa. Dung lượng ghi cả hệ luôn chỉ bằng C.',
  // 14
  'Cho học viên tự nghĩ trước khi bấm. Đáp án: gần như không đổi, vì replica không nhận ghi mà chỉ sao chép lại; vấn đề là ghi.',
  // 15
  'Cho học viên tính trước khi bấm. Người nhầm "tải đọc chia C" sẽ ra 4 node, vì quên mỗi node phải dành 3.000 để làm lại việc ghi.',
  // 16
  'Replication lag: với sao chép bất đồng bộ, replica nhận thay đổi sau khi primary ghi xong. Đơn 901 được lưu đúng, nhưng trang đơn của tôi đọc từ replica trước khi thay đổi tới nơi. Đơn không mất. Lag 200 ms là giả định.',
  // 17
  'Vì sao không chờ replica rồi mới báo đã lưu? Làm được, nhưng mỗi lần ghi phải chờ replica đồng bộ chậm nhất, và một replica đồng bộ sập có thể làm ghi kẹt. Thường chỉ vài replica được đồng bộ, replica khác vẫn có thể lag. Các mức đồng bộ ở giữa thuộc module database-scaling.',
  // 18
  'Lag nối với bảng dung lượng. Ví dụ 3 node sau quảng cáo: mỗi node gánh 8.000 đọc cộng 1.500 ghi, 95% sức, nên chỉ cần tăng nhẹ là lag dâng. Giống hàng đợi ở bài hai.',
  // 19
  'Read-your-writes, mức ý tưởng: dữ liệu người dùng vừa tự ghi thì đọc từ primary vài giây; thực đơn hơi cũ cũng được thì đọc replica; theo dõi lag như một chỉ số. Chi tiết ở module database-scaling.',
  // 20
  'Đáp án: nghi replication lag; kiểm tra bằng cách đọc cùng đơn trực tiếp từ primary. Đừng kết luận mất đơn khi chưa so primary với replica.',
  // 21
  'Mở chương hai: ghi. Ảnh tủ thẻ nhiều ngăn kéo: mỗi ngăn một phần dữ liệu.',
  // 22
  'Khi ghi quá tải, replica không cứu được, nhưng đừng vội chia database. Thang này xếp từ rẻ đến đắt: bớt việc ghi (bỏ index thừa, gom giao dịch, gộp bộ đếm, nhớ rằng số đang gộp mất nếu process chết); làm phẳng đỉnh bằng hàng đợi; máy to hơn, nhanh nhất nhưng chỉ mua thời gian; cuối cùng mới shard. Nếu đang cháy thì nâng máy trước. Thứ tự là kinh nghiệm, không cứng.',
  // 23
  'Shard giải đúng điều replica không làm được: mỗi shard là một nhóm riêng giữ một phần dữ liệu, nên mỗi lần ghi chỉ làm việc ở một shard. Router nhìn shard key của yêu cầu rồi gửi tới đúng một shard. Chia đều thì sức ghi tăng theo số shard.',
  // 24
  'Chia đều phụ thuộc hoàn toàn vào shard key. Giả định cực đoan: tổng ghi 12.000 mỗi giây, 4 shard, một quán chiếm 50% số đơn. Key A là user_id băm: tải rải đều, mỗi shard 3.000. Key B là restaurant_id băm: shard có quán hot nhận 7.500, ba shard kia 1.500. Băm: biến key thành số rồi lấy phần dư khi chia cho số shard.',
  // 25
  'Shard có quán hot nhận 62,5% tổng tải ghi. Nó đầy khi W nhân 0,625 bằng 10.000, tức W bằng 16.000. Dù có 4 shard chứa được 40.000 về lý thuyết, hệ chỉ chịu được 40% vì shard đông nhất quyết định sức chứa thực. Hỏi thêm: ở W 16.000, Key A mỗi shard 4.000, Key B shard hot đầy 10.000 còn ba shard kia 2.000. Giảm hot shard: key ghép hoặc tách riêng quán hot.',
  // 26
  'Cái giá của key A: câu hỏi đơn mới nhất của quán X phải hỏi cả 4 shard rồi ghép kết quả, và chậm theo shard chậm nhất. Tuỳ chọn: nếu mỗi shard chậm trong 1% số lần thì hỏi 4 shard chậm khoảng 3,94% số lần, 10 shard khoảng 9,6%.',
  // 27
  'Đáp án: mọi đơn mới của hôm nay thuộc cùng một shard nên toàn bộ ghi dồn vào một hot shard. Chia theo khoảng, range, tiện cho truy vấn theo dải nhưng dễ dồn tải vào dải đang nóng, ví dụ ngày hôm nay.',
  // 28
  'Replica đổi tiền và độ tươi lấy sức đọc. Shard đổi sự đơn giản lấy sức ghi: mất khả năng hỏi tất cả rẻ, mất giao dịch đơn giản trên nhiều shard, key khó sửa; đổi số shard từ 4 lên 5 với cách băm lấy phần dư làm 80% khoá chuyển shard. Bước nào dừng lại được thì nên dừng.',
  // 29
  'Mất một replica: với n bằng 3, còn 17.000 thấp hơn 24.000 nên node còn lại quá tải, có thể dây chuyền; dự phòng thêm một node. Mất primary: ghi dừng đến khi failover, thay đổi cuối chưa tới replica có thể mất. Mất một shard: khoảng một phần tư khách không đặt được đơn. Lag tăng vọt: replica phục vụ dữ liệu ngày càng cũ.',
  // 30
  'Bốn hiểu lầm, mỗi cái đều dễ tin vì một lý do: replica chia tải nên tưởng nhanh nói chung; tên là bản sao nên tưởng giống hệt; các hệ lớn đều shard nên tưởng là chuẩn; số hàng mỗi shard bằng nhau nên tưởng tải bằng nhau.',
  // 31
  'Cho học viên chọn bước đầu cho từng tình huống trước khi bấm. (a) đọc chiếm trên 90% tải thì replica hoặc cache; (b) gộp bộ đếm rồi ghi theo lô; (c) shard, và dành nhiều công cho việc chọn shard key.',
  // 32
  'Ba ý chốt. Bài sau, bottlenecks, dạy cách biết nút cổ chai nằm ở đâu để chọn đúng bước. Ảnh trong bài có ghi công ở dòng cuối trang.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, CP1, CP2, P16, P17, P18, P19, CP3,
  P21, P22, P23, P24, P25, P26, CP4, P28, P29, P30, CP5, P32,
] satisfies Page[];
