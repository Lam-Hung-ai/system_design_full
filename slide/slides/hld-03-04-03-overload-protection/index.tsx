// lesson: hld/scale-and-performance/rate-limiting/overload-protection
// code: HLD 3.4.3
// source: content/10-hld/03-scale-and-performance/04-rate-limiting/03-overload-protection/content.md
// content-sha: 7ae8ac9ca342
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng content.md; không thêm tuyên bố mới.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Beat,
  Beats,
  Chip,
  Compare,
  Diagram,
  Em,
  Fact,
  Fit,
  Glass,
  Grid,
  Icon,
  Lede,
  LineChart,
  Myth,
  Num,
  Point,
  QA,
  QueueFlow,
  Quote,
  Reveal,
  SceneKitchen,
  SceneQueue,
  Stack,
  StackedBars,
  Stat,
  Table,
  cv,
  defineStage,
  formatVi,
  kitCoverTransition,
  kitTransition,
  toneColor,
} from '../../kit';
import type { IconName, Tone } from '../../kit';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: 'HLD 3.4.3', module: 'Rate Limiting & Traffic Management' };
const QUESTION =
  'Khi tổng tải vượt khả năng xử lý dù mọi khách đều đúng hạn mức, hệ thống nên bỏ request nào, làm trơn lưu lượng ra sao, và ai được ưu tiên để phần còn lại vẫn được phục vụ tốt?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ thành phần riêng của deck */

const vi = (v: number) => String(v).replace('.', ',');

/** Hàng chip căn giữa, vào trang trễ. */
const Chips = ({ delay = 900, children, mt = 16 }: { delay?: number; children: ReactNode; mt?: number }) => (
  <Reveal delay={delay} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginTop: mt }}>
    {children}
  </Reveal>
);

/** Chấm màu + nhãn cho chú giải. */
const Key = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, fontSize: 28, color: 'var(--k-soft)' }}>
    <i style={{ width: 22, height: 22, borderRadius: 6, background: toneColor(tone), boxShadow: `0 0 14px -2px ${toneColor(tone)}` }} />
    {children}
  </span>
);

/** Thẻ gọn cho một cách ngây thơ: icon + tên + kiểu hỏng + lý do. */
const Naive = ({ icon, tone, title, kind, body, delay }: { icon: IconName; tone: Tone; title: ReactNode; kind: ReactNode; body: ReactNode; delay: number }) => (
  <Glass tone={tone} delay={delay} style={{ padding: '30px 40px 34px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <Icon name={icon} size={48} tone={tone} glow />
      <span className="k-serif" style={{ fontSize: 46, lineHeight: 1.15 }}>{title}</span>
      <span className="k-label" style={{ marginLeft: 'auto', color: toneColor(tone), fontSize: 24 }}>{kind}</span>
    </div>
    <div style={{ fontSize: 32, lineHeight: 1.4, color: 'var(--k-muted)', fontWeight: 300, marginTop: 14, textWrap: 'pretty' }}>{body}</div>
  </Glass>
);

/** Phép tính một dòng, chữ mono lớn. */
const Calc = ({ children, tone, delay }: { children: ReactNode; tone?: Tone; delay: number }) => (
  <Reveal delay={delay}>
    <div className="k-num" style={{ fontSize: 40, lineHeight: 1.25, padding: '10px 0', whiteSpace: 'nowrap', color: tone ? toneColor(tone) : 'var(--k-soft)' }}>
      {children}
    </div>
  </Reveal>
);

/** Hai trục thời gian: request đến lúc t (trên) được xử lý lúc 3t (dưới). */
const TimeMap = () => {
  const W = 1680;
  const H = 560;
  const L = 150;
  const R = 90;
  const T = 130;
  const B = 420;
  const max = 12;
  const x = (v: number) => L + (v / max) * (W - L - R);
  const arrivals = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
  const ticks = [0, 2.5, 5, 7.5, 10, 12];
  const bad = toneColor('bad');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', overflow: 'visible' }}>
      {/* trục; đoạn đỏ = vùng hỏng */}
      {[T, B].map((y) => (
        <line key={y} x1={L} x2={x(max)} y1={y} y2={y} stroke="rgba(255,255,255,.28)" strokeWidth={2} />
      ))}
      <line x1={x(2.5)} x2={x(max)} y1={T} y2={T} stroke={bad} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
      <line x1={x(7.5)} x2={x(max)} y1={B} y2={B} stroke={bad} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
      <text className="k-ax" x={x(2.5)} y={T - 70} style={{ fill: 'var(--k-bad)', fontSize: 26 }}>
        đến sau 2,5 s: chờ hơn 5 s, client đã bỏ đi
      </text>
      <text className="k-ax" x={x(7.5) + 24} y={B + 92} style={{ fill: 'var(--k-bad)', fontSize: 26 }}>
        từ 7,5 s: toàn request quá hạn
      </text>
      <text className="k-label" x={L - 28} y={T + 9} textAnchor="end" style={{ fill: 'var(--k-soft)', fontSize: 26 }}>
        ĐẾN
      </text>
      <text className="k-label" x={L - 28} y={B + 9} textAnchor="end" style={{ fill: 'var(--k-soft)', fontSize: 26 }}>
        XỬ LÝ
      </text>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={T - 8} y2={T + 8} stroke="rgba(255,255,255,.4)" strokeWidth={2} />
          <line x1={x(t)} x2={x(t)} y1={B - 8} y2={B + 8} stroke="rgba(255,255,255,.4)" strokeWidth={2} />
          <text className="k-ax" x={x(t)} y={T - 24} textAnchor="middle">
            {vi(t)} s
          </text>
          <text className="k-ax" x={x(t)} y={B + 44} textAnchor="middle">
            {vi(t)} s
          </text>
        </g>
      ))}
      {/* đường nối t → 3t */}
      {arrivals.map((t, i) => {
        const good = t <= 2.5;
        const edge = t === 2.5;
        const col = toneColor(edge ? 'warn' : good ? 'ok' : 'bad');
        return (
          <g key={t}>
            <path
              className="k-draw"
              d={`M${x(t)} ${T + 12} L${x(3 * t)} ${B - 12}`}
              pathLength={1}
              stroke={col}
              strokeWidth={edge ? 6 : 3.5}
              fill="none"
              strokeLinecap="round"
              style={{ ...cv({ '--d': `${300 + i * 140}ms` }), opacity: edge ? 1 : 0.7, filter: edge ? `drop-shadow(0 0 10px ${col})` : undefined }}
            />
            <circle className="k-popin" cx={x(t)} cy={T} r={9} fill={col} style={cv({ '--d': `${200 + i * 140}ms` })} />
            <circle className="k-popin" cx={x(3 * t)} cy={B} r={9} fill={col} style={cv({ '--d': `${1300 + i * 140}ms` })} />
          </g>
        );
      })}
      <text className="k-ax k-popin" x={x(7.5) - 24} y={B + 92} textAnchor="end" style={{ ...cv({ '--d': '1900ms' }), fill: 'var(--k-warn)', fontSize: 26 }}>
        “còn tốt” cuối cùng: đến 2,5 s → xử lý 7,5 s
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="3.4.3"
    kicker="Rate Limiting · Bài 03"
    title={
      <>
        Khi <Em>quá tải</Em>
      </>
    }
    question={QUESTION}
    scene={<SceneQueue width={1100} tone="bad" />}
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống · flash sale 20:00" glow="tr" title={<>CPU kín, mà <Em>gần như không ai</Em> nhận được kết quả</>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 24 }}>
      <Stat value={1000} unit="req/s" label="sức chứa dịch vụ thanh toán (giả định)" delay={200} labelW={440} size={150} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={3000} unit="req/s" label="lúc 20:00:00, mỗi khách vẫn đúng hạn mức" tone="bad" delay={440} labelW={440} size={150} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={5} unit="s" label="timeout của client; hàng đợi FIFO không giới hạn" tone="warn" delay={680} labelW={440} size={150} />
      </div>
    </div>
    <Reveal delay={1100} style={{ marginTop: 80 }}>
      <Lede>
        Vài giây sau, trang thanh toán đứng hình. Tải giảm về 1.000/giây mà hệ thống <b>vẫn không hồi phục</b> ngay. Vì sao?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · bốn cách ngây thơ */

const P3: Page = () => (
  <Page_ eyebrow="Bốn cách ngây thơ" glow="bl" title={<>Bốn cách, <Em>bốn kiểu</Em> hỏng</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 8 }}>
      <Naive icon="expand" tone="warn" delay={150} title="Autoscale" kind="chậm" body="Instance mới cần vài phút (giả định 3–5 phút); đợt tăng chỉ vài chục giây." />
      <Naive icon="clock" tone="warn" delay={300} title="Tăng timeout, hàng đợi" kind="dời vấn đề" body="Timeout 30 s: quá hạn từ giây 15 thay vì 2,5, kèm hàng đợi khổng lồ." />
      <Naive icon="user" tone="accent" delay={450} title="Siết limit theo khách" kind="sai đối tượng" body="Mỗi khách đều đúng hạn mức; tổng mới là vấn đề. Siết hơn thì chặn oan." />
      <Naive icon="queue" tone="bad" delay={600} title="Xử lý tới hết" kind="vô ích" body="Server bận hết công suất cho những request client đã bỏ đi." />
    </div>
    <Reveal delay={1000} style={{ marginTop: 48 }}>
      <Lede style={{ fontSize: 42, maxWidth: 1680 }}>
        Câu hỏi thật: <b>bỏ phần nào, bảo vệ phần nào</b>, và bỏ bằng cách nào cho <b>rẻ</b>?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · trực giác */

const P4: Page = () => (
  <Page_ eyebrow="Trực giác" glow="c" title={<>Nhà hàng 20 bàn nói <Em>“hết bàn”</Em> ngay ở cửa</>} titleSize="sm">
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 56, alignItems: 'center' }}>
        <Reveal delay={150} from="none">
          <SceneKitchen width={960} />
        </Reveal>
        <div>
          <Reveal delay={600}>
            <Lede style={{ fontSize: 38 }}>
              Nhận hết vào bếp thì ai cũng chờ hai tiếng rồi bỏ về, bếp vẫn nấu cho người đã đi. Từ chối ở cửa: người được nhận vẫn được phục vụ bình thường, người bị từ chối <b>biết sớm</b>.
            </Lede>
          </Reveal>
          <Beat>
            <Lede style={{ fontSize: 34, color: 'var(--k-warn)', marginTop: 30 }}>
              Chỗ sai: request đang chờ <b style={{ color: 'var(--k-warn)' }}>giữ kết nối, bộ nhớ, luồng</b> của server; và client tự động thử lại tức thì nếu không được dặn khác.
            </Lede>
          </Beat>
        </div>
      </div>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · goodput khác throughput */

const P5: Page = () => (
  <Page_ eyebrow="Thuật ngữ trung tâm" glow="tl" title={<>Throughput kín, <Em>goodput</Em> bằng 0</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: 12 }}>
      <Stat value={1000} unit="req/s" label="throughput: server xử lý mỗi giây, hết công suất" tone="accent" delay={200} labelW={560} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 80 }}>
        <Stat value={0} unit="req/s" label="goodput từ giây 7,5 trong tình huống mở đầu" tone="bad" delay={450} labelW={560} />
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 72 }}>
      <Fact tag="Goodput" tone="ok" delay={800} size={38}>
        Số request được xử lý xong <b>trước khi client bỏ chờ</b>.
      </Fact>
      <Fact tag="Sức chứa" tone="accent" delay={1000} size={38}>
        Lượng request tối đa mỗi giây với chất lượng chấp nhận được.
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · hàng đợi dài ra */

const P6: Page = () => (
  <Page_ eyebrow="Vì sao goodput sụp" glow="bl" title={<>Hàng đợi dài thêm <Em>2.000</Em> mỗi giây</>}>
    <Fit>
      <QueueFlow arrival={9} service={3} backlog={16} capacity={16} workers={1} backlogTone="bad" sourceLabel="3.000 req/s" queueLabel="FIFO không giới hạn" workerLabel="Server" />
    </Fit>
    <Chips delay={1000}>
      <Chip tone="accent" raw>3.000 − 1.000 = 2.000 mỗi giây</Chip>
      <Chip tone="warn" raw>chờ(t) = 2.000t ÷ 1.000 = 2t giây</Chip>
      <Chip tone="bad" raw>2t = 5 s → t = 2,5 s</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · bảng fig-collapse */

const P7: Page = () => (
  <Page_ fill eyebrow="Hình · hàng đợi FIFO không giới hạn" glow="tr" title={<>Thời gian chờ tăng <Em>2 giây mỗi giây</Em></>}>
    <Table
      compact
      hi={2}
      head={['t', 'Đã tới', 'Đã xử lý', 'Hàng đợi', 'Đến lúc t chờ', 'Timeout 5 s']}
      widths={['10%', '14%', '14%', '14%', '17%', '31%']}
      rows={[
        [<Num>0,5 s</Num>, <Num>1.500</Num>, <Num>500</Num>, <Num>1.000</Num>, <Num>1 s</Num>, <span style={{ color: 'var(--k-ok)' }}>ổn</span>],
        [<Num>1 s</Num>, <Num>3.000</Num>, <Num>1.000</Num>, <Num>2.000</Num>, <Num>2 s</Num>, <span style={{ color: 'var(--k-ok)' }}>ổn</span>],
        [<Num tone="warn">2,5 s</Num>, <Num>7.500</Num>, <Num>2.500</Num>, <Num>5.000</Num>, <Num tone="warn">5 s</Num>, <span style={{ color: 'var(--k-warn)' }}>chạm timeout</span>],
        [<Num>5 s</Num>, <Num>15.000</Num>, <Num>5.000</Num>, <Num>10.000</Num>, <Num tone="bad">10 s</Num>, <b style={{ color: 'var(--k-bad)' }}>quá hạn</b>],
        [<Num tone="bad">7,5 s</Num>, <Num>22.500</Num>, <Num>7.500</Num>, <Num>15.000</Num>, <Num tone="bad">15 s</Num>, <span style={{ color: 'var(--k-bad)' }}>quá hạn; request “còn tốt” cuối cùng vừa được xử lý</span>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8 · goodput vs throughput (biểu đồ trung tâm) */

const P8: Page = () => (
  <Page_ eyebrow="Mô phỏng quá tải · không shedding" glow="c" title={<>Server không nghỉ, <Em>goodput</Em> vẫn rơi về 0</>}>
    <Fit>
      <LineChart
        width={1680}
        height={560}
        xmax={10}
        ymax={1250}
        xticks={[0, 2.5, 5, 7.5, 10]}
        yticks={[0, 500, 1000]}
        xfmt={(v) => `${vi(v)} s`}
        yfmt={(v) => formatVi(v)}
        series={[
          { name: 'good', label: 'goodput', pts: [[0, 1000], [7.5, 0], [10, 0]], tone: 'ok', step: true },
          { name: 'thr', label: 'throughput', pts: [[0, 1000], [10, 1000]], tone: 'accent', dashed: true },
        ]}
        marks={[
          { x: 2.5, y: 1000, label: '2,5 s: request mới bắt đầu quá hạn', tone: 'warn', dy: -34 },
          { x: 7.5, y: 0, label: '7,5 s: goodput = 0', tone: 'bad', dy: -30, dx: -24, anchor: 'end' },
        ]}
      />
    </Fit>
    <Chips delay={1700} mt={4}>
      <Chip tone="accent" raw>trục dọc: req/s · throughput 1.000 suốt</Chip>
      <Chip tone="warn" raw>hỏng từ giây 2,5, lộ ra ở giây 7,5</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · đến lúc t, xử lý lúc 3t */

const P9: Page = () => (
  <Page_ eyebrow="Đọc bảng (giả định minh hoạ)" glow="tl" title={<>Đến lúc t, được xử lý lúc <Em>t + 2t = 3t</Em></>}>
    <Fit>
      <TimeMap />
    </Fit>
    <Chips delay={2100} mt={8}>
      <Chip tone="ok" raw>đến trước 2,5 s: chờ ≤ 5 s, còn kịp</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · không tự hồi phục */

const P10: Page = () => (
  <Page_ eyebrow="Vì sao không tự hồi phục" glow="br" title={<>Tải về 1.000/giây, hàng đợi <Em>không co lại</Em></>}>
    <Beats>
      <Fit>
        <QueueFlow arrival={3} service={3} backlog={16} capacity={16} workers={1} backlogTone="bad" sourceLabel="1.000 req/s" queueLabel="request cũ" workerLabel="Server" />
      </Fit>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, marginTop: 8 }}>
        <Fact tag="Tải = sức chứa" tone="warn" delay={700} size={32}>
          Hàng đợi chỉ co khi tải <b>thấp hơn</b> sức chứa.
        </Fact>
        <Fact tag="Thử lại" tone="bad" delay={900} size={32}>
          Client bị timeout thử lại, hàng đợi dài thêm.
        </Fact>
        <Fact tag="Bộ nhớ (giả định)" tone="accent" delay={1100} size={32}>
          15.000 request × 10 KB ≈ <b>150 MB</b>.
        </Fact>
      </div>
      <Beat>
        <Lede style={{ fontSize: 32, marginTop: 26, maxWidth: 1680 }}>
          Kiểm tra <b>deadline</b> khi lấy ra và bỏ request quá hạn: giúp, nhưng chưa đủ. Vẫn tốn công đọc và bỏ từng cái, hàng đợi vẫn chiếm bộ nhớ.
        </Lede>
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 11 · checkpoint 1 */

const P11: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>500 req/s, tải <Em>1.500</Em>, timeout 4 s</>}>
    <QA
      q="Hàng đợi FIFO không giới hạn. (a) Request đến lúc t chờ bao lâu? (b) Từ giây nào request mới chắc chắn quá hạn? (c) Từ giây nào server chỉ còn xử lý request vô ích?"
      a={
        <>
          (a) Hàng dài thêm 1.500 − 500 = 1.000 mỗi giây; chờ = 1.000t ÷ 500 = <b style={{ color: 'var(--k-ok)' }}>2t</b>. (b) 2t = 4 → <b style={{ color: 'var(--k-ok)' }}>t = 2 giây</b>. (c) Đến lúc t, xử lý lúc 3t; request cuối còn kịp (t = 2) được xử lý lúc <b style={{ color: 'var(--k-ok)' }}>6 giây</b>. Sai thường gặp: chờ hàng đợi “đầy”; hàng đợi không giới hạn không bao giờ đầy.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 12 · khái niệm load shedding */

const P12: Page = () => (
  <Page_ eyebrow="Khái niệm" glow="tr" title={<>Load shedding: <Em>từ chối sớm</Em>, có chủ đích</>}>
    <Quote size={50} delay={200}>
      Chủ động từ chối một phần request khi sắp hoặc đang quá tải, trước khi chúng tốn tài nguyên hay xếp hàng dài, để phần được nhận vẫn được phục vụ đúng hạn.
    </Quote>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 64 }}>
      <Fact tag="Rate limiting theo khách" tone="accent" delay={700} size={38}>
        Dựa trên <b>khách nào</b> gửi.
      </Fact>
      <Fact tag="Load shedding" tone="ok" delay={900} size={38}>
        Dựa trên <b>tình trạng của chính server</b>.
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · fig-shed */

const P13: Page = () => (
  <Page_ fill eyebrow="Hình · cửa nhận" glow="c" title={<>Đạt giới hạn: <Em>từ chối ngay</Em>, không xếp hàng</>} titleSize="sm">
    <Diagram
      width={1680}
      height={520}
      nodes={[
        { id: 'q', x: 190, y: 250, label: 'Request đến', icon: 'users', size: 'lg', w: 300 },
        { id: 'a', x: 780, y: 250, label: 'Cửa nhận', sub: 'đếm request đang xử lý', icon: 'gauge', tone: 'accent', size: 'lg', w: 440, h: 220, breathe: true },
        { id: 'w', x: 1430, y: 90, label: 'Xử lý', icon: 'server', tone: 'ok', size: 'lg', w: 340 },
        { id: 'x', x: 1430, y: 420, label: 'Từ chối ngay', sub: '503 + Retry-After', icon: 'cross', tone: 'bad', size: 'lg', w: 380 },
      ]}
      edges={[
        { from: 'q', to: 'a', dur: 2.2 },
        { from: 'a', to: 'w', tone: 'ok', label: 'dưới giới hạn', dur: 2.8 },
        { from: 'a', to: 'x', tone: 'bad', label: 'đạt giới hạn', dur: 2.8, delay: -1.4 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 14 · Định luật Little */

const P14: Page = () => (
  <Page_ eyebrow="Giới hạn bao nhiêu? · Định luật Little" glow="tl" title={<>Đang xử lý = thông lượng × <Em>thời gian xử lý</Em></>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 1fr 90px 1fr', alignItems: 'center', marginTop: 12 }}>
      <Stat value={1000} unit="req/s" label="sức chứa (giả định)" delay={200} labelW={420} />
      <div className="k-serif" style={{ fontSize: 110, color: 'var(--k-muted)', textAlign: 'center' }}>×</div>
      <Stat value={0.1} decimals={1} unit="s" label="mỗi request (giả định)" delay={450} labelW={420} />
      <div className="k-serif" style={{ fontSize: 110, color: 'var(--k-muted)', textAlign: 'center' }}>=</div>
      <Stat value={100} unit="request" label="đang xử lý cùng lúc" tone="ok" delay={700} labelW={420} />
    </div>
    <Reveal delay={1200} style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 80 }}>
      <Chip tone="accent" raw>L = λW · ở trạng thái ổn định</Chip>
      <Chip tone="ok" raw>giới hạn quanh 100, thêm dư: ví dụ 120</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 15 · tự co khi backend chậm */

const P15: Page = () => (
  <Page_ eyebrow="Backend chậm: 0,1 s → 0,5 s mỗi request" glow="br" title={<>Giới hạn đang xử lý <Em>tự co lại</Em></>}>
    <Fit>
      <Compare
        left={{
          label: 'Giới hạn tốc độ 1.000 req/s',
          tone: 'bad',
          children: <Stat value={500} unit="đang xử lý" tone="bad" size={128} delay={300} label={<>1.000 × 0,5 = 500, gấp <b>5 lần</b> mức chịu tốt (100). Hệ thống chìm.</>} />,
        }}
        right={{
          label: 'Giới hạn đang xử lý 100',
          tone: 'ok',
          children: <Stat value={200} unit="req/s tối đa" tone="ok" size={128} delay={600} label={<>100 ÷ 0,5 = 200; phần thừa bị <b>từ chối ngay</b>, không xếp hàng.</>} />,
        }}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 16 · chi phí từ chối */

const P16: Page = () => (
  <Page_ eyebrow="Từ chối cũng không miễn phí (giả định 5%)" glow="tr" title={<>Goodput <Em>≈ 895</Em>, không phải 1.000</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 56, alignItems: 'center' }}>
      <div>
        <Calc delay={200}>a × 1 + (3.000 − a) × 0,05 = 1.000</Calc>
        <Calc delay={450}>0,95 × a = 1.000 − 150 = 850</Calc>
        <Calc delay={700} tone="ok">a ≈ 895 req/s</Calc>
      </div>
      <Reveal delay={900}>
        <Lede style={{ fontSize: 34 }}>
          3.000 req/s vào, sức chứa 1.000 đơn vị công mỗi giây; từ chối một request tốn <b>1/20</b> công xử lý đầy đủ.
        </Lede>
      </Reveal>
    </div>
    <div style={{ marginTop: 56 }}>
      <StackedBars
        delay={1100}
        max={1000}
        labelW={470}
        labelSize={36}
        barH={92}
        gap={34}
        rows={[
          {
            label: 'Có load shedding',
            sub: '1.000 đơn vị công mỗi giây',
            segments: [
              { value: 895, tone: 'ok', label: '895 xử lý → goodput' },
              { value: 105, tone: 'warn', label: '105' },
            ],
          },
          {
            label: 'Hàng đợi không giới hạn',
            sub: 'từ giây 7,5',
            segments: [{ value: 1000, tone: 'bad', label: '1.000 xử lý request đã quá hạn → goodput 0' }],
          },
        ]}
      />
    </div>
    <Reveal delay={2000} style={{ display: 'flex', justifyContent: 'center', gap: 44, marginTop: 30 }}>
      <Key tone="ok">xử lý hữu ích</Key>
      <Key tone="warn">công dùng để từ chối</Key>
      <Key tone="bad">công phí phạm</Key>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 17 · checkpoint 2 */

const P17: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>400 req/s, mỗi request <Em>50 ms</Em></>}>
    <QA
      q="(a) Giới hạn số request đang xử lý nên khoảng bao nhiêu? (b) Backend chậm, mỗi request 250 ms. Vẫn nhận 400 req/s thì đang xử lý bao nhiêu? Giới hạn ở 30 thì thông lượng tối đa là bao nhiêu?"
      a={
        <>
          (a) 400 × 0,05 = <b style={{ color: 'var(--k-ok)' }}>20</b>. (b) Không giới hạn: 400 × 0,25 = <b style={{ color: 'var(--k-bad)' }}>100</b> đang xử lý (gấp 5 lần). Giới hạn 30: 30 ÷ 0,25 = <b style={{ color: 'var(--k-ok)' }}>120 req/s</b>, phần còn lại bị từ chối ngay. Giới hạn theo số đang xử lý tự co khi backend chậm; giới hạn tốc độ cố định thì không.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 18 · fig-priority */

const P18: Page = () => (
  <Page_ fill eyebrow="Hình · ưu tiên request" glow="bl" title={<>Phân loại trước cửa: thiếu sức thì <Em>bỏ mức 3 trước</Em></>} titleSize="sm">
    <Diagram
      width={1540}
      height={600}
      nodes={[
        { id: 'r', x: 85, y: 300, label: 'Request', icon: 'users', size: 'sm', w: 150, h: 130 },
        { id: 'c', x: 340, y: 300, label: 'Phân loại', sub: 'endpoint, danh tính', icon: 'split', size: 'md', w: 240, h: 170 },
        { id: 'p1', x: 650, y: 85, label: 'Mức 1', sub: 'thanh toán', icon: 'shield', tone: 'ok', size: 'sm', w: 250, h: 150 },
        { id: 'p2', x: 650, y: 300, label: 'Mức 2', sub: 'duyệt hàng', icon: 'layers', tone: 'accent', size: 'sm', w: 250, h: 150 },
        { id: 'p3', x: 650, y: 515, label: 'Mức 3', sub: 'phân tích, báo cáo', icon: 'chart', tone: 'warn', size: 'sm', w: 250, h: 150 },
        { id: 'a', x: 950, y: 300, label: 'Cửa nhận', sub: 'còn công suất?', icon: 'gauge', size: 'md', w: 240, h: 170, breathe: true },
        { id: 'w', x: 1415, y: 110, label: 'Xử lý', icon: 'server', tone: 'ok', size: 'sm', w: 240, h: 130 },
        { id: 'x', x: 1415, y: 500, label: 'Từ chối', sub: '+ Retry-After', icon: 'cross', tone: 'bad', size: 'sm', w: 240, h: 150 },
      ]}
      edges={[
        { from: 'r', to: 'c', dur: 2.2 },
        { from: 'c', to: 'p1', tone: 'ok', dur: 2.6 },
        { from: 'c', to: 'p2', dur: 2.6, delay: -0.8 },
        { from: 'c', to: 'p3', tone: 'warn', dur: 2.6, delay: -1.6 },
        { from: 'p1', to: 'a', tone: 'ok', pulse: false },
        { from: 'p2', to: 'a', pulse: false },
        { from: 'p3', to: 'a', tone: 'warn', pulse: false },
        { from: 'a', to: 'w', tone: 'ok', label: 'đủ', dur: 2.8 },
        { from: 'a', to: 'x', tone: 'bad', label: 'bỏ 3, rồi 2', dur: 2.8, delay: -1.4 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 19 · ngưỡng theo mức */

const P19: Page = () => (
  <Page_ eyebrow="Cửa nhận quyết định theo mức" glow="tr" title={<>Mỗi mức một ngưỡng: mức thấp <Em>bị chặn trước</Em></>} titleSize="sm">
    <Fit>
      <Bars
        labelW="auto"
        max={100}
        marks={[
          { value: 70, label: '70%', tone: 'warn' },
          { value: 90, label: '90%', tone: 'accent' },
        ]}
        items={[
          { label: 'Mức 3 · nền', value: 70, tone: 'warn', text: 'nhận khi dưới 70%' },
          { label: 'Mức 2 · thường', value: 90, tone: 'accent', text: 'dưới 90%' },
          { label: 'Mức 1 · quan trọng', value: 100, tone: 'ok', text: 'tới 100%' },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, marginTop: 8 }}>
      <Chip tone="warn" raw>ngưỡng theo % giới hạn đang xử lý · giả định minh hoạ</Chip>
      <Chip tone="accent" keepCase>Google SRE: CRITICAL_PLUS · CRITICAL · SHEDDABLE_PLUS · SHEDDABLE</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 20 · ví dụ ngẫu nhiên vs ưu tiên */

const P20: Page = () => (
  <Page_ eyebrow="Ví dụ (giả định) · sức chứa 1.000 req/s" glow="c" title={<>Ưu tiên: <Em>không mất thanh toán nào</Em></>}>
    <div style={{ marginTop: 8 }}>
      <StackedBars
        delay={150}
        max={1500}
        labelW={420}
        labelSize={36}
        barH={84}
        gap={52}
        textW={330}
        showValues
        marks={[{ value: 1000, label: 'sức chứa 1.000' }]}
        rows={[
          { label: 'Nhu cầu', sub: 'tổng 1.500, vượt 500', segments: [{ value: 300, tone: 'ok' }, { value: 500, tone: 'accent' }, { value: 700, tone: 'dim' }], text: '1.500', textTone: 'dim' },
          { label: 'Bỏ ngẫu nhiên', sub: '≈ 66,7% mỗi loại', segments: [{ value: 200, tone: 'ok' }, { value: 333, tone: 'accent' }, { value: 467, tone: 'dim' }], text: 'mất 100 thanh toán', textTone: 'bad' },
          { label: 'Bỏ theo ưu tiên', sub: 'mức thấp trước', segments: [{ value: 300, tone: 'ok' }, { value: 500, tone: 'accent' }, { value: 200, tone: 'dim' }], text: 'mất 0 thanh toán', textTone: 'ok' },
        ]}
      />
    </div>
    <Reveal delay={1500} style={{ display: 'flex', justifyContent: 'center', gap: 48, marginTop: 56 }}>
      <Key tone="ok">thanh toán</Key>
      <Key tone="accent">duyệt hàng</Key>
      <Key tone="dim">phân tích hành vi</Key>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 21 · checkpoint 3 */

const P21: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Sức chứa 800, nhu cầu <Em>1.100</Em></>}>
    <QA
      q="Thanh toán 200, duyệt hàng 400, gợi ý sản phẩm 500. Ưu tiên thanh toán > duyệt hàng > gợi ý thì mỗi loại được bao nhiêu? Bỏ ngẫu nhiên thì mất khoảng bao nhiêu lượt thanh toán?"
      a={
        <>
          Ưu tiên: thanh toán <b style={{ color: 'var(--k-ok)' }}>200</b>, duyệt hàng <b style={{ color: 'var(--k-ok)' }}>400</b>, gợi ý 800 − 600 = <b style={{ color: 'var(--k-ok)' }}>200</b> (bỏ 300). Ngẫu nhiên: 800/1.100 ≈ 72,7% nên thanh toán ≈ 145, mất khoảng <b style={{ color: 'var(--k-bad)' }}>55</b> lượt (27%). Mức ưu tiên do server/gateway quyết định; tin nhãn client tự gắn thì ai cũng khai “quan trọng”.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 22 · traffic shaping */

const P22: Page = () => (
  <Page_ eyebrow="Traffic shaping · lưu lượng ra" glow="tl" title={<>Shaping <Em>giữ lại và thả đều</Em>, không bỏ</>}>
    <Fit>
      <Diagram
        width={1400}
        height={360}
        maxScale={1.4}
        nodes={[
          { id: 'j', x: 160, y: 180, label: 'Job nội bộ', sub: 'burst 60.000 email', icon: 'file', tone: 'warn', size: 'lg', w: 310, h: 250 },
          { id: 'b', x: 700, y: 180, label: 'Bộ đệm', sub: 'làm trơn', icon: 'queue', tone: 'accent', size: 'lg', w: 230, h: 250, breathe: true },
          { id: 'p', x: 1240, y: 180, label: 'Đối tác', sub: 'chịu 100 email/s', icon: 'globe', size: 'lg', w: 310, h: 250 },
        ]}
        edges={[
          { from: 'j', to: 'b', tone: 'warn', label: 'dồn một lúc', dur: 1.2 },
          { from: 'b', to: 'p', tone: 'ok', label: 'đều: 90 email/s', dur: 3.4 },
        ]}
      />
    </Fit>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 8 }}>
      <Fact tag="Policing (rate limiting)" tone="bad" delay={900} size={36}>
        <b>Bỏ</b> phần vượt.
      </Fact>
      <Fact tag="Shaping" tone="ok" delay={1100} size={36}>
        <b>Giữ lại, làm chậm</b> phần vượt; bộ đệm đầy thì vẫn bỏ.
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · ví dụ shaping */

const P23: Page = () => (
  <Page_ eyebrow="Ví dụ (giả định) · 60.000 email, đối tác 100 email/s" glow="br" title={<>Đổi <Em>thời gian</Em> lấy không bị từ chối</>}>
    <Fit>
      <Compare
        left={{
          label: 'Không shaping',
          tone: 'bad',
          children: <Stat value={59900} unit="bị từ chối" tone="bad" size={128} delay={300} label={<>Giây đầu chỉ 100 email qua (từ chối hơn 99,8%); job tự xử lý lỗi và thử lại.</>} />,
        }}
        right={{
          label: 'Shaping ở 90 email/s',
          tone: 'ok',
          children: <Stat value={11} prefix="≈ " unit="phút" tone="ok" size={128} delay={600} label={<>60.000 ÷ 90 ≈ 667 s; <b>0</b> email bị từ chối. Giá: chậm hơn, job giữ trạng thái khi chờ.</>} />,
        }}
      />
    </Fit>
    <Chips delay={1000}>
      <Chip tone="ok" raw>hợp việc nền: tổng thời gian quan trọng hơn độ trễ</Chip>
      <Chip tone="bad" raw>người dùng đang chờ: 11 phút là không được</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 24 · ba công cụ */

const P24: Page = () => (
  <Page_ fill eyebrow="So sánh" glow="tr" title={<>Ba công cụ, <Em>ba câu hỏi</Em> khác nhau</>}>
    <Table
      compact
      head={['', 'Rate limiting', 'Load shedding', 'Traffic shaping']}
      widths={['16%', '27%', '30%', '27%']}
      rows={[
        [<b>Câu hỏi</b>, 'Khách này có vượt phần của họ?', 'Cả hệ thống còn sức không?', 'Thả lưu lượng ra đều thế nào?'],
        [<b>Dựa trên</b>, 'khoá (khách) và hạn mức', 'số đang xử lý, độ trễ hàng đợi, CPU', 'tốc độ đầu ra mong muốn'],
        [<b>Hành động</b>, <>từ chối (<Num>429</Num>)</>, <>từ chối (thường <Num>503</Num>), mức thấp trước</>, 'giữ lại, thả đều (chậm hơn)'],
        [<b>Bảo vệ</b>, 'công bằng, hợp đồng', 'sự sống còn của server', 'bên nhận: đối tác, mạng, database'],
        [<b>Đặt ở</b>, 'lưu lượng vào', 'lưu lượng vào', 'lưu lượng ra'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 25 · checkpoint 4 */

const P25: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Chọn <Em>công cụ chính</Em></>}>
    <QA
      q="(a) Một đối tác gửi gấp 5 lần hạn mức hợp đồng khi hệ thống đang rảnh. (b) Bài đăng lan truyền, lưu lượng gấp 3 lần sức chứa, mọi người dùng tử tế. (c) Job đêm đẩy 1.000.000 bản ghi sang API cho phép 200 req/s, không muốn bị từ chối, chừa 10% dư địa."
      a={
        <>
          (a) <b style={{ color: 'var(--k-ok)' }}>Rate limiting theo khách</b>: một khách vượt phần. (b) <b style={{ color: 'var(--k-ok)' }}>Load shedding + ưu tiên</b>: tổng vượt sức; bỏ mức thấp trước. (c) <b style={{ color: 'var(--k-ok)' }}>Traffic shaping</b> ở 180/giây: 1.000.000 ÷ 180 ≈ 5.556 s ≈ <b>93 phút</b>. Sai thường gặp ở (b): chọn rate limiting rồi ngạc nhiên vì “đã giới hạn mà vẫn sập”.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 26 · health check lan truyền */

const P26: Page = () => (
  <Page_ eyebrow="Hỏng thế nào · lỗi nặng nhất" glow="bl" title={<>Bỏ cả <Em>/health</Em>: bảo vệ thành sập dây chuyền</>} titleSize="sm">
    <Fit>
      <Diagram
        width={1360}
        height={480}
        maxScale={1.3}
        nodes={[
          { id: 'lb', x: 190, y: 240, label: 'Load balancer', sub: 'ping /health', icon: 'balancer', size: 'lg', w: 340, h: 220 },
          { id: 'a', x: 1110, y: 75, label: 'Instance A', sub: '/health → từ chối · bị rút', icon: 'server', tone: 'bad', size: 'md', w: 480, h: 140 },
          { id: 'b', x: 1110, y: 240, label: 'Instance B', sub: 'gánh thêm tải · bị rút', icon: 'server', tone: 'bad', size: 'md', w: 480, h: 140 },
          { id: 'c', x: 1110, y: 405, label: 'Instance C', sub: 'gánh nốt · bị rút', icon: 'server', tone: 'warn', size: 'md', w: 480, h: 140, breathe: true },
        ]}
        edges={[
          { from: 'lb', to: 'a', tone: 'bad', dashed: true, pulse: false, label: 'rút 1' },
          { from: 'lb', to: 'b', tone: 'bad', dashed: true, pulse: false, label: 'rút 2' },
          { from: 'lb', to: 'c', tone: 'warn', dur: 1.6, label: 'dồn hết tải' },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, marginTop: 8 }}>
      <Chip tone="ok" raw>loại /health và tín hiệu điều khiển khỏi shedding; giữ chúng luôn rẻ</Chip>
      <Chip tone="accent" raw>AWS Builders’ Library: ping của LB là request quan trọng nhất</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 27 · các lỗi cấu hình khác */

const P27: Page = () => (
  <Page_ fill eyebrow="Hỏng thế nào · cấu hình sai" glow="tl" title={<>Cơ chế bảo vệ cũng <Em>gây sự cố</Em> được</>}>
    <Table
      compact
      head={['Lỗi', 'Chuyện gì xảy ra', 'Giảm thiểu']}
      widths={['24%', '40%', '36%']}
      rows={[
        [<b>Ngưỡng quá thấp</b>, 'giới hạn 50 thay vì 100: bỏ khoảng nửa công suất', 'tải thử; ngưỡng = thông lượng × thời gian xử lý, kèm dư'],
        [<b>Ngưỡng cao, bật muộn</b>, 'hàng đợi đã dài, goodput sụp trước khi shedding bật', 'theo số đang xử lý hoặc độ trễ hàng đợi, đừng đợi CPU 100%'],
        [<b>Client thử lại ngay</b>, 'khuếch đại tải đúng lúc hệ thống yếu', <>trả <Num>Retry-After</Num>; client backoff + jitter</>],
        [<b>Ưu tiên tự khai</b>, 'ai cũng “quan trọng”, ưu tiên vô nghĩa', 'server/gateway quyết định từ endpoint, danh tính'],
        [<b>Đói mức thấp</b>, 'quá tải kéo dài, mức 3 không bao giờ được phục vụ', 'công suất tối thiểu mỗi mức, hoặc tăng mức theo thời gian chờ'],
        [<b>Từ chối đắt</b>, 'tốn gần bằng xử lý: goodput thấp (895 ở trên)', 'từ chối sớm nhất: ở cổng/gateway'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 28 · checkpoint 5 */

const P28: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>“CPU &gt; 80% thì từ chối <Em>mọi request</Em>”</>}>
    <QA
      q="Đội đó quên loại endpoint /health. Trong đợt tăng tải, chuyện gì xảy ra với toàn hệ thống? Sửa thế nào?"
      a={
        <>
          <b>/health</b> cũng bị từ chối nên load balancer <b style={{ color: 'var(--k-bad)' }}>rút instance khỏi vòng</b>; các instance còn lại nhận thêm tải, vượt ngưỡng, bị rút nốt. Cuối cùng không còn instance nào trong vòng dù chúng đều chạy. Sửa: loại /health và tín hiệu điều khiển khỏi shedding; chỉ bỏ mức thấp; dùng tín hiệu sớm hơn CPU như số đang xử lý; trả Retry-After.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 29 · chọn thế nào */

const P29: Page = () => (
  <Page_ fill eyebrow="Chọn thế nào · câu 1–3 theo thứ tự, 4–5 bổ sung" glow="tr" title={<>Trước hết: <Em>request nào mất</Em> thì chấp nhận được?</>} titleSize="sm">
    <Table
      compact
      head={['#', 'Triệu chứng', 'Công cụ']}
      widths={['6%', '47%', '47%']}
      rows={[
        [<Num>1</Num>, 'Một khách vượt hạn mức, hệ thống chưa quá tải', <b>Rate limiting theo khách</b>],
        [<Num>2</Num>, 'Bên nhận phía sau chỉ chịu tốc độ cố định, chấp nhận trễ', <><b>Traffic shaping</b> (lưu lượng ra)</>],
        [<Num>3</Num>, 'Tổng tải vượt sức chứa dù mọi khách đúng hạn mức', <><b>Load shedding</b> theo số đang xử lý / độ trễ hàng đợi</>],
        [<Num>4</Num>, 'Có loại request không được phép mất', <>thêm <b>ưu tiên</b>, mỗi mức một phần công suất tối thiểu</>],
        [<Num>5</Num>, 'Đợt tăng ngắn hơn thời gian autoscale', <>shedding <b>trong lúc</b> autoscale; thêm tín hiệu như số request bị từ chối</>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 30 · hiểu lầm */

const P30: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="br" title={<>Bốn điều nghe <Em>có lý</Em> nhưng sai</>}>
    <Grid cols={2} gap={32} maxH={720}>
      <Myth variant="card" delay={200} myth="Đã có rate limit thì không thể quá tải" why="vì limiter chặn “người dùng xấu”" truth="300.000 người tử tế cộng lại vẫn vượt sức chứa" />
      <Myth variant="card" delay={400} myth="Hàng đợi lớn hơn là an toàn hơn" truth="chỉ dời vấn đề thành độ trễ quá timeout" />
      <Myth variant="card" delay={600} myth="Từ chối nghĩa là hệ thống đã hỏng" truth="từ chối có kiểm soát giữ phần còn lại không hỏng" />
      <Myth variant="card" delay={800} myth="Shaping và rate limiting là một" why="vì cả hai giới hạn tốc độ" truth="limit từ chối phần vượt; shaping giữ lại, thả đều" />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 31 · điều cần nhớ */

const P31: Page = () => (
  <Page_ fill eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <div style={{ width: '100%' }}>
      <Stack est={150}>
        <Point n="01" delay={200} title="Xếp hàng dài là cách hỏng nhất khi quá tải" body="Chờ tăng theo thời gian, vượt timeout; server xử lý toàn request vô ích, goodput về gần 0 dù CPU kín." />
        <Point n="02" delay={420} title="Từ chối sớm, rẻ, mức thấp trước" body="Giới hạn đang xử lý ≈ thông lượng × thời gian xử lý, kèm ưu tiên; shaping làm trơn lưu lượng ra thay vì bỏ." />
        <Point n="03" delay={640} title="Ba công cụ, ba câu hỏi, bổ sung cho nhau" body="Khách vượt phần? Hệ thống còn sức? Bên nhận chịu tốc độ nào? Đừng bỏ health check; trả Retry-After." />
      </Stack>
    </div>
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.4.3 · Khi quá tải: load shedding, traffic shaping và ưu tiên request',
  createdAt: '2026-12-04T07:06:33.000Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Hai bài trước ta giới hạn tốc độ theo từng khách. Bài này nói về một giới hạn không thuộc về khách nào: sức chứa của chính hệ thống. Đọc câu hỏi trên màn hình: khi tổng tải vượt sức chứa dù mọi khách đều đúng hạn mức, ta bỏ cái gì, giữ cái gì, và bỏ bằng cách nào.`,
  `Flash sale lúc tám giờ tối. Dịch vụ thanh toán xử lý tối đa một nghìn request mỗi giây, đây là số giả định, nhận request vào một hàng đợi theo thứ tự đến và không giới hạn độ dài. Client chờ tối đa năm giây. Đúng tám giờ, tải nhảy lên ba nghìn mỗi giây; mỗi khách vẫn trong hạn mức nên limiter theo khách không chặn ai. Vài giây sau trang thanh toán đứng hình. Lạ hơn: khi tải giảm về một nghìn, hệ thống vẫn không hồi phục ngay. CPU kín mà gần như không ai nhận được kết quả. Hỏi học viên: vì sao?`,
  `Bốn cách ai cũng nghĩ tới. Autoscale: instance mới mất vài phút, giả định ba đến năm phút, trong khi đợt tăng chỉ vài chục giây, lại phải trả tiền cho công suất chỉ cần trong chốc lát. Tăng timeout và hàng đợi: với timeout ba mươi giây, mốc quá hạn chỉ dời từ giây 2,5 lên giây 15, kèm một hàng đợi khổng lồ. Siết rate limit theo khách: sai đối tượng, vì tổng mới là vấn đề, siết hơn thì chặn oan lúc rảnh. Xử lý theo thứ tự cho tới hết: server bận nhưng toàn làm việc cho người đã bỏ đi. Bốn kiểu hỏng: chậm, dời vấn đề, sai đối tượng, vô ích. Câu hỏi thật ở cuối trang.`,
  `Một nhà hàng hai mươi bàn. Nếu nhận mọi khách vào xếp hàng trong bếp, ai cũng chờ hai tiếng rồi bỏ về, mà bếp vẫn nấu cho người đã đi. Nhà hàng khôn nói hết bàn ngay ở cửa; khách đặt trước được giữ chỗ trước khách vãng lai, đó là mầm của ưu tiên. Bấm tiếp để nói chỗ phép ví dụ sai: khách đứng ngoài cửa không tốn gì của bếp, còn request đang chờ thì giữ kết nối, bộ nhớ và luồng. Và khách bị từ chối ngoài đời thường không quay lại ngay, còn client tự động thì thử lại tức thì nếu không được dặn khác; chuyện đó để bài retry-discipline.`,
  `Thuật ngữ trung tâm của cả bài. Throughput là số request server xử lý mỗi giây; goodput là số request xử lý xong trước khi client bỏ chờ. Trong tình huống mở đầu, server luôn chạy một nghìn mỗi giây, nhưng từ giây 7,5 goodput bằng không. Sức chứa nghĩa là lượng tối đa xử lý được với chất lượng chấp nhận được. Quá tải là khi tải vào vượt sức chứa đủ lâu để hàng đợi dài ra. Mục tiêu của mọi kỹ thuật trong bài là giữ goodput, không phải giữ CPU bận.`,
  `Tính cho tình huống mở đầu. Vào ba nghìn, ra một nghìn, nên hàng đợi dài thêm hai nghìn mỗi giây; các ô đỏ là hàng đợi đầy dần. Request đến lúc t đứng sau hai nghìn nhân t request, server xử lý một nghìn mỗi giây, nên phải chờ 2t giây. Chờ bằng timeout năm giây khi t bằng 2,5.`,
  `Bảng hình của bài. Đọc từng hàng: lúc nửa giây chờ một giây, ổn; lúc một giây chờ hai giây, ổn; lúc 2,5 giây chờ đúng năm giây, chạm timeout; lúc năm giây chờ mười giây, quá hạn. Lưu ý cách đọc: các cột đầu là tình trạng tại thời điểm t, còn cột chờ là của request đến lúc t. Hàng cuối 7,5 giây: hàng đợi mười lăm nghìn, và request còn tốt cuối cùng vừa được xử lý.`,
  `Đây là hình quan trọng nhất của bài. Đường nét đứt là throughput: một nghìn mỗi giây, không đổi, CPU kín suốt. Đường xanh là goodput. Từ giây 2,5, request mới đến đã chắc chắn quá hạn, nhưng goodput vẫn chưa giảm vì server còn đang xử lý các request cũ còn tốt. Tới giây 7,5 thì goodput rơi thẳng về không, trong khi throughput không hề đổi. Nhìn CPU thì tưởng hệ thống đang làm việc hết sức; nhìn goodput mới thấy nó làm việc vô ích. Đây là kết quả tĩnh của phần mô phỏng quá tải trên web.`,
  `Vì sao hỏng ở giây 2,5 mà tới 7,5 mới lộ? Trục trên là lúc request đến, trục dưới là lúc nó được xử lý. Request đến lúc t chờ 2t, nên được xử lý lúc t cộng 2t bằng 3t. Đường xanh là những request đến trước giây 2,5, chờ không quá năm giây, còn kịp. Đường vàng là request đến đúng 2,5, xử lý lúc 7,5: request còn tốt cuối cùng. Đường đỏ là request đến sau, client đã bỏ trước khi server chạm tới. Từ 7,5 trở đi, mọi request lấy ra đều đã quá hạn.`,
  `Vì sao giảm tải về một nghìn mà không hồi phục? Khi tải bằng sức chứa, hàng đợi đứng yên chứ không co; nó chỉ co khi tải thấp hơn sức chứa. Hàng chục nghìn request cũ vẫn nằm đó, request mới xếp sau vẫn chờ quá timeout. Client bị timeout lại thử lại, làm hàng đợi dài thêm. Và nếu mỗi request chiếm mười KB, giả định, thì mười lăm nghìn request là khoảng 150 MB. Bấm tiếp: kiểm tra deadline khi lấy request ra và bỏ request quá hạn có giúp, nhưng chưa đủ, vì vẫn tốn công đọc và bỏ từng cái, và hàng đợi vẫn chiếm bộ nhớ.`,
  `Cho học viên tự tính. Hàng đợi dài thêm một nghìn mỗi giây, chờ bằng một nghìn t chia năm trăm, tức 2t. Hai t bằng bốn thì t bằng hai giây. Request đến lúc t xử lý lúc 3t, nên request cuối còn kịp đến lúc hai giây được xử lý lúc sáu giây; từ đó mọi request lấy ra đều quá hạn. Sai thường gặp: chờ hàng đợi đầy mới thấy sự cố, trong khi hàng đợi không giới hạn không bao giờ đầy, nó chỉ làm mọi người chờ quá hạn.`,
  `Lời giải đầu tiên: load shedding. Định nghĩa trên màn hình. Điểm khác với rate limiting của bài trước: rate limiting hỏi khách nào gửi, còn load shedding nhìn vào tình trạng của chính server. Tín hiệu hay dùng và đơn giản nhất là số request đang xử lý, tức in-flight: request đã nhận nhưng chưa trả lời.`,
  `Cửa nhận đếm số request đang xử lý. Dưới giới hạn thì cho vào xử lý; đạt giới hạn thì từ chối ngay, trả 503 kèm Retry-After, thay vì cho xếp hàng. Người bị từ chối biết sớm, người được nhận vẫn được phục vụ đúng hạn, giống câu hết bàn ở cửa nhà hàng.`,
  `Giới hạn nên là bao nhiêu? Định luật Little: ở trạng thái ổn định, số đang xử lý trung bình bằng thông lượng nhân thời gian xử lý mỗi request. Giả định sức chứa một nghìn mỗi giây, mỗi request 0,1 giây, thì có khoảng một trăm request đồng thời; đây là tiền đề của ví dụ, coi như server chịu tốt khoảng một trăm. Đặt giới hạn quanh một trăm, thêm chút dư cho dao động, ví dụ một trăm hai mươi.`,
  `Điều hay của giới hạn theo số đang xử lý: nó tự điều chỉnh khi backend chậm đi. Giả sử database chậm làm thời gian xử lý tăng từ 0,1 lên 0,5 giây. Bên trái, giới hạn tốc độ cố định một nghìn mỗi giây: server vẫn nhận một nghìn, mỗi cái 0,5 giây, nên có năm trăm request cùng lúc, gấp năm lần mức chịu tốt. Hệ thống chìm. Bên phải, giới hạn một trăm đang xử lý: thông lượng tối đa tự giảm còn một trăm chia 0,5 bằng hai trăm mỗi giây; phần thừa bị từ chối ngay.`,
  `Từ chối cũng không miễn phí: server vẫn phải nhận kết nối, đọc request và trả lỗi. Giả định từ chối tốn một phần hai mươi, tức năm phần trăm, công xử lý đầy đủ. Gọi a là số request được nhận. Giải phương trình được a xấp xỉ 895. Thanh trên: trong một nghìn đơn vị công, 895 làm việc hữu ích, khoảng 105 dùng để từ chối. Thanh dưới là hàng đợi không giới hạn: cũng kín một nghìn, nhưng toàn xử lý request đã quá hạn, goodput bằng không. Cùng CPU kín, goodput khác hẳn. Bài học: cửa nhận phải rẻ; nếu từ chối đắt gần bằng xử lý, load shedding mất tác dụng.`,
  `Cho học viên tính. Câu a: 400 nhân 0,05 bằng 20. Câu b: không giới hạn thì 400 nhân 0,25 bằng 100 request đang xử lý, gấp năm lần. Giới hạn ở 30 thì thông lượng tối đa là 30 chia 0,25 bằng 120 mỗi giây, phần còn lại bị từ chối ngay. Điểm chính: giới hạn theo số đang xử lý tự co lại khi backend chậm, còn giới hạn tốc độ cố định thì không.`,
  `Từ chối ngẫu nhiên đối xử như nhau với mọi request, nhưng mất một lượt thanh toán nghiêm trọng hơn mất một lượt cập nhật thống kê. Ưu tiên nghĩa là phân loại request ngay trước cửa nhận, theo endpoint và danh tính: mức 1 thanh toán, mức 2 duyệt hàng, mức 3 phân tích và báo cáo. Khi thiếu công suất, cửa nhận bỏ mức 3 trước, rồi mới tới mức 2.`,
  `Cửa nhận quyết định theo mức bằng cách nào? Một cách đơn giản, giả định minh hoạ: mỗi mức có ngưỡng đang xử lý riêng. Mức 3 chỉ được nhận khi số đang xử lý dưới bảy mươi phần trăm giới hạn, mức 2 dưới chín mươi, mức 1 được dùng tới một trăm. Tải tăng thì mức 3 bị từ chối trước, rồi mức 2, còn mức 1 dùng trọn giới hạn. Google SRE book mô tả bốn mức criticality như trên chip, và nguyên tắc chỉ từ chối một mức sau khi đã từ chối mọi mức thấp hơn; ở đây ta dùng ba mức cho đơn giản.`,
  `Ví dụ với số giả định: sức chứa một nghìn, nhu cầu thanh toán ba trăm, duyệt hàng năm trăm, phân tích hành vi bảy trăm; tổng một nghìn rưỡi, vượt năm trăm. Bỏ ngẫu nhiên thì mỗi loại được khoảng 66,7 phần trăm: thanh toán còn hai trăm, mất một trăm lượt. Bỏ theo ưu tiên: thanh toán đủ ba trăm, duyệt hàng đủ năm trăm, phân tích còn hai trăm. Cùng công suất, cùng một nghìn request được phục vụ, nhưng ưu tiên bảo vệ đúng thứ quan trọng và chỉ hy sinh năm trăm request phân tích, những thứ có thể trễ hoặc bỏ.`,
  `Cho học viên tính. Ưu tiên: thanh toán hai trăm, duyệt hàng bốn trăm, gợi ý còn tám trăm trừ sáu trăm bằng hai trăm, bị bỏ ba trăm. Ngẫu nhiên: nhận tám trăm trên một nghìn một trăm, khoảng 72,7 phần trăm mỗi loại, thanh toán được khoảng 145, mất khoảng 55 lượt, tức 27 phần trăm. Nhấn mạnh: thứ tự ưu tiên phải do server hoặc gateway quyết định từ endpoint và danh tính; tin nhãn client tự gắn thì ai cũng khai quan trọng.`,
  `Load shedding và rate limiting đều từ chối. Có lúc ta không muốn bỏ gì, chỉ muốn lưu lượng đi ra với tốc độ bên nhận chịu được. Đó là traffic shaping: giữ phần vượt trong bộ đệm và thả ra đều đặn, chính là leaky bucket dạng hàng đợi ở bài đầu, áp cho lưu lượng đi ra. Ví dụ: job nội bộ dồn sáu mươi nghìn email, bộ đệm thả đều chín mươi email mỗi giây sang đối tác chỉ chịu một trăm. Phân biệt với policing, tức rate limiting thông thường: policing bỏ phần vượt, shaping giữ lại và làm chậm; bộ đệm đầy thì phần vượt vẫn bị bỏ.`,
  `Số giả định: đối tác chỉ nhận một trăm email mỗi giây, vượt thì trả lỗi. Không shaping, job bắn cả sáu mươi nghìn trong vài giây: giây đầu một trăm email qua, 59.900 bị từ chối, hơn 99,8 phần trăm, và job phải tự xử lý lỗi rồi thử lại. Shaping ở chín mươi email mỗi giây, chừa mười phần trăm dư địa: sáu mươi nghìn chia chín mươi khoảng 667 giây, tức khoảng mười một phút, không email nào bị từ chối. Cái giá là chậm hơn và job phải giữ trạng thái khi chờ. Shaping hợp việc nền; với người dùng đang chờ trên màn hình thì thêm mười một phút là không chấp nhận được.`,
  `Ba công cụ, ba câu hỏi. Rate limiting hỏi khách này có vượt phần của họ không, dựa trên khoá và hạn mức, trả 429, bảo vệ công bằng và hợp đồng. Load shedding hỏi cả hệ thống còn sức không, dựa trên số đang xử lý, độ trễ hàng đợi, CPU, thường trả 503 và bỏ mức thấp trước, bảo vệ sự sống còn của server. Traffic shaping hỏi làm sao thả lưu lượng ra đều, giữ lại và thả chậm, bảo vệ bên nhận. Hai cái đầu đặt ở lưu lượng vào, shaping ở lưu lượng ra. Ba công cụ bổ sung, không thay thế nhau.`,
  `Cho học viên chọn. Câu a: rate limiting theo khách, vì vấn đề là một khách vượt phần, không phải sức chứa. Câu b: load shedding cộng ưu tiên, vì mọi khách đúng hạn mức mà tổng vượt sức; bỏ mức thấp trước. Câu c: traffic shaping ở khoảng chín mươi phần trăm hạn mức, tức 180 mỗi giây; một triệu chia 180 khoảng 5.556 giây, khoảng 93 phút, không bị từ chối nhưng chậm hơn. Sai thường gặp ở câu b: chọn rate limiting theo khách rồi ngạc nhiên vì đã giới hạn mà vẫn sập.`,
  `Chính cơ chế bảo vệ cũng có thể gây sự cố. Lỗi nặng nhất: từ chối mọi request kể cả health check. Load balancer ping /health, thấy bị từ chối, coi instance là chết và rút khỏi vòng. Các instance còn lại gánh thêm tải, vượt ngưỡng, cũng bị rút nốt: sập dây chuyền. Giảm thiểu: loại health check và tín hiệu điều khiển khỏi shedding, giữ chúng luôn rẻ. AWS Builders' Library coi ping của load balancer là request quan trọng nhất.`,
  `Các lỗi cấu hình khác. Ngưỡng quá thấp, ví dụ năm mươi thay vì một trăm, tự bỏ khoảng nửa công suất: hãy tải thử và đặt theo thông lượng nhân thời gian xử lý, kèm dư. Ngưỡng quá cao hoặc phát hiện muộn: goodput đã sụp trước khi shedding bật; dùng số đang xử lý hoặc độ trễ hàng đợi, đừng đợi CPU chạm một trăm. Client thử lại ngay: khuếch đại tải lúc hệ thống yếu; trả Retry-After, client dùng backoff và jitter. Ưu tiên tự khai: vô nghĩa. Đói mức thấp khi quá tải kéo dài: dành công suất tối thiểu cho mỗi mức hoặc tăng mức theo thời gian chờ. Từ chối đắt: goodput thấp như con số 895 vừa rồi; từ chối càng sớm càng tốt, ở cổng hoặc gateway.`,
  `Cho học viên suy luận. Khi CPU vượt tám mươi phần trăm, /health cũng bị từ chối, load balancer đánh dấu instance hỏng và rút khỏi vòng. Các instance còn lại nhận thêm tải, vượt ngưỡng, cũng bị rút. Cuối cùng không còn instance nào trong vòng dù chúng đều chạy: cơ chế bảo vệ thành nguyên nhân sập toàn bộ. Sửa: loại /health và tín hiệu điều khiển khỏi shedding, chỉ bỏ request mức thấp, dùng tín hiệu sớm hơn CPU như số đang xử lý, và trả Retry-After.`,
  `Công cụ ra quyết định. Câu một đến ba hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Một khách vượt hạn mức khi hệ thống chưa quá tải: rate limiting theo khách. Bên nhận phía sau chỉ chịu tốc độ cố định và chấp nhận trễ: traffic shaping. Tổng tải vượt sức chứa: load shedding. Câu bốn và năm là bổ sung: có loại request không được mất thì thêm ưu tiên và dành mỗi mức một phần công suất tối thiểu. Đợt tăng ngắn hơn thời gian autoscale thì shed trong lúc autoscale lên; lưu ý shedding có thể giữ CPU thấp nên autoscaler không kích hoạt, cần thêm tín hiệu như số request bị từ chối. Đây là công cụ chứ không phải luật; luôn hỏi trước: request nào mất thì chấp nhận được.`,
  `Bốn hiểu lầm. Đã có rate limit thì không thể quá tải: sai, ba trăm nghìn người dùng tử tế, mỗi người trong hạn mức, vẫn có thể cộng lại vượt sức chứa. Hàng đợi lớn hơn là an toàn hơn: nó chỉ dời vấn đề thành độ trễ, tải vượt sức chứa thì hàng đợi dài mãi. Từ chối nghĩa là đã hỏng: ngược lại, từ chối có kiểm soát là cách để phần còn lại không hỏng; hỏng là khi mọi request đều quá hạn. Shaping và rate limiting là một: cả hai giới hạn tốc độ, nhưng rate limiting từ chối phần vượt, shaping giữ lại và thả đều, thường cho lưu lượng ra.`,
  `Ba điều mang về. Một: xếp hàng dài là cách hỏng nhất khi quá tải; goodput về gần không dù CPU kín. Hai: load shedding từ chối sớm và rẻ dựa trên tình trạng server, giới hạn đang xử lý xấp xỉ thông lượng nhân thời gian xử lý, kèm ưu tiên để bỏ mức thấp trước; traffic shaping làm trơn lưu lượng ra thay vì bỏ. Ba: ba công cụ trả lời ba câu hỏi khác nhau và bổ sung cho nhau; cơ chế bảo vệ phải rẻ, không được bỏ health check, và nên đi cùng Retry-After. Bài sau: client nên thử lại thế nào cho có kỷ luật.`,
];

export default [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P21, P22, P23, P24, P25, P26, P27, P28, P29, P30, P31] satisfies Page[];
