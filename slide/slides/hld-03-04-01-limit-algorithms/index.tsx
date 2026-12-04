// lesson: hld/scale-and-performance/rate-limiting/limit-algorithms
// code: HLD 3.4.1
// source: content/10-hld/03-scale-and-performance/04-rate-limiting/01-limit-algorithms/content.md
// content-sha: 907006523259
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng từ content.md.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Bullet,
  Chip,
  Columns,
  Compare,
  Diagram,
  Em,
  Fact,
  Fit,
  Glass,
  Grid,
  IconCard,
  Label,
  Lede,
  Myth,
  Num,
  Point,
  QA,
  Reveal,
  SceneFunnel,
  StackedBars,
  Stat,
  Table,
  Text,
  Timeline,
  Toast,
  type Tone,
  cv,
  defineStage,
  kitCoverTransition,
  kitTransition,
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

const FOOT = { code: 'HLD 3.4.1', module: 'Rate Limiting & Traffic Management' };
const QUESTION =
  'Làm sao đếm và giới hạn số request theo thời gian — và mỗi thuật toán (token bucket, leaky bucket, fixed window, sliding window log, sliding window counter) đổi lấy điều gì về độ chính xác, khả năng chịu burst và bộ nhớ?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ trợ giúp riêng của deck */

const MONO = "'JetBrains Mono', monospace";
const C = {
  accent: 'var(--k-accent)',
  ok: 'var(--k-ok)',
};
const ok = (s: ReactNode) => <b style={{ color: 'var(--k-ok)' }}>{s}</b>;
const bad = (s: ReactNode) => <b style={{ color: 'var(--k-bad)' }}>{s}</b>;
const warn = (s: ReactNode) => <b style={{ color: 'var(--k-warn)' }}>{s}</b>;
const CLOCK: Record<number, string> = { 0: '12:00:00', 15: '12:00:15', 30: '12:00:30', 60: '12:01:00', 75: '12:01:15', 90: '12:01:30', 120: '12:02:00' };
const clock = (t: number) => CLOCK[t] ?? '';

/* --- Token bucket: số token theo thời gian (ví dụ ex-token-trace: B = 5, r = 1/s) --- */
const TOKEN_LINE: [number, number][] = [
  [0, 5],
  [0, 0],
  [0.5, 0.5],
  [1, 1],
  [1, 0],
  [4, 3],
  [4, 2],
  [7, 5],
  [14, 5],
  [14, 4],
];
// Request: thời điểm, qua (true) / từ chối (false). 6 request lúc t = 0 chồng thành một cột (neo đáy làn).
const TOKEN_REQ: { t: number; stack: number; pass: boolean }[] = [
  ...[0, 1, 2, 3, 4].map((stack) => ({ t: 0, stack, pass: true })),
  { t: 0, stack: 5, pass: false },
  { t: 0.5, stack: 0, pass: false },
  { t: 1, stack: 0, pass: true },
  { t: 4, stack: 0, pass: true },
  { t: 14, stack: 0, pass: true },
];

function TokenChart() {
  return (
    <Timeline
      tmin={-0.4}
      tmax={14.5}
      ticks={[0, 1, 4, 7, 10, 14]}
      tfmt={(t) => `${t} s`}
      right={230}
      brackets={[{ from: 4, to: 14, label: 'im lặng 10 s: min(5, 12) = 5', tone: 'warn' }]}
      lanes={[
        {
          title: 'số token · nạp r = 1 token/s',
          keepCase: true,
          tone: 'accent',
          max: 6,
          yticks: [0, 1, 2, 3, 4, 5],
          axis: true,
          spans: [{ from: 0, to: 1, label: 'xô đầy: 5 qua, 1 từ chối', tone: 'plain' }],
          levels: [
            { value: 5, label: 'B = 5', tone: 'warn' },
            { value: 1, label: 'cần ≥ 1', tone: 'plain' },
          ],
          line: {
            pts: TOKEN_LINE,
            tone: 'accent',
            points: [
              [0, 5],
              [0.5, 0.5],
              [1, 1],
              [4, 3],
              [14, 5],
            ],
          },
        },
        {
          name: 'req',
          h: 190,
          axis: false,
          dotAlign: 'bottom',
          dots: TOKEN_REQ.map(({ t, stack, pass }) => ({ t, stack, tone: (pass ? 'ok' : 'bad') as Tone })),
          legend: [
            { tone: 'ok', label: 'qua' },
            { tone: 'bad', label: 'từ chối' },
          ],
        },
      ]}
    />
  );
}

/* --- Fixed window: 200 request quanh ranh giới 12:01:00 (hai cột đặt lệch ra cho dễ nhìn) --- */
function FixedBoundary() {
  return (
    <Timeline
      tmax={120}
      ticks={[0, 30, 60, 90, 120]}
      tfmt={clock}
      gutter={80}
      right={80}
      brackets={[{ from: 55.5, to: 64.5, label: '200 request trong chưa đầy 2 giây', tone: 'bad' }]}
      lanes={[
        {
          max: 100,
          axis: false,
          bars: [
            { t: 56.5, value: 100, tone: 'warn', w: 44, label: '+100' },
            { t: 63.5, value: 100, tone: 'warn', w: 44, label: '+100' },
          ],
        },
        {
          h: 116,
          axis: true,
          spans: [
            { from: 0, to: 60, label: 'Cửa sổ 1 · đếm 100 ≤ 100', sub: '+100 lúc 12:00:59' },
            { from: 60, to: 120, label: 'Cửa sổ 2 · về 0 → 100 ≤ 100', sub: '+100 lúc 12:01:00' },
          ],
        },
        {
          h: 70,
          axis: false,
          spans: [{ from: 30, to: 90, label: 'khoảng 60 s bất kỳ qua ranh giới: tới 200', tone: 'bad', look: 'dashed' }],
        },
      ]}
    />
  );
}

/* --- Sliding window log: khung 60 giây gần nhất, mốc cũ bị xoá (thời gian minh hoạ, giây) --- */
const LOG_OLD = [12.7, 20.7, 28, 34.7];
const LOG_IN = [44, 50, 54.7, 63.3, 70.7, 76, 84.7, 92];

function SlidingLog() {
  return (
    <Timeline
      tmin={5}
      tmax={105}
      ticks={[]}
      gutter={60}
      right={60}
      marks={[{ t: 100, label: 'bây giờ', tone: 'ok' }]}
      brackets={[
        { from: 9, to: 38, label: 'cũ hơn 60 s → xoá', tone: 'bad' },
        { from: 40, to: 100, label: '60 giây gần nhất: đếm các mốc này', tone: 'accent' },
      ]}
      lanes={[
        {
          axis: false,
          spans: [{ from: 40, to: 100, look: 'band', tone: 'accent' }],
          dots: [...LOG_OLD.map((t) => ({ t, tick: true, cross: true })), ...LOG_IN.map((t) => ({ t, tick: true, tone: 'accent' as Tone }))],
        },
      ]}
    />
  );
}

/* --- Sliding window counter: 84 × 0,75 + 36 = 99 lúc 12:01:15 --- */
function SlidingCounter() {
  return (
    <Timeline
      tmax={120}
      ticks={[0, 15, 60, 75, 120]}
      tfmt={clock}
      gutter={80}
      right={80}
      marks={[{ t: 75, label: 'bây giờ · f = 15/60 = 0,25', tone: 'ok' }]}
      brackets={[{ from: 15, to: 75, label: '60 giây gần nhất', tone: 'accent' }]}
      lanes={[
        {
          h: 96,
          axis: false,
          spans: [
            { from: 0, to: 60, label: 'cửa sổ trước: 84', look: 'ghost' },
            { from: 60, to: 120, label: 'cửa sổ hiện tại: 36', look: 'ghost' },
          ],
        },
        {
          spans: [
            { from: 0, to: 15, label: '25%', look: 'ghost' },
            { from: 15, to: 60, label: '84 × 0,75 = 63', sub: '75% cửa sổ trước còn trong khung', tone: 'accent' },
            { from: 60, to: 75, label: '36', sub: 'tới giờ', tone: 'ok' },
            { from: 75, to: 120, label: 'chưa tới', look: 'dashed', tone: 'dim' },
          ],
        },
      ]}
    />
  );
}

/* --- B + r × T: 6 ô token --- */
function TokenBlocks() {
  const cell = (tone: string, glow: string, i: number) => (
    <div
      key={i}
      className="k-popin"
      style={cv({
        width: 132,
        height: 132,
        borderRadius: 26,
        border: `2px solid ${tone}`,
        background: `color-mix(in oklab, ${tone} 22%, transparent)`,
        boxShadow: `0 0 34px -10px ${glow}`,
        '--d': `${300 + i * 120}ms`,
      })}
    />
  );
  return (
    <div style={{ display: 'flex', gap: 56, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ display: 'flex', gap: 20 }}>{[0, 1, 2, 3, 4].map((i) => cell(C.accent, 'rgba(143,168,255,.8)', i))}</div>
        <Label style={{ color: 'var(--k-accent)' }}>B = 5 · qua ngay lúc t = 0</Label>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 80, color: 'var(--k-muted)', lineHeight: '132px' }}>+</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ display: 'flex', gap: 20 }}>{cell(C.ok, 'rgba(127,227,181,.8)', 5)}</div>
        <Label style={{ color: 'var(--k-ok)' }}>r × T = 1 × 1</Label>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 1. mở bài */

const P1: Page = () => (
  <Cover_
    title={
      <>
        <Em>Xô</Em> và <Em>cửa sổ</Em>
      </>
    }
  />
);
P1.transition = kitCoverTransition;

function Cover_({ title }: { title: ReactNode }) {
  return <Page_.Cover index="3.4.1" kicker="Rate limiting · Bài 01" title={title} question={QUESTION} scene={<SceneFunnel width={1000} />} />;
}

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống"
    glow="tr"
    title={
      <>
        Một khách lỗi, <Em>mọi khách</Em> cùng timeout
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, alignItems: 'start' }}>
      <Stat value={1000} unit="req/s" label="tải bình thường của API tìm kiếm (giả định)" delay={200} labelW={640} size={200} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={2000} unit="req/s" label="một khách chạy script lỗi, vòng lặp liên tục" tone="bad" delay={450} labelW={640} size={200} />
      </div>
    </div>
    <Reveal delay={1000} style={{ marginTop: 72 }}>
      <Toast icon="clock" tone="warn" title="Các khách còn lại: timeout" sub="không ai làm gì sai, ngoài một script" delay={1000} />
    </Reveal>
  </Page_>
);

const P3: Page = () => (
  <Page_
    eyebrow="Tình huống"
    glow="bl"
    title={
      <>
        Quy tắc “đúng” mà vẫn <Em>lọt gấp đôi</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1040px 1fr', gap: 80, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Toast icon="shield" tone="accent" title="Tối đa 100 request/phút mỗi khách" sub="đếm theo phút đồng hồ, sang phút mới thì xoá" delay={250} />
        <Toast icon="check" tone="ok" title="Script lỗi bị chặn" sub="mọi người thở phào" delay={600} />
        <Toast icon="alert" tone="bad" title="Bộ đếm chưa bao giờ vượt 100" sub="nhưng log nói khác" delay={950} />
      </div>
      <div>
        <Stat value={200} unit="request" label="trong chưa đầy 2 giây, đúng lúc chuyển phút" tone="bad" size={180} delay={1200} labelW={520} />
      </div>
    </div>
  </Page_>
);

const P4: Page = () => (
  <Page_
    eyebrow="Vấn đề"
    glow="tl"
    title={
      <>
        Bốn cách ngây thơ, <Em>bốn kiểu hỏng</Em>
      </>
    }
  >
    <Grid cols={4} gap={28}>
      <IconCard icon="globe" tone="bad" title="Không giới hạn" body="Quá lỏng: một khách ngốn hết năng lực của mọi người." delay={200} minHeight={420} />
      <IconCard icon="clock" tone="warn" title="Đếm theo phút" body="Không chính xác ở biên: lọt tới gấp đôi khi chuyển phút." delay={400} minHeight={420} />
      <IconCard icon="file" tone="warn" title="Lưu mọi mốc" body="Quá đắt: mỗi khách giữ tới 100 mốc thời gian." delay={600} minHeight={420} />
      <IconCard icon="timer" tone="bad" title="Ép 1 req / 0,6 s" body="Quá cứng: tải trang gọi 10 API, bị từ chối 9 lần." delay={800} minHeight={420} />
    </Grid>
    <Reveal delay={1250} style={{ marginTop: 44 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Cần cách đếm <Em>đủ chính xác</Em>, cho <Em>burst hợp lý</Em>, và <Em>rẻ</Em>.
      </Lede>
    </Reveal>
  </Page_>
);

const P5: Page = () => (
  <Page_
    eyebrow="Phép ví dụ"
    glow="br"
    title={
      <>
        Hộp vé ở cổng: nhóm 5 người vào được, <Em>lâu dài</Em> 1 người/giây
      </>
    }
    titleSize="sm"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1080px 1fr', gap: 50, alignItems: 'center' }}>
      <Diagram
        width={1000}
        height={520}
        scale={1.08}
        nodes={[
          { id: 's', x: 500, y: 80, w: 330, h: 120, label: 'Nhân viên', sub: '+1 vé mỗi giây', icon: 'user', size: 'sm' },
          { id: 'k', x: 130, y: 330, w: 220, h: 130, label: 'Khách', sub: 'lấy 1 vé', icon: 'users', size: 'sm' },
          { id: 'b', x: 500, y: 330, w: 300, h: 160, label: 'Hộp vé', sub: 'tối đa 5 vé', icon: 'layers', tone: 'accent', size: 'md', breathe: true },
          { id: 'g', x: 870, y: 330, w: 220, h: 130, label: 'Vào cổng', icon: 'check', tone: 'ok', size: 'sm' },
        ]}
        edges={[
          { from: 's', to: 'b', tone: 'accent', dur: 3 },
          { from: 'k', to: 'b', dur: 2.6 },
          { from: 'b', to: 'g', tone: 'ok', dur: 2.6, delay: -1.3 },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Fact tag="Chỗ sai 1" tone="warn" size={34} delay={700}>
          Không có ai bỏ vé: số vé được tính “lười” mỗi khi có request.
        </Fact>
        <Fact tag="Chỗ sai 2" tone="warn" size={34} delay={1000}>
          Cổng có một người đếm; API thường chạy trên nhiều server.
        </Fact>
      </div>
    </div>
  </Page_>
);

const P6: Page = () => (
  <Page_
    eyebrow="Khái niệm"
    glow="c"
    title={
      <>
        Rate limiter là một <Em>hàm cho qua</Em>
      </>
    }
    titleSize="sm"
  >
    <Reveal delay={200}>
      <Glass style={{ padding: '40px 56px' }}>
        <div style={{ fontFamily: MONO, fontSize: 60, color: 'var(--k-text)', letterSpacing: '-.01em' }}>
          cho_qua(<span style={{ color: 'var(--k-accent)' }}>key</span>, <span style={{ color: 'var(--k-accent)' }}>bây_giờ</span>) →{' '}
          <span style={{ color: 'var(--k-ok)' }}>có</span> / <span style={{ color: 'var(--k-bad)' }}>không</span>
        </div>
      </Glass>
    </Reveal>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 40 }}>
      <IconCard icon="database" tone="accent" title="Giữ trạng thái gì?" body="Mỗi key một ít trạng thái: token, hàng đợi, bộ đếm hay mốc thời gian." delay={600} />
      <IconCard icon="clock" tone="accent" title="Cập nhật theo thời gian ra sao?" body="Năm thuật toán khác nhau ở đúng hai điều này." delay={850} />
    </div>
    <Reveal delay={1200} style={{ marginTop: 40, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip>key: user id · API key · IP</Chip>
      <Chip tone="warn">burst: cụm dồn dập</Chip>
      <Chip tone="ok">window: khoảng thời gian đếm</Chip>
    </Reveal>
  </Page_>
);

const P7: Page = () => (
  <Page_
    eyebrow="Bản đồ"
    glow="tl"
    title={
      <>
        Năm thuật toán, <Em>hai họ</Em>: xô và cửa sổ
      </>
    }
    fill
  >
    <Table
      head={['Họ', 'Thuật toán', 'Câu hỏi nó trả lời', 'Trạng thái mỗi key']}
      widths={['12%', '27%', '37%', '24%']}
      size={32}
      rows={[
        [<span style={{ color: 'var(--k-accent)' }}>Xô</span>, 'Token Bucket', 'Còn bao nhiêu quota tích sẵn?', '2 số'],
        ['', 'Leaky Bucket', 'Hàng đợi đang chứa bao nhiêu?', 'hàng đợi ≤ B'],
        [<span style={{ color: 'var(--k-ok)' }}>Cửa sổ</span>, 'Fixed Window Counter', 'Cửa sổ cố định này có mấy request?', '1 bộ đếm'],
        ['', 'Sliding Window Log', '60 s gần nhất có mấy request? (chính xác)', '≤ limit mốc'],
        ['', 'Sliding Window Counter', '60 s gần nhất có khoảng mấy? (xấp xỉ)', '2 bộ đếm'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 2. họ xô */

const P8: Page = () => (
  <Page_
    eyebrow="Token Bucket · hình"
    glow="c"
    title={
      <>
        Mỗi request <Em>lấy một token</Em>; hết token thì từ chối
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <Diagram
        width={1400}
        height={460}
        nodes={[
          { id: 'r', x: 190, y: 110, w: 300, h: 130, label: 'Vòi', sub: '+r token mỗi giây', icon: 'plus', size: 'sm', tone: 'accent' },
          { id: 'q', x: 190, y: 350, w: 300, h: 130, label: 'Request đến', icon: 'users', size: 'sm' },
          { id: 'b', x: 700, y: 230, w: 300, h: 170, label: 'Xô token', sub: 'tối đa B', icon: 'layers', size: 'md', tone: 'accent', breathe: true },
          { id: 'p', x: 1210, y: 110, w: 260, h: 130, label: 'Cho qua', icon: 'check', size: 'sm', tone: 'ok' },
          { id: 'x', x: 1210, y: 350, w: 260, h: 130, label: 'Từ chối', icon: 'cross', size: 'sm', tone: 'bad' },
        ]}
        edges={[
          { from: 'r', to: 'b', tone: 'accent', dur: 3.2 },
          { from: 'q', to: 'b', dur: 2.6, delay: -1 },
          { from: 'b', to: 'p', tone: 'ok', label: 'còn ≥ 1: lấy 1', dur: 2.6, delay: -0.5 },
          { from: 'b', to: 'x', tone: 'bad', label: 'hết token', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">xô đầy: burst tới B</Chip>
      <Chip tone="ok">dài hạn: r request/giây</Chip>
    </Reveal>
  </Page_>
);

const P9: Page = () => (
  <Page_
    eyebrow="Token Bucket · tính lười"
    glow="tr"
    title={
      <>
        Không ai bỏ token: xô được <Em>tính lười</Em>
      </>
    }
    titleSize="sm"
  >
    <Reveal delay={200}>
      <Glass style={{ padding: '48px 56px' }}>
        <div style={{ fontFamily: MONO, fontSize: 42, color: 'var(--k-text)', lineHeight: 1.4, whiteSpace: 'nowrap' }}>
          token = <span style={{ color: 'var(--k-warn)' }}>min</span>(<span style={{ color: 'var(--k-warn)' }}>B</span>, token_cũ +{' '}
          <span style={{ color: 'var(--k-accent)' }}>(bây_giờ − lần_cập_nhật_trước)</span> × <span style={{ color: 'var(--k-ok)' }}>r</span>)
        </div>
      </Glass>
    </Reveal>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 28, marginTop: 40 }}>
      <IconCard icon="layers" tone="accent" title="token" body="Số token hiện có." delay={600} />
      <IconCard icon="clock" tone="accent" title="lần_cập_nhật_trước" body="Mốc lần tính gần nhất." delay={800} />
      <IconCard icon="check" tone="ok" title="Không tiến trình nền" body={<>Chỉ <b>hai số</b> mỗi key.</>} delay={1000} />
    </div>
    <Reveal delay={1300} style={{ marginTop: 40 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Request bị từ chối <b>vẫn cập nhật</b> cả hai số, nên lần tính sau luôn dựa vào mốc gần nhất.
      </Lede>
    </Reveal>
  </Page_>
);

const P10: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay · giả định B = 5, r = 1/s"
    glow="bl"
    title={
      <>
        Chạy tay: mỗi dòng <Em>nạp trước</Em>, rồi mới quyết định
      </>
    }
    titleSize="sm"
    fill
  >
    <Table
      head={['Thời điểm', 'Request', 'Token sau khi nạp', 'Kết quả', 'Còn']}
      widths={['14%', '15%', '43%', '19%', '9%']}
      size={32}
      hi={4}
      rows={[
        ['t = 0', '6 cùng lúc', '5 (xô đầy)', <>5 qua, {bad('1 từ chối')}</>, '0'],
        ['t = 0,5 s', '1', <Num>0 + 0,5 × 1 = 0,5</Num>, <>{bad('từ chối')} (0,5 &lt; 1)</>, '0,5'],
        ['t = 1,0 s', '1', <Num>0,5 + 0,5 × 1 = 1,0</Num>, ok('qua'), '0'],
        ['t = 4,0 s', '1', <Num>0 + 3 × 1 = 3</Num>, ok('qua'), '2'],
        ['t = 14,0 s', '1', <span style={{ whiteSpace: 'nowrap' }}><Num>min(5, 2 + 10 × 1) = 5</Num> {'\u00a0'}{warn('≠ 12')}</span>, ok('qua'), '4'],
      ]}
    />
  </Page_>
);

const P11: Page = () => (
  <Page_
    eyebrow="Mô phỏng · cùng ví dụ"
    glow="c"
    title={
      <>
        Xô nạp đều tới B rồi <Em>dừng</Em>: không tích vô hạn
      </>
    }
    titleSize="sm"
    fill
  >
    <TokenChart />
  </Page_>
);

const P12: Page = () => (
  <Page_
    eyebrow="Token Bucket · công thức"
    glow="tl"
    title={
      <>
        Tối đa trong T giây là <Em>B + r × T</Em>, không phải r × T
      </>
    }
    titleSize="sm"
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 80, alignItems: 'center' }}>
      <TokenBlocks />
      <Stat value={6} unit="request" label="trong 1 giây đầu = 5 + 1 × 1" tone="ok" size={190} delay={1000} labelW={440} />
    </div>
    <Reveal delay={1400} style={{ marginTop: 64 }}>
      <Lede style={{ maxWidth: 1680 }}>
        r là tốc độ <b>trung bình dài hạn</b>; xô đầy cho thêm B request ngay lập tức.
      </Lede>
    </Reveal>
  </Page_>
);

const P13: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" titleSize="sm" title={<>B = 10, r = 2/s: <Em>5 giây</Em> qua được bao nhiêu?</>}>
    <QA
      q="Token bucket B = 10, r = 2 token/giây, xô đầy lúc bắt đầu. Client gửi nhanh hết mức liên tục trong 5 giây đầu (tính cả request đúng t = 5 s). Tối đa bao nhiêu request qua? Sau khi xô cạn, tốc độ bền vững là bao nhiêu?"
      a={
        <>
          <Num>B + r × T = 10 + 2 × 5 = </Num>
          {ok('20 request')}: 10 qua ngay, rồi mỗi giây thêm 2. Tốc độ bền vững {ok('2 request/giây')} (= r). Nhầm thường gặp: chỉ tính r × T = 10, quên xô đầy ban đầu.
        </>
      }
    />
  </Page_>
);

const P14: Page = () => (
  <Page_
    eyebrow="Leaky Bucket · hình"
    glow="br"
    title={
      <>
        Burst <Em>xếp hàng</Em>, đầu ra rỉ đều r mỗi giây
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <Diagram
        width={1400}
        height={460}
        nodes={[
          { id: 'q', x: 190, y: 230, w: 300, h: 150, label: 'Request đến', sub: 'dồn dập', icon: 'users', size: 'sm' },
          { id: 'b', x: 700, y: 230, w: 300, h: 170, label: 'Hàng đợi', sub: 'chứa tối đa B', icon: 'queue', size: 'md', tone: 'accent', breathe: true },
          { id: 's', x: 1210, y: 110, w: 280, h: 130, label: 'Xử lý đều đặn', icon: 'worker', size: 'sm', tone: 'ok' },
          { id: 'x', x: 1210, y: 350, w: 280, h: 130, label: 'Bỏ request', icon: 'cross', size: 'sm', tone: 'bad' },
        ]}
        edges={[
          { from: 'q', to: 'b', dur: 2.2 },
          { from: 'b', to: 's', tone: 'ok', label: '1 mỗi 1/r giây', dur: 4.2, delay: -1 },
          { from: 'b', to: 'x', tone: 'bad', label: 'hàng đợi đầy', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="ok">phía sau không bao giờ thấy burst</Chip>
      <Chip tone="warn">cái giá: request phải chờ</Chip>
    </Reveal>
  </Page_>
);

const P15: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay · giả định B = 5, r = 1/s"
    glow="tl"
    title={
      <>
        8 request cùng lúc: 5 chờ tới <Em>5 giây</Em>, 3 bị bỏ
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <Bars
        labelW="auto"
        max={5.6}
        items={[
          { label: 'Request 1', value: 1, tone: 'ok', text: 'xử lý t = 1 s' },
          { label: 'Request 2', value: 2, tone: 'ok', text: 't = 2 s' },
          { label: 'Request 3', value: 3, tone: 'ok', text: 't = 3 s' },
          { label: 'Request 4', value: 4, tone: 'warn', text: 't = 4 s' },
          { label: 'Request 5', value: 5, tone: 'warn', text: 't = 5 s' },
          { label: 'Request 6 → 8', value: 0, tone: 'bad', text: 'bỏ · hàng đợi đầy' },
        ]}
        marks={[{ value: 3, label: 'client chỉ chờ 3 s?', tone: 'bad' }]}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 22 }}>
      <Text>
        Request 4, 5: client đã bỏ đi, hệ thống <b>vẫn mất công xử lý</b>.
      </Text>
    </Reveal>
  </Page_>
);

const P16: Page = () => (
  <Page_
    eyebrow="So sánh"
    glow="tr"
    title={
      <>
        Cùng tốc độ trung bình, <Em>khác ở burst</Em>
      </>
    }
  >
    <Fit>
      <Compare
        left={{
          label: 'Token Bucket',
          tone: 'accent',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
              <Bullet icon="bolt" tone="accent" size={42}>Burst tới B qua ngay</Bullet>
              <Bullet icon="check" tone="ok" size={42}>Không thêm độ trễ</Bullet>
              <Bullet icon="alert" tone="warn" size={42}>Phía sau vẫn thấy burst</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Leaky Bucket (hàng đợi)',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
              <Bullet icon="queue" tone="accent" size={42}>Burst xếp hàng chờ</Bullet>
              <Bullet icon="check" tone="ok" size={42}>Đầu ra đều r mỗi giây</Bullet>
              <Bullet icon="alert" tone="warn" size={42}>Trễ thêm tối đa B/r giây</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 26 }}>
      <Chip tone="dim" keepCase>
        bản “bộ đếm” của leaky bucket = token bucket đọc ngược: token = B − c
      </Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3. họ cửa sổ */

const P17: Page = () => (
  <Page_
    eyebrow="Fixed Window · hình"
    glow="bl"
    title={
      <>
        Mỗi cửa sổ đúng 100, <Em>ranh giới</Em> lọt 200
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 32 }}>
        <Num>cửa_sổ = floor(bây_giờ / 60)</Num> · <Num>đếm = INCR</Num> · cho qua nếu <Num>đếm ≤ 100</Num>
      </Text>
    </Reveal>
    <Fit>
      <FixedBoundary />
    </Fit>
  </Page_>
);

const P18: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" titleSize="sm" title={<>Client biết giờ chuyển cửa sổ: <Em>2 giây</Em> lọt bao nhiêu?</>}>
    <QA
      q="Fixed window, limit 60 request/phút. Client biết chính xác thời điểm chuyển cửa sổ. Tối đa bao nhiêu request nó gửi được trong 2 giây liền nhau mà không bị từ chối? Vì sao?"
      a={
        <>
          {bad('120 request')}: 60 ở giây cuối cửa sổ này (bộ đếm vừa chạm 60) và 60 ở giây đầu cửa sổ kế (bộ đếm vừa xoá), tức <b>2× limit</b>. Lý do: fixed window chỉ nhớ <b>cửa sổ hiện tại</b>.
        </>
      }
    />
  </Page_>
);

const P19: Page = () => (
  <Page_
    eyebrow="Sliding Window Log · hình"
    glow="tr"
    title={
      <>
        Nhớ <Em>từng mốc</Em>: không còn chỗ mù
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <SlidingLog />
    </Fit>
    <Reveal delay={1500} style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">đếm &lt; limit → thêm mốc, cho qua</Chip>
      <Chip tone="warn">giá: lưu tới limit mốc mỗi key</Chip>
    </Reveal>
  </Page_>
);

const P20: Page = () => (
  <Page_
    eyebrow="Ví dụ · giả định 1.000.000 key, limit 100/phút"
    glow="bl"
    title={
      <>
        Log tốn gấp <Em>100 lần</Em>: đúng bằng limit
      </>
    }
  >
    <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 56, alignItems: 'stretch' }}>
      <div style={{ width: 600, flex: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 44 }}>
        <Stat value={800} unit="MB" label="sliding log: 100 mốc mỗi key, xấu nhất" tone="bad" size={150} delay={200} labelW={600} />
        <div style={{ borderTop: '1px solid var(--k-line)', paddingTop: 40 }}>
          <Stat value={8} unit="MB" label="fixed window: 1 bộ đếm mỗi key" tone="ok" size={150} delay={400} labelW={600} />
        </div>
      </div>
      <Fit style={{ flex: '1 1 0' }}>
        <Columns
          width={1000}
          height={660}
          colW={220}
          max={860}
          items={[
            { label: 'SLIDING WINDOW LOG', value: 800, tone: 'bad', text: '≈ 800 MB' },
            { label: 'FIXED WINDOW', value: 8, tone: 'ok', text: '8 MB' },
          ]}
        />
      </Fit>
    </div>
    <Reveal delay={1300} style={{ marginTop: 22 }}>
      <Text>
        <Num>100 mốc × 1.000.000 key × 8 byte ≈ 800 MB</Num> · chưa tính chi phí cấu trúc
      </Text>
    </Reveal>
  </Page_>
);

const P21: Page = () => (
  <Page_
    eyebrow="Sliding Window Counter · hình"
    glow="c"
    title={
      <>
        Hai bộ đếm, cộng <Em>có trọng số</Em> = 99
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <SlidingCounter />
    </Fit>
    <Reveal delay={1500} style={{ marginTop: 10 }}>
      <Text style={{ fontSize: 34 }}>
        <Num>ước_lượng = đếm_trước × (1 − f) + đếm_hiện_tại</Num> · giả định request cửa sổ trước <b>phân bố đều</b>
      </Text>
    </Reveal>
  </Page_>
);

const P22: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay · limit 100"
    glow="tl"
    title={
      <>
        Cho qua khi <Em>ước lượng + 1 ≤ limit</Em>
      </>
    }
  >
    <Fit>
      <div style={{ width: '100%' }}>
        <StackedBars
          max={104}
          labelW={380}
          textW={400}
          barH={100}
          gap={84}
          delay={200}
          labelSize={36}
          showValues
          marks={[{ value: 100, label: 'limit 100' }]}
          rows={[
            { label: 'lúc 12:01:15', sub: 'ước lượng', segments: [{ value: 63, tone: 'accent' }, { value: 36, tone: 'ok' }], text: '63 + 36 = 99', textTone: 'plain' },
            { label: 'request tiếp', sub: 'bộ đếm → 37', segments: [{ value: 63, tone: 'accent' }, { value: 36, tone: 'ok' }, { value: 1, tone: 'ok' }], text: '99 + 1 = 100 · qua', textTone: 'ok' },
            { label: 'request sau', sub: 'cùng lúc', segments: [{ value: 63, tone: 'accent' }, { value: 37, tone: 'ok' }, { value: 1, tone: 'bad' }], text: '100 + 1 = 101 · từ chối', textTone: 'bad' },
          ]}
        />
      </div>
    </Fit>
    <Reveal delay={1200} style={{ marginTop: 22, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">63: phần của cửa sổ trước</Chip>
      <Chip tone="ok">36 → 37: bộ đếm hiện tại</Chip>
    </Reveal>
  </Page_>
);

const P23: Page = () => (
  <Page_
    eyebrow="Khi ước lượng sai"
    glow="br"
    title={
      <>
        84 request dồn vào 12:00:59: ước <Em>99</Em>, thật 120
      </>
    }
    titleSize="sm"
  >
    <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 56, alignItems: 'stretch' }}>
      <Fit style={{ flex: '1 1 0' }}>
        <Columns
          width={1040}
          height={640}
          colW={200}
          max={132}
          marks={[{ value: 100, label: 'limit 100', tone: 'warn' }]}
          items={[
            { label: 'ƯỚC LƯỢNG', sub: '63 + 36', value: 99, tone: 'warn', text: '99' },
            { label: 'THẬT', sub: '84 + 36', value: 120, tone: 'bad', text: '120' },
          ]}
        />
      </Fit>
      <div style={{ width: 560, flex: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 44 }}>
        <Stat value={21} unit="request" label="ước lượng thấp hơn số thật" tone="warn" size={150} delay={900} labelW={560} />
        <div style={{ borderTop: '1px solid var(--k-line)', paddingTop: 40 }}>
          <Stat value={20} unit="request" label="số thật vượt limit" tone="bad" size={150} delay={1100} labelW={560} />
        </div>
      </div>
    </div>
    <Reveal delay={1300} style={{ marginTop: 22 }}>
      <Text>
        Sai khi request cửa sổ trước <b>không</b> phân bố đều.
      </Text>
    </Reveal>
  </Page_>
);

const P24: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" titleSize="sm" title={<>40 request ập đến: bao nhiêu <Em>được qua</Em>?</>}>
    <QA
      q="Limit 100/phút, sliding window counter. Cửa sổ trước có 60 request. Đã trôi 40 giây của cửa sổ hiện tại, đã có 50 request. Ước lượng là bao nhiêu? Nếu 40 request nữa đến cùng lúc, bao nhiêu được qua?"
      a={
        <>
          f = 40/60 = 2/3, trọng số 1/3. Ước lượng <Num>60 × 1/3 + 50 = </Num>
          <b>70</b>. Request thứ k qua khi <Num>70 + (k − 1) + 1 ≤ 100</Num>, tức k ≤ 30: {ok('30 qua')}, {bad('10 từ chối')}. Bỏ trọng số (60 + 50 = 110) sẽ chặn oan cả những request nên qua.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 4. so sánh, chọn, hỏng */

const P25: Page = () => (
  <Page_
    eyebrow="So sánh năm thuật toán"
    glow="tl"
    title={
      <>
        Không thuật toán nào <Em>thắng mọi cột</Em>
      </>
    }
    fill
  >
    <Table
      head={['Thuật toán', 'Trạng thái', 'Burst', 'Chính xác', 'Trễ thêm', 'Bộ nhớ']}
      widths={['19%', '17%', '22%', '17%', '12%', '13%']}
      size={28}
      compact
      rows={[
        ['Token Bucket', '2 số', ok('tới B, có kiểm soát'), 'tốc độ dài hạn đúng', 'không', ok('rất nhỏ')],
        ['Leaky Bucket', 'hàng đợi ≤ B', 'không; chờ cho trơn', 'đầu ra đều', warn('≤ B/r giây'), 'nhỏ → vừa'],
        ['Fixed Window', '1 bộ đếm', bad('tới 2× ở ranh giới'), bad('thấp ở ranh giới'), 'không', ok('rất nhỏ')],
        ['Sliding Log', '≤ limit mốc', ok('không vượt limit'), ok('chính xác nhất'), 'không', bad('lớn, ∝ limit')],
        ['Sliding Counter', '2 bộ đếm', warn('xấp xỉ; dồn cuối: 120 / 100'), 'xấp xỉ', 'không', 'nhỏ'],
      ]}
    />
  </Page_>
);

const P26: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" titleSize="sm" title={<>200.000 key, limit 1.000/giờ: log tốn <Em>bao nhiêu</Em>?</>}>
    <QA
      q="Limit 1.000 request/giờ, 200.000 key đang hoạt động. Ước lượng bộ nhớ tối thiểu (8 byte mỗi giá trị) cho sliding window log trong trường hợp xấu nhất, và cho fixed window counter. Chênh nhau bao nhiêu lần?"
      a={
        <>
          Log: <Num>1.000 × 200.000 × 8 = </Num>
          {bad('≈ 1,6 GB')}. Fixed window: <Num>200.000 × 8 = </Num>
          {ok('≈ 1,6 MB')}. Chênh <b>1.000 lần</b>, đúng bằng limit: bộ nhớ log tỉ lệ với <Num>limit × số key</Num>.
        </>
      }
    />
  </Page_>
);

const P27: Page = () => (
  <Page_
    eyebrow="Quyết định"
    glow="tr"
    title={
      <>
        Hỏi <Em>theo thứ tự</Em>, dừng ở câu “có” đầu tiên
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <Table
        head={['#', 'Câu hỏi', 'Chọn']}
        widths={['6%', '62%', '32%']}
        size={31}
        compact
        hi={4}
        rows={[
          [<Num>1</Num>, 'Limit nhỏ, vượt dù ít cũng nguy hiểm? (đăng nhập sai, OTP)', <b>Sliding Window Log</b>],
          [<Num>2</Num>, 'Phía sau không chịu burst, client chờ được? (cổng SMS)', <b>Leaky Bucket (hàng đợi)</b>],
          [<Num>3</Num>, 'Rất nhiều key, không cần burst, cần rẻ, chấp nhận sai số?', <b>Sliding Window Counter</b>],
          [<Num>4</Num>, 'Quota thô theo giờ/ngày, chấp nhận 2× ở biên?', <b>Fixed Window Counter</b>],
          [<Num>5</Num>, 'Còn lại: API công khai cho phép burst hợp lý', <b style={{ color: 'var(--k-ok)' }}>Token Bucket (mặc định)</b>],
        ]}
      />
    </Fit>
  </Page_>
);

const P28: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao · Token Bucket"
    glow="br"
    title={
      <>
        B quá lớn: xô thành <Em>vòi xả</Em>
      </>
    }
    titleSize="sm"
  >
    <Fit>
      <Diagram
        width={1400}
        height={400}
        nodes={[
          { id: 'c', x: 160, y: 200, w: 260, h: 140, label: 'Client', sub: 'burst', icon: 'users', size: 'sm' },
          { id: 'b', x: 640, y: 200, w: 280, h: 170, label: 'Xô token', sub: 'B = 1.000', icon: 'layers', size: 'md', tone: 'warn' },
          { id: 's', x: 1250, y: 200, w: 280, h: 150, label: 'Backend', sub: 'quá tải', icon: 'server', size: 'sm', tone: 'bad', breathe: true },
        ]}
        edges={[
          { from: 'c', to: 'b', dur: 2.4 },
          { from: 'b', to: 's', tone: 'bad', label: '1.000 cùng lúc', dur: 1.4 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="ok">chọn B theo sức chịu burst của backend</Chip>
      <Chip tone="warn">đồng hồ nhảy lùi (NTP): kẹp Δt ≥ 0</Chip>
    </Reveal>
    <Reveal delay={1400} style={{ marginTop: 32 }}>
      <Lede style={{ maxWidth: 1680 }}>
        1.000 request ập xuống cùng lúc: <b>mất mục đích bảo vệ</b>.
      </Lede>
    </Reveal>
  </Page_>
);

const P29: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao · còn lại"
    glow="bl"
    title={
      <>
        Mỗi thuật toán có <Em>một kiểu hỏng</Em> riêng
      </>
    }
    titleSize="sm"
    fill
  >
    <Table
      head={['Thuật toán', 'Hỏng thế nào', 'Giảm thiểu']}
      widths={['22%', '44%', '34%']}
      size={30}
      rows={[
        ['Leaky Bucket', <>chờ B/r giây, {bad('quá hạn với client')}</>, 'giữ B nhỏ; bỏ request quá hạn'],
        ['Fixed Window', bad('2× limit ở ranh giới'), 'sang sliding counter'],
        ['Sliding Log', <>{bad('phình bộ nhớ')} khi bị tấn công bằng nhiều key</>, 'giới hạn log; dùng cho limit nhỏ'],
        ['Sliding Counter', <>dồn cuối cửa sổ: {warn('ước 99, thật 120')}</>, 'chấp nhận, hoặc log cho key nhạy cảm'],
      ]}
    />
    <Reveal delay={1100} style={{ marginTop: 18 }}>
      <Chip tone="warn">mọi ví dụ giả định một bộ đếm; nhiều server → bài limiter-in-practice</Chip>
    </Reveal>
  </Page_>
);

const P30: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" titleSize="sm" title={<>Ba kịch bản, <Em>ba thuật toán</Em></>}>
    <QA
      q="Chọn thuật toán và nêu điều chấp nhận đánh đổi: (a) API công khai của sàn thương mại điện tử, web app gọi nhiều API khi tải trang; (b) 5 lần đăng nhập sai mỗi 15 phút mỗi tài khoản; (c) job gửi 50.000 SMS, nhà mạng chỉ chịu 100 SMS/giây đều đặn."
      a={
        <>
          (a) <b>Token Bucket</b>: cho burst khi tải trang; giá: B lớn lọt burst lớn. (b) <b>Sliding Window Log</b>: 5 mốc mỗi key, không lọt 10 lần ở ranh giới; giá: tốn hơn counter. (c){' '}
          <b>Leaky Bucket</b>: đều 100/giây; giá: 500 giây (≈ 8 phút 20 giây), hàng đợi bền riêng. Sai thường gặp: fixed window cho (b).
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 5. hiểu lầm, chốt */

const P31: Page = () => (
  <Page_
    fill
    eyebrow="Hiểu lầm"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Bốn hiểu lầm, <Em>ai cũng từng tin</Em>
      </>
    }
  >
    <Grid cols={2} gap={32} maxH={700}>
      <Myth variant="card" myth="Token bucket giới hạn cứng N req/s" why="Dễ tin vì tên gọi là “tốc độ”." truth="r là trung bình dài hạn; tối đa B + r × T." delay={200} />
      <Myth variant="card" myth="Leaky bucket và token bucket là một" why="Cùng tốc độ trung bình." truth="Leaky làm trơn và thêm trễ; token cho qua ngay." delay={400} />
      <Myth variant="card" myth="Sliding window luôn tốn bộ nhớ" why="Đúng với log." truth="Counter chỉ cần hai bộ đếm mỗi key." delay={600} />
      <Myth variant="card" myth="Fixed window sai nên đừng dùng" why="Nó sai ở ranh giới." truth="Quota thô theo giờ/ngày: 2× ở biên thường chấp nhận được, lại rẻ nhất." delay={800} />
    </Grid>
  </Page_>
);

const P32: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" title="Cùng một câu hỏi, năm cách đánh đổi" body="Burst, độ chính xác, bộ nhớ và độ trễ: không thuật toán nào thắng mọi cột." delay={200} />
    <Point
      n="02"
      title={
        <>
          <Em>Token bucket</Em> là mặc định cho API công khai
        </>
      }
      body="Tối đa B + r × T. Fixed window rẻ nhưng lọt 2×; sliding counter rẻ, gần đúng; log chính xác nhưng tỉ lệ với limit."
      delay={420}
    />
    <Point n="03" title="Chọn theo hệ thống phía sau" body="Phía sau chịu burst thế nào, vượt limit thiệt hại ra sao; không theo “thuật toán nào hay hơn”." delay={640} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.4.1 · Thuật toán rate limiting: bucket và window',
  createdAt: '2026-12-04T07:06:33.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  'Mở bài bằng câu hỏi trung tâm. Giới hạn tốc độ nghe như chuyện đếm, nhưng đếm theo thời gian có nhiều cách, và cách đếm quyết định ai bị chặn oan, ai lọt lưới, tốn bao nhiêu bộ nhớ. Hôm nay đi qua năm thuật toán, chia hai họ: xô và cửa sổ.',
  'Kể tình huống: một API tìm kiếm, tải bình thường khoảng một nghìn request mỗi giây, đây là số giả định. Một khách chạy script lỗi, vòng lặp bắn hai nghìn request mỗi giây liên tục. Không ai khác làm gì sai, nhưng mọi khách còn lại bắt đầu thấy timeout.',
  'Đội kỹ thuật thêm quy tắc mỗi khách tối đa một trăm request mỗi phút, đếm theo phút đồng hồ, sang phút mới thì xoá. Script bị chặn. Nhưng nhìn kỹ log thì một khách vẫn gửi được hai trăm request trong chưa đầy hai giây, đúng lúc chuyển phút, gấp đôi mức cho phép, dù bộ đếm chưa bao giờ báo vượt một trăm. Hỏi cả lớp: vì sao?',
  'Bốn cách ai cũng nghĩ tới đầu tiên. Không giới hạn thì quá lỏng, chính là sự cố vừa rồi. Đếm theo phút thì rẻ nhưng sai ở biên. Lưu mốc của từng request thì chính xác nhưng mỗi khách giữ tới một trăm mốc. Ép đều một request mỗi 0,6 giây thì quá cứng: một trang web gọi mười API cùng lúc khi tải sẽ bị từ chối chín lần, dù cả phút đó họ dùng rất ít. Câu hỏi thật: đếm thế nào để vừa đủ chính xác, vừa cho burst hợp lý, vừa rẻ.',
  'Phép ví dụ hộp vé ở cổng công viên. Mỗi giây nhân viên bỏ thêm một vé, hộp chứa tối đa năm vé. Khách lấy một vé để vào; hộp trống thì chờ hoặc bị từ chối. Hộp đầy cho một nhóm năm người vào cùng lúc, nhưng lâu dài chỉ khoảng một người mỗi giây. Hai chỗ sai: không có ai bỏ vé thật, hệ thống tính lười; và cổng chỉ có một người đếm, còn API chạy nhiều server, chuyện của bài sau.',
  'Định nghĩa gọn: rate limiter là một hàm nhận key và thời điểm hiện tại, trả về có hay không, giữ một ít trạng thái cho mỗi key. Key là đối tượng bị giới hạn: user id, API key, địa chỉ IP. Năm thuật toán khác nhau ở đúng hai điều: giữ trạng thái gì, và cập nhật nó theo thời gian thế nào.',
  'Bản đồ cả bài. Họ xô theo dõi một lượng còn được dùng: token bucket giữ hai số, leaky bucket giữ một hàng đợi. Họ cửa sổ đếm request trong một khoảng thời gian: fixed window một bộ đếm, sliding log danh sách mốc, sliding counter hai bộ đếm. Chú ý cột cuối, nó quyết định bộ nhớ.',
  'Token bucket. Mỗi key có một xô chứa tối đa B token, được nạp r token mỗi giây. Mỗi request lấy một token để qua; hết token thì từ chối. Xô đầy cho phép burst tới B, sau đó tốc độ bền vững là r.',
  'Trong hệ thống thật không có tiến trình nền bỏ token. Mỗi khi có request, ta tính xô đã được nạp bao nhiêu kể từ lần cập nhật trước, nhân với r, rồi kẹp ở B. Vì vậy chỉ cần hai số mỗi key: số token và thời điểm cập nhật lần trước.',
  'Chạy tay với giả định B bằng 5, r bằng 1 token mỗi giây, xô đầy lúc 0. Sáu request cùng lúc: năm qua, một từ chối. Lúc 0,5 giây xô mới có 0,5 token, nhỏ hơn 1, từ chối; nhưng vẫn cập nhật token và mốc thời gian. Lúc 1 giây đủ 1 token, qua. Lúc 4 giây có 3, qua, còn 2. Lúc 14 giây: 2 cộng 10 là 12, nhưng bị chặn ở 5.',
  'Đây là bản tĩnh của bộ mô phỏng trên web. Đường xanh là số token tính ra; chấm trắng là những lúc thật sự tính, tức lúc request đến. Hàng chấm dưới cùng là request: xanh qua, đỏ từ chối. Nhìn đoạn cuối: im lặng mười giây xô vẫn chỉ đầy tới năm, không tích vô hạn.',
  'Từ đó có công thức: trong khoảng T giây, tối đa qua được B cộng r nhân T. Kiểm tra ở giây đầu: năm request lúc 0 nhờ xô đầy, cộng một request lúc 1 giây, tổng sáu bằng năm cộng một nhân một. Hiểu lầm phổ biến: nghĩ token bucket giới hạn cứng r request mỗi giây.',
  'Cho học viên tự tính trước khi bấm. Đáp án 20: mười qua ngay, rồi mỗi giây thêm hai. Sau khi cạn, tốc độ bền vững là hai mỗi giây. Lỗi hay gặp là chỉ tính r nhân T bằng 10.',
  'Leaky bucket, bản phổ biến nhất là một hàng đợi dung lượng B. Request mới vào hàng đợi nếu còn chỗ, hết chỗ thì bị bỏ, và được lấy ra đều đặn r mỗi giây như nước rỉ từ đáy xô. Khác token bucket: burst không được qua ngay mà phải xếp hàng.',
  'Giả định B bằng 5, r bằng 1. Tám request đến cùng lúc: năm vào hàng đợi, được xử lý lúc 1, 2, 3, 4, 5 giây; ba cái cuối bị bỏ. Đầu ra đều nên phía sau không thấy burst. Cái giá: request thứ năm chờ 5 giây. Nếu client chỉ chịu chờ 3 giây thì hai request cuối đã bị client bỏ, nhưng hệ thống vẫn mất công xử lý; chuyện này quay lại ở bài overload protection.',
  'Hai cái giống nhau ở tốc độ trung bình, khác ở burst. Token bucket cho burst qua ngay, không thêm trễ, nhưng phía sau vẫn thấy burst. Leaky bucket làm trơn bằng cách bắt chờ, trễ thêm tối đa B chia r giây. Lưu ý khi đọc tài liệu: leaky bucket còn có bản bộ đếm, không hàng đợi, từ chối ngay khi đầy; bản đó chính là token bucket đọc ngược, token bằng B trừ mức nước. Hãy xem tác giả nói về hàng đợi hay bộ đếm.',
  'Fixed window: chia thời gian thành cửa sổ cố định, mỗi key một bộ đếm; INCR tăng bộ đếm trong store và trả về giá trị mới; vượt limit thì từ chối; sang cửa sổ mới về 0. Đây đúng là quy tắc trong tình huống mở đầu. Một trăm request lúc 12:00:59, cửa sổ một đếm đúng 100. Sang 12:01:00 bộ đếm về 0, thêm một trăm nữa. Mỗi cột đều đúng, nhưng ranh giới là chỗ mù: bất kỳ khoảng 60 giây nào trải qua ranh giới, ví dụ 12:00:30 đến 12:01:30, chứa tới 200.',
  'Cho học viên tự tính. Đáp án 120, gấp đôi limit, vì fixed window chỉ nhớ cửa sổ hiện tại, không nhớ request ngay trước ranh giới.',
  'Sliding window log sửa lỗi ranh giới bằng cách nhớ từng request. Mỗi request mới: xoá các mốc cũ hơn 60 giây, đếm số mốc còn lại; nhỏ hơn limit thì thêm mốc hiện tại và cho qua, ngược lại từ chối. Mọi khoảng 60 giây trượt đều không vượt limit, không còn chỗ mù. Cái giá là bộ nhớ.',
  'Tính bộ nhớ với giả định một triệu key đang hoạt động, limit 100 mỗi phút, mỗi mốc 8 byte, chưa tính chi phí cấu trúc dữ liệu. Trường hợp xấu nhất mỗi key giữ 100 mốc: khoảng 800 MB. Fixed window chỉ một bộ đếm mỗi key, khoảng 8 MB. Gấp 100 lần, đúng bằng limit. Limit càng lớn, log càng đắt.',
  'Sliding window counter: giữ hai bộ đếm như fixed window, cửa sổ trước và cửa sổ hiện tại, rồi ước lượng bằng phần cửa sổ trước còn nằm trong khung 60 giây. Lúc 12:01:15, f bằng 15 chia 60 là 0,25, nên khung còn phủ 75 phần trăm cửa sổ trước: 84 nhân 0,75 là 63, cộng 36 là 99, sát limit. Ngầm giả định request cửa sổ trước phân bố đều.',
  'Quy tắc: cho qua nếu ước lượng cộng 1 không vượt limit. Request tiếp theo: 99 cộng 1 bằng 100, qua, bộ đếm hiện tại thành 37. Request sau đó cùng lúc: ước lượng 63 cộng 37 là 100, cộng 1 là 101, từ chối.',
  'Khi nào ước lượng sai? Nếu cả 84 request của cửa sổ trước đều dồn vào giây cuối, 12:00:59, thì số thật trong 60 giây gần nhất là 84 cộng 36 bằng 120, trong khi ước lượng chỉ báo 99. Thấp hơn 21, và số thật vượt limit 20. Với lưu lượng bình thường sai số thường nhỏ, nhưng đây là đánh đổi có thật.',
  'Cho học viên tự tính. Ước lượng 70. Mỗi request qua cộng 1 vào bộ đếm hiện tại, nên k nhỏ hơn hoặc bằng 30: ba mươi qua, mười bị từ chối. Bỏ trọng số thì ra 110, chặn oan cả những request nên qua.',
  'Bảng so sánh năm thuật toán. Đọc theo cột: burst, chính xác, trễ, bộ nhớ. Không hàng nào toàn màu xanh. Chọn thuật toán là chọn thứ bạn sẵn sàng đánh đổi.',
  'Cho học viên tự tính. Log 1,6 GB, fixed window 1,6 MB, chênh một nghìn lần, đúng bằng limit. Với limit lớn và nhiều key, log hiếm khi hợp lý.',
  'Bảng quyết định, hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Một: limit nhỏ, vượt dù ít cũng nguy hiểm, như đăng nhập sai hay gửi OTP, dùng log. Hai: phía sau không chịu burst và client chờ được, như cổng SMS, dùng leaky bucket. Ba: rất nhiều key, cần rẻ, chấp nhận sai số, dùng sliding counter. Bốn: quota thô, dùng fixed window. Còn lại, API công khai: token bucket. Đây là công cụ, không phải luật; hãy bắt đầu từ việc hệ thống phía sau chịu burst thế nào. Tài liệu của AWS API Gateway và bài viết kỹ thuật của Stripe đều mô tả việc giới hạn bằng token bucket.',
  'Token bucket hỏng khi B quá lớn: B bằng một nghìn nghĩa là một nghìn request ập xuống backend cùng lúc, vô hiệu hoá mục đích bảo vệ. Chọn B theo sức chịu burst của backend. Kiểu hỏng thứ hai: đồng hồ nhảy lùi do đồng bộ NTP làm khoảng thời gian trôi qua bị âm; kẹp nó lớn hơn hoặc bằng không.',
  'Các thuật toán còn lại. Leaky bucket: request nằm trong hàng đợi B chia r giây, có thể đã quá hạn với client; giữ B nhỏ và bỏ request quá hạn khi lấy ra. Fixed window gấp đôi ở ranh giới. Sliding log phình bộ nhớ, nhất là khi bị tấn công bằng nhiều key. Sliding counter sai khi request dồn cuối cửa sổ. Lưu ý chung: mọi ví dụ giả định một bộ đếm duy nhất; nhiều server mỗi cái giữ bộ đếm riêng là chủ đề của bài limiter in practice.',
  'Ba kịch bản, cho học viên chọn trước. Kịch bản c: 50.000 SMS ở 100 mỗi giây mất 500 giây, khoảng 8 phút 20 giây; hàng đợi phải đủ chỗ cho cả lô nên đặt ở hàng đợi bền riêng thay vì RAM của limiter; quy tắc giữ B nhỏ áp dụng cho API tương tác. Phương án sai thường gặp: fixed window cho kịch bản b, kẻ tấn công thử 5 mật khẩu cuối cửa sổ và 5 ở đầu cửa sổ kế, tức 10 lần trong vài giây.',
  'Bốn hiểu lầm, mỗi cái đều có lý do để người ta tin. Hỏi học viên cái nào họ từng tin. Với fixed window: tuỳ hậu quả của việc vượt limit.',
  'Ba ý chính. Năm thuật toán cùng trả lời một câu hỏi nhưng đổi burst, độ chính xác, bộ nhớ và độ trễ lấy nhau. Token bucket là mặc định cho API công khai. Và chọn theo hệ thống phía sau. Bài sau: đặt limiter ở đâu khi có nhiều server, mã 429 và Retry-After.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P30,
  P31, P32,
] satisfies Page[];
