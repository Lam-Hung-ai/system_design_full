// lesson: hld/scale-and-performance/caching/cache-patterns
// code: HLD 3.3.2
// source: content/10-hld/03-scale-and-performance/03-caching/02-cache-patterns/content.md
// content-sha: a07b51c37847
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng content.md; không thêm tuyên bố mới.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Beat,
  Beats,
  Chip,
  Compare,
  Credits,
  Diagram,
  Em,
  Fact,
  Fit,
  Glass,
  Grid,
  Icon,
  Label,
  Lede,
  Num,
  Point,
  QA,
  Reveal,
  Row,
  Stack,
  StackedBars,
  Stat,
  Table,
  cv,
  defineStage,
  kitCoverTransition,
  kitTransition,
  toneColor,
  useFitScale,
} from '../../kit';
import type { IconName, Tone } from '../../kit';
import catalog from '@assets/photos/card-catalog.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: 'HLD 3.3.2', module: 'Caching' };
const QUESTION = 'Khi dữ liệu thay đổi hoặc chưa có trong cache, ai chịu trách nhiệm nạp và ghi cache — ứng dụng hay lớp cache — và mỗi cách đổi lấy điều gì?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ thành phần riêng của deck */

/**
 * Sequence diagram (vẽ lại các hình Mermaid `sequenceDiagram` của bài): hàng tiêu đề là các bên tham gia, đường đời
 * chấm chạy dọc, mỗi hàng một thông điệp theo đúng thứ tự thời gian (trên xuống dưới).
 *  - `stepped`: mỗi hàng hiện bằng một lần bấm → (Steps/Step), dùng khi thứ tự là luận điểm.
 *  - không `stepped`: các hàng vào trang lần lượt theo `stagger` ms.
 *  - `timeW` + `t`: cột mốc thời gian bên trái.
 *  - `frames`: khung alt/miss bao một dải hàng (chỉ số hàng từ 0).
 */
type SActor = { id: string; label: ReactNode; icon?: IconName; tone?: Tone };
type SMsg = { from: string; to: string; label: ReactNode; tone?: Tone; reply?: boolean; t?: string; pulse?: boolean };
type SSelf = { self: string; label: ReactNode; tone?: Tone; t?: string };
type SNote = { note: string[]; label: ReactNode; tone?: Tone; t?: string };
type SRow = SMsg | SSelf | SNote;
type SFrame = { from: number; to: number; label: string; tone?: Tone };

const pill = (tone: Tone, size = 28) => ({
  font: `400 ${size}px/1.2 var(--k-body)`,
  color: tone === 'accent' || tone === 'plain' ? 'var(--k-soft)' : toneColor(tone),
  whiteSpace: 'nowrap' as const,
  padding: '3px 14px',
  borderRadius: 10,
  background: 'rgba(7,8,11,.86)',
});

function SeqRow({ r, X, width, rowH, timeW, delay, fs }: { r: SRow; X: Record<string, number>; width: number; rowH: number; timeW: number; delay: number; fs: number }) {
  const y = Math.round(rowH * 0.66);
  const tone: Tone = r.tone ?? 'accent';
  const col = toneColor(tone);
  let body: ReactNode = null;
  if ('from' in r) {
    const a = X[r.from];
    const b = X[r.to];
    const s = Math.sign(b - a) || 1;
    const x1 = a + s * 10;
    const x2 = b - s * 12;
    const d = `M${x1} ${y} L${x2} ${y}`;
    body = (
      <>
        <svg width={width} height={rowH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d={d} stroke={col} strokeWidth={2.5} fill="none" strokeDasharray={r.reply ? '9 9' : undefined} opacity={0.85} />
          <path d="M-16 -9 L0 0 L-16 9" transform={`translate(${x2} ${y}) rotate(${s > 0 ? 0 : 180})`} stroke={col} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {r.pulse ? <path className="k-comet" d={d} pathLength={100} stroke={col} style={cv({ '--dur': '2.6s' })} /> : null}
        </svg>
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - fs - 24, transform: 'translateX(-50%)', ...pill(tone, fs) }}>{r.label}</div>
      </>
    );
  } else if ('self' in r) {
    const x = X[r.self];
    body = (
      <>
        <svg width={width} height={rowH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d={`M${x + 8} ${y - 28} H${x + 74} V${y} H${x + 14}`} stroke={col} strokeWidth={2.5} fill="none" strokeLinejoin="round" opacity={0.85} />
          <path d="M-16 -9 L0 0 L-16 9" transform={`translate(${x + 12} ${y}) rotate(180)`} stroke={col} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: x + 90, top: y - fs + 2, ...pill(tone, fs) }}>{r.label}</div>
      </>
    );
  } else {
    const xs = r.note.map((id) => X[id]);
    const one = xs.length === 1;
    const lo = Math.max(timeW + 4, one ? xs[0] - 170 : Math.min(...xs) - 150);
    const hi = Math.min(width - 4, one ? xs[0] + 170 : Math.max(...xs) + 150);
    body = (
      <div
        style={{
          position: 'absolute',
          left: lo,
          top: 8,
          width: hi - lo,
          height: rowH - 16,
          borderRadius: 14,
          border: `1px solid ${col}88`,
          background: `${col}1c`,
          display: 'grid',
          placeItems: 'center',
          font: `500 ${fs}px/1.2 var(--k-body)`,
          color: tone === 'accent' ? 'var(--k-text)' : col,
          whiteSpace: 'nowrap',
        }}
      >
        {r.label}
      </div>
    );
  }
  return (
    <div className="k-in" style={cv({ position: 'relative', height: rowH, '--d': `${delay}ms`, '--fy': '10px' })}>
      {r.t ? (
        <div className="k-num" style={{ position: 'absolute', left: 0, width: timeW - 28, textAlign: 'right', top: y - 17, fontSize: 28, color: 'var(--k-muted)' }}>
          {r.t}
        </div>
      ) : null}
      {body}
    </div>
  );
}

function Seq({
  actors,
  rows,
  frames = [],
  width = 1680,
  rowH = 76,
  headH = 128,
  timeW = 0,
  timeHead,
  stepped = false,
  stagger = 360,
  maxScale = 1.3,
  fs = 30,
}: {
  actors: SActor[];
  rows: SRow[];
  frames?: SFrame[];
  width?: number;
  rowH?: number;
  headH?: number;
  timeW?: number;
  timeHead?: ReactNode;
  stepped?: boolean;
  stagger?: number;
  maxScale?: number;
  /** cỡ chữ nhãn thông điệp (px) */
  fs?: number;
}) {
  const H = headH + rows.length * rowH + 18;
  const sc = useFitScale(width, H, maxScale, 0.6);
  const x0 = timeW + 24;
  const span = (width - x0 - 24) / actors.length;
  const X: Record<string, number> = {};
  actors.forEach((a, i) => {
    X[a.id] = x0 + span * (i + 0.5);
  });
  const boxW = Math.min(span - 44, 400);
  const rowEls = rows.map((r, i) => <SeqRow key={i} r={r} X={X} width={width} rowH={rowH} timeW={timeW} fs={fs} delay={stepped ? 0 : 520 + i * stagger} />);
  return (
    <div style={{ position: 'relative', width: width * sc, height: H * sc, margin: '0 auto' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width, height: H, transform: sc === 1 ? undefined : `scale(${sc})`, transformOrigin: '0 0' }}>
        <svg width={width} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          {frames.map((f) => {
            const c = toneColor(f.tone ?? 'accent');
            return (
              <rect
                key={f.label}
                x={timeW + 6}
                y={headH + f.from * rowH + 2}
                width={width - timeW - 12}
                height={(f.to - f.from + 1) * rowH - 4}
                rx={18}
                fill={`${c}0d`}
                stroke={c}
                strokeOpacity={0.5}
                strokeWidth={1.5}
                strokeDasharray="6 8"
              />
            );
          })}
          {actors.map((a) => (
            <line key={a.id} x1={X[a.id]} x2={X[a.id]} y1={headH - 14} y2={H - 4} stroke="rgba(255,255,255,.2)" strokeWidth={2} strokeDasharray="2 10" strokeLinecap="round" />
          ))}
        </svg>
        {timeHead && timeW ? (
          <div className="k-label" style={{ position: 'absolute', left: 0, width: timeW - 28, textAlign: 'right', top: (headH - 28) / 2 - 4, fontSize: 24 }}>
            {timeHead}
          </div>
        ) : null}
        {actors.map((a, i) => (
          <div
            key={a.id}
            className="k-node k-in"
            data-tone={a.tone}
            style={cv({
              left: X[a.id] - boxW / 2,
              top: 6,
              width: boxW,
              height: headH - 34,
              flexDirection: 'row',
              gap: 16,
              '--d': `${i * 80}ms`,
              '--fy': '14px',
              ...(a.tone ? { '--tc': toneColor(a.tone) } : {}),
            })}
          >
            {a.icon ? <Icon name={a.icon} size={38} tone={a.tone ?? 'plain'} glow={!!a.tone} /> : null}
            <div className="k-node-l" style={{ fontSize: 32 }}>
              {a.label}
            </div>
          </div>
        ))}
        {frames.map((f) => (
          <div
            key={f.label}
            className="k-label"
            style={{ position: 'absolute', left: timeW + 26, top: headH + f.from * rowH - 14, fontSize: 21, color: toneColor(f.tone ?? 'accent'), background: 'rgba(7,8,11,.92)', padding: '3px 10px', borderRadius: 8 }}
          >
            {f.label}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, top: headH, width }}>
          {stepped ? <Beats>{rows.map((_, i) => <Beat key={i}>{rowEls[i]}</Beat>)}</Beats> : rowEls}
        </div>
      </div>
    </div>
  );
}

const APP: SActor = { id: 'app', label: 'Ứng dụng', icon: 'server' };
const DB: SActor = { id: 'db', label: 'Database', icon: 'database' };

/** Một dòng thuật ngữ: tên (serif, màu nhấn) | định nghĩa. */
const Term = ({ term, children, delay }: { term: ReactNode; children: ReactNode; delay: number }) => (
  <Reveal delay={delay}>
    <div style={{ display: 'grid', gridTemplateColumns: '520px 1fr', gap: 48, alignItems: 'baseline', padding: '30px 0', borderBottom: '1px solid var(--k-line)' }}>
      <div className="k-serif" style={{ fontSize: 52, lineHeight: 1.15, color: 'var(--k-accent)' }}>
        {term}
      </div>
      <div style={{ fontSize: 36, lineHeight: 1.4, color: 'var(--k-soft)', fontWeight: 300, textWrap: 'pretty' }}>{children}</div>
    </div>
  </Reveal>
);

/** Một lựa chọn trong bản đồ pattern: cách trả lời → tên pattern. */
const Opt = ({ how, name, tone = 'accent', delay }: { how: ReactNode; name: ReactNode; tone?: Tone; delay: number }) => (
  <Reveal delay={delay}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24, padding: '20px 0', borderBottom: '1px solid var(--k-line)' }}>
      <span style={{ fontSize: 32, color: 'var(--k-soft)', fontWeight: 300 }}>{how}</span>
      <span className="k-serif" style={{ fontSize: 44, color: toneColor(tone), whiteSpace: 'nowrap' }}>
        {name}
      </span>
    </div>
  </Reveal>
);

/** Một dòng phép tính: nhãn … giá trị. */
const Calc = ({ a, b, tone = 'plain' }: { a: ReactNode; b: ReactNode; tone?: Tone }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 24, padding: '18px 0', borderBottom: '1px solid var(--k-line)', fontSize: 34, color: 'var(--k-soft)' }}>
    <span>{a}</span>
    <span className="k-num" style={{ color: toneColor(tone), fontSize: 38, whiteSpace: 'nowrap' }}>
      {b}
    </span>
  </div>
);

/** Thẻ một bước chọn pattern: nhãn bước, tiêu đề serif, thân chữ lớn. */
const StepCard = ({ icon, tone, delay, tag, title, children }: { icon: IconName; tone: Tone; delay: number; tag: string; title: ReactNode; children: ReactNode }) => (
  <Glass tone={tone} delay={delay} style={{ padding: '40px 48px', height: '100%', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <Icon name={icon} size={52} tone={tone} glow />
      <Label style={{ color: toneColor(tone) }}>{tag}</Label>
    </div>
    <div className="k-serif" style={{ fontSize: 60, lineHeight: 1.12, margin: '28px 0 22px' }}>
      {title}
    </div>
    <div style={{ fontSize: 38, lineHeight: 1.45, color: 'var(--k-soft)', fontWeight: 300, textWrap: 'pretty' }}>{children}</div>
  </Glass>
);

const Code = ({ children }: { children: ReactNode }) => <span style={{ fontFamily: 'var(--k-mono)', fontSize: '0.9em' }}>{children}</span>;

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="02"
    kicker="HLD 3.3.2 · Cache patterns"
    title={
      <>
        Ai nạp, ai ghi <Em>cache</Em>?
      </>
    }
    question={QUESTION}
    photo={catalog}
    alt="Tủ thẻ mục lục nhiều ngăn kéo"
    tone="mid"
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống · 10:05" glow="tr" titleSize="sm" title={<>Database 90.000đ, trang vẫn hiện <Em>100.000đ</Em></>}>
    <Fit>
      <Diagram
        width={1680}
        height={520}
        nodes={[
          { id: 'job', x: 200, y: 110, label: 'Job tự động', sub: 'ghi 100.000đ · server bận', icon: 'gear', size: 'md', w: 380, h: 150 },
          { id: 'adm', x: 200, y: 410, label: 'Đội giá (admin)', sub: 'ghi 90.000đ, ngay sau', icon: 'user', size: 'md', w: 380, h: 150 },
          { id: 'db', x: 840, y: 110, label: 'Database', sub: 'giá đúng: 90.000đ', icon: 'database', tone: 'ok', size: 'md', w: 360, h: 150 },
          { id: 'c', x: 840, y: 410, label: 'Redis · TTL 1 giờ', sub: 'đang giữ: 100.000đ', icon: 'cache', tone: 'bad', size: 'md', w: 360, h: 150, breathe: true },
          { id: 'pay', x: 1470, y: 110, label: 'Thanh toán', sub: 'tính 90.000đ', icon: 'lock', tone: 'ok', size: 'md', w: 360, h: 150 },
          { id: 'pg', x: 1470, y: 410, label: 'Trang sản phẩm', sub: 'khách thấy 100.000đ', icon: 'users', tone: 'bad', size: 'md', w: 360, h: 150 },
        ]}
        edges={[
          { from: 'job', to: 'db', dur: 3 },
          { from: 'adm', to: 'db', dur: 3, delay: -1.2 },
          { from: 'job', to: 'c', dashed: true, pulse: false },
          { from: 'adm', to: 'c', dashed: true, pulse: false },
          { from: 'db', to: 'pay', tone: 'ok', dur: 3.4 },
          { from: 'c', to: 'pg', tone: 'bad', dur: 3.4 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 12 }}>
      <Chip tone="accent" raw>giả định: 10.000 lượt xem/giây</Chip>
      <Chip tone="warn" raw>cả hai đều cập nhật cache · Redis không lỗi · TTL chưa hết</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · ba cách ngây thơ */

const P3: Page = () => (
  <Page_ eyebrow="Ba cách ngây thơ" glow="tl" title={<>Mỗi cách hỏng <Em>một kiểu</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={150}>
          <Row icon="database" tone="bad" delay={200} titleSize={50} title={<>Không cache</>} body="10.000 lượt/giây, mỗi lượt một truy vấn: database quá tải." />
          <Row icon="clock" tone="warn" delay={420} titleSize={50} title={<>Cache, và <Em>không bao giờ</Em> cập nhật</>} body="Nhanh, nhưng giá cũ nằm lại hàng giờ." />
          <Row icon="copy" tone="bad" delay={640} titleSize={50} title={<>Ghi database xong thì <Code>SET</Code> lại cache</>} body="Hai người cùng sửa: cache có thể kết thúc cũ hơn database." />
        </Stack>
      </div>
    </Fit>
    <Reveal delay={1000}>
      <Lede style={{ fontSize: 40, maxWidth: 1600 }}>
        Câu hỏi thật: <b>đọc mà cache chưa có, ai nạp?</b> <b>Ghi thì ai cập nhật cache, theo thứ tự nào?</b>
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · trực giác */

const P4: Page = () => (
  <Page_ eyebrow="Trực giác" glow="bl" title={<>Cuốn sổ trên bàn, <Em>tủ hồ sơ</Em> phòng bên</>}>
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 64, alignItems: 'center' }}>
        <Diagram
          width={900}
          height={560}
          nodes={[
            { id: 'u', x: 130, y: 280, label: 'Bạn', icon: 'user', size: 'sm', w: 220 },
            { id: 's', x: 690, y: 100, label: 'Sổ ghi nhớ', sub: 'cache · nhanh', icon: 'file', tone: 'accent', size: 'md', w: 330 },
            { id: 't', x: 690, y: 460, label: 'Tủ hồ sơ', sub: 'database · xa hơn', icon: 'database', size: 'md', w: 330 },
          ]}
          edges={[
            { from: 'u', to: 's', label: 'nhìn trước', dur: 2.4 },
            { from: 'u', to: 't', label: 'không thấy: đi lấy', dashed: true, dur: 3.6 },
            { from: 't', to: 's', label: 'chép vào sổ', tone: 'ok', pulse: false },
          ]}
        />
        <div>
          <Reveal delay={600}>
            <Lede style={{ fontSize: 40 }}>
              Tủ được sửa mà sổ không sửa theo thì sổ <b>sai</b>, và bạn vẫn tin sổ vì nó nhanh. Các pattern là cách <b>phân công</b> ai chép sổ.
            </Lede>
          </Reveal>
          <Beat>
            <Lede style={{ fontSize: 38, color: 'var(--k-warn)', marginTop: 36 }}>
              Chỗ phép ví dụ sai: sổ chỉ có <b style={{ color: 'var(--k-warn)' }}>một người</b> sửa. Cache thật dùng chung cho nhiều server chạy song song, nên hai bên có thể sửa cùng lúc.
            </Lede>
          </Beat>
        </div>
      </div>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · thuật ngữ */

const P5: Page = () => (
  <Page_ eyebrow="Thuật ngữ" glow="tr" title={<>Bốn từ cần có <Em>trước</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Term term="Source of truth" delay={150}>
          nơi giữ giá trị đúng cuối cùng: <b>database</b>. Cache lệch thì nạp lại được; mất ở database thì không lấy lại từ đâu.
        </Term>
        <Term term="Invalidate" delay={330}>
          xoá key khỏi cache để lần đọc kế tiếp là miss và nạp lại giá trị mới.
        </Term>
        <Term term={<Code>GET · SET · DEL</Code>} delay={510}>
          ba lệnh Redis: đọc một key, ghi đè giá trị của key, xoá key.
        </Term>
        <Term term="Race condition" delay={690}>
          kết quả phụ thuộc thứ tự xen kẽ của hai thao tác đồng thời (học kỹ ở LLD, module concurrency).
        </Term>
      </div>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · bản đồ pattern (fig-map) */

const P6: Page = () => (
  <Page_ eyebrow="Bản đồ" glow="c" titleSize="sm" title={<>Hai câu hỏi độc lập sinh ra <Em>các pattern</Em></>}>
    <Fit>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: 40, width: '100%', alignItems: 'stretch' }}>
        <Glass tone="accent" delay={150} style={{ padding: '36px 44px' }}>
          <Label style={{ color: 'var(--k-accent)' }}>Đọc · miss thì ai nạp?</Label>
          <div style={{ marginTop: 18 }}>
            <Opt delay={350} how="Ứng dụng tự nạp" name="Cache-Aside" />
            <Opt delay={500} how="Lớp cache tự nạp" name="Read-Through" />
          </div>
        </Glass>
        <Glass tone="warn" delay={300} style={{ padding: '36px 44px' }}>
          <Label style={{ color: 'var(--k-warn)' }}>Ghi · cache cập nhật thế nào?</Label>
          <div style={{ marginTop: 18 }}>
            <Opt delay={700} how="Ghi database rồi xoá key" name={<span style={{ fontSize: 36 }}>nửa ghi của Cache-Aside</span>} tone="ok" />
            <Opt delay={850} how="Ghi cache và database, đồng bộ" name="Write-Through" tone="warn" />
            <Opt delay={1000} how="Ghi thẳng database" name="Write-Around" tone="warn" />
            <Opt delay={1150} how="Cache trước, database sau" name="Write-Behind" tone="warn" />
          </div>
        </Glass>
      </div>
    </Fit>
    <Reveal delay={1400} style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
      <Chip tone="accent" raw>ghép một cách đọc với một cách ghi · vd Read-Through + Write-Through</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · Cache-Aside đọc (fig-aside-read) */

const P7: Page = () => (
  <Page_ fill eyebrow="Cache-Aside · luồng đọc" glow="tl" title={<>Miss thì <Em>ứng dụng</Em> tự nạp</>}>
    <Seq
      rowH={88}
      fs={32}
      actors={[APP, { id: 'c', label: 'Cache', icon: 'cache', tone: 'accent' }, DB]}
      frames={[
        { from: 1, to: 1, label: 'cache hit', tone: 'ok' },
        { from: 2, to: 5, label: 'cache miss', tone: 'warn' },
      ]}
      rows={[
        { from: 'app', to: 'c', label: <Code>GET product:42</Code> },
        { from: 'c', to: 'app', label: 'dữ liệu', reply: true, tone: 'ok' },
        { from: 'c', to: 'app', label: 'không có', reply: true, tone: 'warn' },
        { from: 'app', to: 'db', label: 'SELECT theo id 42', pulse: true },
        { from: 'db', to: 'app', label: 'dữ liệu', reply: true },
        { from: 'app', to: 'c', label: <Code>SET product:42 kèm TTL</Code> },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8 · ví dụ chạy tay: 22 ms */

const P8: Page = () => (
  <Page_ eyebrow="Ví dụ chạy tay · giả định minh hoạ" glow="br" title={<>Miss tính đủ đường: <Em>22 ms</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <StackedBars
          max={22}
          labelW={300}
          barH={72}
          gap={56}
          textW={170}
          delay={200}
          rows={[
            { label: 'Cache hit', segments: [{ value: 1, tone: 'accent' }], text: '1 ms', textTone: 'ok' },
            {
              label: 'Cache miss',
              segments: [
                { value: 1, tone: 'accent' },
                { value: 20, tone: 'warn' },
                { value: 1, tone: 'ok' },
              ],
              text: '22 ms',
              textTone: 'warn',
            },
          ]}
        />
        <Reveal delay={900} style={{ display: 'flex', gap: 18, marginTop: 40, paddingLeft: 300 }}>
          <Chip tone="accent" raw>đọc cache 1 ms</Chip>
          <Chip tone="warn" raw>đọc DB 20 ms</Chip>
          <Chip tone="ok" raw>ghi cache 1 ms</Chip>
        </Reveal>
        <Reveal delay={1300} style={{ marginTop: 64, textAlign: 'center' }}>
          <div className="k-serif" style={{ fontSize: 66, lineHeight: 1.2 }}>
            trung bình = <Em>h</Em> × 1 + (1 − <Em>h</Em>) × 22 <span style={{ fontSize: 34, color: 'var(--k-muted)' }}>ms</span>
          </div>
          <div style={{ fontSize: 30, color: 'var(--k-muted)', marginTop: 14 }}>h = hit ratio · bài trước tính miss gọn 21 ms (bỏ bước ghi cache)</div>
        </Reveal>
      </div>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · hit ratio 90% vs 99% */

const HitCol = ({ lat, dec, q, tone }: { lat: number; dec: number; q: number; tone: Tone }) => (
  <div style={{ display: 'grid', gap: 40 }}>
    <Stat value={lat} decimals={dec} unit="ms" label="độ trễ trung bình" tone={tone} size={140} delay={300} />
    <Stat value={q} unit="/ giây" label="truy vấn xuống database" tone={tone} size={140} delay={500} />
  </div>
);

const P9: Page = () => (
  <Page_ eyebrow="Ví dụ chạy tay · 10.000 lượt/giây" glow="tr" titleSize="sm" title={<>Hit 90% → 99%: tải database giảm <Em>10 lần</Em></>}>
    <Fit>
      <Compare
        maxH={640}
        left={{ label: 'Hit ratio 90%', tone: 'warn', children: <HitCol lat={3.1} dec={1} q={1000} tone="warn" /> }}
        right={{ label: 'Hit ratio 99%', tone: 'ok', children: <HitCol lat={1.21} dec={2} q={100} tone="ok" /> }}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
      <Chip tone="accent" raw>độ trễ trung bình giảm hơn 2 lần · tải database giảm 10 lần</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · checkpoint 1 */

const P10: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Tính tay, rồi bấm <Em>→</Em></>}>
    <QA
      q="Cache 1 ms, database 20 ms, 10.000 lượt/giây. (a) Hit ratio 95%: độ trễ trung bình và số truy vấn/giây xuống database? (b) Write-Through, ghi tuần tự cache rồi database: báo thành công sau bao lâu?"
      a={
        <>
          (a) 0,95 × 1 + 0,05 × 22 = <b style={{ color: 'var(--k-ok)' }}>2,05 ms</b>; tải database = 10.000 × 5% = <b style={{ color: 'var(--k-ok)' }}>500 truy vấn/giây</b>. Miss phải tính đủ 22 ms, không phải 20 ms. (b) 1 ms + 20 ms ={' '}
          <b style={{ color: 'var(--k-ok)' }}>21 ms</b>, chỉ hơn ghi thẳng database (20 ms) khoảng 1 ms.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11 · race hai writer (fig-aside-race) */

const P11: Page = () => (
  <Page_ fill eyebrow="Cache-Aside khi ghi · SET hay DEL?" glow="bl" titleSize="sm" title={<><Code>SET</Code> của job đến muộn: cache giữ <Em>giá cũ</Em></>}>
    <Seq
      stepped
      timeW={200}
      timeHead="10:00:00"
      rowH={80}
      actors={[
        { id: 'job', label: 'Job', icon: 'gear' },
        { id: 'adm', label: 'Admin', icon: 'user' },
        { id: 'db', label: 'Database', icon: 'database' },
        { id: 'c', label: 'Cache', icon: 'cache' },
      ]}
      rows={[
        { t: '.000', from: 'job', to: 'db', label: 'ghi giá = 100.000' },
        { t: '.010', from: 'adm', to: 'db', label: 'ghi giá = 90.000', tone: 'ok' },
        { t: '.012', from: 'adm', to: 'c', label: <><Code>SET</Code> giá = 90.000</>, tone: 'ok' },
        { note: ['job'], label: 'bị khựng 50 ms', tone: 'warn' },
        { t: '.060', from: 'job', to: 'c', label: <><Code>SET</Code> giá = 100.000</>, tone: 'bad', pulse: true },
        { note: ['db', 'c'], label: 'DB 90.000 · Cache 100.000', tone: 'bad' },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 12 · ghi DB rồi xoá */

const P12: Page = () => (
  <Page_ eyebrow="Cách ít rủi ro hơn" glow="tl" title={<>Ghi database trước, rồi <Em>xoá</Em> key</>}>
    <Fit>
      <Diagram
        width={1680}
        height={250}
        nodes={[
          { id: 'a', x: 260, y: 125, label: '1 · Ghi database', sub: 'source of truth', icon: 'database', size: 'md', w: 420, h: 160 },
          { id: 'b', x: 840, y: 125, label: '2 · Xoá key', sub: 'DEL, đừng SET', icon: 'cross', tone: 'ok', size: 'md', w: 420, h: 160 },
          { id: 'c', x: 1420, y: 125, label: '3 · Lần đọc kế', sub: 'miss → nạp giá mới', icon: 'cache', size: 'md', w: 420, h: 160 },
        ]}
        edges={[
          { from: 'a', to: 'b', dur: 2.6 },
          { from: 'b', to: 'c', tone: 'ok', dur: 2.6, delay: -1.3 },
        ]}
      />
    </Fit>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36, marginTop: 24 }}>
      <Fact tag="Vì sao xoá" tone="ok" delay={700} size={36}>
        Hai lần xoá, trước sau thế nào cũng là “không còn key”: không phụ thuộc thứ tự, và lặp lại vô hại (idempotent) nên thử lại an toàn.
      </Fact>
      <Fact tag="Vì sao database trước" tone="warn" delay={900} size={36}>
        Xoá trước thì người đọc xen vào giữa sẽ miss, đọc giá cũ từ database rồi nạp lại vào cache.
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · cửa sổ ở luồng đọc */

const P13: Page = () => (
  <Page_ eyebrow="Giảm rủi ro, không xoá sạch" glow="br" titleSize="sm" title={<>Vẫn còn một <Em>cửa sổ nhỏ</Em>: TTL là lưới an toàn</>}>
    <Fit>
      <Seq
        rowH={70}
        headH={120}
        stagger={330}
        actors={[
          { id: 'r', label: 'Người đọc R', icon: 'user' },
          { id: 'c', label: 'Cache', icon: 'cache' },
          { id: 'db', label: 'Database', icon: 'database' },
          { id: 'w', label: 'Writer W', icon: 'gear' },
        ]}
        frames={[{ from: 1, to: 4, label: 'cửa sổ ~21 ms', tone: 'warn' }]}
        rows={[
          { from: 'r', to: 'c', label: <><Code>GET</Code>: miss</> },
          { from: 'r', to: 'db', label: 'đọc giá' },
          { from: 'db', to: 'r', label: 'giá cũ', reply: true, tone: 'warn' },
          { from: 'w', to: 'db', label: 'ghi giá mới', tone: 'ok' },
          { from: 'w', to: 'c', label: <><Code>DEL</Code> key</>, tone: 'ok' },
          { from: 'r', to: 'c', label: <>nạp giá cũ (<Code>SET</Code>)</>, tone: 'bad', pulse: true },
        ]}
      />
    </Fit>
    <Reveal delay={2600} style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 14 }}>
      <Chip tone="ok" raw>TTL = độ cũ tối đa chấp nhận (vd 60 giây)</Chip>
      <Chip tone="accent" raw>delayed double delete: giảm, không loại bỏ</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 14 · xoá cũng có giá */

const P14: Page = () => (
  <Page_ eyebrow="Xoá cũng có giá · giả định" glow="tr" title={<>Sau <Code>DEL</Code>, <Em>44 request</Em> cùng miss</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 72, alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 34px)', gap: 18 }}>
          {Array.from({ length: 44 }, (_, i) => (
            <i
              key={i}
              className="k-popin"
              style={cv({ display: 'block', width: 34, height: 34, borderRadius: '50%', background: 'var(--k-bad)', boxShadow: '0 0 14px var(--k-bad)', opacity: 0.9, '--d': `${300 + i * 28}ms` })}
            />
          ))}
        </div>
        <Reveal delay={1700} from="left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <Icon name="arrow" size={56} tone="bad" />
            <div className="k-node" style={{ position: 'relative', width: 230, height: 170, ...cv({ '--tc': toneColor('bad') }) }} data-tone="bad">
              <Icon name="database" size={50} tone="bad" glow />
              <div className="k-node-l" style={{ fontSize: 28 }}>
                Database
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <div>
        <Reveal delay={400}>
          <Calc a="sản phẩm bán chạy" b="2.000 lượt đọc/giây" />
        </Reveal>
        <Reveal delay={650}>
          <Calc a="key trống tới khi nạp xong" b="× 0,022 giây" />
        </Reveal>
        <Reveal delay={900}>
          <Calc a="cùng đổ xuống database" b="= 44 request" tone="bad" />
        </Reveal>
        <Reveal delay={1300}>
          <Lede style={{ fontSize: 34, marginTop: 36 }}>
            Một key thì chịu được; <b>nhiều key nóng</b> cùng lúc thì không. Đó là stampede, chặn bằng single-flight ở bài <Code>cache-failure-modes</Code>.
          </Lede>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 15 · checkpoint 2 */

const P15: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Xoá hay <Em>SET</Em>?</>}>
    <QA
      q={
        <>
          Vì sao khi ghi với Cache-Aside, xoá key an toàn hơn <Code>SET</Code> giá trị mới? Nếu ứng dụng xoá key <i>trước</i> rồi mới ghi database thì có thể xảy ra điều gì?
        </>
      }
      a={
        <>
          Với <Code>SET</Code>, thứ tự hoàn tất của hai writer có thể đảo ngược so với thứ tự ghi database, để lại giá trị <b>cũ hơn</b> trong cache. Xoá thì thứ tự không quan trọng: luôn là “không còn key”. Xoá trước thì người
          đọc xen giữa đọc giá cũ rồi nạp lại vào cache, nên phải <b style={{ color: 'var(--k-ok)' }}>ghi database trước, xoá sau</b>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 16 · Read-Through (fig-read-through) */

const P16: Page = () => (
  <Page_ eyebrow="Read-Through" glow="tl" title={<>Miss thì <Em>lớp cache</Em> tự đọc database</>}>
    <Fit>
      <Seq
        rowH={80}
        actors={[APP, { id: 'c', label: 'Lớp cache có loader', icon: 'cache', tone: 'accent' }, DB]}
        frames={[{ from: 1, to: 3, label: 'miss', tone: 'warn' }]}
        rows={[
          { from: 'app', to: 'c', label: <Code>GET product:42</Code> },
          { from: 'c', to: 'db', label: 'loader tải dữ liệu', pulse: true },
          { from: 'db', to: 'c', label: 'dữ liệu', reply: true },
          { self: 'c', label: 'lưu vào cache' },
          { from: 'c', to: 'app', label: 'dữ liệu', reply: true, tone: 'ok' },
        ]}
      />
    </Fit>
    <Reveal delay={2400} style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 16 }}>
      <Chip tone="accent" raw>code gọn hơn, nhưng cache bắt buộc trên đường đọc</Chip>
      <Chip tone="warn" raw>Redis cơ bản không tự đọc database</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 17 · Write-Through (fig-write-through) */

const P17: Page = () => (
  <Page_ eyebrow="Write-Through" glow="tr" title={<>Chỉ báo ok khi <Em>cả hai</Em> đã ghi</>}>
    <Fit>
      <Seq
        rowH={80}
        actors={[APP, { id: 'c', label: 'Lớp cache', icon: 'cache', tone: 'accent' }, DB]}
        rows={[
          { from: 'app', to: 'c', label: <>ghi <Code>product:42</Code></> },
          { self: 'c', label: 'cập nhật cache' },
          { from: 'c', to: 'db', label: 'ghi đồng bộ', pulse: true },
          { from: 'db', to: 'c', label: 'ok', reply: true },
          { from: 'c', to: 'app', label: 'ok sau khi cả hai xong', reply: true, tone: 'ok' },
        ]}
      />
    </Fit>
    <Reveal delay={2400} style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 16 }}>
      <Chip tone="ok" raw>đọc lại ngay sau khi ghi: thấy giá trị mới</Chip>
      <Chip tone="accent" raw>lớp cache nhận mọi ghi; Redis thuần thì không</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 18 · Write-Through: một cửa, ba giới hạn */

const P18: Page = () => (
  <Page_ eyebrow="Write-Through · giới hạn" glow="bl" titleSize="sm" title={<>Một cửa xếp thứ tự, nhưng có <Em>ba giới hạn</Em></>}>
    <Reveal delay={150}>
      <Lede style={{ fontSize: 36, maxWidth: 1640 }}>
        Khác “ghi database rồi <Code>SET</Code>”: mọi ghi đi qua <b>một cửa</b>, lớp cache có thể xếp các ghi của cùng key theo một thứ tự cho cả hai nơi. Tuỳ cách cài: lớp bọc trong từng server mà không tuần tự hoá giữa các server
        thì vẫn đua nhau.
      </Lede>
    </Reveal>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={140} maxPad={40}>
          <Row icon="split" tone="warn" delay={400} titleSize={46} title={<>Chỉ nhất quán cho ghi <Em>đi qua</Em> lớp cache</>} body="Job hay công cụ admin ghi thẳng database thì cache vẫn lệch." />
          <Row icon="alert" tone="bad" delay={600} titleSize={46} title={<>Hỏng <Em>nửa chừng</Em></>} body="Không có giao dịch chung: một bên xong, bên kia lỗi. Báo lỗi cho người ghi, hay chấp nhận cache cũ và dựa vào TTL?" />
          <Row icon="layers" tone="accent" delay={800} titleSize={46} title={<>Dữ liệu <Em>thừa</Em></>} body="Cache có thể chứa dữ liệu không bao giờ được đọc." />
        </Stack>
      </div>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · Write-Around */

const P19: Page = () => (
  <Page_ eyebrow="Write-Around" glow="tl" title={<>Ghi thẳng database, <Em>bỏ qua</Em> cache</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center' }}>
      <Diagram
        width={820}
        height={640}
        nodes={[
          { id: 'app', x: 140, y: 320, label: 'Ứng dụng', icon: 'server', size: 'md', w: 260, h: 170 },
          { id: 'c', x: 610, y: 100, label: 'Cache', sub: 'không bị đụng khi ghi', icon: 'cache', tone: 'dim', size: 'md', w: 400, h: 170 },
          { id: 'db', x: 610, y: 540, label: 'Database', sub: 'nhận mọi ghi', icon: 'database', tone: 'ok', size: 'md', w: 400, h: 170 },
        ]}
        edges={[
          { from: 'app', to: 'db', tone: 'ok', label: 'ghi', dur: 2.6 },
          { from: 'db', to: 'c', dashed: true, tone: 'dim', label: 'nạp khi có người đọc', pulse: false },
        ]}
      />
      <div style={{ display: 'grid', gap: 28 }}>
        <Fact tag="Hợp với" tone="ok" delay={500} size={40}>
          Dữ liệu ghi một lần, ít đọc lại: nhật ký thao tác, bản ghi kiểm toán. Cache không đầy key không ai đọc.
        </Fact>
        <Fact tag="Key đã nằm trong cache" tone="warn" delay={750} size={40}>
          Vẫn phải xoá hoặc chờ TTL, tức là “ghi database rồi xoá key”. Khác ở ý định: dữ liệu bạn không muốn vào cache.
        </Fact>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 20 · Write-Behind (fig-write-behind) */

const P20: Page = () => (
  <Page_ eyebrow="Write-Behind (write-back)" glow="br" title={<>Trả về ngay, <Em>database nhận sau</Em></>}>
    <Fit>
      <Seq
        rowH={88}
        maxScale={1.25}
        stagger={500}
        actors={[APP, { id: 'c', label: 'Cache', icon: 'cache', tone: 'accent' }, DB]}
        rows={[
          { from: 'app', to: 'c', label: 'ghi' },
          { from: 'c', to: 'app', label: 'ok ngay', reply: true, tone: 'ok' },
          { note: ['c', 'db'], label: 'cache chết ở đây thì mất ghi', tone: 'bad' },
          { from: 'c', to: 'db', label: 'flush theo lô (sau)', pulse: true },
        ]}
      />
    </Fit>
    <Reveal delay={2400} style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 16 }}>
      <Chip tone="ok" raw>ghi nhanh nhất, gom được tải ghi</Chip>
      <Chip tone="bad" raw>đổi lại độ bền · ai đọc thẳng database thấy dữ liệu tụt hậu</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 21 · chi phí phía ghi */

const P21: Page = () => (
  <Page_ eyebrow="Phía ghi · giả định: cache 1 ms, DB 20 ms" glow="tr" title={<>Write-Behind nhanh gấp <Em>khoảng 20 lần</Em></>}>
    <Fit>
      <Bars
        max={23}
        unit="ms"
        labelW={560}
        items={[
          { label: 'Ghi DB rồi xoá key', value: 21, tone: 'accent' },
          { label: 'Write-Through', value: 21, tone: 'accent' },
          { label: 'Write-Around', value: 20, tone: 'accent' },
          { label: 'Write-Behind', value: 1, tone: 'ok' },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, marginTop: 12 }}>
      <Chip tone="accent" raw>Write-Through chỉ chậm hơn Write-Around ~1 ms (+5%)</Chip>
      <Chip tone="ok" raw>bộ đếm 1.000 lần tăng/giây → 1 lần ghi/giây</Chip>
      <Chip tone="bad" raw>cache chết trước flush: mất tối đa ~1.000 lượt</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · checkpoint 3 */

const P22: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Gọi đúng <Em>tên pattern</Em></>}>
    <QA
      q={
        <>
          “Code của tôi gọi <Code>GET</Code> vào Redis, nếu null thì tự <Code>SELECT</Code> database rồi <Code>SET</Code> lại: đó là Read-Through.” Đúng hay sai? Và lớp cache báo ghi thành công <i>trước khi</i> database nhận dữ liệu là
          pattern nào?
        </>
      }
      a={
        <>
          Sai: <i>ứng dụng</i> gọi database khi miss nên đó là <b style={{ color: 'var(--k-ok)' }}>Cache-Aside</b>; Read-Through là <i>lớp cache</i> tự gọi qua loader. Báo thành công trước khi database nhận dữ liệu là{' '}
          <b style={{ color: 'var(--k-ok)' }}>Write-Behind</b> (Write-Through đợi cả hai).
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 23 · so sánh */

const P23: Page = () => (
  <Page_ fill eyebrow="So sánh" glow="tl" title={<>Không hàng nào <Em>thắng mọi cột</Em></>}>
    <Table
      compact
      head={['Pattern', 'Ghi báo xong', 'Dữ liệu cũ', 'Mất dữ liệu?', 'Độ phức tạp']}
      widths={['22%', '14%', '26%', '13%', '25%']}
      rows={[
        ['Cache-Aside (+ ghi rồi xoá)', <Num>~21 ms</Num>, 'có thể, đến khi xoá hoặc hết TTL', 'không', 'đơn giản, tự gánh race'],
        ['Read-Through', 'tuỳ pattern ghi', 'giống Cache-Aside', 'không', 'trung bình; cần loader'],
        ['Write-Through', <Num>~21 ms</Num>, 'thấp cho ghi qua cache', 'không', 'trung bình; phải tuần tự hoá'],
        ['Write-Around', <Num>~20 ms</Num>, 'key cũ phải xoá hoặc chờ TTL', 'không', 'đơn giản'],
        ['Write-Behind', <Num tone="ok">~1 ms</Num>, 'database tụt hậu so với cache', <b style={{ color: 'var(--k-bad)' }}>có</b>, 'cao: flush, thứ tự, lỗi'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24 · cách chọn: bước 0–1 */

const P24: Page = () => (
  <Page_ fill eyebrow="Chọn pattern · bước 0 và 1" glow="bl" titleSize="sm" title={<>Hỏi trước: có nên đặt quyết định <Em>lên cache</Em>?</>}>
    <Grid cols={2} maxH={470}>
      <StepCard icon="shield" tone="bad" delay={200} tag="Bước 0" title="Cần đúng tuyệt đối?">
        Số dư, tồn kho lúc thanh toán: đọc/ghi <b>thẳng database</b>, cache chỉ để hiển thị. Không đọc nhiều hơn ghi: có thể không cần cache.
      </StepCard>
      <StepCard icon="cache" tone="accent" delay={420} tag="Bước 1" title="Phía đọc">
        Ứng dụng tự nạp khi miss → <b>Cache-Aside</b> (mặc định). Thư viện/hạ tầng đã có loader, muốn code gọn → <b>Read-Through</b>.
      </StepCard>
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 25 · cách chọn: bước 2 */

const P25: Page = () => (
  <Page_ eyebrow="Chọn pattern · bước 2: phía ghi" glow="tr" titleSize="sm" title={<>Hỏi theo thứ tự, dừng ở <Em>“Có”</Em> đầu tiên</>}>
    <Fit>
      <Table
        compact
        head={['#', 'Câu hỏi', 'Chọn']}
        widths={['6%', '68%', '26%']}
        hi={3}
        rows={[
          [<Num>1</Num>, 'Ghi dồn dập và chịu được mất dữ liệu chưa flush (vd ≤ 1 giây đếm)?', <b>Write-Behind</b>],
          [<Num>2</Num>, 'Dữ liệu ghi ra rất ít khi được đọc lại?', <b>Write-Around</b>],
          [<Num>3</Num>, 'Lần đọc kế tiếp bắt buộc thấy giá trị mới (độ cũ ≈ 0 giây), chịu thêm ~1 ms mỗi lần ghi?', <b>Write-Through</b>],
          [<Num>4</Num>, 'Còn lại: chấp nhận cũ tối đa một khoảng T (đặt TTL = T)', <b style={{ color: 'var(--k-ok)' }}>Ghi database rồi xoá key</b>],
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 16 }}>
      <Chip tone="accent" raw>danh mục: Cache-Aside + xoá key</Chip>
      <Chip tone="accent" raw>hồ sơ khách: Read-Through + Write-Through</Chip>
      <Chip tone="accent" raw>bộ đếm: Cache-Aside + Write-Behind</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · nếu cache chết */

const P26: Page = () => (
  <Page_ fill eyebrow="Hỏng thế nào" glow="bl" title={<>Cache chết: mỗi pattern hỏng <Em>một kiểu</Em></>}>
    <Table
      compact
      head={['Pattern', 'Khi cache lỗi', 'Cần chuẩn bị']}
      widths={['20%', '42%', '38%']}
      hi={4}
      rows={[
        ['Cache-Aside', <>Đọc rơi về database; <Code>DEL</Code> có thể thất bại: cache giữ giá cũ</>, 'Database chịu tải dự phòng; TTL; thử lại việc xoá'],
        ['Read-Through', 'Đường đọc hỏng nếu không có fallback', 'Fallback đọc thẳng database'],
        ['Write-Through', 'Ghi thất bại, hoặc phải bỏ qua cache', 'Quyết định rõ: chặn ghi hay chấp nhận cache lệch'],
        ['Write-Around', 'Ghi không bị ảnh hưởng; đọc rơi về database', 'Database chịu được tải đọc'],
        ['Write-Behind', <b style={{ color: 'var(--k-bad)' }}>Mất các ghi chưa flush</b>, 'Nhân bản hoặc lưu bền hàng đợi flush'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 27 · cache sống lại rỗng */

const P27: Page = () => (
  <Page_ eyebrow="Cache sống lại rỗng" glow="br" titleSize="sm" title={<>Hit 99% sụp về 0: database từ 100 lên <Em>10.000</Em> truy vấn/s</>}>
    <Fit>
      <Bars
        max={11000}
        labelW={520}
        marks={[{ value: 2000, label: 'ngưỡng ~2.000 (giả định)', tone: 'warn' }]}
        items={[
          { label: 'Cache sống, hit 99%', value: 100, tone: 'ok' },
          { label: 'Cache vừa sống lại, rỗng', value: 10000, tone: 'bad' },
        ]}
      />
    </Fit>
    <Reveal delay={1200}>
      <Lede style={{ fontSize: 34, maxWidth: 1640 }}>
        Nếu cache sống lại mà <b>còn dữ liệu cũ</b> (lưu bền, hay chuyển sang bản sao cũ): các <Code>DEL</Code> bị lỡ lúc nó chết để lại giá cũ đến hết TTL. Chi tiết: bài <Code>cache-failure-modes</Code>.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 28 · checkpoint 4 */

const P28: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Bộ đếm mất <Em>bao nhiêu</Em>?</>}>
    <QA
      q="Bộ đếm lượt xem dùng Write-Behind, flush mỗi 1 giây, nhận 1.000 lượt/giây; cache chết ngay trước một lần flush. Mất tối đa bao nhiêu lượt, và một cách giảm rủi ro mà vẫn giữ Write-Behind?"
      a={
        <>
          Tối đa khoảng <b style={{ color: 'var(--k-ok)' }}>1.000 lượt</b> (cả một chu kỳ flush chưa xuống database). Cách giảm: rút ngắn chu kỳ flush (tải ghi tăng), nhân bản cache hoặc lưu bền hàng đợi ghi, hoặc chấp nhận sai số nếu chỉ là chỉ số
          hiển thị.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 29 · phát lại 10:00 */

const P29: Page = () => (
  <Page_ fill eyebrow="Quay lại trang sản phẩm · giả định" glow="tl" titleSize="sm" title={<>Phát lại 10:00: với <Em>DEL</Em>, lần đọc kế luôn lấy giá đúng</>}>
    <Table
      compact
      head={['Mốc', <>Ghi DB rồi <Code>SET</Code> (sai)</>, <>Ghi DB rồi <Code>DEL</Code></>]}
      widths={['16%', '42%', '42%']}
      hi={4}
      rows={[
        [<Num>.000</Num>, 'job ghi database = 100.000', 'job ghi database = 100.000'],
        [<Num>.010</Num>, 'admin ghi database = 90.000', 'admin ghi database = 90.000'],
        [<Num>.012</Num>, <>admin <Code>SET</Code> cache = 90.000</>, <>admin <Code>DEL</Code> key</>],
        [<Num>.060</Num>, <span style={{ color: 'var(--k-bad)' }}>job <Code>SET</Code> cache = 100.000</span>, <>job <Code>DEL</Code> key (vô hại, kể cả khi vừa có người nạp lại 90.000)</>],
        ['Kết quả', <span style={{ color: 'var(--k-bad)' }}>database 90.000, cache 100.000 đến 11:00 (TTL 1 giờ)</span>, <span style={{ color: 'var(--k-ok)' }}>cache trống hoặc đã nạp 90.000</span>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 30 · chọn theo dữ liệu */

const P30: Page = () => (
  <Page_ fill eyebrow="Quay lại trang sản phẩm" glow="tr" title={<>Chọn theo <Em>đặc điểm dữ liệu</Em></>}>
    <Table
      compact
      head={['Dữ liệu', 'Pattern', 'Lý do']}
      widths={['30%', '38%', '32%']}
      rows={[
        ['Giá hiển thị (cũ ≤ 60 giây)', 'Cache-Aside, ghi DB rồi xoá key, TTL 60 giây (thay 1 giờ)', 'mặc định; TTL theo độ cũ chấp nhận'],
        ['Bộ đếm lượt xem', 'Write-Behind', 'gộp lô; mất vài lượt đếm chấp nhận được'],
        ['Nhật ký thao tác của đội giá', 'Write-Around', 'ghi một lần, ít đọc lại'],
        ['Ảnh sản phẩm', 'Không qua cache ứng dụng', 'object storage và CDN'],
        [<span style={{ color: 'var(--k-bad)' }}>Tồn kho, giá lúc thanh toán</span>, <b style={{ color: 'var(--k-bad)' }}>Không dựa vào cache</b>, 'database là nguồn thật cho quyết định'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 31 · checkpoint 5 */

const P31: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>Chọn pattern cho <Em>ba kịch bản</Em></>}>
    <QA
      q="Chọn pattern và nêu một điều chấp nhận đánh đổi: (a) danh mục sản phẩm, đọc 10.000/giây, đổi vài lần/ngày; (b) bộ đếm “đang có N người xem” của livestream, chỉ để hiển thị, database chỉ cần tổng cuối buổi; (c) số dư ví điện tử."
      a={
        <>
          (a) <b>Cache-Aside + TTL</b>, ghi database rồi xoá key; chấp nhận cũ tối đa bằng TTL. (b) <b>Write-Behind</b>; chấp nhận mất vài lượt đếm khi cache chết. (c) <b style={{ color: 'var(--k-ok)' }}>Không đặt quyết định lên cache</b>{' '}
          (Bước 0): đọc và ghi thẳng database, vì sai số dư nghiêm trọng hơn chậm vài mili-giây.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 32 · điều cần nhớ + ghi công */

const P32: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" align="top" title={<>Ba điều <Em>mang về</Em></>}>
    <div>
      <Point n="01" delay={200} title="Không có pattern tốt nhất" body="Mỗi pattern đổi độ tươi của dữ liệu, độ trễ ghi, độ bền và độ phức tạp." />
      <Point n="02" delay={420} title="Cache-Aside là mặc định cho hệ thống đọc nhiều" body="Ghi database trước, rồi xoá key; đừng SET, và giữ TTL làm lưới an toàn." />
      <Point n="03" delay={640} title="Write-Behind đổi độ bền lấy tốc độ ghi" body="Chỉ dùng khi mất dữ liệu chưa flush là chấp nhận được. Cần đúng tuyệt đối thì đừng đặt quyết định lên cache." />
    </div>
    <Credits items={[{ title: 'Card catalogue drawers', author: 'Carolina Prysyazhnyuk', license: 'CC BY-SA 2.0' }]} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.3.2 · Cache patterns: ai nạp và ai ghi cache?',
  createdAt: '2026-12-04T07:07:10.000Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Bài trước vẽ bản đồ nhiều tầng cache. Bài này thu hẹp vào một tầng: cache dùng chung kiểu Redis đặt trước database. Cache là một bản sao, và bản sao thì có thể lệch khỏi bản gốc. Câu hỏi của bài nằm trên màn hình: khi dữ liệu đổi hoặc chưa có trong cache, ai nạp, ai ghi, và mỗi cách đổi lấy điều gì.`,
  `Một sàn thương mại điện tử, giả định 10.000 lượt xem mỗi giây lúc cao điểm, giá sản phẩm 42 nằm trong Redis với TTL 1 giờ. Lúc 10 giờ, một job tự động ghi giá 100.000 đồng, server của nó đang bận nên chậm vài chục mili-giây; ngay sau đó đội giá ghi giá khuyến mãi 90.000 đồng. Database nhận job trước, đội giá sau, nên giá đúng là 90.000. Đến 10 giờ 05, khách vẫn thấy 100.000 trên trang nhưng thanh toán bị tính 90.000. Cả hai đoạn code đều có cập nhật cache, Redis không lỗi, TTL chưa hết. Hỏi học viên: sai ở đâu? Cuối bài ta phát lại dòng thời gian này.`,
  `Ba cách ai cũng nghĩ tới trước. Không cache: 10.000 lượt mỗi giây làm database quá tải. Cache mà không bao giờ cập nhật: nhanh nhưng giá cũ nằm lại hàng giờ. Ghi database xong thì SET lại cache: nghe hợp lý, nhưng khi hai người cùng sửa, cache có thể cũ hơn database; ta sẽ thấy rõ ở phần Cache-Aside. Cả ba né hai câu hỏi ở cuối trang; các pattern là những câu trả lời khác nhau.`,
  `Cache giống cuốn sổ ghi nhớ trên bàn, database là tủ hồ sơ ở phòng bên. Cần số liệu thì nhìn sổ trước; không thấy thì sang tủ lấy rồi chép vào sổ. Tủ sửa mà sổ không sửa theo thì sổ sai, và ta vẫn tin sổ vì nó nhanh. Bấm tiếp để nói chỗ phép ví dụ sai: sổ chỉ có một người sửa, còn cache thật dùng chung cho nhiều server chạy song song, nên hai bên có thể sửa cùng lúc. Đó chính là chỗ nảy sinh lỗi.`,
  `Bốn từ dùng suốt bài. Source of truth là database: cache lệch thì nạp lại được, mất ở database thì không lấy lại từ đâu. Invalidate là xoá key để lần đọc kế miss và nạp giá mới. GET, SET, DEL là ba lệnh Redis: đọc, ghi đè, xoá. Race condition: kết quả phụ thuộc thứ tự xen kẽ của hai thao tác đồng thời; học kỹ ở LLD. Hit, miss, TTL đã học ở bài trước nên không nhắc lại.`,
  `Mọi pattern trả lời hai câu hỏi độc lập. Phía đọc: miss thì ai nạp? Ứng dụng tự nạp là Cache-Aside, lớp cache tự nạp là Read-Through. Phía ghi: ghi database rồi xoá key là nửa ghi của Cache-Aside; ghi cache và database đồng bộ là Write-Through; ghi thẳng database là Write-Around; ghi cache trước, database sau là Write-Behind. Người ta ghép một cách đọc với một cách ghi.`,
  `Cache-Aside là pattern phổ biến nhất, còn gọi lazy loading vì chỉ dữ liệu thật sự được đọc mới vào cache. Ứng dụng hỏi cache trước. Hit thì trả ngay. Miss thì chính ứng dụng đọc database rồi SET lại cache kèm TTL. Chỉ vào khung hit và khung miss, nhấn mạnh: ở đây ứng dụng là bên điều phối.`,
  `Chạy tay với giả định minh hoạ, không phải số đo: một lần gọi cache 1 mili-giây, một truy vấn database 20. Hit là 1 mili-giây. Miss tính đủ đường: đọc cache 1, đọc database 20, ghi cache 1, tổng 22. Bài trước tính gọn 21 vì bỏ bước ghi ngược vào cache. Từ đó độ trễ trung bình theo hit ratio h là h nhân 1 cộng 1 trừ h nhân 22.`,
  `Áp công thức với 10.000 lượt mỗi giây. Hit 90 phần trăm: trung bình 3,1 mili-giây, 1.000 truy vấn mỗi giây xuống database. Hit 99 phần trăm: 1,21 mili-giây, chỉ 100 truy vấn mỗi giây. Độ trễ giảm hơn 2 lần, còn tải database giảm 10 lần; với database, con số thứ hai mới là chuyện sống còn.`,
  `Cho học viên tự tính trước khi bấm. Hit 95 phần trăm: 0,95 nhân 1 cộng 0,05 nhân 22 bằng 2,05 mili-giây; tải database 10.000 nhân 5 phần trăm là 500 truy vấn mỗi giây. Lỗi hay gặp là tính miss 20 thay vì 22. Câu b: Write-Through tuần tự là 1 cộng 20 bằng 21 mili-giây, chỉ hơn ghi thẳng database khoảng 1 mili-giây.`,
  `Giờ đến phía ghi của Cache-Aside: khi giá đổi, cập nhật key bằng SET hay xoá key bằng DEL? Đây chính là chỗ lỗi 10 giờ 05. Bấm từng bước. Mốc 0: job ghi database 100.000. Mốc 10 mili-giây: admin ghi database 90.000, database giờ đúng. Mốc 12: admin SET cache 90.000, cache cũng đúng. Rồi server của job bị khựng 50 mili-giây, vì thu gom rác hay mạng chậm. Mốc 60: SET của job đến sau và ghi đè 100.000. Kết quả: database 90.000, cache 100.000. Không lỗi nào được báo, và cache giữ giá cũ đến hết TTL.`,
  `Cách ít rủi ro hơn: ghi database trước, rồi xoá key, đừng SET; lần đọc kế sẽ miss và nạp giá mới nhất. Vì sao xoá: hai lần xoá, trước sau thế nào kết quả cũng là không còn key. Hai tính chất: không phụ thuộc thứ tự, cứu ta khỏi race vừa rồi; và lặp lại vô hại, paper Facebook về Memcache gọi là idempotent, nên thử lại an toàn khi DEL lỗi. Vì sao database trước: nếu xoá trước, người đọc xen vào giữa sẽ miss, đọc giá cũ từ database rồi nạp lại vào cache.`,
  `Cách này giảm rủi ro chứ không xoá sạch. Còn một cửa sổ nhỏ ở luồng đọc: người đọc R miss và lấy giá cũ từ database; trong lúc đó writer W ghi giá mới và xoá key; rồi R mới nạp giá cũ vào cache. Cửa sổ dài cỡ thời gian đọc database cộng nạp cache, khoảng 21 mili-giây. TTL chặn hậu quả: chọn TTL bằng độ cũ tối đa chấp nhận được, ví dụ 60 giây. Xoá thêm một lần sau một khoảng trễ ngắn, delayed double delete, giảm thêm xác suất nhưng không loại bỏ, nhất là khi đọc từ replica cập nhật chậm hơn bản chính. Chi tiết ở bài eviction-and-invalidation.`,
  `Xoá cũng có giá. Giả định một sản phẩm bán chạy nhận 2.000 lượt đọc mỗi giây, một phần của 10.000 toàn trang. Sau DEL, key trống cho tới khi lượt miss đầu tiên nạp xong, mất 22 mili-giây. Trong khoảng đó có 2.000 nhân 0,022 bằng 44 request cùng miss và cùng đổ xuống database một truy vấn giống nhau. Một key thì chịu được, nhiều key nóng cùng lúc thì không. Hiện tượng này là stampede, chặn bằng single-flight ở bài cache-failure-modes.`,
  `Cho học viên trả lời. Với SET, thứ tự hoàn tất của hai writer có thể đảo ngược so với thứ tự ghi vào database, để lại giá trị cũ hơn trong cache. Xoá thì thứ tự không quan trọng, kết quả luôn là không còn key. Xoá trước khi ghi database thì người đọc xen giữa đọc giá cũ rồi nạp lại vào cache. Nên: ghi database trước, xoá sau.`,
  `Read-Through giống Cache-Aside đúng một điểm khác: ai gọi database khi miss. Ứng dụng chỉ nói chuyện với cache; lớp cache tự đọc database nhờ một loader, là hàm bạn đăng ký để cache biết cách lấy dữ liệu, rồi tự lưu. Code ứng dụng gọn hơn nhưng cache thành thành phần bắt buộc trên đường đọc. Lưu ý: Redis cơ bản chỉ lưu và trả key, không tự biết đọc database của bạn; cần thư viện có loader, ví dụ LoadingCache của Caffeine, vốn là thư viện trong tiến trình chứ không phải cache dùng chung, hoặc lớp bọc tự viết, hoặc tính năng tích hợp của sản phẩm; kiểm tra tài liệu phiên bản bạn dùng.`,
  `Write-Through: khi ghi, dữ liệu đi qua lớp cache, là thư viện, data grid hoặc dịch vụ cache đặt trước database và nhận mọi lệnh ghi; Redis thuần không làm việc này. Lớp đó cập nhật cache rồi ghi database đồng bộ, chỉ khi cả hai xong mới báo ok. Nên đọc lại ngay sau khi ghi thành công sẽ thấy giá trị mới.`,
  `Khác ghi database rồi SET ở đâu? Ở cách sai, hai server tự gọi SET riêng, không ai xếp thứ tự. Ở Write-Through mọi ghi đi qua một cửa, lớp cache có thể xếp các ghi của cùng key theo một thứ tự rồi áp cho cả cache và database; nhưng còn tuỳ cài đặt. Ba giới hạn: chỉ nhất quán cho ghi đi qua lớp cache, job hay admin ghi thẳng database thì vẫn lệch; hỏng nửa chừng vì cache và database không có giao dịch chung, phải quyết định báo lỗi hay chấp nhận cache cũ và dựa vào TTL; và cache có thể chứa dữ liệu không bao giờ được đọc.`,
  `Write-Around bỏ qua cache khi ghi: dữ liệu đi thẳng vào database, cache chỉ được nạp khi có người đọc. Hợp với dữ liệu ghi một lần, ít đọc lại, như nhật ký thao tác hay bản ghi kiểm toán, vì không làm cache đầy key không ai đọc. Key chưa từng được cache thì lần đọc đầu là miss. Key đã nằm trong cache thì vẫn phải xoá hoặc chờ TTL, lúc đó nó chính là ghi database rồi xoá key; khác ở ý định: Write-Around dành cho dữ liệu bạn không muốn vào cache.`,
  `Write-Behind, còn gọi write-back, đi hướng ngược lại: ghi vào cache rồi trả về ngay, database được cập nhật sau, thường gộp nhiều lần ghi thành một lô. Ghi nhanh nhất và gom được tải, nhưng đổi lại độ bền: nếu cache chết, hoặc đẩy mất key vì đầy, trước khi flush, thay đổi chưa xuống sẽ mất. Hệ quả phụ: ai đọc thẳng database, như báo cáo hay service khác, thấy dữ liệu tụt hậu.`,
  `Phía ghi, cùng giả định cache 1, database 20, ghi tuần tự. Ghi database rồi xoá key 21 mili-giây; Write-Through 21; Write-Around 20; Write-Behind chỉ 1. Write-Through chỉ chậm hơn Write-Around khoảng 1 mili-giây, cộng 5 phần trăm: cái giá chính là sự phụ thuộc và dữ liệu thừa, không phải mili-giây. Write-Behind nhanh gấp khoảng 20 lần và gom tải: bộ đếm nhận 1.000 lần tăng mỗi giây, flush mỗi giây thành một lệnh, thì database nhận 1 lần ghi mỗi giây thay vì 1.000; đổi lại cache chết ngay trước flush thì mất tối đa khoảng 1.000 lượt đếm. Mọi con số là giả định.`,
  `Cho học viên trả lời. Đồng nghiệp sai: ứng dụng tự gọi database khi miss nên đó là Cache-Aside; Read-Through là lớp cache tự gọi qua loader. Báo ghi thành công trước khi database nhận dữ liệu là Write-Behind; Write-Through đợi cả hai.`,
  `Bảng so sánh năm pattern theo bốn cột: ghi báo xong sau bao lâu, dữ liệu cũ, có mất dữ liệu không, và độ phức tạp. Read-Through thì thời gian ghi tuỳ pattern ghi đi kèm. Chỉ Write-Behind có thể mất dữ liệu, đổi lấy 1 mili-giây. Không hàng nào thắng mọi cột: chọn pattern là chọn thứ bạn sẵn sàng đánh đổi.`,
  `Cách chọn đi theo bước. Bước 0, quan trọng nhất: có nên đặt quyết định lên cache không? Dữ liệu cần đúng tuyệt đối như số dư hay tồn kho lúc thanh toán thì đọc ghi thẳng database, cache chỉ để hiển thị. Không đọc nhiều hơn ghi thì có thể không cần cache. Bước 1, phía đọc: ứng dụng tự nạp là Cache-Aside, mặc định; đã có loader và muốn code gọn thì Read-Through.`,
  `Bước 2, phía ghi: hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Ghi dồn dập và chịu mất dữ liệu chưa flush: Write-Behind. Dữ liệu rất ít khi đọc lại: Write-Around. Lần đọc kế bắt buộc thấy giá trị mới và chịu thêm khoảng 1 mili-giây mỗi ghi: Write-Through. Còn lại, mặc định: ghi database rồi xoá key, đặt TTL bằng độ cũ chấp nhận được. Ví dụ ghép ở dưới: danh mục sản phẩm; hồ sơ khách qua dịch vụ cache có loader; bộ đếm lượt xem, ai đọc thẳng database thấy số tụt hậu. Đây là công cụ chứ không phải luật: bắt đầu từ yêu cầu về dữ liệu cũ và mất dữ liệu, rồi mới tới công nghệ.`,
  `Cache chỉ là tăng tốc chỉ đúng nếu database tự đứng vững khi mất cache. Cache-Aside: đọc rơi về database, và DEL có thể thất bại, database đúng nhưng cache giữ giá cũ; cần database chịu tải dự phòng, TTL làm lưới, thử lại việc xoá. Read-Through: đường đọc hỏng nếu không có fallback. Write-Through: ghi thất bại hoặc phải bỏ qua cache, phải quyết định rõ. Write-Around ít bị ảnh hưởng nhất phía ghi. Write-Behind mất các ghi chưa flush; cần nhân bản hoặc lưu bền hàng đợi flush.`,
  `Khi cache sống lại có hai khả năng. Khởi động rỗng: mọi request miss cho tới khi ấm lại; hit ratio 99 phần trăm sụp về 0 thì tải database nhảy từ 100 lên 10.000 truy vấn mỗi giây, vượt xa ngưỡng khoảng 2.000 mà database chịu được, con số giả định. Hoặc còn dữ liệu cũ, do lưu bền hay chuyển sang bản sao cũ: các DEL bị lỡ lúc nó chết để lại giá cũ đến hết TTL. Chủ đề này học kỹ ở bài cache-failure-modes.`,
  `Cho học viên tính. Mất tối đa khoảng 1.000 lượt, tức cả một chu kỳ flush chưa xuống database. Cách giảm: rút ngắn chu kỳ flush nhưng tải ghi tăng; nhân bản cache hoặc lưu bền hàng đợi ghi; hoặc chấp nhận sai số nếu đó chỉ là chỉ số hiển thị.`,
  `Quay lại sự cố 10 giờ, mọi con số là giả định, job bị khựng 50 mili-giây. Hai cột cùng dòng thời gian. Với SET: mốc 60 mili-giây job ghi đè 100.000, cache giữ giá sai tới 11 giờ vì TTL 1 giờ. Với DEL: lệnh xoá đến muộn của job vô hại, kể cả khi vừa có người nạp lại 90.000; cache trống hoặc đã nạp 90.000, lần đọc kế luôn lấy giá đúng.`,
  `Rồi chọn pattern theo đặc điểm của dữ liệu, không theo công nghệ. Giá hiển thị chấp nhận cũ tối đa 60 giây: Cache-Aside, ghi database rồi xoá key, TTL 60 giây thay vì 1 giờ như tình huống đầu. Bộ đếm lượt xem: Write-Behind. Nhật ký thao tác của đội giá: Write-Around. Ảnh sản phẩm không qua cache ứng dụng mà nằm ở object storage và CDN, như bài trước. Tồn kho và giá lúc thanh toán: không dựa vào cache, database là nguồn thật cho quyết định.`,
  `Cho học viên chọn trước khi bấm. Danh mục sản phẩm: Cache-Aside cộng TTL, ghi database rồi xoá key, chấp nhận cũ tối đa bằng TTL. Bộ đếm người xem livestream: Write-Behind, chấp nhận mất vài lượt đếm khi cache chết. Số dư ví: không đặt quyết định lên cache, theo Bước 0; đọc ghi thẳng database, vì sai số dư nghiêm trọng hơn chậm vài mili-giây.`,
  `Ba điều mang về. Một: không có pattern tốt nhất, mỗi pattern đổi độ tươi, độ trễ ghi, độ bền và độ phức tạp. Hai: Cache-Aside là mặc định cho hệ thống đọc nhiều; khi ghi hãy ghi database trước rồi xoá key, đừng SET, và giữ TTL làm lưới an toàn. Ba: Write-Behind đổi độ bền lấy tốc độ ghi; dữ liệu cần đúng tuyệt đối thì đừng đặt quyết định lên cache. Bài sau: eviction và invalidation. Cuối trang là ghi công ảnh bìa.`,
];

export default [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P21, P22, P23, P24, P25, P26, P27, P28, P29, P30, P31, P32] satisfies Page[];
