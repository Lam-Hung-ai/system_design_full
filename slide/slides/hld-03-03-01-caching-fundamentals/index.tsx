// lesson: hld/scale-and-performance/caching/caching-fundamentals
// code: HLD 3.3.1
// source: content/10-hld/03-scale-and-performance/03-caching/01-caching-fundamentals/content.md
// content-sha: 57fc19ad8e96
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng content.md; không thêm tuyên bố mới.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Beat,
  Beats,
  Bullet,
  Chip,
  Compare,
  Credits,
  Diagram,
  Em,
  Fact,
  Fit,
  Grid,
  IconCard,
  Lede,
  Myth,
  Num,
  Point,
  QA,
  Reveal,
  Row,
  Stack,
  Stat,
  Table,
  cv,
  defineStage,
  useFitScale,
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

const QUESTION =
  'Bản sao dữ liệu nên đặt ở tầng nào trên đường từ người dùng tới database, và đo bằng chỉ số nào để biết nó thật sự có ích?';
const Page_ = defineStage({ code: 'HLD 3.3.1', module: 'Caching' });

/* ------------------------------------------------------------------ thành phần riêng của deck */

/** Mã/header HTTP: chữ mono, giữ nguyên hoa/thường. */
const C = ({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'ok' | 'warn' | 'bad' | 'text' }) => (
  <code style={{ fontFamily: 'var(--k-mono)', fontSize: '0.86em', color: `var(--k-${tone})`, textTransform: 'none', letterSpacing: 0, whiteSpace: 'nowrap' }}>
    {children}
  </code>
);

/** Nhãn hai dòng cho thanh. */
const BarLabel = ({ a, b }: { a: ReactNode; b: ReactNode }) => (
  <div>
    <div>{a}</div>
    <div style={{ fontSize: 24, color: 'var(--k-muted)', fontFamily: 'var(--k-mono)', letterSpacing: '.04em', marginTop: 4 }}>{b}</div>
  </div>
);

/** Hàng chip căn giữa dưới hình. */
const Chips = ({ delay = 1000, children }: { delay?: number; children: ReactNode }) => (
  <Reveal delay={delay} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginTop: 14 }}>
    {children}
  </Reveal>
);

/** Lưới 100 ô: mỗi ô = 10 request. */
const DotGrid = ({ hit, size = 50, gap = 14 }: { hit: number; size?: number; gap?: number }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(10, ${size}px)`, gap }}>
    {Array.from({ length: 100 }, (_, i) => {
      const miss = i >= hit;
      return (
        <div
          key={i}
          className="k-in"
          style={cv({
            width: size,
            height: size,
            borderRadius: 12,
            background: miss ? 'rgba(255,122,122,.85)' : 'rgba(127,227,181,.22)',
            border: `1.5px solid ${miss ? 'var(--k-bad)' : 'rgba(127,227,181,.55)'}`,
            boxShadow: miss ? '0 0 22px rgba(255,122,122,.45)' : 'none',
            '--d': `${150 + Math.floor(i / 10) * 60 + (miss ? 500 : 0)}ms`,
            '--fy': '10px',
          })}
        />
      );
    })}
  </div>
);

/** Dòng thời gian TTL: key đọc mỗi 40 giây, TTL 60 giây (tính từ lúc nạp). */
const TtlTimeline = () => {
  const W = 1680;
  const k = useFitScale(W, 470, 1.15, 0.5);
  const x = (t: number) => 110 + t * 10.2;
  const axisY = 330;
  const win = (t0: number) => (
    <g className="k-in" style={cv({ '--d': `${300 + t0 * 12}ms`, '--fy': '0px' })}>
      <rect x={x(t0)} y={170} width={x(t0 + 60) - x(t0)} height={96} rx={18} fill="rgba(143,168,255,.14)" stroke="rgba(143,168,255,.6)" strokeWidth={2} />
      <text x={(x(t0) + x(t0 + 60)) / 2} y={228} textAnchor="middle" fill="var(--k-accent)" style={{ font: '500 28px var(--k-mono)' }}>
        {`còn hạn ${t0}–${t0 + 60} s`}
      </text>
      <line x1={x(t0 + 60)} y1={150} x2={x(t0 + 60)} y2={axisY} stroke="var(--k-warn)" strokeWidth={2} strokeDasharray="6 8" />
      <text x={x(t0 + 60)} y={134} textAnchor="middle" fill="var(--k-warn)" style={{ font: '500 24px var(--k-mono)' }}>
        {`hết hạn t=${t0 + 60}`}
      </text>
    </g>
  );
  const reads: [number, 'hit' | 'miss'][] = [
    [0, 'miss'],
    [40, 'hit'],
    [80, 'miss'],
    [120, 'hit'],
  ];
  return (
    <svg viewBox={`0 0 ${W} 470`} width={W * k} height={470 * k} style={{ display: 'block', overflow: 'visible' }}>
      <line x1={x(0) - 30} y1={axisY} x2={x(150)} y2={axisY} stroke="rgba(242,239,233,.36)" strokeWidth={2} />
      {[0, 20, 40, 60, 80, 100, 120, 140].map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={axisY - 8} x2={x(t)} y2={axisY + 8} stroke="rgba(242,239,233,.36)" strokeWidth={2} />
          <text x={x(t)} y={axisY + 120} textAnchor="middle" fill="var(--k-muted)" style={{ font: '500 24px var(--k-mono)' }}>
            {`${t} s`}
          </text>
        </g>
      ))}
      {win(0)}
      {win(80)}
      {reads.map(([t, r], i) => {
        const col = r === 'hit' ? 'var(--k-ok)' : 'var(--k-bad)';
        return (
          <g key={t} className="k-in" style={cv({ '--d': `${700 + i * 260}ms`, '--fy': '12px' })}>
            <circle cx={x(t)} cy={axisY} r={20} fill={r === 'hit' ? 'rgba(127,227,181,.25)' : 'rgba(255,122,122,.3)'} stroke={col} strokeWidth={3} />
            <text x={x(t)} y={axisY + 66} textAnchor="middle" fill={col} style={{ font: '600 32px var(--k-mono)' }}>
              {r}
            </text>
          </g>
        );
      })}
      <text x={x(150)} y={axisY + 8} fill="var(--k-muted)" textAnchor="start" style={{ font: '500 32px var(--k-mono)' }}>
        {' …'}
      </text>
    </svg>
  );
};

/** Sơ đồ tuần tự HTTP caching (vẽ lại hình fig-http). */
const HttpSequence = () => {
  const k = useFitScale(1680, 660, 1.1, 0.5);
  const L = 300;
  const R = 1380;
  const msg = (y: number, dir: 'r' | 'l', label: ReactNode, tone: string, dashed: boolean, d: number) => {
    const [x1, x2] = dir === 'r' ? [L + 14, R - 14] : [R - 14, L + 14];
    const tip = dir === 'r' ? x2 : x2;
    const s = dir === 'r' ? -1 : 1;
    return (
      <g className="k-in" style={cv({ '--d': `${d}ms`, '--fx': `${dir === 'r' ? -18 : 18}px`, '--fy': '0px' })}>
        <line x1={x1} y1={y} x2={x2} y2={y} stroke={tone} strokeWidth={3} strokeDasharray={dashed ? '12 10' : undefined} />
        <path d={`M ${tip + s * 22} ${y - 12} L ${tip} ${y} L ${tip + s * 22} ${y + 12}`} fill="none" stroke={tone} strokeWidth={3} strokeLinejoin="round" />
        <text x={(L + R) / 2} y={y - 22} textAnchor="middle" fill="var(--k-text)" style={{ font: '400 32px var(--k-body)' }}>
          {label}
        </text>
      </g>
    );
  };
  const note = (y: number, text: ReactNode, tone: string, fill: string, d: number) => (
    <g className="k-in" style={cv({ '--d': `${d}ms`, '--fy': '10px' })}>
      <rect x={L - 120} y={y - 36} width={R - L + 240} height={68} rx={16} fill={fill} stroke={tone} strokeWidth={1.5} />
      <text x={(L + R) / 2} y={y + 11} textAnchor="middle" fill={tone} style={{ font: 'italic 400 32px var(--k-display)' }}>
        {text}
      </text>
    </g>
  );
  const head = (cx: number, label: string) => (
    <g>
      <rect x={cx - 180} y={0} width={360} height={76} rx={18} fill="rgba(242,239,233,.04)" stroke="rgba(242,239,233,.3)" strokeWidth={1.5} />
      <text x={cx} y={49} textAnchor="middle" fill="var(--k-text)" style={{ font: '500 32px var(--k-body)' }}>
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 1680 660" width={1680 * k} height={660 * k} style={{ display: 'block', overflow: 'visible' }}>
      <line x1={L} y1={76} x2={L} y2={660} stroke="rgba(242,239,233,.2)" strokeWidth={2} strokeDasharray="4 8" />
      <line x1={R} y1={76} x2={R} y2={660} stroke="rgba(242,239,233,.2)" strokeWidth={2} strokeDasharray="4 8" />
      {head(L, 'Trình duyệt')}
      {head(R, 'Server (origin)')}
      {msg(160, 'r', <tspan>GET /products/42</tspan>, 'var(--k-accent)', false, 200)}
      {msg(256, 'l', <tspan>200 + nội dung + ETag a1b2c3 + max-age=60</tspan>, 'var(--k-soft)', true, 450)}
      {note(336, '60 giây đầu: trình duyệt dùng bản lưu, không gửi request nào', 'var(--k-ok)', '#0E1714', 750)}
      {msg(450, 'r', <tspan>GET + If-None-Match a1b2c3 (sau khi hết hạn)</tspan>, 'var(--k-accent)', false, 1050)}
      {msg(546, 'l', <tspan>304 Not Modified (không có nội dung)</tspan>, 'var(--k-ok)', true, 1300)}
      {note(624, 'đã đổi thì trả 200 + nội dung mới', 'var(--k-muted)', '#0E0F13', 1550)}
    </svg>
  );
};

/** Một vế được/mất cho trang đánh đổi. */
const Trade = ({ give, cost }: { give: ReactNode; cost: ReactNode }) => (
  <div style={{ display: 'grid', gap: 18 }}>
    <div>
      <span className="k-label" style={{ color: 'var(--k-ok)' }}>Được</span>
      <div style={{ marginTop: 6 }}>{give}</div>
    </div>
    <div>
      <span className="k-label" style={{ color: 'var(--k-warn)' }}>Giá phải trả</span>
      <div style={{ marginTop: 6 }}>{cost}</div>
    </div>
  </div>
);

/** Phép tính lớn (serif) trong Compare. */
const Big = ({ children, tone, size = 84 }: { children: ReactNode; tone: 'ok' | 'bad' | 'warn' | 'accent'; size?: number }) => (
  <div className="k-serif" style={{ fontSize: size, lineHeight: 1.12, color: `var(--k-${tone})`, whiteSpace: 'nowrap' }}>
    {children}
  </div>
);
const Small = ({ children }: { children: ReactNode }) => <div style={{ fontSize: 32, color: 'var(--k-soft)', lineHeight: 1.4 }}>{children}</div>;

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="01"
    kicker="HLD 3.3.1"
    title={
      <>
        Cache ở đâu, <Em>đo</Em> thế nào
      </>
    }
    question={QUESTION}
    photo={stacks}
    alt="Nhiều tầng kệ sách giống hệt nhau trong thư viện"
    tone="deep"
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống · 12:00 khuyến mãi" glow="tr" title={<>10.000 lượt xem/giây, database chỉ chịu <Em>2.000</Em></>} titleSize="sm">
    <Fit>
      <Bars
        labelW="auto"
        max={11000}
        unit="truy vấn/s"
        marks={[{ value: 2000, label: 'database chịu ~2.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="Trước 12:00" b="mỗi lượt xem = 1 truy vấn" />, value: 1000, tone: 'accent' },
          { label: <BarLabel a="Từ 12:00" b="CPU database chạm trần, timeout" />, value: 10000, tone: 'bad' },
        ]}
      />
    </Fit>
    <Reveal delay={1100}>
      <Lede style={{ fontSize: 40 }}>
        Số giả định. Điều lạ: dữ liệu sản phẩm gần như <b>không đổi</b>, database đang trả lời <b>cùng một câu hỏi</b> hàng nghìn lần mỗi giây.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · hai phản xạ */

const P3: Page = () => (
  <Page_ eyebrow="Vấn đề" glow="tl" title={<>Hai phản xạ đầu tiên chữa <Em>triệu chứng</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={170}>
          <Row
            icon="server"
            tone="bad"
            delay={200}
            title={<>Thêm app server: <Em>làm sai chỗ</Em></>}
            body="Mọi server vẫn hỏi cùng một database, mỗi server còn mở thêm kết nối tới nó. Nút cổ chai không nhúc nhích."
          />
          <Row
            icon="expand"
            tone="warn"
            delay={420}
            title={<>Nâng cấu hình database: <Em>đắt, có trần</Em></>}
            body="Máy lớn nhất vẫn hữu hạn; chỉ mua thêm thời gian."
          />
        </Stack>
      </div>
    </Fit>
    <Reveal delay={1000}>
      <Lede style={{ fontSize: 40 }}>
        Câu hỏi thật: giữ <b>bản sao câu trả lời</b> ở đâu để phần lớn request không chạm database, và làm sao biết bản sao đó <b>đang làm việc</b>?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · trực giác */

const P4: Page = () => (
  <Page_ eyebrow="Trực giác" glow="bl" title={<>Bàn riêng, giá sách chung, <Em>kho thư viện</Em></>}>
    <Beats>
      <Fit>
        <Diagram
          width={1680}
          height={300}
          nodes={[
            { id: 'desk', x: 230, y: 150, label: 'Bàn riêng', sub: '≈ RAM từng app server', icon: 'file', tone: 'ok', w: 400, h: 170 },
            { id: 'shelf', x: 840, y: 150, label: 'Giá sách chung', sub: '≈ Redis, dùng chung', icon: 'layers', tone: 'accent', w: 400, h: 170 },
            { id: 'lib', x: 1450, y: 150, label: 'Kho thư viện', sub: '≈ database', icon: 'database', w: 400, h: 170 },
          ]}
          edges={[
            { from: 'desk', to: 'shelf', label: 'không thấy', dur: 2.6, dashed: true },
            { from: 'shelf', to: 'lib', label: 'không thấy', dur: 3.4, dashed: true, tone: 'warn' },
          ]}
        />
      </Fit>
      <Reveal delay={800} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 20 }}>
        <Chip tone="ok" raw>lấy trong một giây</Chip>
        <Chip tone="accent" raw>đứng dậy đi tới</Chip>
        <Chip tone="dim" raw>đầy đủ nhất, chậm nhất</Chip>
      </Reveal>
      <Beat>
        <Lede style={{ fontSize: 36, color: 'var(--k-warn)' }}>
          Chỗ phép ví dụ sai: (1) mỗi bàn giữ bản chép riêng, sách trong kho sửa thì không ai sửa các bàn, nên các bàn <b style={{ color: 'var(--k-warn)' }}>lệch nhau</b>. (2) Thiếu trình duyệt và CDN: tầng nằm <b style={{ color: 'var(--k-warn)' }}>ngoài</b> hạ tầng của bạn, gần người dùng hơn cả cái bàn.
        </Lede>
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · thuật ngữ: hit / miss */

const P5: Page = () => (
  <Page_ eyebrow="Thuật ngữ" glow="c" title={<>Cache là <Em>bản sao</Em>, tra bằng key</>}>
    <Fit>
      <Diagram
        width={1680}
        height={500}
        nodes={[
          { id: 'req', x: 180, y: 140, label: 'Request', sub: 'key product:42', icon: 'user', w: 300, h: 160 },
          { id: 'cache', x: 760, y: 140, label: 'Cache', sub: 'nơi nhanh hơn, rẻ hơn', icon: 'cache', tone: 'accent', w: 340, h: 170, breathe: true },
          { id: 'src', x: 1430, y: 140, label: 'Nguồn sự thật', sub: 'database · origin', icon: 'database', w: 380, h: 170 },
          { id: 'hit', x: 760, y: 410, label: 'Hit: trả ngay', icon: 'check', tone: 'ok', w: 340, h: 120 },
        ]}
        edges={[
          { from: 'req', to: 'cache', dur: 2.4, label: 'tra key' },
          { from: 'cache', to: 'src', tone: 'warn', dashed: true, label: 'miss', dur: 3.6 },
          { from: 'cache', to: 'hit', tone: 'ok', dur: 2.2 },
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="accent" raw>hit ratio = hit ÷ (hit + miss)</Chip>
      <Chip tone="warn" raw>TTL: hết hạn thì lần đọc sau là miss</Chip>
      <Chip tone="bad" raw>stale: còn trong cache nhưng đã khác nguồn</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · bản đồ các tầng (fig-layers) */

const P6: Page = () => (
  <Page_ eyebrow="Bản đồ của bài" glow="c" title={<>Request chỉ xuống tầng sau khi tầng trước <Em>miss</Em></>} titleSize="sm">
    <Fit>
      <Diagram
        width={1680}
        height={470}
        nodes={[
          { id: 'u', x: 140, y: 65, label: 'Trình duyệt', sub: 'client-side', icon: 'phone', w: 260, h: 130 },
          { id: 'cdn', x: 490, y: 150, label: 'CDN', sub: 'cache ở edge', icon: 'globe', w: 260, h: 130 },
          { id: 'app', x: 840, y: 235, label: 'Ứng dụng', sub: 'L1 · tiến trình', icon: 'server', w: 260, h: 130 },
          { id: 'r', x: 1190, y: 320, label: 'Redis', sub: 'L2 · dùng chung', icon: 'cache', tone: 'accent', w: 260, h: 130 },
          { id: 'db', x: 1540, y: 405, label: 'Database', sub: 'buffer pool', icon: 'database', tone: 'warn', w: 260, h: 130 },
        ]}
        edges={[
          { from: 'u', to: 'cdn', label: 'miss', dur: 2.2 },
          { from: 'cdn', to: 'app', label: 'miss', dur: 2.6 },
          { from: 'app', to: 'r', label: 'miss', dur: 3.0 },
          { from: 'r', to: 'db', label: 'miss', tone: 'warn', dur: 3.6 },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="ok" raw>hit thì dừng · trái gần người dùng, phải xa dần</Chip>
      <Chip tone="dim" raw>lý tưởng: dữ liệu riêng từng người thường không qua CDN</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · client-side và CDN */

const P7: Page = () => (
  <Page_ fill eyebrow="Hai tầng ngoài hạ tầng của bạn" glow="tr" title={<>Gần người dùng nhất: nhanh, nhưng <Em>khó thu hồi</Em></>} titleSize="sm">
    <Grid cols={2}>
      <IconCard
        icon="phone"
        tone="accent"
        delay={150}
        title="Client-side: trình duyệt, app"
        body={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 12 }}>
            <Bullet icon="check" tone="ok" size={38}>Nhanh nhất: bản còn tươi thì không gọi mạng</Bullet>
            <Bullet icon="cross" tone="bad" size={38}>Nằm trên hàng triệu máy: không thu hồi từ xa, chỉ chờ hết hạn hoặc đổi URL</Bullet>
            <Bullet icon="gear" tone="accent" size={38}>Điều khiển bằng header HTTP</Bullet>
          </div>
        }
      />
      <IconCard
        icon="globe"
        tone="accent"
        delay={300}
        title="CDN: server ở rìa mạng (edge)"
        body={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 12 }}>
            <Bullet icon="check" tone="ok" size={38}>Mỗi edge giữ bản sao, phục vụ người dùng gần nó</Bullet>
            <Bullet icon="check" tone="ok" size={38}>Hợp nội dung giống nhau cho mọi người: ảnh, video, tệp tĩnh</Bullet>
            <Bullet icon="gear" tone="accent" size={38}>Theo header của origin, cấu hình được; purge để xoá bản sao khỏi edge</Bullet>
          </div>
        }
      />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 8 · L1 và L2 */

const P8: Page = () => (
  <Page_ eyebrow="Server-side · L1 và L2" glow="bl" title={<>L1 <Em>mỗi server một bản</Em>, L2 dùng chung</>}>
    <Fit>
      <Diagram
        width={1680}
        height={460}
        nodes={[
          { id: 's1', x: 200, y: 42, label: 'App 1 · Map riêng', icon: 'server', w: 380, h: 80 },
          { id: 's2', x: 200, y: 136, label: 'App 2 · Map riêng', icon: 'server', w: 380, h: 80 },
          { id: 's3', x: 200, y: 230, label: 'App 3 · Map riêng', icon: 'server', tone: 'warn', w: 380, h: 80 },
          { id: 's4', x: 200, y: 324, label: 'App 4 · Map riêng', icon: 'server', w: 380, h: 80 },
          { id: 's5', x: 200, y: 418, label: 'App 5 · Map riêng', icon: 'server', w: 380, h: 80 },
          { id: 'r', x: 880, y: 230, label: 'Redis · L2', sub: 'một bản · cỡ 1 ms', icon: 'cache', tone: 'accent', w: 360, h: 180 },
          { id: 'db', x: 1470, y: 230, label: 'Database', sub: 'Redis chết: đổ xuống đây', icon: 'database', w: 380, h: 180 },
        ]}
        edges={[
          { from: 's1', to: 'r', dur: 2.6, delay: 0 },
          { from: 's2', to: 'r', dur: 2.6, delay: -0.5 },
          { from: 's3', to: 'r', dur: 2.6, delay: -1 },
          { from: 's4', to: 'r', dur: 2.6, delay: -1.5 },
          { from: 's5', to: 'r', dur: 2.6, delay: -2 },
          { from: 'r', to: 'db', label: 'miss', dur: 3.4 },
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="ok" raw>L1 ~0,05 ms, L2 cỡ 1 ms (giả định)</Chip>
      <Chip tone="warn" raw>5 server = 5 bản có thể khác nhau; restart thì rỗng</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · bảng so sánh */

const P9: Page = () => (
  <Page_ eyebrow="So sánh" glow="tl" title={<>Không tầng nào <Em>thắng mọi cột</Em></>}>
    <Fit>
      <Table
        compact
        head={['Nơi', 'Ai kiểm soát', 'Dùng chung giữa', 'Độ nhanh (giả định)']}
        widths={['24%', '32%', '24%', '20%']}
        rows={[
          ['Client-side', 'trình duyệt, theo header bạn gửi', 'một người dùng', 'không qua mạng'],
          ['CDN', 'nhà cung cấp, theo header và cấu hình', 'người dùng gần một edge', 'chục ms tới edge'],
          ['L1 (trong tiến trình)', 'ứng dụng', 'một tiến trình', 'chục micro-giây'],
          ['L2 (Redis/Memcached)', 'bạn', 'mọi app server', 'cỡ 1 ms'],
          ['Database cache', 'database', 'bên trong database', 'nhanh hơn đọc đĩa'],
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="warn" raw>cột độ nhanh chỉ so bậc độ lớn, đừng cộng</Chip>
      <Chip tone="dim" raw>buffer pool: không chọn được key, request vẫn tốn CPU database</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · checkpoint 1 */

const P10: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Giá <Em>nhảy qua lại</Em>: nghi ai?</>}>
    <QA
      q="CDN cho ảnh, 5 app server sau load balancer (mỗi server có Map riêng cho dữ liệu sản phẩm), một Redis dùng chung. Database chỉ có một giá: 90.000đ. Khách tải lại vài lần, lúc thấy 90.000đ lúc 100.000đ. Tầng cache nào là nghi phạm số một, vì sao?"
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>Cache trong tiến trình (L1).</b> Mỗi server giữ bản riêng, nạp lúc khác nhau nên có bản còn giá cũ; load balancer đưa các lần tải tới server khác nhau nên giá nhảy qua lại. Redis chỉ có một bản; CDN và trình duyệt cùng một edge/máy cũng thấy cùng một bản: sai thì sai nhất quán.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11 · hit / miss */

const P11: Page = () => (
  <Page_ eyebrow="Đo · ví dụ chạy tay" glow="tr" title={<>Chỉ <Em>miss</Em> mới tốn công</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '600px 1fr', gap: 120, alignItems: 'center', marginTop: 30 }}>
      <div>
        <DotGrid hit={92} size={42} gap={11} />
        <div className="k-label" style={{ marginTop: 22 }}>1.000 request · ô = 10</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Stat value={92} unit="% hit" label="920 ÷ 1.000" tone="ok" delay={300} labelW={520} size={130} />
        <Stat value={8} unit="% miss" label="80 ÷ 1.000: mỗi miss là một truy vấn xuống tầng sau" tone="bad" delay={600} labelW={560} size={130} />
        <Reveal delay={1100}>
          <Lede style={{ fontSize: 40 }}>
            Giả định minh hoạ. Ở 10.000 request/s: 10.000 × 8% = <b style={{ color: 'var(--k-bad)' }}>800</b> truy vấn/s xuống database.
          </Lede>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · nhìn miss ratio */

const P12: Page = () => (
  <Page_ eyebrow="Đo · ví dụ chạy tay" glow="bl" title={<>Hit ratio +4 điểm, tải database <Em>giảm một nửa</Em></>} titleSize="sm">
    <Fit>
      <Bars
        labelW="auto"
        max={1000}
        unit="truy vấn/s"
        items={[
          { label: <BarLabel a="Hit 92% · miss 8%" b="10.000 × 8%" />, value: 800, tone: 'warn' },
          { label: <BarLabel a="Hit 96% · miss 4%" b="10.000 × 4%" />, value: 400, tone: 'ok' },
        ]}
      />
    </Fit>
    <Reveal delay={1100}>
      <Lede style={{ fontSize: 42 }}>
        “Tăng 4 điểm” nghe nhỏ; miss 8% → 4% là <b>một nửa</b> số truy vấn. Quan tâm tải database thì nhìn <b>miss ratio</b>.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · hai lưu ý */

const P13: Page = () => (
  <Page_ fill eyebrow="Đọc số cho đúng" glow="br" title={<>Hit ratio đẹp vẫn có thể <Em>che</Em> vấn đề</>}>
    <div style={{ width: '100%' }}>
      <Stack est={170}>
        <Myth delay={200} myth="Hit ratio cao nghĩa là cache đang đúng" truth="nó đo “có trong cache”, không đo “còn đúng”: cache đầy dữ liệu cũ vẫn đẹp" />
        <Myth delay={420} myth="92% nghĩa là key nào cũng ổn" truth="trung bình che key nóng: vài key 100% và hàng nghìn key 0%" />
        <Fact tag="Redis INFO" tone="accent" delay={640} size={38}>
          <C>keyspace_hits</C> / <C>keyspace_misses</C> là bộ đếm tích luỹ: lấy <b>hiệu</b> giữa hai lần đọc để thấy xu hướng.
        </Fact>
      </Stack>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 14 · TTL dòng thời gian */

const P14: Page = () => (
  <Page_ eyebrow="TTL · đổi độ tươi lấy hit ratio" glow="tl" title={<>Đọc mỗi 40 giây, TTL 60 giây: <Em>một nửa</Em> là miss</>} titleSize="sm">
    <Fit>
      <TtlTimeline />
    </Fit>
    <Chips delay={1800}>
      <Chip tone="accent" raw>TTL tính từ lúc nạp; hit không kéo dài</Chip>
      <Chip tone="ok" raw>TTL ngắn: tươi, nhiều miss</Chip>
      <Chip tone="warn" raw>TTL dài: ít miss, cũ lâu</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 15 · TTL theo tần suất đọc */

const P15: Page = () => (
  <Page_ eyebrow="TTL · ví dụ chạy tay" glow="tr" title={<>Key hot gần như không quan tâm TTL; key ế thì cache <Em>vô dụng</Em></>} titleSize="sm">
    <Fit>
      <Bars
        labelW="auto"
        max={100}
        unit="hit"
        items={[
          { label: <BarLabel a="Hot · 10 lần/s · TTL 60 s" b="1 miss + 599 hit" />, value: 99.8, text: '99,8%', tone: 'ok' },
          { label: <BarLabel a="Hot · 10 lần/s · TTL 5 s" b="1 miss + 49 hit" />, value: 98, text: '98,0%', tone: 'ok' },
          { label: <BarLabel a="Thưa · 1 lần/40 s · TTL 60 s" b="miss, hit, miss, hit…" />, value: 50, text: '50%', tone: 'warn' },
          { label: <BarLabel a="Ế · 1 lần/100 s · TTL 60 s" b="100 s > 60 s: luôn hết hạn" />, value: 0, text: '0%', tone: 'bad' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="ok" raw>giảm TTL 12 lần chỉ mất ~1,8 điểm</Chip>
      <Chip tone="warn" raw>đừng đặt một TTL chung mà không nhìn tần suất đọc</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 16 · checkpoint 2 */

const P16: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Đọc mỗi 25 giây: <Em>TTL</Em> nào?</>}>
    <QA
      q="Một key được đọc đúng một lần mỗi 25 giây. Hit ratio xấp xỉ bao nhiêu nếu TTL là 20 giây, và nếu TTL là 60 giây? (TTL tính từ lúc nạp.)"
      a={
        <>
          TTL 20 s: lần đọc sau luôn gặp bản đã hết hạn → <b style={{ color: 'var(--k-bad)' }}>0%</b>. TTL 60 s: t=0 miss; t=25, t=50 hit; t=75 miss; t=100, t=125 hit… chu kỳ “miss, hit, hit” → <b style={{ color: 'var(--k-ok)' }}>2/3 ≈ 66,7%</b>. TTL ngắn hơn khoảng cách giữa hai lần đọc thì cache vô dụng với key đó.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 17 · HTTP caching (fig-http) */

const P17: Page = () => (
  <Page_ eyebrow="HTTP caching" glow="c" title={<>Hết max-age thì <Em>hỏi lại</Em>, nhận 304</>}>
    <Fit>
      <HttpSequence />
    </Fit>
    <Chips delay={1800}>
      <Chip tone="accent" raw>ETag: mã phiên bản nội dung</Chip>
      <Chip tone="ok" raw>304: vẫn một vòng mạng, bỏ phần nội dung nặng</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 18 · các chỉ thị */

const P18: Page = () => (
  <Page_ eyebrow="HTTP caching · từ khoá" glow="tr" title={<><C tone="text">no-cache</C> <Em>không phải</Em> “không cache”</>}>
    <Fit>
      <Table
        compact
        hi={1}
        head={['Header', 'Cache được làm gì']}
        widths={['30%', '70%']}
        rows={[
          [<C>max-age=N</C>, 'còn tươi N giây: dùng ngay, không hỏi origin'],
          [<C>no-cache</C>, 'được lưu, nhưng phải validate với origin trước mỗi lần dùng lại'],
          [<C>no-store</C>, 'không cache nào được lưu (cả riêng lẫn dùng chung)'],
          [<C>private</C>, 'CDN không được lưu; trình duyệt của người dùng được lưu'],
          [<C>s-maxage=N</C>, 'như max-age, nhưng chỉ cho cache dùng chung (CDN)'],
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="warn" raw>no-store chưa đủ bảo đảm riêng tư: vẫn cần TLS, xác thực</Chip>
      <Chip tone="bad" raw>thiếu Vary: CDN có thể trả nhầm biến thể</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · CDN cho ảnh */

const P19: Page = () => (
  <Page_ eyebrow="Ví dụ chạy tay · CDN" glow="bl" title={<>CDN hit 98%: origin nhẹ <Em>50 lần</Em></>}>
    <Fit>
      <Compare
        left={{
          label: 'Không CDN',
          tone: 'bad',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Small>10.000 lượt tải/s × 200 KB</Small>
              <Big tone="bad">≈ 2 GB/giây</Big>
              <Small>origin phát mọi lượt tải</Small>
            </div>
          ),
        }}
        right={{
          label: 'Có CDN, hit 98%',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Small>2% = 200 request/s × 200 KB</Small>
              <Big tone="ok">40 MB/giây</Big>
              <Small>
                <C>max-age=86400</C> (1 ngày)
              </Small>
            </div>
          ),
        }}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="dim" raw>giả định: ảnh nóng; edge nguội hit thấp hơn nhiều, hãy đo</Chip>
      <Chip tone="warn" raw>đổi ảnh thì đổi URL (gắn mã băm vào tên tệp)</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 20 · checkpoint 3 */

const P20: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Trang “Tài khoản của tôi”: <Em>header nào</Em>?</>}>
    <QA
      q="Địa chỉ, số điện thoại: CDN không được lưu, nhưng trình duyệt của chính người dùng được giữ để quay lại cho nhanh. Developer đặt Cache-Control: no-cache. Đúng không? Nên đặt gì? Thêm yêu cầu “máy dùng chung, trình duyệt cũng không được giữ” thì đổi thế nào?"
      a={
        <>
          <b style={{ color: 'var(--k-bad)' }}>Sai:</b> <C>no-cache</C> vẫn cho lưu (kể cả cache dùng chung), chỉ bắt validate. Yêu cầu đầu: <b style={{ color: 'var(--k-ok)' }}><C tone="ok">private</C></b>. Máy dùng chung: <b style={{ color: 'var(--k-ok)' }}><C tone="ok">no-store</C></b>, không cache nào lưu, đổi lại mất tốc độ khi quay lại trang.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 21 · L1 + L2 */

const P21: Page = () => (
  <Page_ eyebrow="Nhiều tầng · ví dụ chạy tay" glow="c" title={<>60% và 90% từng tầng thành <Em>96%</Em> tổng hợp</>} titleSize="sm">
    <Fit>
      <Diagram
        width={1680}
        height={330}
        nodes={[
          { id: 'in', x: 150, y: 150, label: 'Request', sub: '10.000/s', icon: 'users', w: 270, h: 170 },
          { id: 'l1', x: 600, y: 150, label: 'L1 · hit 60%', sub: '6.000/s · 0,05 ms', icon: 'server', tone: 'ok', w: 330, h: 170 },
          { id: 'r', x: 1080, y: 150, label: 'Redis · hit 90%', sub: '3.600/s · 1 ms', icon: 'cache', tone: 'accent', w: 340, h: 170 },
          { id: 'db', x: 1530, y: 150, label: 'Database', sub: '400/s · 20 ms', icon: 'database', tone: 'warn', w: 280, h: 170 },
        ]}
        edges={[
          { from: 'in', to: 'l1', label: '10.000', dur: 1.8 },
          { from: 'l1', to: 'r', label: '4.000', dur: 2.6 },
          { from: 'r', to: 'db', label: '400', tone: 'warn', dur: 4 },
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: 6 }}>
      <Stat value={96} unit="%" label="hit tổng hợp = 1 − 400 ÷ 10.000" tone="ok" delay={1000} labelW={560} size={130} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={20} unit="% ngưỡng" label="400 so với 2.000 truy vấn/s database chịu" tone="accent" delay={1200} labelW={560} size={130} />
      </div>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · độ trễ + cảnh báo */

const P22: Page = () => (
  <Page_ eyebrow="Nhiều tầng · so sánh" glow="tr" title={<>Thêm L1: <Em>1,25 ms</Em> thay vì 3,0 ms</>}>
    <Fit>
      <Compare
        left={{
          label: 'Chỉ Redis, hit 90%',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
              <Small>
                <Num>0,9 × 1 + 0,1 × (1 + 20)</Num>
              </Small>
              <Big tone="warn">3,0 ms</Big>
              <Small>
                database <b>1.000</b>/s (50% ngưỡng); Redis nhận 10.000/s
              </Small>
            </div>
          ),
        }}
        right={{
          label: 'L1 60% + Redis 90%',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
              <Small>
                <Num>0,03 + 0,378 + 0,842</Num>
              </Small>
              <Big tone="ok">1,25 ms</Big>
              <Small>
                database <b>400</b>/s (20% ngưỡng); Redis nhận 4.000/s
              </Small>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 18 }}>
      <Lede style={{ fontSize: 34, color: 'var(--k-warn)' }}>
        Cận lạc quan: có L1 phía trước, Redis chỉ thấy key nguội nên hit thường <b style={{ color: 'var(--k-warn)' }}>thấp hơn</b> 90%. Đo lại sau khi thêm L1.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · hit ratio từng tầng */

const P23: Page = () => (
  <Page_ eyebrow="Hay nhầm" glow="bl" title={<>Hit ratio từng tầng tính trên <Em>request tới tầng đó</Em></>} titleSize="sm">
    <Fit>
      <Compare
        left={{
          label: 'Sai',
          tone: 'bad',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <Small>Redis báo 90% → miss 10% của tổng</Small>
              <Big tone="bad" size={66}>10.000 × 10% = 1.000</Big>
              <Small>sai gấp 2,5 lần</Small>
            </div>
          ),
        }}
        right={{
          label: 'Đúng',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <Small>Redis chỉ thấy phần L1 bỏ lỡ</Small>
              <Big tone="ok" size={66}>4.000 × 10% = 400</Big>
              <Small>truy vấn/s xuống database</Small>
            </div>
          ),
        }}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 24 · checkpoint 4 */

const P24: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>L1 50%, Redis 80%: <Em>database</Em> nhận bao nhiêu?</>} titleSize="sm">
    <QA
      q="L1 hit 50%, Redis hit 80% (trên phần request tới Redis), 10.000 request/giây. Hit ratio tổng hợp là bao nhiêu và bao nhiêu truy vấn/giây xuống database?"
      a={
        <>
          Miss tổng = 50% × 20% = <b>10%</b> → hit tổng hợp <b style={{ color: 'var(--k-ok)' }}>90%</b>; database = 10.000 × 10% = <b style={{ color: 'var(--k-ok)' }}>1.000 truy vấn/s</b>. Sai thường gặp: lấy 80% làm hit ratio chung rồi ra 2.000.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 25 · đánh đổi */

const P25: Page = () => (
  <Page_ fill eyebrow="Đánh đổi" glow="tr" title={<>Gần hơn, lâu hơn, nhiều hơn: <Em>đều có giá</Em></>}>
    <Grid cols={3}>
      <IconCard
        icon="user"
        tone="accent"
        delay={150}
        title="Gần người dùng ↔ dễ kiểm soát"
        body={<Trade give="chặn request sớm: nhanh hơn, giảm tải nhiều hơn (dữ liệu chung, ít đổi)" cost="nhiều bản sao, ít quyền thu hồi, các bản có thể lệch nhau" />}
      />
      <IconCard
        icon="timer"
        tone="warn"
        delay={300}
        title="TTL dài ↔ ngắn"
        body={<Trade give="dài: hit ratio cao; ngắn: tươi hơn" cost="dài: cũ lâu; ngắn: nhiều miss. Chọn theo dữ liệu được phép cũ bao lâu" />}
      />
      <IconCard
        icon="layers"
        tone="bad"
        delay={450}
        title="Thêm tầng ↔ độ phức tạp"
        body={<Trade give="chặn thêm một phần request" cost="thêm một nơi để theo dõi và làm mới; chỉ thêm khi số đo cho thấy cần" />}
      />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · quyết định: trục A */

const P26: Page = () => (
  <Page_ eyebrow="Cách chọn · trục A: header HTTP" glow="tl" title={<>Đo trước, rồi chọn <Em>ai được giữ</Em> bản sao</>} titleSize="sm">
    <Reveal delay={150}>
      <Fact tag="Trước hết" tone="warn" size={38}>
        Key chỉ đọc một lần thì cache vô ích; truy vấn chậm vì thiếu index thì sửa truy vấn trước. Cache che lỗi thiết kế, không sửa nó.
      </Fact>
    </Reveal>
    <Fit>
      <Table
        compact
        head={['#', 'Câu hỏi (dừng ở câu “Có” đầu tiên)', 'Chọn']}
        widths={['7%', '53%', '40%']}
        rows={[
          [<Num>A1</Num>, 'Dữ liệu riêng từng người, CDN không được lưu?', <><C>private</C> (+ <C>no-store</C> nếu trình duyệt cũng không được giữ)</>],
          [<Num>A2</Num>, 'Giống nhau cho mọi người, hầu như không đổi (ảnh, JS, CSS)?', <>CDN + <C>max-age</C> dài, đổi URL khi đổi nội dung</>],
          [<Num>A3</Num>, 'Nội dung chung nhưng đổi khá thường xuyên?', <><C>no-cache</C> (rẻ nhờ 304) hoặc <C>s-maxage</C> ngắn</>],
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 27 · quyết định: trục B */

const P27: Page = () => (
  <Page_ eyebrow="Cách chọn · trục B: server-side" glow="br" title={<>Bản sao phía server <Em>nằm ở đâu</Em></>}>
    <Grid cols={2}>
      <IconCard
        icon="server"
        tone="ok"
        delay={150}
        title="B1 · L1 với TTL ngắn"
        body="Dữ liệu nhỏ, đọc cực nhiều, ít đổi, chấp nhận các server lệch nhau vài giây."
      />
      <IconCard
        icon="cache"
        tone="accent"
        delay={300}
        title="B2 · Redis / Memcached"
        body="Nhiều server cần thấy cùng một bản, hoặc dữ liệu quá lớn cho RAM của app."
      />
    </Grid>
    <Reveal delay={600} style={{ marginTop: 36 }}>
      <Fact tag="Độc lập với trục A" tone="accent" size={36}>
        Dữ liệu riêng từng người vẫn có thể ở Redis nếu key chứa định danh người dùng. Không câu nào ở trục A đúng thì vẫn đặt header tường minh (vd <C>no-cache</C>).
      </Fact>
    </Reveal>
    <Chips delay={900}>
      <Chip tone="ok" raw>B1 và B2 ghép được</Chip>
      <Chip tone="warn" raw>giá, tồn kho: thường chỉ B2, TTL ngắn</Chip>
      <Chip tone="dim" raw>công cụ, không phải luật</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 28 · quay lại 12:00 */

const P28: Page = () => (
  <Page_ eyebrow="Quay lại 12:00" glow="c" title={<>Mỗi loại dữ liệu <Em>một lựa chọn</Em></>}>
    <Fit>
      <Table
        compact
        hi={0}
        head={['Dữ liệu', 'Chọn', 'Kết quả']}
        widths={['24%', '42%', '34%']}
        rows={[
          ['Mô tả, thông số', 'L1 TTL ngắn + Redis', <>còn <Num tone="ok">400</Num> truy vấn/s, hết chạm trần</>],
          ['Giá', 'chỉ Redis, TTL ngắn, không L1', 'không lệch giá giữa server'],
          ['Ảnh', <>CDN + <C>max-age</C> dài + URL có mã băm</>, <>origin ~<Num tone="ok">200</Num> request/s</>],
          ['Tài khoản, đơn hàng', <><C>private</C>, không qua CDN</>, 'CDN không lưu'],
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="accent" raw>theo đặc điểm dữ liệu, không theo công nghệ</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 29 · checkpoint 5 */

const P29: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>Chọn tầng, kèm <Em>một cách hỏng</Em></>}>
    <QA
      q="(a) Banner khuyến mãi đổi mỗi tuần, giống nhau cho mọi người; (b) mô tả và thông số sản phẩm, đọc 10.000 lần/giây, đổi vài lần/ngày; (c) trang “Đơn hàng của tôi”."
      a={
        <>
          (a) CDN + <C>max-age</C> dài, URL có mã băm; hỏng: giữ URL khi thay banner thì thấy bản cũ tới hết <C>max-age</C> hoặc tới khi purge. (b) L1 TTL ngắn + Redis; hỏng: server lệch nhau tối đa một TTL, hoặc Redis chết (400 → 4.000/s, vượt 2.000). (c) <C>private</C> (hoặc <C>no-store</C>), không qua CDN; hỏng: quên <C>private</C> thì cache dùng chung có thể đưa đơn của người này cho người khác.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 30 · hỏng thế nào */

const P30: Page = () => (
  <Page_ eyebrow="Nếu một tầng hỏng" glow="bl" title={<>Mỗi tầng hỏng <Em>một kiểu</Em></>}>
    <Fit>
      <Table
        compact
        hi={1}
        head={['Sự cố', 'Điều xảy ra', 'Cách giảm']}
        widths={['24%', '40%', '36%']}
        rows={[
          ['L1 mỗi server một bản', 'TTL 60 s: sau khi đổi giá, ~60 s các server trả giá khác nhau', 'TTL ngắn, hoặc bỏ L1 cho dữ liệu nhạy giá'],
          ['Redis chết', <>database 400 → <Num tone="bad">4.000</Num>/s, vượt ngưỡng 2.000, sập theo</>, 'Redis có bản dự phòng; database chịu được tải dự phòng'],
          ['CDN, trình duyệt giữ bản cũ', 'đổi ảnh mà giữ URL: không thu hồi được bản trong trình duyệt', <>đổi URL; không đặt <C>max-age</C> rất dài cho URL sẽ đổi; purge</>],
          ['Dữ liệu cá nhân vào cache chung', <>thiếu <C>private</C>/<C>no-store</C> hay <C>Vary</C>, hoặc CDN cache bất kể header</>, <><C>private</C>/<C>no-store</C> cho phản hồi cá nhân; rà cấu hình CDN</>],
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 31 · Redis chết */

const P31: Page = () => (
  <Page_ eyebrow="Nếu một tầng hỏng · Redis" glow="tr" title={<>Redis chết: database nhận <Em>4.000</Em>, gấp 10 lần</>} titleSize="sm">
    <Fit>
      <Bars
        labelW="auto"
        max={4600}
        unit="truy vấn/s"
        marks={[{ value: 2000, label: 'database chịu ~2.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="L1 + Redis bình thường" b="phần lọt qua cả hai tầng" />, value: 400, tone: 'ok' },
          { label: <BarLabel a="Redis chết" b="mọi request L1 bỏ lỡ" />, value: 4000, tone: 'bad' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="bad" raw>database sập theo</Chip>
      <Chip tone="dim" raw>sâu hơn ở bài cache-failure-modes</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 32 · cần nhớ + ghi công */

const P32: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" align="top" title={<>Ba điều <Em>mang về</Em></>}>
    <div>
      <Point n="01" delay={200} title="Cache xếp tầng: trình duyệt → CDN → L1 → Redis → database" body="Càng gần người dùng càng nhanh, giảm tải nhiều hơn, nhưng càng khó làm mới và thu hồi." />
      <Point n="02" delay={420} title="Đo bằng miss ratio và tải database" body="Không chỉ hit ratio; hit ratio từng tầng tính trên lượng request tới tầng đó." />
      <Point n="03" delay={640} title="TTL đổi độ tươi lấy hit ratio; header điều khiển trình duyệt và CDN" body="max-age dùng thẳng · ETag + 304 hỏi lại rẻ · no-cache là luôn hỏi lại · no-store mới là đừng lưu." />
    </div>
    <Credits items={[{ title: 'OSU William Oxley Thompson Memorial Library Stacks', author: 'Ibagli', license: 'Public domain' }]} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.3.1 · Caching cơ bản: cache ở đâu, đo hiệu quả thế nào',
  createdAt: '2026-12-04T07:07:09.000Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Bài mở đầu module Caching. Khi hệ thống chậm vì làm lại cùng một việc, cách rẻ nhất là đừng làm lại: giữ kết quả lần trước ở nơi gần hơn. Bài này trả lời hai câu: bản sao nằm ở tầng nào, và đo bằng gì để biết nó có ích. Đọc câu hỏi trên màn hình.`,
  `Một sàn thương mại điện tử mở khuyến mãi lúc 12 giờ. Trang chi tiết sản phẩm từ khoảng 1.000 lên 10.000 lượt xem mỗi giây; mỗi lượt xem là một truy vấn, mà database chỉ chịu khoảng 2.000. Ngày thường database chạy một nửa công suất, nên chưa ai thấy vấn đề. Cả hai số là giả định và sẽ dùng xuyên suốt module. CPU database chạm trần, độ trễ từ vài chục lên vài trăm mili-giây rồi timeout. Điều lạ: dữ liệu sản phẩm gần như không đổi, database đang trả lời cùng một câu hỏi hàng nghìn lần.`,
  `Hai phản xạ đầu tiên. Thêm app server: mọi server vẫn hỏi cùng một database, còn mở thêm kết nối, nên nút cổ chai không nhúc nhích, thậm chí nặng hơn. Nâng cấu hình database: đắt và có trần, chỉ mua thêm thời gian. Cả hai chữa triệu chứng là thiếu sức, bỏ qua nguyên nhân là làm lại cùng một việc. Câu hỏi thật ở cuối trang.`,
  `Một văn phòng: mỗi người có bàn riêng với vài cuốn đang dùng, cả phòng có một giá sách chung, còn lại phải xuống kho thư viện. Bàn riêng là bộ nhớ của từng app server, giá sách chung là kho bộ nhớ dùng chung như Redis, kho là database. Bấm tiếp để nói chỗ phép ví dụ sai: mỗi bàn giữ bản chép riêng, sách trong kho sửa thì không ai đi sửa các bàn; và phép ví dụ thiếu trình duyệt với CDN, những tầng nằm ngoài hạ tầng của mình.`,
  `Vài từ cần thống nhất. Cache là bản sao dữ liệu ở nơi nhanh hơn hoặc rẻ hơn nguồn gốc, tra bằng key, ví dụ product:42. Nguồn sự thật là nơi giữ dữ liệu đúng cuối cùng, thường là database; với trình duyệt và CDN, đó là server gốc, gọi là origin. Có trong cache là hit, trả ngay; không có là miss, phải lấy ở tầng sau. Hit ratio bằng hit chia tổng; miss ratio bằng một trừ hit ratio. TTL là thời gian sống của bản sao. Stale là bản còn trong cache nhưng đã khác nguồn.`,
  `Đây là bản đồ cho cả bài. Đi từ trái sang phải là đi xa người dùng dần: trình duyệt, CDN ở edge, cache trong tiến trình gọi là L1, Redis dùng chung gọi là L2, cuối cùng là buffer pool của database. Request chỉ đi tiếp khi tầng trước miss; tầng nào hit thì dừng ở đó, database chỉ nhận phần lọt qua mọi tầng. Đây là bản đồ lý tưởng: dữ liệu riêng từng người thường không đi qua CDN. Bài này chưa nói cache nạp và ghi thế nào, đó là bài cache-patterns, hay đầy thì bỏ gì, đó là bài eviction-and-invalidation.`,
  `Hai tầng nằm ngoài hạ tầng của bạn. Trình duyệt hay app giữ ảnh, JS, CSS, đôi khi cả phản hồi API; đây là cache nhanh nhất vì bản còn tươi thì không gọi mạng. Cái giá: bản sao nằm trên hàng triệu máy, gần như không thu hồi được từ xa, chỉ còn chờ hết hạn hoặc đổi URL. CDN là nhóm server rải nhiều vị trí, mỗi edge giữ bản sao và phục vụ người dùng gần nó, hợp nội dung giống nhau cho mọi người. CDN thường theo header của origin, nhưng cho cấu hình ghi đè và cho purge.`,
  `Phía server có hai kiểu. L1 là một Map key-value ngay trong RAM ứng dụng, hoặc thư viện như Caffeine; không qua mạng nên cực nhanh, giả định 0,05 mili-giây, nhưng mỗi server một bản: 5 server là 5 bản có thể khác nhau, và restart thì rỗng. L2 là Redis hoặc Memcached, qua một hop mạng, cỡ 1 mili-giây, giả định, nhưng chỉ một bản nên mọi server thấy cùng dữ liệu. Cái giá là thêm một thành phần phải vận hành; nó chết thì request đổ xuống database.`,
  `Tổng hợp năm nơi, kể cả database cache: database tự giữ trang dữ liệu và chỉ mục hay dùng trong RAM, gọi là buffer pool, nhưng bạn không chọn được key và truy vấn vẫn tới database, vẫn tốn CPU, nên nó không thay được các tầng phía trước. Không hàng nào thắng mọi cột. Cột độ nhanh chỉ so bậc độ lớn, đừng cộng các số với nhau.`,
  `Cho học viên đoán trước khi bấm. Nghi phạm số một là L1: mỗi server giữ bản riêng, nạp vào lúc khác nhau nên có bản còn giá cũ; load balancer đưa các lần tải lại tới server khác nhau nên giá nhảy qua lại. Redis chỉ có một bản; CDN và trình duyệt cùng edge, cùng máy cũng thấy một bản. Nếu những tầng đó sai thì sai nhất quán, không nhảy qua lại.`,
  `Có cache rồi, làm sao biết nó có ích? Đếm hit và miss. Giả định một khung giờ có 1.000 request vào cache: 920 hit, 80 miss, mỗi ô trên lưới là 10 request. Hit ratio 92%, miss ratio 8%. Chỉ miss mới tốn công: mỗi miss là một truy vấn xuống tầng sau. Ở 10.000 request mỗi giây, 8% là 800 truy vấn mỗi giây xuống database.`,
  `Nếu hit ratio lên 96%, ta chỉ thấy tăng 4 điểm. Nhưng miss ratio từ 8% xuống 4% nghĩa là truy vấn xuống database giảm một nửa, từ 800 còn 400 mỗi giây. Khi quan tâm tải database, hãy nhìn miss ratio.`,
  `Hai lưu ý khi đọc số. Hit ratio đo có trong cache hay không, không đo có còn đúng hay không: cache đầy dữ liệu cũ vẫn có hit ratio đẹp. Và con số trung bình che các key nóng: 92% có thể gồm vài key 100% và hàng nghìn key 0%. Redis có sẵn bộ đếm keyspace_hits và keyspace_misses trong lệnh INFO; chúng tích luỹ, nên muốn thấy xu hướng thì lấy hiệu giữa hai lần đọc.`,
  `Cách đơn giản nhất để cache khỏi giữ dữ liệu cũ mãi là gắn TTL: hết hạn thì bỏ, lần đọc sau nạp lại. Quy ước trong bài: TTL tính từ lúc nạp, hit không làm nó dài thêm. Ví dụ key đọc mỗi 40 giây, TTL 60 giây: t bằng 0 miss và nạp, hết hạn ở 60; t bằng 40 hit; t bằng 80 đã hết hạn nên miss, nạp lại; t bằng 120 hit. Một nửa là miss. Ví dụ lý tưởng mỗi lần hết hạn có đúng một miss; thực tế nhiều request có thể cùng miss, đó là bài cache-failure-modes.`,
  `Bốn trường hợp, số giả định. Sản phẩm hot đọc 10 lần mỗi giây: TTL 60 giây là 1 miss và 599 hit, 99,8%; TTL 5 giây là 1 miss và 49 hit, 98,0%. Giảm TTL 12 lần chỉ mất khoảng 1,8 điểm mà dữ liệu tươi hơn nhiều. Key đọc thưa mỗi 40 giây: 50%. Sản phẩm ế đọc mỗi 100 giây với TTL 60: mỗi lần đọc đều gặp bản đã hết hạn, 0%, cache vô dụng. Đừng đặt một TTL chung cho mọi thứ mà không nhìn tần suất đọc.`,
  `Cho học viên vẽ dòng thời gian trước khi bấm. TTL 20 giây: lần đọc sau, 25 giây sau, luôn gặp bản đã hết hạn, nên 0%. TTL 60 giây: t bằng 0 miss; 25 và 50 hit; 75 miss nạp lại; 100 và 125 hit; 150 miss. Chu kỳ miss, hit, hit là hai phần ba, khoảng 66,7%. TTL ngắn hơn khoảng cách giữa hai lần đọc thì cache vô dụng với key đó.`,
  `Trình duyệt và CDN làm theo header HTTP server gửi kèm phản hồi. Đọc hình từ trên xuống. Lần đầu server trả 200 kèm nội dung, ETag a1b2c3 và max-age 60. Trong 60 giây trình duyệt dùng bản lưu mà không gửi request nào. Hết hạn, bản lưu chưa bị vứt: trình duyệt hỏi lại với If-None-Match kèm ETag. Chưa đổi thì server trả 304, không có nội dung, trình duyệt dùng tiếp bản lưu: vẫn tốn một vòng mạng nhưng tiết kiệm phần nội dung nặng. Việc hỏi lại này gọi là validation.`,
  `Các từ khoá còn lại. no-cache không phải không cache: cache được lưu nhưng phải validate trước mỗi lần dùng lại. Muốn cấm lưu là no-store; nhưng chuẩn HTTP cũng nói no-store không đủ bảo đảm riêng tư, dữ liệu nhạy cảm vẫn cần TLS và xác thực. private: CDN không lưu, trình duyệt được lưu. s-maxage như max-age nhưng chỉ cho cache dùng chung. Thêm một chỗ hay nhầm: thiếu header Vary thì CDN có thể trả nhầm biến thể, ví dụ bản nén cho client không hỗ trợ nén.`,
  `Giả định ảnh sản phẩm 200 KB, 10.000 lượt tải mỗi giây, gửi với max-age 86400, tức một ngày. Không CDN, origin phát khoảng 2 GB mỗi giây. Có CDN với hit ratio 98%, giả định, origin chỉ nhận 2%, tức 200 request mỗi giây, 40 MB mỗi giây, giảm 50 lần. 98% là giả định cho ảnh nóng; mỗi edge tự nạp lần đầu nên ảnh ít người xem hoặc edge nguội hit thấp hơn nhiều, hãy đo. Thay ảnh mà giữ URL thì người dùng còn thấy ảnh cũ đến hết max-age hoặc đến khi purge; cách thường dùng là đổi URL khi đổi nội dung, gắn mã băm vào tên tệp.`,
  `Cho học viên chọn header trước khi bấm. no-cache là sai: nó vẫn cho phép lưu, kể cả ở cache dùng chung, chỉ bắt validate trước khi dùng lại. Yêu cầu đầu là private: CDN không lưu, trình duyệt được lưu. Thêm yêu cầu máy dùng chung thì no-store: không cache nào lưu, đổi lại mất tốc độ khi quay lại trang.`,
  `Hệ thống thật hiếm khi dùng một tầng. Giả định 10.000 request mỗi giây vào thông tin sản phẩm. L1 hit 60%, hợp lý khi một nhóm nhỏ sản phẩm hot chiếm đa số lượt xem: 6.000 dừng ở L1, 4.000 đi tiếp xuống Redis. Redis hit 90% trên phần đó: 3.600 hit, 400 xuống database, bằng 20% ngưỡng 2.000. Hit ratio tổng hợp là một trừ 400 chia 10.000, bằng 96%, dù từng tầng chỉ báo 60% và 90%.`,
  `Độ trễ trung bình: mọi request qua L1; 40% thêm Redis; 4% thêm database. 0,6 nhân 0,05 cộng 0,36 nhân 1,05 cộng 0,04 nhân 21,05, ra 1,25 mili-giây; bỏ qua chi phí ghi ngược vào cache, bài cache-patterns sẽ tính đủ. Chỉ Redis ở 90% thì 3,0 mili-giây và 1.000 truy vấn mỗi giây xuống database, tức 50% ngưỡng. Thêm L1 vẫn đáng: Redis chỉ nhận 4.000 thay vì 10.000 và database còn 400. Cảnh báo: phép so sánh giữ Redis 90% nguyên; thực tế có L1 phía trước thì Redis chỉ thấy key nguội nên hit thường thấp hơn. 400 là cận lạc quan, phải đo lại.`,
  `Điều cần rút ra: hit ratio của từng tầng tính trên lượng request tới tầng đó. Redis báo 90% nhưng chỉ thấy 4.000 request mỗi giây. Lấy 10.000 nhân 10% ra 1.000 là sai gấp 2,5 lần; đúng là 400.`,
  `Cho học viên tính. Miss tổng bằng 50% nhân 20%, bằng 10%, nên hit ratio tổng hợp 90%; database nhận 10.000 nhân 10%, bằng 1.000 truy vấn mỗi giây. Sai thường gặp là lấy 80% làm hit ratio chung rồi kết luận 2.000.`,
  `Ba đánh đổi. Gần người dùng hay dễ kiểm soát: càng gần thì request bị chặn càng sớm, nhanh hơn và giảm tải nhiều hơn với dữ liệu dùng chung, ít đổi; đổi lại nhiều bản sao hơn, ít quyền thu hồi hơn, các bản có thể lệch nhau. TTL dài hay ngắn: chọn theo dữ liệu được phép cũ bao lâu. Thêm tầng là thêm độ phức tạp: mỗi tầng là một nơi nữa để theo dõi và làm mới; chỉ thêm khi số đo cho thấy cần.`,
  `Cách chọn. Trước hết đo: hit ratio, tải database, dữ liệu nào bị đọc lặp lại. Key chỉ đọc một lần thì cache vô ích; truy vấn chậm vì thiếu index thì sửa truy vấn trước, vì cache che lỗi thiết kế chứ không sửa nó. Rồi trả lời hai trục tách bạch, mỗi bảng dừng ở câu Có đầu tiên. Trục A là header HTTP, quyết định ai được giữ bản sao: dữ liệu riêng từng người thì private, thêm no-store nếu trình duyệt cũng không được giữ; nội dung chung hầu như không đổi thì CDN với max-age dài và đổi URL khi đổi nội dung; nội dung chung đổi khá thường xuyên thì no-cache, rẻ nhờ 304, hoặc s-maxage ngắn.`,
  `Trục B là server-side, độc lập với trục A: dữ liệu riêng từng người vẫn có thể ở Redis nếu key chứa định danh người dùng. B1: dữ liệu nhỏ, đọc cực nhiều, ít đổi, chấp nhận các server lệch nhau vài giây, thì L1 với TTL ngắn. B2: nhiều server cần thấy cùng một bản, hoặc dữ liệu quá lớn cho RAM của app, thì Redis hoặc Memcached. Không câu nào ở trục A đúng thì vẫn đặt header tường minh, ví dụ no-cache, đừng để trình duyệt tự đoán. B1 và B2 ghép được; dữ liệu nhạy độ cũ như giá, tồn kho thường chỉ nên ở B2 với TTL ngắn. Đây là công cụ, không phải luật.`,
  `Quay lại 12 giờ: 10.000 lượt xem mỗi giây, database chịu 2.000. Mô tả và thông số sản phẩm ít đổi: L1 TTL ngắn cộng Redis, còn 400 truy vấn mỗi giây, hết chạm trần. Giá: chỉ Redis, TTL ngắn, không L1, vì lệch giá giữa các server là lỗi khách thấy được, đúng checkpoint 1. Ảnh: CDN, max-age dài, URL có mã băm, origin khoảng 200 request mỗi giây. Tài khoản, đơn hàng: private, không qua CDN. Mỗi loại dữ liệu một lựa chọn, theo đặc điểm dữ liệu chứ không theo công nghệ.`,
  `Cho học viên làm cả ba câu, mỗi câu một tầng và một cách hỏng. Banner: CDN với max-age dài, URL có mã băm; hỏng khi giữ URL lúc thay banner. Mô tả sản phẩm: L1 TTL ngắn cộng Redis; hỏng khi các server lệch nhau tối đa một TTL, hoặc Redis chết làm database từ 400 lên 4.000 mỗi giây, vượt 2.000. Đơn hàng của tôi: private hoặc no-store, không qua CDN; quên private thì cache dùng chung có thể đưa đơn của người này cho người khác.`,
  `Mỗi tầng hỏng một kiểu. L1 mỗi server một bản: với TTL 60 giây, sau khi đổi giá khoảng 60 giây các server trả giá khác nhau. Redis chết: mọi request L1 bỏ lỡ đổ xuống database. CDN hay trình duyệt giữ bản cũ khi đổi ảnh mà giữ URL. Và nặng nhất về riêng tư: dữ liệu cá nhân lọt vào cache dùng chung, người này thấy dữ liệu người kia, do thiếu private, no-store hay Vary, hoặc CDN cấu hình cache bất kể header.`,
  `Phóng to sự cố Redis chết. Bình thường database chỉ nhận 400 mỗi giây. Redis chết thì toàn bộ 4.000 request L1 bỏ lỡ đổ xuống database, gấp 10 lần, vượt ngưỡng 2.000, và database sập theo. Giảm thiểu: Redis có bản dự phòng, database chịu được tải dự phòng; phần sâu hơn ở bài cache-failure-modes.`,
  `Ba điều mang về. Một: cache xếp tầng từ trình duyệt, CDN, L1, Redis tới database; càng gần người dùng càng nhanh và giảm tải nhiều hơn nhưng càng khó làm mới và thu hồi. Hai: đo bằng miss ratio và tải database, và nhớ hit ratio từng tầng tính trên lượng request tới tầng đó. Ba: TTL đổi độ tươi lấy hit ratio, phụ thuộc tần suất đọc; header HTTP điều khiển trình duyệt và CDN, no-cache là luôn hỏi lại, no-store mới là đừng lưu. Ảnh bìa ghi công ở cuối trang. Bài sau: ai nạp và ghi cache, tức cache-patterns.`,
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16,
  P17, P18, P19, P20, P21, P22, P23, P24, P25, P26, P27, P28, P29, P30, P31, P32,
] satisfies Page[];
