// lesson: hld/scale-and-performance/caching/eviction-and-invalidation
// code: HLD 3.3.3
// source: content/10-hld/03-scale-and-performance/03-caching/03-eviction-and-invalidation/content.md
// content-sha: f4a7fea3b237
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng content.md; không thêm tuyên bố mới.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Beat,
  Beats,
  Bullet,
  Chip,
  Compare,
  Diagram,
  Em,
  Fit,
  Grid,
  IconCard,
  Label,
  Lede,
  Point,
  QA,
  Reveal,
  Row,
  SceneShelves,
  Stack,
  Stat,
  Table,
  Toast,
  defineStage,
  kitCoverTransition,
  kitTransition,
  toneColor,
} from '../../kit';
import type { Tone } from '../../kit';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: 'HLD 3.3.3', module: 'Caching' };
const QUESTION =
  'Một key đã nằm trong cache thì khi nào và bằng cách nào nó phải rời đi — vì cache đầy, vì hết hạn, hay vì dữ liệu gốc đã đổi — và làm sao giữ bản sao đủ gần dữ liệu thật mà không đổ hết tải về database?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ thành phần riêng của deck */

const MONO = 'var(--k-mono)';

/** Một ô key trong cache (chữ mono trong khung bo góc); key đang theo dõi tô màu nhấn. */
const KeyBox = ({ k, tone = 'plain', size = 32 }: { k: string; tone?: Tone; size?: number }) => {
  const c = toneColor(tone);
  const plain = tone === 'plain';
  return (
    <span
      className="k-num"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: size * 2.1,
        height: size * 1.72,
        padding: '0 10px',
        borderRadius: 12,
        border: `1.5px solid ${plain ? 'rgba(255,255,255,.2)' : c}`,
        background: plain ? 'rgba(255,255,255,.04)' : `${c}1f`,
        color: plain ? 'var(--k-text)' : c,
        fontSize: size,
        whiteSpace: 'nowrap',
      }}
    >
      {k}
    </span>
  );
};

/** Dãy key; key bắt đầu bằng một chữ trong `hot` được tô màu nhấn. */
const Keys = ({ keys, hot = 'A', size }: { keys: string[]; hot?: string; size?: number }) => (
  <div style={{ display: 'flex', gap: 10 }}>
    {keys.map((k) => (
      <KeyBox key={k} k={k} size={size} tone={hot && hot.split('').some((h) => k.startsWith(h)) ? 'accent' : 'plain'} />
    ))}
  </div>
);

/** Ô của bảng chạy tay: hit/miss (+ key bị đuổi) rồi trạng thái cache. */
const Cell = ({ hit, out, keys }: { hit?: boolean; out?: string; keys: string[] }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <div style={{ width: 132, font: `500 24px/1.25 ${MONO}`, letterSpacing: '.06em', color: hit ? 'var(--k-ok)' : 'var(--k-muted)' }}>
      {hit ? 'HIT' : 'MISS'}
      {out ? <div style={{ color: 'var(--k-bad)' }}>đuổi {out}</div> : null}
    </div>
    <Keys keys={keys} size={30} />
  </div>
);

const TRACE_COLS = '92px 92px 1fr 1fr 1fr';

const TraceHead = () => (
  <div style={{ display: 'grid', gridTemplateColumns: TRACE_COLS, gap: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,.18)' }}>
    <span className="k-label" style={{ fontSize: 22 }}>Lượt</span>
    <span className="k-label" style={{ fontSize: 22 }}>Đọc</span>
    <span className="k-label" style={{ fontSize: 22 }}>FIFO · cũ → mới</span>
    <span className="k-label" style={{ fontSize: 22 }}>LRU · lâu → mới dùng</span>
    <span className="k-label" style={{ fontSize: 22 }}>LFU · key, số lần</span>
  </div>
);

const TraceRow = ({ n, read, a, b, c }: { n: ReactNode; read: ReactNode; a: ReactNode; b: ReactNode; c: ReactNode }) => (
  <div style={{ display: 'grid', gridTemplateColumns: TRACE_COLS, gap: 24, alignItems: 'center', padding: '11px 0', borderBottom: '1px solid var(--k-line)' }}>
    <span className="k-num" style={{ fontSize: 30, color: 'var(--k-muted)' }}>{n}</span>
    <span className="k-num" style={{ fontSize: 40, color: 'var(--k-text)' }}>{read}</span>
    {a}
    {b}
    {c}
  </div>
);

const Score = ({ v, tone }: { v: string; tone: Tone }) => (
  <span className="k-serif" style={{ fontSize: 52, lineHeight: 1.15, color: toneColor(tone) }}>
    {v}
  </span>
);

/** Hàng của bảng quét (example ex-scan). */
const SCAN_COLS = '300px 1fr 1fr';
const ScanRow = ({ step, lru, lfu, last }: { step: ReactNode; lru: ReactNode; lfu: ReactNode; last?: boolean }) => (
  <div style={{ display: 'grid', gridTemplateColumns: SCAN_COLS, gap: 32, alignItems: 'center', padding: '14px 0', borderBottom: last ? 'none' : '1px solid var(--k-line)' }}>
    <span className="k-num" style={{ fontSize: 32, color: 'var(--k-text)' }}>{step}</span>
    {lru}
    {lfu}
  </div>
);

const ScanCell = ({ keys, note, noteTone = 'dim' }: { keys: string[]; note?: ReactNode; noteTone?: Tone }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
    <Keys keys={keys} hot="AB" size={30} />
    {note ? <span style={{ font: `500 24px/1.25 ${MONO}`, color: toneColor(noteTone) }}>{note}</span> : null}
  </div>
);

/* ---- sơ đồ tuần tự (fig-read-race) */

const SEQ_W = 1680;
const SX = { R: 190, W: 620, DB: 1060, C: 1490 } as const;
type SP = keyof typeof SX;

const SeqHead = () => (
  <div style={{ position: 'relative', height: 92 }}>
    <SeqActor x={SX.R} label="Người đọc" />
    <SeqActor x={SX.W} label="Writer" />
    <SeqActor x={SX.DB} label="Database" />
    <SeqActor x={SX.C} label="Cache" />
  </div>
);

const SeqActor = ({ x, label }: { x: number; label: string }) => (
  <div
    style={{
      position: 'absolute',
      left: x - 150,
      width: 300,
      top: 0,
      height: 76,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
      border: '1px solid rgba(255,255,255,.18)',
      background: 'rgba(255,255,255,.04)',
      fontSize: 32,
      color: 'var(--k-text)',
    }}
  >
    {label}
  </div>
);

/** Một mũi tên thông điệp giữa hai đường đời. */
const Msg = ({ from, to, label, tone = 'plain' }: { from: SP; to: SP; label: string; tone?: Tone }) => {
  const x1 = SX[from];
  const x2 = SX[to];
  const s = Math.sign(x2 - x1);
  const c = tone === 'plain' ? 'var(--k-soft)' : toneColor(tone);
  const ex = x2 - s * 8;
  return (
    <div style={{ position: 'relative', height: 64 }}>
      <svg width={SEQ_W} height={64} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <line x1={x1} y1={46} x2={ex - s * 14} y2={46} stroke={c} strokeWidth={3} />
        <polygon points={`${ex},46 ${ex - s * 20},37 ${ex - s * 20},55`} fill={c} />
        <text x={(x1 + x2) / 2} y={30} textAnchor="middle" className="k-elabel" style={{ fill: c, fontSize: 26 }}>
          {label}
        </text>
      </svg>
    </div>
  );
};

/** Ghi chú trải qua Database và Cache. */
const SeqNote = ({ children, tone }: { children: ReactNode; tone: Tone }) => (
  <div style={{ position: 'relative', height: 70 }}>
    <div
      style={{
        position: 'absolute',
        left: SX.DB - 170,
        width: SX.C - SX.DB + 340,
        top: 8,
        height: 54,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        border: `1.5px solid ${toneColor(tone)}`,
        background: `${toneColor(tone)}1c`,
        color: toneColor(tone),
        font: `500 26px/1 ${MONO}`,
        letterSpacing: '.03em',
      }}
    >
      {children}
    </div>
  </div>
);

const Lifelines = () => (
  <svg width={SEQ_W} height="100%" style={{ position: 'absolute', left: 0, top: 76, height: 'calc(100% - 76px)', overflow: 'visible' }}>
    {(Object.keys(SX) as SP[]).map((k) => (
      <line key={k} x1={SX[k]} y1={0} x2={SX[k]} y2="100%" stroke="rgba(255,255,255,.16)" strokeWidth={2} strokeDasharray="6 8" />
    ))}
  </svg>
);

/* ---- dòng thời gian (replica lag, refresh-ahead) */

/** Một làn trên trục thời gian: nhãn trái + đoạn màu. `t0..t1` theo đơn vị của `span`. */
const LANE_LABEL = 230;
const Lane = ({ label, children, h = 84 }: { label: ReactNode; children: ReactNode; h?: number }) => (
  <div style={{ display: 'flex', alignItems: 'center', height: h }}>
    <div style={{ width: LANE_LABEL, fontSize: 32, color: 'var(--k-soft)' }}>{label}</div>
    <div style={{ position: 'relative', flex: 1, height: h - 22 }}>{children}</div>
  </div>
);

const Seg = ({ from, to, tone, children, dashed, delay = 0 }: { from: number; to: number; tone: Tone; children?: ReactNode; dashed?: boolean; delay?: number }) => {
  const c = toneColor(tone);
  return (
    <Reveal
      delay={delay}
      from="none"
      style={{
        position: 'absolute',
        left: `${from}%`,
        width: `${to - from}%`,
        top: 0,
        bottom: 0,
        borderRadius: 10,
        border: `1.5px ${dashed ? 'dashed' : 'solid'} ${dashed ? 'rgba(255,255,255,.22)' : c}`,
        background: dashed ? 'transparent' : `${c}26`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        font: `500 26px/1 ${MONO}`,
        color: dashed ? 'var(--k-muted)' : c,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}
    >
      {children}
    </Reveal>
  );
};

/** Vạch dọc trên trục thời gian (phần trăm bề ngang làn). */
const Tick = ({ at, label, tone = 'dim', delay = 0 }: { at: number; label: ReactNode; tone?: Tone; delay?: number }) => (
  <Reveal delay={delay} from="none" style={{ position: 'absolute', left: `${at}%`, top: 0, bottom: 0 }}>
    <div style={{ position: 'absolute', left: -1, top: 0, bottom: 44, width: 2, background: toneColor(tone), opacity: 0.8 }} />
    <div style={{ position: 'absolute', left: 0, bottom: 0, transform: 'translateX(-50%)', font: `500 24px/1 ${MONO}`, color: toneColor(tone), whiteSpace: 'nowrap' }}>{label}</div>
  </Reveal>
);

/** Một dòng sự kiện: thời điểm + chuyện xảy ra. */
const Ev = ({ t, children, tone = 'plain', delay }: { t: string; children: ReactNode; tone?: Tone; delay: number }) => (
  <Reveal delay={delay} style={{ display: 'flex', alignItems: 'baseline', gap: 28, padding: '10px 0', borderBottom: '1px solid var(--k-line)' }}>
    <span className="k-num" style={{ width: 170, fontSize: 30, color: toneColor(tone === 'plain' ? 'accent' : tone), whiteSpace: 'nowrap' }}>
      {t}
    </span>
    <span style={{ fontSize: 32, color: tone === 'plain' ? 'var(--k-soft)' : toneColor(tone) }}>{children}</span>
  </Reveal>
);

/* ---- bảng ghim (analogy) */

const Note = ({ children, tone, rot }: { children?: ReactNode; tone?: Tone; rot: number }) => {
  const c = tone ? toneColor(tone) : 'rgba(255,255,255,.22)';
  return (
    <div
      style={{
        position: 'relative',
        height: 168,
        borderRadius: 10,
        border: `1.5px solid ${c}`,
        background: tone ? `${c}17` : 'rgba(255,255,255,.05)',
        transform: `rotate(${rot}deg)`,
        padding: '42px 20px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <span style={{ position: 'absolute', top: 12, left: '50%', width: 18, height: 18, marginLeft: -9, borderRadius: 99, background: tone ? c : 'var(--k-muted)', boxShadow: '0 0 12px rgba(0,0,0,.6)' }} />
      {children ?? (
        <>
          <span style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.16)', width: '86%' }} />
          <span style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.12)', width: '64%' }} />
          <span style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.10)', width: '74%' }} />
        </>
      )}
    </div>
  );
};

const NoteText = ({ children, tone }: { children: ReactNode; tone: Tone }) => (
  <span style={{ font: `500 25px/1.3 ${MONO}`, color: toneColor(tone), textAlign: 'center' }}>{children}</span>
);

/** Phép cộng có nhãn dưới mỗi số hạng (độ cũ cộng dồn). */
const Term = ({ v, label, tone }: { v: string; label: ReactNode; tone: Tone }) => (
  <div style={{ textAlign: 'center' }}>
    <div className="k-serif" style={{ fontSize: 200, lineHeight: 1.1, color: toneColor(tone) }}>
      {v}
    </div>
    <div style={{ fontSize: 34, color: 'var(--k-muted)', marginTop: 12, maxWidth: 360, textWrap: 'balance' }}>{label}</div>
  </div>
);
const Op = ({ children }: { children: ReactNode }) => (
  <div className="k-serif" style={{ fontSize: 140, lineHeight: 1.1, color: 'var(--k-faint)', alignSelf: 'flex-start', paddingTop: 30 }}>
    {children}
  </div>
);

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="03"
    kicker="HLD 3.3.3"
    title={
      <>
        Loại bỏ và <Em>làm mới</Em> cache
      </>
    }
    question={QUESTION}
    scene={<SceneShelves width={740} style={{ transform: 'translateY(-110px)' }} />}
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống 20:00 */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống · 20:00" glow="tr" title={<>Job quét đẩy tải database lên <Em>gấp 20 lần</Em></>}>
    <Reveal delay={100} style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Chip tone="plain" raw>10.000 lượt xem/s</Chip>
      <Chip tone="plain" raw>Redis 100.000 key · Cache-Aside</Chip>
      <Chip tone="plain" raw>database chịu ~2.000 truy vấn/s</Chip>
      <Chip tone="warn" raw>job SEO: 500.000 trang, 1.000 trang/s</Chip>
    </Reveal>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 64 }}>
      <Stat value={90} unit="%" label="hit ratio, rơi từ 99%" tone="warn" delay={300} labelW={430} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={2000} unit="/s" label="truy vấn DB: khách 1.000 + job 1.000, chạm đúng ngưỡng" tone="bad" delay={520} labelW={440} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={20} unit="lần" label="so với 100/s lúc hit 99%" tone="bad" delay={740} labelW={430} />
      </div>
    </div>
    <Reveal delay={1100} style={{ marginTop: 64 }}>
      <Lede>
        Giả định. Lượng khách <b>không đổi</b>; chỉ thêm một job đọc mỗi trang đúng một lần.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · tình huống 21:00 */

const P3: Page = () => (
  <Page_ eyebrow="Tình huống · 21:00" glow="bl" title={<>Đổi giá xong, hai trang <Em>vẫn giá cũ</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 80, alignItems: 'center', marginTop: 8 }}>
      <div>
        <Label style={{ marginBottom: 24 }}>Backend làm đúng bài trước</Label>
        <Row icon="database" tone="accent" delay={200} titleSize={46} title={<>Ghi database</>} body="sản phẩm 42: 100.000đ → 90.000đ" />
        <Row icon="cross" tone="accent" delay={420} titleSize={46} title={<>Xoá <span className="k-num" style={{ fontSize: 40 }}>product:42</span></>} body="Cache-Aside: lần đọc sau nạp lại" />
        <Reveal delay={1400} style={{ marginTop: 40 }}>
          <Chip tone="bad" raw>không log nào báo lỗi</Chip>
        </Reveal>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <Toast icon="check" tone="ok" title="Trang sản phẩm 42 · 90.000đ" sub="đúng" delay={700} />
        <Toast icon="alert" tone="bad" title="Điện thoại, trang 1 · 100.000đ" sub="giá cũ" delay={900} />
        <Toast icon="alert" tone="bad" title="Tìm kiếm “iphone” · 100.000đ" sub="giá cũ" delay={1100} />
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · vấn đề */

const P4: Page = () => (
  <Page_ eyebrow="Vấn đề" glow="tl" title={<>Mỗi cách ngây thơ <Em>hỏng một kiểu</Em></>}>
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72 }}>
        <div>
          <Label style={{ marginBottom: 12 }}>Cache hữu hạn</Label>
          <Row icon="plus" tone="warn" delay={150} titleSize={48} title="Thêm RAM mãi, không đuổi" body="Chi phí tăng theo catalog, mà đuôi dài các key không ai đọc lại." />
          <Row icon="cross" tone="bad" delay={300} titleSize={48} title="Đầy thì xoá ngẫu nhiên" body="Rẻ, nhưng có thể xoá đúng sản phẩm đang được xem 1.000 lần/giây." />
        </div>
        <div>
          <Label style={{ marginBottom: 12 }}>Nguồn sự thật đổi, bản sao rải nhiều nơi</Label>
          <Row icon="timer" tone="warn" delay={450} titleSize={48} title="TTL rất ngắn" body="Dữ liệu mới, nhưng database gánh lại phần lớn tải." />
          <Row icon="clock" tone="bad" delay={600} titleSize={48} title="TTL rất dài" body="Nhẹ cho database, nhưng giá cũ nằm lại hàng giờ." />
        </div>
      </div>
      <Beat>
        <Lede style={{ marginTop: 48, fontSize: 40, maxWidth: 1680 }}>
          Câu hỏi thật: <b>hết chỗ thì key nào đi? dữ liệu sai thì key nào đi? và hệ thống biết “sai” bằng cách nào?</b>
        </Lede>
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · trực giác */

const P5: Page = () => (
  <Page_ eyebrow="Trực giác" glow="c" title={<>Cache là tấm bảng có đúng <Em>N cái ghim</Em></>}>
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '760px 1fr', gap: 80, alignItems: 'center' }}>
        <Reveal delay={150} from="none">
          <div style={{ padding: 36, borderRadius: 24, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(255,255,255,.025)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 30 }}>
            <Note rot={-2}>
              <NoteText tone="plain">product:42</NoteText>
            </Note>
            <Note rot={1.5} tone="warn">
              <NoteText tone="warn">dùng đến 17:00</NoteText>
            </Note>
            <Note rot={-1} />
            <Note rot={2} />
            <Note rot={-1.5} tone="bad">
              <NoteText tone="bad">đã sai</NoteText>
            </Note>
            <Note rot={1} />
          </div>
        </Reveal>
        <div>
          <Bullet icon="minus" tone="accent" delay={400} size={38}>Hết ghim: gỡ một tờ cũ</Bullet>
          <div style={{ height: 26 }} />
          <Bullet icon="clock" tone="warn" delay={560} size={38}>Tờ ghi “dùng đến 17:00” quá giờ: gỡ</Bullet>
          <div style={{ height: 26 }} />
          <Bullet icon="cross" tone="bad" delay={720} size={38}>Tờ biết chắc đã sai: gỡ ngay</Bullet>
        </div>
      </div>
      <Beat>
        <Lede style={{ fontSize: 38, color: 'var(--k-warn)', marginTop: 48, maxWidth: 1680 }}>
          Chỗ phép ví dụ sai: người nhìn bảng tự thấy khi tài liệu gốc đổi; cache thì không, nó chỉ biết điều ta nói. Và cùng một thông tin có thể nằm trên <b style={{ color: 'var(--k-warn)' }}>nhiều tờ</b>.
        </Lede>
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · ba lý do rời cache */

const P6: Page = () => (
  <Page_ eyebrow="Ba lối ra" glow="tr" title={<>Ba lý do rời cache, <Em>ba công cụ</Em> khác nhau</>}>
    <Fit>
      <Table
        head={['', 'Lý do', 'Ai quyết định', 'Công cụ']}
        widths={['20%', '24%', '26%', '30%']}
        hi={2}
        rows={[
          [<b>Eviction</b>, 'Hết chỗ', 'Cache', 'FIFO / LRU / LFU'],
          [<b>Expiry</b>, 'Hết TTL', 'Cache (theo giờ đã hẹn)', 'TTL'],
          [<b>Invalidation</b>, 'Nguồn sự thật đã đổi', 'Ứng dụng hoặc hệ thống ngoài', 'Xoá khi ghi, sự kiện, version key, tag'],
        ]}
      />
    </Fit>
    <Reveal delay={900} style={{ marginTop: 16 }}>
      <Lede style={{ fontSize: 38, maxWidth: 1680 }}>
        Key bị đuổi <b>không sai</b>, chỉ phải nạp lại. Key chưa hết hạn mà nguồn đã đổi mới <b style={{ color: 'var(--k-bad)' }}>sai</b>: chỉ invalidation sửa được.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · checkpoint 1 */

const P7: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Cache đầy hay <Em>dữ liệu sai</Em>?</>}>
    <QA
      q={
        <>
          Đồng nghiệp nói: “Trang danh mục hiện giá cũ vì cache đầy. Tăng <span className="k-num">maxmemory</span> và đặt <span className="k-num">allkeys-lru</span> là hết.” Đúng không? Vì sao?
        </>
      }
      a={
        <>
          <b style={{ color: 'var(--k-bad)' }}>Không.</b> Giá cũ do <b>nguồn sự thật đã đổi mà key chưa bị làm mất hiệu lực</b> (invalidation), không do hết chỗ. Eviction chọn nạn nhân theo mức <i>dùng</i>, không biết giá đã đổi; LRU còn giữ lại key giá cũ <i>đang được xem nhiều</i>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8 · ba chính sách đuổi */

const P8: Page = () => (
  <Page_ eyebrow="Eviction" glow="tl" title={<>Cache đầy là bình thường; câu hỏi là <Em>đuổi ai</Em></>} titleSize="sm">
    <Fit>
      <Grid cols={3}>
        <IconCard icon="queue" tone="dim" delay={150} title="FIFO" body="Đuổi key vào cache sớm nhất, bất kể có đang dùng. Rẻ nhất; dạy chủ yếu làm mốc so sánh (Redis không có FIFO)." />
        <IconCard icon="clock" tone="accent" delay={320} title="LRU" body="Đuổi key lâu nhất chưa được đọc: vừa dùng xong thì sắp dùng lại. Điểm xuất phát hợp lý khi truy cập lệch và chưa có số đo." />
        <IconCard icon="chart" tone="ok" delay={490} title="LFU" body="Đuổi key được đọc ít lần nhất: dùng nhiều sẽ còn dùng nhiều. Hợp khi tập key nóng ổn định và có luồng quét." />
      </Grid>
    </Fit>
    <Reveal delay={900} style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
      <Chip tone="accent" raw>đầy không phải lỗi · theo dõi hit ratio và số key bị đuổi</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · chạy tay FIFO / LRU / LFU */

const P9: Page = () => (
  <Page_ eyebrow="Chạy tay · cache 3 key" glow="c" title={<>Chuỗi A B C A D A: FIFO <Em>đuổi mất A</Em></>}>
    <Beats>
      <TraceHead />
      <TraceRow n="1" read="A" a={<Cell keys={['A']} />} b={<Cell keys={['A']} />} c={<Cell keys={['A¹']} />} />
      <TraceRow n="2" read="B" a={<Cell keys={['A', 'B']} />} b={<Cell keys={['A', 'B']} />} c={<Cell keys={['A¹', 'B¹']} />} />
      <TraceRow n="3" read="C" a={<Cell keys={['A', 'B', 'C']} />} b={<Cell keys={['A', 'B', 'C']} />} c={<Cell keys={['A¹', 'B¹', 'C¹']} />} />
      <Beat>
        <TraceRow n="4" read="A" a={<Cell hit keys={['A', 'B', 'C']} />} b={<Cell hit keys={['B', 'C', 'A']} />} c={<Cell hit keys={['A²', 'B¹', 'C¹']} />} />
      </Beat>
      <Beat>
        <TraceRow n="5" read="D" a={<Cell out="A" keys={['B', 'C', 'D']} />} b={<Cell out="B" keys={['C', 'A', 'D']} />} c={<Cell out="B" keys={['A²', 'C¹', 'D¹']} />} />
      </Beat>
      <Beat>
        <TraceRow n="6" read="A" a={<Cell out="B" keys={['C', 'D', 'A']} />} b={<Cell hit keys={['C', 'D', 'A']} />} c={<Cell hit keys={['A³', 'C¹', 'D¹']} />} />
      </Beat>
      <Beat>
        <TraceRow n="" read={<span style={{ fontSize: 26, color: 'var(--k-muted)' }}>hit</span>} a={<Score v="1 / 6" tone="bad" />} b={<Score v="2 / 6" tone="ok" />} c={<Score v="2 / 6" tone="ok" />} />
      </Beat>
    </Beats>
    <Reveal delay={700} style={{ display: 'flex', gap: 16, marginTop: 22 }}>
      <Chip tone="plain" raw>giả định minh hoạ</Chip>
      <Chip tone="plain" raw>A² = A đã đọc 2 lần từ khi vào cache</Chip>
      <Chip tone="plain" raw>LFU hoà: đuổi key lâu chưa dùng</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · checkpoint 2 */

const P10: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Chạy tay, rồi bấm <Em>→</Em></>}>
    <QA
      q={
        <>
          Cache <b>2 key</b>, chuỗi <span className="k-num">A B A C B A</span>. Tính số hit của FIFO, LRU, LFU (LFU hoà thì đuổi key lâu nhất chưa dùng). Chính sách nào kém nhất, vì sao?
        </>
      }
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>FIFO 2, LRU 1, LFU 2.</b> LRU kém nhất: chỉ hit ở lượt 3, rồi lượt 4, 5, 6 lần lượt đuổi B, A, C, mỗi lần đuổi đúng key sắp được đọc lại; LFU giữ A (đếm 2) nên hit ở lượt 6. Không chính sách nào thắng mọi chuỗi: tốt là chính sách <i>khớp kiểu truy cập</i>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11 · quét làm ô nhiễm cache */

const P11: Page = () => (
  <Page_ eyebrow="Cache pollution · cache 3 key" glow="bl" title={<>Key quét đọc một lần <Em>đẩy key nóng</Em> ra khỏi LRU</>} titleSize="sm">
    <Reveal delay={100} style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
      <Chip tone="accent" raw>khách: A B A B A B</Chip>
      <Chip tone="warn" raw>job đọc một lần: S1 S2 S3 S4</Chip>
      <Chip tone="accent" raw>khách: A B A B</Chip>
    </Reveal>
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: SCAN_COLS, gap: 32, paddingBottom: 14, borderBottom: '1px solid rgba(255,255,255,.18)' }}>
        <span className="k-label" style={{ fontSize: 22 }}>Sau lượt</span>
        <span className="k-label" style={{ fontSize: 22 }}>FIFO = LRU · cũ → mới</span>
        <span className="k-label" style={{ fontSize: 22 }}>LFU</span>
      </div>
      <ScanRow step="A B A B A B" lru={<ScanCell keys={['A', 'B']} />} lfu={<ScanCell keys={['A³', 'B³']} />} />
      <Beat>
        <ScanRow step="S1" lru={<ScanCell keys={['A', 'B', 'S1']} note="còn chỗ" />} lfu={<ScanCell keys={['A³', 'B³', 'S1¹']} />} />
      </Beat>
      <Beat>
        <ScanRow step="S2" lru={<ScanCell keys={['B', 'S1', 'S2']} note="đuổi A" noteTone="bad" />} lfu={<ScanCell keys={['A³', 'B³', 'S2¹']} note="đuổi S1" />} />
      </Beat>
      <Beat>
        <ScanRow step="S3, S4" lru={<ScanCell keys={['S2', 'S3', 'S4']} note="đuổi cả B" noteTone="bad" />} lfu={<ScanCell keys={['A³', 'B³', 'S4¹']} />} />
      </Beat>
      <Beat>
        <ScanRow last step={<span style={{ color: 'var(--k-muted)' }}>hit ở A B A B cuối</span>} lru={<Score v="2 / 4" tone="bad" />} lfu={<Score v="4 / 4" tone="ok" />} />
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · quy mô thật */

const P12: Page = () => (
  <Page_ eyebrow="Quy mô thật" glow="tr" title={<>Key quét lấp đầy cache sau <Em>≈ 100 giây</Em></>}>
    <Fit>
      <Diagram
        width={1680}
        height={430}
        nodes={[
          { id: 'u', x: 210, y: 90, label: 'Khách', sub: '10.000 lượt xem/s', icon: 'users', size: 'md', w: 360, h: 140 },
          { id: 'j', x: 210, y: 340, label: 'Job SEO', sub: '1.000 trang/s', icon: 'worker', tone: 'warn', size: 'md', w: 360, h: 140 },
          { id: 'c', x: 840, y: 90, label: 'Cache', sub: '100.000 key', icon: 'cache', tone: 'accent', size: 'md', w: 340, h: 140 },
          { id: 'd', x: 1460, y: 215, label: 'Database', icon: 'database', size: 'md', w: 330, h: 140 },
        ]}
        edges={[
          { from: 'u', to: 'c', dur: 2.4 },
          { from: 'c', to: 'd', dur: 3.2, label: 'miss' },
          { from: 'j', to: 'd', tone: 'ok', dashed: true, dur: 3.6, label: 'đi vòng cache' },
        ]}
      />
    </Fit>
    <Reveal delay={800} style={{ marginTop: 12 }}>
      <Lede style={{ fontSize: 38, maxWidth: 1680 }}>
        Cache 100.000 key, job 1.000 trang/s: mọi key đọc thưa hơn ≈ 100 giây một lần bị đuổi. Đó là nguồn của cú tụt lúc 20:00.
      </Lede>
    </Reveal>
    <Reveal delay={1200} style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 24 }}>
      <Chip tone="ok" raw>hướng xử lý: ưu tiên tần suất, hoặc (thường rẻ hơn) cho job không đi qua cache</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · LFU nhớ quá lâu */

const SlotNote = ({ children }: { children: ReactNode }) => <div style={{ fontSize: 32, color: 'var(--k-soft)', marginTop: 30, lineHeight: 1.4 }}>{children}</div>;

const P13: Page = () => (
  <Page_ eyebrow="Điểm yếu của LFU" glow="br" title={<>LFU <Em>nhớ quá lâu</Em>: key hết thời bám mãi</>}>
    <Reveal delay={100} style={{ display: 'flex', gap: 16, marginBottom: 26 }}>
      <Chip tone="plain" raw>cache 3 key (giả định)</Chip>
      <Chip tone="dim" raw>A đọc 5 lần (khuyến mãi đã hết)</Chip>
      <Chip tone="accent" raw>rồi B C D B C D B C D</Chip>
    </Reveal>
    <Fit>
      <Compare
        left={{
          label: 'LFU',
          tone: 'bad',
          children: (
            <div>
              <div style={{ display: 'flex', gap: 12 }}>
                <KeyBox k="A⁵" tone="dim" size={40} />
                <KeyBox k="B/C/D" tone="bad" size={40} />
                <KeyBox k="B/C/D" tone="bad" size={40} />
              </div>
              <SlotNote>A giữ đếm 5 nên bám mãi; B, C, D tranh 2 ô và đuổi nhau: <b>thrashing</b>.</SlotNote>
              <div className="k-serif" style={{ fontSize: 92, lineHeight: 1.15, color: 'var(--k-bad)', marginTop: 30 }}>
                0 <span style={{ fontSize: 40, color: 'var(--k-muted)' }}>hit / 9 lượt cuối</span>
              </div>
            </div>
          ),
        }}
        right={{
          label: 'LRU',
          tone: 'ok',
          children: (
            <div>
              <div style={{ display: 'flex', gap: 12 }}>
                <KeyBox k="B" tone="ok" size={40} />
                <KeyBox k="C" tone="ok" size={40} />
                <KeyBox k="D" tone="ok" size={40} />
              </div>
              <SlotNote>A bị đuổi ở lượt 8; B, C, D nằm gọn trong 3 ô.</SlotNote>
              <div className="k-serif" style={{ fontSize: 92, lineHeight: 1.15, color: 'var(--k-ok)', marginTop: 30 }}>
                6 <span style={{ fontSize: 40, color: 'var(--k-muted)' }}>hit / 9 lượt cuối</span>
              </div>
            </div>
          ),
        }}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 14 · Redis */

const Code = ({ children, tone }: { children: ReactNode; tone?: Tone }) => (
  <span className="k-num" style={{ color: tone ? toneColor(tone) : 'var(--k-text)' }}>
    {children}
  </span>
);

const P14: Page = () => (
  <Page_ eyebrow="Trong Redis" glow="tl" title={<>Chọn bằng <Em>maxmemory-policy</Em>, mặc định không đuổi</>} titleSize="sm">
    <Fit>
      <Table
        head={['Chính sách', 'Đuổi gì']}
        widths={['40%', '60%']}
        hi={0}
        rows={[
          [<Code tone="warn">noeviction (mặc định)</Code>, 'Không đuổi; lệnh cần thêm bộ nhớ báo lỗi'],
          [<Code>allkeys-lru / -lfu / -random</Code>, 'Đuổi trong mọi key'],
          [<Code>volatile-* (+ volatile-ttl)</Code>, 'Chỉ key có TTL; không key nào có TTL thì như noeviction'],
        ]}
      />
    </Fit>
    <Reveal delay={900} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 18 }}>
      <Chip tone="warn" raw>chỉ có tác dụng khi đặt maxmemory (mặc định 0: không giới hạn, hệ 64-bit)</Chip>
      <Chip tone="accent" raw>LRU xấp xỉ: lấy mẫu 5 key</Chip>
      <Chip tone="accent" raw>LFU: bộ đếm suy giảm theo thời gian</Chip>
      <Chip tone="bad" raw>trộn cache với session, hàng đợi: tách instance</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 15 · một giá, ba key */

const P15: Page = () => (
  <Page_ eyebrow="Invalidation" glow="c" title={<>Một giá, <Em>ba key</Em>: xoá một, hai key vẫn sai</>}>
    <Fit>
      <Diagram
        width={1680}
        height={500}
        nodes={[
          { id: 'db', x: 300, y: 250, label: 'Database', sub: 'giá sản phẩm 42 = 90.000đ', icon: 'database', tone: 'accent', size: 'lg', w: 440 },
          { id: 'k1', x: 1260, y: 80, label: 'product:42', sub: 'đã xoá, đúng', icon: 'check', tone: 'ok', size: 'sm', w: 560, h: 118 },
          { id: 'k2', x: 1260, y: 250, label: 'category:phones:page:1', sub: 'còn giá 100.000đ', icon: 'alert', tone: 'bad', size: 'sm', w: 560, h: 118 },
          { id: 'k3', x: 1260, y: 420, label: 'search:iphone:page:1', sub: 'còn giá 100.000đ', icon: 'alert', tone: 'bad', size: 'sm', w: 560, h: 118 },
        ]}
        edges={[
          { from: 'db', to: 'k1', tone: 'ok', dur: 2.6 },
          { from: 'db', to: 'k2', tone: 'bad', dashed: true, pulse: false },
          { from: 'db', to: 'k3', tone: 'bad', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ marginTop: 10 }}>
      <Lede style={{ fontSize: 40, maxWidth: 1680 }}>
        Câu hỏi thật của invalidation: <b>những key nào chứa bản sao của dữ liệu này?</b>
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 16 · năm chiến lược */

const P16: Page = () => (
  <Page_ fill eyebrow="Chiến lược invalidation" glow="tr" title={<>Năm chiến lược, <Em>mỗi cách một chỗ hỏng</Em></>}>
    <Table
      compact
      head={['Chiến lược', 'Cách làm', 'Giá phải trả / chỗ hỏng']}
      widths={['21%', '33%', '46%']}
      rows={[
        [<b>TTL</b>, 'Key tự hết hạn', 'TTL ngắn → tải DB; dài → cũ'],
        [<b>Xoá khi ghi</b>, <>Ghi DB xong thì <Code>DEL</Code> các key đã biết</>, <>Phải biết hết key chứa bản sao; <Code>DEL</Code> lỗi hoặc quên key → cũ đến hết TTL</>],
        [<b>Theo sự kiện</b>, 'pub/sub, CDC: hệ thống ngoài thấy thay đổi rồi xoá key', 'Thêm hạ tầng; CDC chỉ cho biết hàng nào đổi, vẫn phải ánh xạ hàng → các key; tin nhắn mất/trễ → cũ đến hết TTL'],
        [<b>Version key</b>, <><Code>product:42:v17</Code>: đổi dữ liệu thì tăng phiên bản</>, 'Mỗi lần đọc thêm một lần lấy phiên bản; key phiên bản bị đuổi/reset → key cũ “sống lại”'],
        [<b>Tag</b>, <>Chỉ mục <Code>tag:product:42</Code> → các key; xoá theo tag</>, 'Duy trì chỉ mục tag → key; chỉ mục lệch với key thật'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 17 · giảm số bản sao */

const P17: Page = () => (
  <Page_ eyebrow="Nguyên tắc đáng nhớ hơn mọi chiến lược" glow="bl" title={<>Giảm số nơi chứa bản sao: <Em>giá chỉ ở một key</Em></>} titleSize="sm">
    <Fit>
      <Diagram
        width={1680}
        height={520}
        nodes={[
          { id: 'cat', x: 300, y: 120, label: 'category:phones:page:1', sub: 'chỉ chứa mã sản phẩm', icon: 'layers', size: 'sm', w: 540, h: 128 },
          { id: 'srch', x: 300, y: 400, label: 'search:iphone:page:1', sub: 'chỉ chứa mã sản phẩm', icon: 'layers', size: 'sm', w: 540, h: 128 },
          { id: 'p', x: 930, y: 260, label: 'product:{id}', sub: 'giá nằm ở đây', icon: 'cache', tone: 'accent', size: 'md', w: 380, breathe: true },
          { id: 'w', x: 1470, y: 260, label: 'Đổi giá', sub: 'DEL product:42', icon: 'bolt', tone: 'ok', size: 'md', w: 330 },
        ]}
        edges={[
          { from: 'cat', to: 'p', dur: 2.8, label: 'lấy giá' },
          { from: 'srch', to: 'p', dur: 2.8, delay: -1.4, label: 'lấy giá' },
          { from: 'w', to: 'p', tone: 'ok', dur: 3.2, label: 'xoá 1 key' },
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 18 · TTL có giá */

const P18: Page = () => (
  <Page_ eyebrow="TTL là núm xoay" glow="tl" title={<>TTL ngắn thì tươi, nhưng <Em>database gánh</Em></>}>
    <Reveal delay={100} style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
      <Chip tone="plain" raw>giả định: 100.000 key · 10.000 lượt/s</Chip>
      <Chip tone="warn" raw>cột phải: mô hình Zipf (s = 1), không phải số đo</Chip>
    </Reveal>
    <Fit>
      <Table
        head={['TTL', 'Cận trên tải nạp lại', 'Truy cập lệch (Zipf)']}
        widths={['20%', '38%', '42%']}
        hi={2}
        rows={[
          [<Code>5 giây</Code>, <>20.000 → chặn ở <Code tone="bad">10.000/giây</Code></>, <><Code tone="warn">≈ 2.668/giây</Code> (hit 73%)</>],
          [<Code>60 giây</Code>, <Code>≈ 1.667/giây</Code>, <><Code>≈ 913/giây</Code> (hit 91%)</>],
          [<Code>1.800 giây</Code>, <Code>≈ 56/giây</Code>, <><Code tone="ok">≈ 54/giây</Code> (hit 99,5%)</>],
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ marginTop: 10 }}>
      <Lede style={{ fontSize: 36, maxWidth: 1680 }}>
        Một key miss tối đa một lần mỗi TTL: tải ≤ 100.000 ÷ TTL. Hit 99% của module cần TTL cỡ <b>nửa giờ</b>; TTL vài giây vẫn giữ ≈ 73%.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · checkpoint 3 */

const P19: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Chọn chiến lược cho <Em>ba loại dữ liệu</Em></>}>
    <QA
      qSize={44}
      aSize={34}
      q={
        <>
          Chọn chiến lược invalidation và nêu một rủi ro còn lại cho: <b>(a)</b> mô tả sản phẩm (đổi vài lần/tuần, cũ vài phút được); <b>(b)</b> giá ở trang sản phẩm và danh mục (cũ vài giây được), sửa bởi cả service giá lẫn job nhập hàng loạt; <b>(c)</b> danh sách 50 sản phẩm “cùng danh mục”, mỗi sản phẩm có thể đổi giá hay tên bất cứ lúc nào (cũ vài chục giây được).
        </>
      }
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>(a) Chỉ TTL</b> (~5 phút); rủi ro: cũ tối đa 5 phút (đã chấp nhận). <b style={{ color: 'var(--k-ok)' }}>(b) Sự kiện/CDC</b> (hoặc tag), vì ghi từ nhiều nơi: chỉ xoá trong service giá thì job hàng loạt làm cache lệch; thêm TTL 60 giây. Rủi ro: tin nhắn mất/trễ, ánh xạ hàng → key bị sót. <b style={{ color: 'var(--k-ok)' }}>(c) Giảm số bản sao</b>: cache danh sách <i>mã</i>, mỗi sản phẩm một key, đổi giá chỉ xoá một key; hoặc xoá theo tag. Rủi ro: chỉ mục tag lệch.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 20 · race ở luồng đọc */

const P20: Page = () => (
  <Page_ eyebrow="Race ở luồng đọc" glow="tr" title={<>Người đọc chậm <Em>SET giá cũ</Em> sau khi key đã bị xoá</>} titleSize="sm">
    <div style={{ position: 'relative', width: SEQ_W }}>
      <Lifelines />
      <Beats>
        <SeqHead />
        <Msg from="R" to="DB" label="đọc giá (miss) → 100" />
        <Msg from="W" to="DB" label="ghi giá = 90" />
        <Msg from="W" to="C" label="DEL product:42 (lần 1)" />
        <Msg from="R" to="C" label="SET product:42 = 100 (muộn)" tone="bad" />
        <SeqNote tone="bad">DB = 90, Cache = 100 (cũ)</SeqNote>
        <Beat>
          <Msg from="W" to="C" label="DEL (lần 2, sau Δ)" tone="ok" />
          <SeqNote tone="ok">key trống, lần đọc sau nạp 90</SeqNote>
        </Beat>
      </Beats>
    </div>
    <Beats>
      <Beat>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 18 }}>
          <Chip tone="warn" raw>giả định: TTL 60 s, nạp 20 ms ⇒ ≈ 0,03%/lần ghi</Chip>
          <Chip tone="bad" raw>1 triệu ghi/ngày ⇒ ~330 key cũ/ngày</Chip>
        </div>
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 21 · delayed double delete */

const P21: Page = () => (
  <Page_ eyebrow="Delayed double delete · Cache-Aside" glow="bl" title={<>Xoá thêm <Em>lần nữa</Em> sau độ trễ Δ</>}>
    <Fit>
      <Stack est={150}>
        <Row icon="database" tone="accent" delay={200} titleSize={50} title={<>1 · Ghi <Em>database</Em>, rồi xoá key</>} body="Lần xoá thứ nhất, như bài trước." />
        <Row icon="timer" tone="warn" delay={420} titleSize={50} title={<>2 · Chờ Δ theo <Em>đuôi chậm</Em>, không theo trung bình</>} body="Δ lớn hơn “đọc database rồi nạp cache” của người đọc chậm nhất (cỡ p99,9). Giả định: trung bình 20 ms, đuôi vài trăm ms ⇒ Δ cỡ 500 ms–1 giây." />
        <Row icon="queue" tone="ok" delay={640} titleSize={50} title={<>3 · Xoá lần hai qua <Em>hàng đợi</Em></>} body="Hoặc tác vụ nền, có thử lại." />
      </Stack>
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 12 }}>
      <Chip tone="warn" raw>kinh nghiệm, không phải đảm bảo</Chip>
      <Chip tone="accent" raw>TTL vẫn là lưới an toàn cuối</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · replica lag */

// trục: -0,1 s → 1,3 s ⇒ x% = (t + 0,1) ÷ 1,4 × 100
const tx = (t: number) => ((t + 0.1) / 1.4) * 100;

const P22: Page = () => (
  <Page_ eyebrow="Giới hạn lớn nhất · giả định" glow="br" title={<>Replica tụt 1 giây: lần xoá thứ hai <Em>đến quá sớm</Em></>} titleSize="sm">
    <div style={{ position: 'relative' }}>
      <Reveal delay={900} from="none" style={{ position: 'absolute', left: `calc(${LANE_LABEL}px + (100% - ${LANE_LABEL}px) * ${tx(0.5) / 100})`, width: `calc((100% - ${LANE_LABEL}px) * ${(tx(1) - tx(0.5)) / 100})`, top: -6, bottom: 0, background: 'rgba(255,122,122,.07)', borderLeft: '1px dashed rgba(255,122,122,.5)', borderRight: '1px dashed rgba(255,122,122,.5)' }} />
      <Lane label="Primary">
        <Seg from={tx(-0.1)} to={tx(0)} tone="dim">100</Seg>
        <Seg from={tx(0)} to={100} tone="ok" delay={200}>90 từ t = 0</Seg>
      </Lane>
      <Lane label="Replica">
        <Seg from={tx(-0.1)} to={tx(1)} tone="warn" delay={300}>100 · trễ 1 giây</Seg>
        <Seg from={tx(1)} to={100} tone="ok" delay={1300}>90</Seg>
      </Lane>
      <Lane label="Cache">
        <Seg from={tx(-0.1)} to={tx(0)} tone="dim">100</Seg>
        <Seg from={tx(0)} to={tx(0.6)} tone="dim" dashed delay={400}>trống</Seg>
        <Seg from={tx(0.6)} to={100} tone="bad" delay={1000}>SET 100 · cũ đến hết TTL</Seg>
      </Lane>
      <Lane label="" h={70}>
        <Tick at={tx(0)} label="0" tone="accent" />
        <Tick at={tx(0.5)} label="0,5 s" tone="accent" delay={600} />
        <Tick at={tx(0.6)} label="0,6 s" tone="bad" delay={1000} />
        <Tick at={tx(1)} label="1,0 s" tone="ok" delay={1300} />
      </Lane>
    </div>
    <div style={{ marginTop: 18 }}>
      <Ev t="t = 0" delay={200}>ghi 90 vào primary, xoá key</Ev>
      <Ev t="t = 0,5 s" delay={600}>xoá lần hai (Δ = 500 ms): cache trống, đúng dự định</Ev>
      <Ev t="t = 0,6 s" tone="bad" delay={1000}>khách miss, đọc replica (còn 100), SET 100</Ev>
      <Ev t="t = 1,0 s" delay={1300}>replica nhận 90, nhưng cache giữ 100 đến hết TTL</Ev>
    </div>
    <Reveal delay={1700} style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20 }}>
      <Chip tone="ok" raw>Δ lớn hơn lag đo được</Chip>
      <Chip tone="ok" raw>nạp key vừa ghi từ primary</Chip>
      <Chip tone="ok" raw>lease (paper Facebook Memcache)</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · checkpoint 4 */

const P23: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Đã xoá hai lần, <Em>vẫn giá cũ</Em></>}>
    <QA
      q="Đội bạn dùng delayed double delete với Δ = 100 ms và vẫn thỉnh thoảng thấy giá cũ sau khi đổi giá. Luồng đọc lấy dữ liệu từ một replica. Nguyên nhân có khả năng nhất? Cách sửa?"
      a={
        <>
          <b style={{ color: 'var(--k-bad)' }}>Replica lag lớn hơn 100 ms</b>: người đọc miss sau lần xoá thứ hai vẫn đọc giá cũ từ replica rồi nạp vào cache. Sửa: <b style={{ color: 'var(--k-ok)' }}>Δ lớn hơn lag đo được</b>, đọc primary cho key vừa ghi, hoặc lease/phiên bản; giữ TTL làm lưới an toàn.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24 · ngân sách độ cũ */

const P24: Page = () => (
  <Page_ eyebrow="Cache consistency" glow="tl" title={<>Mỗi loại dữ liệu một <Em>ngân sách độ cũ</Em></>}>
    <Reveal delay={100}>
      <Lede style={{ fontSize: 38, maxWidth: 1680 }}>
        Cache thường không cho strong consistency. TTL cho cửa sổ cũ một <b>chặn trên</b> (bounded staleness), tính từ lúc <i>nạp</i>.
      </Lede>
    </Reveal>
    <Fit>
      <Table
        head={['Dữ liệu', 'Ngân sách độ cũ', 'Cách đạt', 'Cũ xấu nhất']}
        widths={['22%', '20%', '38%', '20%']}
        hi={1}
        rows={[
          ['Giá hiển thị', 'vài giây', 'Xoá khi ghi (+ sự kiện nếu ghi nhiều nơi) + TTL 60 giây', <Code tone="warn">60 giây nếu DEL thất bại</Code>],
          [<b>Giá, tồn kho lúc thanh toán</b>, <Code tone="ok">0</Code>, 'Đọc thẳng primary, không cache', <Code tone="ok">0</Code>],
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8 }}>
      <Chip tone="plain" raw>ngân sách là giả định</Chip>
      <Chip tone="bad" raw>SET muộn khởi động lại đồng hồ TTL: cũ thêm một TTL đầy đủ</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 25 · độ cũ cộng dồn */

const P25: Page = () => (
  <Page_ eyebrow="Giá hiển thị · giả định" glow="c" title={<>Độ cũ xấu nhất <Em>cộng dồn</Em> từ đầu đến cuối</>}>
    <Reveal delay={200} style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 40, marginTop: 10 }}>
      <Term v="60" label="TTL ở Redis, khi DEL thất bại" tone="warn" />
      <Op>+</Op>
      <Term v="5" label="L1 trong tiến trình (TTL 5 giây)" tone="accent" />
      <Op>+</Op>
      <Term v="1" label="nạp từ replica trễ 1 giây" tone="accent" />
      <Op>=</Op>
      <Term v="66" label="giây giá cũ" tone="bad" />
    </Reveal>
    <div style={{ marginTop: 88, display: 'grid', gap: 36 }}>
      <Bullet icon="alert" tone="warn" delay={800} size={40}>
        <span className="k-num">DEL</span> gửi Redis không với tới L1 của từng server: L1 dùng TTL rất ngắn, hoặc nhận sự kiện (pub/sub) từ nơi ghi để tự xoá.
      </Bullet>
      <Bullet icon="check" tone="ok" delay={1000} size={40}>
        Mọi hàng <i>có cache</i> đều nên có TTL, kể cả hàng dùng xoá khi ghi.
      </Bullet>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · read-your-writes */

const P26: Page = () => (
  <Page_ fill eyebrow="Read-your-writes" glow="tr" title={<>Người bán sửa giá, bấm F5 <Em>vẫn thấy giá cũ</Em></>}>
    <Compare
      left={{
        label: 'Thường do',
        tone: 'bad',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <Bullet icon="alert" tone="bad" size={42}>Replica trễ</Bullet>
            <Bullet icon="alert" tone="bad" size={42}>Một tầng khác (L1, CDN, trình duyệt) chưa bị xoá</Bullet>
            <Bullet icon="alert" tone="bad" size={42}>Invalidate bất đồng bộ chưa xong</Bullet>
            <Bullet icon="alert" tone="bad" size={42}>Trang họ xem là một key khác</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Cách thường dùng',
        tone: 'ok',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <Bullet icon="check" tone="ok" size={42}>Sau khi ghi, đánh dấu phiên của người ghi</Bullet>
            <Bullet icon="check" tone="ok" size={42}>Các lần đọc của họ bỏ qua cả cache lẫn replica, đi thẳng primary</Bullet>
            <Bullet icon="check" tone="ok" size={42}>Trong khoảng dài hơn lag đo được</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 27 · refresh-ahead */

const P27: Page = () => (
  <Page_ eyebrow="Refresh-ahead · giả định" glow="bl" title={<>Nạp lại <Em>trước khi hết hạn</Em>, trả bằng tải</>}>
    <div style={{ position: 'relative' }}>
      <Lane label="TTL 60 giây" h={92}>
        <Seg from={0} to={80} tone="dim" dashed>trả giá trị hiện có</Seg>
        <Seg from={80} to={100} tone="accent" delay={400}>12 giây cuối</Seg>
      </Lane>
      <Lane label="" h={64}>
        <Tick at={0} label="0 s" tone="dim" />
        <Tick at={80} label="48 s" tone="accent" delay={400} />
        <Tick at={100} label="60 s" tone="bad" delay={400} />
      </Lane>
    </div>
    <Reveal delay={700} style={{ marginTop: 8 }}>
      <Lede style={{ fontSize: 34, maxWidth: 1680 }}>
        Đọc rơi vào cửa sổ thì trả giá trị hiện có, một tác vụ <b>nền</b> đọc lại database và ghi đè. Key không ai đọc tự hết hạn.
      </Lede>
    </Reveal>
    <Fit>
      <Table
        head={['Key đọc mỗi', 'Hit lazy', 'Hit refresh-ahead', 'Tải nạp so với lazy']}
        widths={['22%', '22%', '28%', '28%']}
        hi={1}
        rows={[
          [<Code>5 giây</Code>, <Code>≈ 92%</Code>, <Code tone="ok">≈ 100%</Code>, <Code>1,2 lần</Code>],
          [<Code>50 giây</Code>, <Code>50%</Code>, <Code tone="ok">≈ 100%</Code>, <Code tone="bad">2 lần</Code>],
          [<Code>40 giây</Code>, <Code>50%</Code>, <Code>50%</Code>, <Code>như nhau</Code>],
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 28 · checkpoint 5 */

const P28: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>Refresh-ahead giúp <Em>key nào</Em>?</>}>
    <QA
      q="TTL 60 giây, ngưỡng làm mới 12 giây cuối. Key A được đọc đều đặn mỗi 50 giây, key B mỗi 40 giây. Refresh-ahead giúp key nào? Hit ratio dài hạn của mỗi key khi không dùng và khi dùng?"
      a={
        <>
          Chỉ giúp <b style={{ color: 'var(--k-ok)' }}>A</b>: lazy ≈ 50% (giây 0 miss, giây 50 hit, giây 100 miss vì key hết hạn lúc 60, luân phiên); refresh-ahead ≈ 100% vì lần đọc ở giây 50 rơi vào [48, 60) và gia hạn key, đổi lại tải nạp gấp đôi. <b style={{ color: 'var(--k-warn)' }}>B</b> giữ ≈ 50% vì các lần đọc ở giây 40, 80, … không bao giờ rơi vào cửa sổ. Lợi ích phụ thuộc <i>chu kỳ đọc so với cửa sổ ngưỡng</i>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 29 · đánh đổi */

const P29: Page = () => (
  <Page_ fill eyebrow="Đánh đổi" glow="tr" title={<>Ba núm xoay, <Em>không núm nào miễn phí</Em></>}>
    <Grid cols={3}>
      <IconCard icon="gauge" tone="accent" delay={150} title="Độ tươi ↔ tải database" body="TTL ngắn hay invalidation chặt cho dữ liệu mới hơn, nhưng mỗi lần làm mất hiệu lực là một lần database làm việc. Tươi khi sai gây thiệt hại (giá lúc thanh toán); nhẹ khi cũ vài phút không ai để ý (mô tả)." />
      <IconCard icon="layers" tone="warn" delay={300} title="Đơn giản ↔ đúng" body="“Xoá một key” dễ viết; theo dõi mọi key chứa bản sao (tag, sự kiện, version) đúng hơn nhưng thêm hạ tầng và chỗ hỏng." />
      <IconCard icon="bolt" tone="ok" delay={450} title="Không gặp miss ↔ tải thừa" body="Refresh-ahead tránh miss cho key nóng, đổi lại nạp nhiều hơn." />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 30 · hỏng thế nào */

const P30: Page = () => (
  <Page_ eyebrow="Hỏng thế nào" glow="bl" title={<>TTL là cơ chế duy nhất <Em>không cần ai nhớ</Em></>}>
    <Fit>
      <Table
        size={32}
        head={['Cơ chế', 'Hỏng thế nào', 'Hậu quả', 'Giảm thiểu']}
        widths={['23%', '27%', '22%', '28%']}
        rows={[
          [<><Code>DEL</Code> / tin nhắn invalidate mất hoặc trễ</>, 'Cache không biết dữ liệu đã đổi', 'Cũ đến hết TTL', 'TTL làm lưới; thử lại qua hàng đợi bền'],
          ['Ô nhiễm bởi job quét, hoặc thrashing', 'Key dùng một lần đẩy key nóng ra / key đuổi nhau liên tục', <>Hit ratio tụt (<Code tone="bad">99% → 90%</Code>, tải DB gấp 20 lần ở tình huống mở đầu)</>, 'Tách job khỏi cache; ưu tiên tần suất; theo dõi số key bị đuổi; tăng dung lượng'],
          ['Refresh-ahead', 'Làm mới key đọc thưa; ghi đè giá cũ', 'Tải DB thừa', 'Chỉ key rất nóng; chống trùng; vẫn invalidate khi ghi'],
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
      <Chip tone="ok" raw>mọi chiến lược tinh vi hơn dựng chồng lên TTL, không thay thế nó</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 31 · cách chọn */

const P31: Page = () => (
  <Page_ eyebrow="Cách chọn: đi theo thứ tự" glow="tl" title={<>Dừng ở câu <Em>đầu tiên</Em> trả lời “Có”</>}>
    <Fit>
      <Table
        compact
        head={['#', 'Câu hỏi', 'Chọn']}
        widths={['6%', '56%', '38%']}
        rows={[
          [<Code>1</Code>, 'Phải đúng tuyệt đối khi ra quyết định (thanh toán, số dư)?', <b style={{ color: 'var(--k-bad)' }}>Không cache: đọc thẳng primary</b>],
          [<Code>2</Code>, 'Chấp nhận cũ tối đa vài phút và ít đổi?', <b>Chỉ TTL</b>],
          [<Code>3</Code>, 'Chỉ ghi qua ứng dụng của bạn, mỗi sự thật ở một key?', <b>Ghi database + xoá key, thêm TTL</b>],
          [<Code>4</Code>, 'Còn lại: ghi từ nhiều nơi, hoặc một sự thật ở nhiều key?', <b style={{ color: 'var(--k-accent)' }}>Sự kiện/CDC, tag hoặc version key</b>],
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 12 }}>
      <Chip tone="accent" raw>chính sách đuổi: bắt đầu LRU, chuyển LFU khi hit ratio tụt vì quét</Chip>
      <Chip tone="plain" raw>double delete, refresh-ahead, đọc primary: phụ kiện khi gặp đúng nỗi đau</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 32 · cần nhớ */

const P32: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" align="top" title={<>Ba điều <Em>mang về</Em></>}>
    <div>
      <Point n="01" delay={200} title="Ba lý do rời cache, ba công cụ" body="Hết chỗ (eviction), hết hạn (expiry), dữ liệu sai (invalidation). LRU là điểm xuất phát, LFU chống quét, không chính sách nào thắng mọi chuỗi." />
      <Point n="02" delay={420} title="Invalidation khó vì cache không tự biết" body="Bản sao hay nằm ở nhiều key: giảm số bản sao, xoá khi ghi, sự kiện/version/tag khi cần, và luôn giữ TTL làm lưới an toàn." />
      <Point n="03" delay={640} title="Đặt ngân sách độ cũ cho từng loại dữ liệu" body="Tính độ cũ từ đầu đến cuối; delayed double delete chỉ giảm rủi ro (replica lag làm nó trượt); refresh-ahead chỉ cho nhóm nhỏ key rất nóng." />
    </div>
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.3.3 · Loại bỏ và làm mới cache: eviction, invalidation, consistency',
  createdAt: '2026-12-04T07:07:10.000Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Bài trước ta quyết định ai nạp, ai ghi cache. Bài này hỏi chiều ngược lại: một key đã nằm trong cache thì khi nào và bằng cách nào nó phải rời đi. Có ba lý do: cache hết chỗ, key hết hạn, hoặc dữ liệu gốc đã đổi. Đọc câu hỏi trên màn hình rồi vào một buổi tối ở sàn thương mại điện tử.`,
  `Vẫn là sàn thương mại điện tử của bài trước, mọi số đều là giả định: 10.000 lượt xem mỗi giây lúc cao điểm, Redis chứa tối đa 100.000 key sản phẩm được xem nhiều, database chịu khoảng 2.000 truy vấn mỗi giây. Tám giờ tối, một job SEO quét 500.000 trang ít người xem, 1.000 trang mỗi giây, mỗi trang đọc một lần. Chúng chen vào cache và đẩy key hữu ích ra: hit ratio rơi từ 99 xuống 90 phần trăm. Tải database: khách 10.000 nhân 10 phần trăm là 1.000, cộng 1.000 của chính job là 2.000, gấp 20 lần mức 100 lúc hit 99 phần trăm, chạm đúng ngưỡng, dù lượng khách không đổi.`,
  `Chín giờ tối, chuyện thứ hai. Đội giá giảm sản phẩm 42 từ 100.000 xuống 90.000 đồng. Backend làm đúng như bài trước: ghi database rồi xoá product:42. Trang sản phẩm hiện 90.000, đúng. Nhưng trang Điện thoại trang 1 và kết quả tìm kiếm iphone vẫn hiện 100.000. Và không log nào báo lỗi. Hỏi học viên: đã xoá key rồi, giá cũ nằm ở đâu?`,
  `Hai nhóm vấn đề. Cache hữu hạn: thêm RAM mãi thì chi phí tăng theo catalog, mà đuôi dài các key không ai đọc lại; đầy thì xoá ngẫu nhiên thì rẻ, nhưng có thể xoá đúng sản phẩm đang được xem 1.000 lần mỗi giây. Nguồn sự thật đổi mà bản sao rải nhiều nơi: TTL rất ngắn thì dữ liệu mới nhưng database gánh lại phần lớn tải; TTL rất dài thì nhẹ cho database nhưng giá cũ nằm lại hàng giờ. Bấm tiếp để hiện câu hỏi thật của bài: hết chỗ thì key nào đi, dữ liệu sai thì key nào đi, và hệ thống biết sai bằng cách nào.`,
  `Hãy nghĩ cache như tấm bảng ghim giấy ghi chú có đúng N cái ghim. Hết ghim thì gỡ một tờ cũ. Tờ ghi dùng đến 17 giờ mà quá giờ thì gỡ. Tờ biết chắc đã sai thì gỡ ngay. Ba hành động đó chính là ba lối ra của bài. Bấm tiếp để nói chỗ phép ví dụ sai: người nhìn bảng tự thấy khi tài liệu gốc đổi, cache thì không, nó chỉ biết điều ta nói với nó; và cùng một thông tin, như giá, có thể nằm trên nhiều tờ: trang sản phẩm, trang danh mục, kết quả tìm kiếm.`,
  `Ba lối ra là ba việc khác nhau. Eviction là hết chỗ, cache tự quyết, công cụ là FIFO, LRU, LFU. Expiry là hết TTL, cache quyết theo giờ đã hẹn. Invalidation là nguồn sự thật đã đổi, ứng dụng hoặc hệ thống ngoài ra lệnh, bằng xoá khi ghi, sự kiện, version key hay tag. Điểm mấu chốt: key bị đuổi không sai, ta chỉ phải nạp lại; còn key chưa hết hạn mà nguồn sự thật đã đổi mới sai, và chỉ invalidation sửa được.`,
  `Cho học viên trả lời trước khi bấm. Đáp án là không. Giá cũ là do nguồn sự thật đã đổi mà key chưa bị làm mất hiệu lực, không phải do hết chỗ. Eviction chọn nạn nhân theo mức dùng, nó không biết giá đã đổi. Tệ hơn, LRU còn giữ lại chính key giá cũ đang được xem nhiều.`,
  `Phần eviction. Cache được thiết kế để đầy; đầy không phải lỗi, thứ cần theo dõi là hit ratio và số key bị đuổi. Ba chính sách. FIFO đuổi key vào sớm nhất, bất kể có đang dùng, rẻ nhất, dạy chủ yếu làm mốc so sánh, và Redis không có chính sách FIFO. LRU đuổi key lâu nhất chưa được đọc, giả định vừa dùng xong thì sắp dùng lại, là điểm xuất phát hợp lý khi truy cập lệch và chưa có số đo. LFU đuổi key được đọc ít lần nhất, hợp khi tập key nóng ổn định và có luồng quét.`,
  `Chạy tay với giả định minh hoạ: cache 3 key, chuỗi A B C A D A. Ký hiệu A mũ 2 nghĩa là A đã được đọc 2 lần từ khi vào cache; LFU hoà thì đuổi key lâu chưa dùng. Ba lượt đầu đều miss và lấp đầy cache. Bấm tiếp, lượt 4: A được đọc lại; LRU đẩy A về phía mới dùng, LFU tăng đếm, FIFO không ghi nhận gì. Bấm tiếp, lượt 5 đọc D: FIFO đuổi A vì A vào sớm nhất, còn LRU và LFU đuổi B. Lượt 6 đọc A: FIFO miss, hai chính sách kia hit. Tổng: FIFO 1 trên 6, LRU và LFU 2 trên 6. Ở chuỗi này LRU và LFU giống nhau; chúng tách nhau ở ví dụ quét sắp tới.`,
  `Cho học viên chạy tay. Đáp án: FIFO 2, LRU 1, LFU 2. LRU kém nhất: chỉ hit ở lượt 3, rồi lượt 4, 5, 6 lần lượt đuổi B, A, C, mỗi lần đuổi đúng key sắp được đọc lại. LFU giữ A vì đếm 2 nên hit ở lượt 6. Bài học: không chính sách nào thắng mọi chuỗi; chính sách tốt là chính sách khớp kiểu truy cập.`,
  `Đây là nỗi đau 20 giờ thu nhỏ. Giả định cache 3 key; A và B nóng, khách đọc luân phiên; rồi một job đọc một lần bốn key lạ S1 đến S4; rồi khách đọc lại A, B. Bấm từng bước. S1 vào khi còn chỗ. S2 đuổi A ở bên FIFO và LRU, nhưng bên LFU thì đuổi S1. S3, S4 đuổi nốt B. Kết quả ở bốn lượt cuối: FIFO và LRU chỉ 2 trên 4, LFU 4 trên 4. FIFO và LRU mất cả hai key nóng vì A, B lâu chưa dùng hơn key quét; LFU giữ A, B với đếm 3 và để key quét đuổi nhau. Đó là cache pollution: key chỉ đọc một lần chiếm chỗ và đẩy key hữu ích ra, kể cả khi working set vẫn vừa cache. Lưu ý FIFO bằng LRU chỉ ở chuỗi này, vì A, B luân phiên.`,
  `Ở quy mô thật: cache 100.000 key, job 1.000 trang mỗi giây, nên key quét lấp đầy cache sau khoảng 100 giây. Mọi key được đọc thưa hơn khoảng 100 giây một lần sẽ bị đuổi; đó là nguồn của cú tụt lúc 20 giờ. Hướng xử lý: chọn chính sách ưu tiên tần suất, hoặc, thường rẻ hơn, cho job không đi qua cache, như đường nét đứt trên sơ đồ.`,
  `LFU cũng có điểm yếu: nó nhớ quá lâu. Giả định cache 3 key; A được đọc 5 lần trong đợt khuyến mãi đã hết, rồi khách đọc luân phiên B C D ba vòng. Với LFU, A giữ đếm 5 nên bám mãi; B, C, D tranh hai ô còn lại và đuổi nhau liên tục, gọi là thrashing; 9 lượt cuối không hit lần nào. Với LRU, A bị đuổi ở lượt 8, B, C, D nằm gọn, 9 lượt cuối có 6 hit. Nhắc định nghĩa: working set là tập key được đọc lại trong một khoảng đủ gần; ở đây với LFU, chỗ dành cho working set B, C, D chỉ còn 2 ô.`,
  `Trong Redis, chính sách chọn bằng maxmemory-policy, và chỉ có tác dụng khi đã đặt maxmemory; mặc định là 0, tức không giới hạn trên hệ 64-bit. Chính sách mặc định là noeviction: không đuổi, lệnh cần thêm bộ nhớ sẽ báo lỗi. Họ allkeys đuổi trong mọi key; họ volatile, thêm volatile-ttl đuổi key còn TTL ngắn nhất, chỉ xét key có TTL, nên nếu không key nào có TTL thì chẳng khác noeviction. LRU của Redis là xấp xỉ: lấy mẫu 5 key và đuổi key lâu chưa dùng nhất trong mẫu. LFU có bộ đếm suy giảm theo thời gian, nên key từng nóng nhạt dần, chính là cách chữa điểm yếu trang trước. Docs khuyên tách instance nếu trộn cache với dữ liệu bền, vì allkeys sẽ đuổi luôn session hay hàng đợi.`,
  `Sang invalidation, việc của chính ta, và khó hơn eviction vì cache không tự biết nguồn sự thật đã đổi. Ghi database rồi xoá key là đủ khi mỗi sự thật nằm ở đúng một key. Nỗi đau 21 giờ cho thấy thực tế hay không như vậy: giá sản phẩm 42 nằm ở ba key. Xoá product:42 là đúng, nhưng trang danh mục và trang tìm kiếm vẫn giữ 100.000. Câu hỏi thật của invalidation là: những key nào chứa bản sao của dữ liệu này?`,
  `Năm chiến lược. Giải thích vài thuật ngữ: pub/sub là bên ghi phát thông báo sản phẩm 42 đã đổi lên một kênh, các bên đã đăng ký nhận và tự xoá key; CDC, Change Data Capture, đọc nhật ký thay đổi của database, ví dụ binlog MySQL, và phát sự kiện hàng X đã đổi; tag là nhãn gắn cho mọi key cùng chứa một sự thật, xoá theo nhãn là xoá cả nhóm; version key là phiên bản nằm trong tên key. Mỗi cách có một chỗ hỏng, đọc cột phải. Với version key: số phiên bản thường nằm ở một key riêng, nên mỗi lần đọc là hai GET; nếu nó bị đuổi và đếm lại từ 1 thì v1 cũ có thể sống lại với giá cũ, nên dùng phiên bản không lặp lại, như cột version trong database, và chỉ tăng sau khi ghi database xong.`,
  `Nguyên tắc đáng nhớ hơn mọi chiến lược: giảm số nơi chứa bản sao. Cache danh sách mã sản phẩm cho trang danh mục và trang tìm kiếm, còn giá thì lấy từ product id. Giá đổi thì chỉ xoá một key, và mọi trang tự đúng.`,
  `TTL nên là bao lâu? Giả định 100.000 key, 10.000 lượt xem mỗi giây. Một key miss tối đa một lần mỗi chu kỳ TTL, nên tải nạp lại không vượt 100.000 chia TTL, và không vượt 10.000: đó là cận trên. Cột phải là mô hình tự tính với truy cập lệch kiểu Zipf, là giả định, không phải số đo. TTL 5 giây: cận trên 20.000, chặn ở 10.000; mô hình lệch khoảng 2.668 mỗi giây, hit 73 phần trăm. 60 giây: khoảng 1.667 và 913, hit 91. 1.800 giây: khoảng 56 và 54, hit 99,5. Kết luận: hit 99 phần trăm dùng khắp module là giả định chung, và mô hình này cho thấy muốn đạt nó cần TTL cỡ nửa giờ; TTL vài giây vẫn giữ khoảng 73 phần trăm, cache giúp ít hơn chứ không vô dụng.`,
  `Cho học viên chọn cho ba loại dữ liệu. a, mô tả sản phẩm: chỉ TTL khoảng 5 phút, rủi ro cũ tối đa 5 phút, đã chấp nhận. b, giá ở trang sản phẩm và danh mục, sửa từ nhiều nơi: sự kiện hoặc CDC, hoặc tag, vì nếu chỉ xoá trong service giá thì job hàng loạt làm cache lệch; thêm TTL 60 giây; rủi ro tin nhắn mất hoặc trễ, ánh xạ hàng sang key bị sót. c, danh sách 50 sản phẩm: giảm số bản sao, cache danh sách mã, mỗi sản phẩm một key; hoặc xoá theo tag, rủi ro chỉ mục tag lệch.`,
  `Bài trước hứa quay lại cửa sổ race ở luồng đọc, kể cả khi đã ghi database rồi xoá key. Đọc hình: người đọc miss và nhận 100 từ database; trong lúc nó cầm giá cũ, writer ghi 90 rồi xoá key. Key đang trống nên khi người đọc SET giá cũ thì không gì ngăn nó, và cache giữ 100 đến hết TTL. Bấm tiếp: delayed double delete xoá key lần nữa sau độ trễ delta để dọn giá cũ đó. Bấm tiếp: chuyện này hiếm theo từng lần ghi; giả định key chỉ miss khi hết TTL 60 giây, đọc rồi nạp mất 20 mili giây, xác suất khoảng 0,02 chia 60, cỡ 0,03 phần trăm. Nhưng 1 triệu lần ghi mỗi ngày, cũng là giả định, vẫn cho khoảng 330 key cũ mỗi ngày.`,
  `Ba bước của delayed double delete cho Cache-Aside. Một: ghi database rồi xoá key. Hai: chờ delta lớn hơn thời gian đọc database rồi nạp cache của người đọc chậm nhất; nếu lần xoá thứ hai chạy trước khi người đọc dở dang kịp SET thì không còn lần xoá nào dọn giá cũ. Vì vậy chọn delta theo đuôi chậm, cỡ p99,9, không theo trung bình: giả định trung bình 20 mili giây, đuôi vài trăm mili giây, thì delta cỡ 500 mili giây đến 1 giây. Ba: xoá lần hai qua hàng đợi hoặc tác vụ nền, có thử lại. Nhấn mạnh: đây là kinh nghiệm, không phải đảm bảo; một số bài kỹ thuật dùng nó, số khác khuyên đi theo sự kiện hoặc binlog thay vì đoán delta. TTL vẫn là lưới an toàn cuối.`,
  `Giới hạn lớn nhất là replica lag: replication thường bất đồng bộ, MySQL mặc định như vậy. Giả định người đọc nạp cache từ replica tụt 1 giây, delta 500 mili giây. Lúc 0 ghi 90 vào primary và xoá key. Lúc 0,5 giây xoá lần hai, cache trống, đúng dự định. Lúc 0,6 giây một khách miss, đọc replica vẫn còn 100, và SET 100. Lúc 1 giây replica nhận 90, nhưng cache đã giữ 100 đến hết TTL. Khác hình trước: không cần ai dở dang lúc ghi; mọi lần miss trong vùng đỏ, từ lúc xoá lần hai đến khi replica bắt kịp, đều có thể nạp giá cũ. Cách giảm: delta lớn hơn lag đo được; nạp key vừa ghi từ primary; hoặc lease: cache cấp vé cho người đọc đang miss và từ chối SET nếu key đã bị xoá sau đó, theo paper Memcache của Facebook.`,
  `Cho học viên đoán. Nguyên nhân có khả năng nhất là replica lag lớn hơn 100 mili giây: người đọc miss sau lần xoá thứ hai vẫn đọc giá cũ từ replica rồi nạp vào cache. Sửa: delta lớn hơn lag đo được, đọc primary cho key vừa ghi, hoặc lease hay phiên bản; và giữ TTL làm lưới an toàn.`,
  `Cache và database là hai bản sao, luôn có một cửa sổ mà hai bản khác nhau. Cache thường không cho strong consistency; quyết định phải đúng tuyệt đối thì đọc thẳng primary. Với phần còn lại, TTL cho cửa sổ đó một chặn trên, gọi là bounded staleness; lý thuyết nằm ở bài consistency và CAP. Chú ý biên tính từ lúc nạp, nên một SET muộn như race ở luồng đọc sẽ khởi động lại đồng hồ TTL và giá cũ sống thêm một TTL đầy đủ. Thói quen đáng có: đặt cho mỗi loại dữ liệu một ngân sách độ cũ. Ví dụ trang sản phẩm, ngân sách là giả định: giá hiển thị cũ vài giây được, xoá khi ghi cộng TTL 60 giây, xấu nhất 60 giây nếu DEL thất bại; giá và tồn kho lúc thanh toán ngân sách bằng 0, đọc thẳng primary, không cache.`,
  `Độ cũ xấu nhất cộng dồn từ đầu đến cuối. Giả định thêm một tầng L1 trong tiến trình với TTL 5 giây và nạp từ replica trễ 1 giây: giá cũ có thể sống 60 cộng 5 cộng 1 bằng 66 giây. Lưu ý DEL gửi Redis không với tới L1 của từng server; L1 phải dùng TTL rất ngắn hoặc nhận sự kiện pub/sub từ nơi ghi để tự xoá. Và mọi hàng có cache đều nên có TTL, kể cả hàng đã dùng xoá khi ghi.`,
  `Tình huống khó chịu cho chính người ghi: người bán sửa giá, bấm F5 vẫn thấy giá cũ, tức mất read-your-writes. Thường do replica trễ, một tầng khác như L1, CDN, trình duyệt chưa bị xoá, invalidate bất đồng bộ chưa xong, hoặc trang họ xem là một key khác. Cách thường dùng: sau khi ghi, đánh dấu phiên, và cho các lần đọc của họ bỏ qua cả cache lẫn replica, đi thẳng primary, trong khoảng dài hơn lag đo được.`,
  `Key rất nóng mà hết hạn thì một người dùng trả giá miss, 22 mili giây thay vì 1, theo số giả định bài trước. Refresh-ahead nạp lại key trước khi hết hạn: mỗi lần đọc, nếu thời gian còn lại dưới một ngưỡng, ở đây 12 giây cuối của TTL 60 giây, thì một tác vụ nền đọc lại database và ghi đè, trong lúc vẫn trả giá trị hiện có. Chỉ chạy khi có người đọc. Bảng so với lazy, mô phỏng, trạng thái ổn định: key đọc mỗi 5 giây thì hit từ khoảng 92 lên gần 100, tải nạp 1,2 lần. Key đọc mỗi 50 giây: lần đọc ở giây 50 tình cờ rơi vào cửa sổ từ 48 đến 60, nên hit từ 50 lên gần 100, nhưng database nạp gấp đôi. Key đọc mỗi 40 giây: không lần nào rơi vào cửa sổ, không đổi. Ba lưu ý: nhiều người đọc cùng rơi vào cửa sổ cần single-flight, xem bài cache-failure-modes; làm mới nền cũng chỉ là đọc rồi nạp nên dính chính race vừa học và không thay invalidation; và chỉ đáng cho nhóm nhỏ key rất nóng.`,
  `Cho học viên tính. Chỉ giúp A: không dùng thì khoảng 50 phần trăm, giây 0 miss, giây 50 hit, giây 100 miss vì key đã hết hạn lúc 60, cứ luân phiên; có refresh-ahead thì gần 100 phần trăm vì lần đọc ở giây 50 rơi vào cửa sổ và gia hạn key, đổi lại tải nạp gấp đôi. B giữ khoảng 50 phần trăm vì các lần đọc ở giây 40, 80 không bao giờ rơi vào cửa sổ. Lợi ích phụ thuộc chu kỳ đọc so với cửa sổ ngưỡng.`,
  `Ba đánh đổi. Độ tươi đổi lấy tải database: chọn tươi khi sai gây thiệt hại, như giá lúc thanh toán; chọn nhẹ khi cũ vài phút không ai để ý, như mô tả. Đơn giản đổi lấy đúng: xoá một key dễ viết, theo dõi mọi key chứa bản sao đúng hơn nhưng thêm hạ tầng và chỗ hỏng. Không gặp miss đổi lấy tải thừa: refresh-ahead tránh miss cho key nóng nhưng nạp nhiều hơn.`,
  `Ba kiểu hỏng. DEL hay tin nhắn invalidate mất hoặc trễ: cache không biết dữ liệu đã đổi, cũ đến hết TTL; giảm thiểu bằng TTL làm lưới và thử lại qua hàng đợi bền. Ô nhiễm bởi job quét hoặc thrashing: hit ratio tụt, như 99 xuống 90 và tải database gấp 20 lần ở tình huống mở đầu; tách job khỏi cache, ưu tiên tần suất, theo dõi số key bị đuổi, tăng dung lượng. Refresh-ahead làm mới key đọc thưa hoặc ghi đè giá cũ: tải thừa; chỉ dùng cho key rất nóng, chống trùng, vẫn invalidate khi ghi. Câu chốt: TTL là cơ chế duy nhất không cần ai nhớ làm gì, nên mọi chiến lược tinh vi hơn dựng chồng lên TTL chứ không thay nó.`,
  `Công cụ chọn chiến lược invalidation chính: hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Một: phải đúng tuyệt đối như thanh toán, số dư thì không cache. Hai: chấp nhận cũ vài phút và ít đổi thì chỉ TTL. Ba: chỉ ghi qua ứng dụng của bạn, mỗi sự thật một key thì ghi database rồi xoá key, thêm TTL. Bốn: còn lại thì sự kiện, CDC, tag hoặc version key. Về chính sách đuổi: bắt đầu từ LRU, chuyển LFU khi hit ratio tụt vì quét. Delayed double delete, refresh-ahead, đọc primary cho người vừa ghi là phụ kiện, thêm vào khi gặp đúng nỗi đau.`,
  `Ba điều mang về. Một: key rời cache vì ba lý do khác nhau, mỗi lý do một công cụ; LRU là điểm xuất phát, LFU chống quét, không chính sách nào thắng mọi chuỗi. Hai: invalidation khó vì cache không tự biết dữ liệu đã đổi và bản sao hay nằm ở nhiều key; giảm số bản sao, xoá khi ghi, dùng sự kiện, version, tag khi cần, và luôn giữ TTL. Ba: đặt ngân sách độ cũ cho từng loại dữ liệu và tính từ đầu đến cuối; delayed double delete chỉ giảm rủi ro, refresh-ahead chỉ cho key rất nóng. Bài sau: khi cache hỏng thì chuyện gì xảy ra.`,
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16,
  P17, P18, P19, P20, P21, P22, P23, P24, P25, P26, P27, P28, P29, P30, P31, P32,
] satisfies Page[];
