// lesson: hld/scale-and-performance/load-balancing/lb-algorithms
// code: HLD 3.2.2
// source: content/10-hld/03-scale-and-performance/02-load-balancing/02-lb-algorithms/content.md
// content-sha: 436089850b8f
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng từ content.md.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Bullet,
  Chip,
  Compare,
  Diagram,
  Em,
  Fact,
  Fit,
  Glass,
  Grid,
  Icon,
  IconCard,
  K,
  Label,
  Lede,
  Myth,
  Num,
  Point,
  QA,
  Reveal,
  Row,
  SceneQueue,
  SceneRacks,
  ServerRow,
  Stack,
  Stat,
  Table,
  Text,
  cv,
  defineStage,
  kitCoverTransition,
  kitTransition,
  useFitScale,
} from '../../kit';
import type { IconName } from '../../kit';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: 'HLD 3.2.2', module: 'Load Balancing' };
const QUESTION =
  'Khi server không giống nhau và request không giống nhau, load balancer nên dựa vào thông tin gì để chọn server cho request tiếp theo — và khi nào nên ghim một người dùng vào một server?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ trợ giúp riêng của deck */

/** Khung cố định `w × h` tự co/phóng cho vừa hộp `<Fit>`. */
const Scaled = ({ w, h, max = 1.2, children }: { w: number; h: number; max?: number; children: ReactNode }) => {
  const s = useFitScale(w, h, max, 0.55);
  return (
    <div style={{ position: 'relative', width: w * s, height: h * s }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
};

/* Dòng thời gian chạy tay (RR và Least Connections): 0–12 giây. */
const SEC = 96;
const LANE = 62;
const GAPL = 12;
const TL_W = 12 * SEC;
const NAME_W = 140;
const GRID_BG = `repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 1px, transparent 1px ${SEC}px)`;

const Job = ({ id, s, e, heavy, lane = 0 }: { id: string; s: number; e: number; heavy?: boolean; lane?: number }) => {
  const c = heavy ? K.warn : K.accent;
  return (
    <div
      className="k-bar-f"
      style={cv({
        left: s * SEC + 4,
        width: (e - s) * SEC - 8,
        top: GAPL + lane * (LANE + GAPL),
        bottom: 'auto',
        height: LANE,
        borderRadius: 14,
        background: `color-mix(in oklab, ${c} 20%, transparent)`,
        border: `2px solid ${c}`,
        boxShadow: `0 0 22px -10px ${c}`,
        '--tc': c,
        '--d': `${350 + s * 110}ms`,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 14,
        font: '500 26px/1 var(--k-mono)',
        color: 'var(--k-text)',
        whiteSpace: 'nowrap',
      })}
    >
      {id}
      {heavy ? <span style={{ color: 'var(--k-warn)', marginLeft: 12 }}>6 s</span> : null}
    </div>
  );
};

/** Vùng tô nền: server đang chạy hai request cùng lúc. */
const Band = ({ s, e }: { s: number; e: number }) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: s * SEC,
      width: (e - s) * SEC,
      background: 'rgba(255,122,122,.09)',
      borderLeft: '2px dashed rgba(255,122,122,.6)',
      borderRight: '2px dashed rgba(255,122,122,.6)',
    }}
  />
);

const SrvRow = ({
  name,
  lanes = 1,
  work,
  count,
  tone = 'plain',
  children,
}: {
  name: string;
  lanes?: number;
  work: string;
  count: string;
  tone?: 'bad' | 'warn' | 'ok' | 'plain';
  children: ReactNode;
}) => {
  const h = GAPL + lanes * (LANE + GAPL);
  const c = tone === 'plain' ? 'var(--k-text)' : `var(--k-${tone})`;
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: h }}>
      <div className="k-serif" style={{ width: NAME_W, fontSize: 56, color: 'var(--k-text)' }}>
        {name}
      </div>
      <div style={{ position: 'relative', width: TL_W, height: h, borderRadius: 16, background: 'rgba(255,255,255,.025)', backgroundImage: GRID_BG, border: '1px solid var(--k-line)' }}>
        {children}
      </div>
      <div style={{ paddingLeft: 48, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span className="k-serif" style={{ fontSize: 76, lineHeight: 1, color: c }}>
          {work}
        </span>
        <span className="k-num" style={{ fontSize: 26, color: 'var(--k-muted)' }}>
          {count}
        </span>
      </div>
    </div>
  );
};

const TICKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const Axis = () => (
  <div style={{ position: 'relative', marginLeft: NAME_W, width: TL_W, height: 40 }}>
    {TICKS.map((t) => (
      <span key={t} className="k-num" style={{ position: 'absolute', left: t * SEC, top: 8, transform: 'translateX(-50%)', fontSize: 24, color: 'var(--k-muted)', whiteSpace: 'nowrap' }}>
        {t === 12 ? '12 s' : t}
      </span>
    ))}
  </div>
);

const TlHead = () => (
  <div style={{ display: 'flex', alignItems: 'center', height: 40 }}>
    <Label style={{ width: NAME_W, fontSize: 22 }}>Server</Label>
    <Label style={{ width: TL_W, fontSize: 22 }}>request theo thời gian (mỗi giây đến một request)</Label>
    <Label style={{ paddingLeft: 48, fontSize: 22 }}>công việc</Label>
  </div>
);

/* Nhóm cơ chế (bản đồ "LB biết gì"). */
const Group = ({ n, icon, title, info, delay, children }: { n: string; icon: IconName; title: ReactNode; info: ReactNode; delay: number; children: ReactNode }) => (
  <Glass delay={delay} style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '40px 44px' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Icon name={icon} size={60} tone="accent" glow />
      <span className="k-num" style={{ fontSize: 28, color: 'var(--k-faint)' }}>
        {n}
      </span>
    </div>
    <div className="k-serif" style={{ fontSize: 56, lineHeight: 1.14, marginTop: 26 }}>
      {title}
    </div>
    <div style={{ fontSize: 32, lineHeight: 1.4, color: 'var(--k-muted)', fontWeight: 300, marginTop: 12 }}>{info}</div>
    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 28 }}>{children}</div>
  </Glass>
);

const Mech = ({ name, note }: { name: string; note?: string }) => (
  <div style={{ borderTop: '1px solid var(--k-line)', paddingTop: 18 }}>
    <div style={{ fontSize: 38, color: 'var(--k-text)', fontWeight: 500 }}>{name}</div>
    {note ? (
      <div className="k-num" style={{ fontSize: 24, color: 'var(--k-accent)', marginTop: 8 }}>
        {note}
      </div>
    ) : null}
  </div>
);

/* Ánh xạ phép ví dụ siêu thị → cơ chế. */
const MapRow = ({ from, to, delay }: { from: string; to: string; delay: number }) => (
  <Reveal delay={delay}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 28, alignItems: 'center', padding: '20px 0', borderBottom: '1px solid var(--k-line)' }}>
      <span style={{ fontSize: 33, color: 'var(--k-soft)', lineHeight: 1.3, whiteSpace: 'nowrap' }}>{from}</span>
      <span className="k-num" style={{ fontSize: 26, color: 'var(--k-accent)', whiteSpace: 'nowrap' }}>
        {to}
      </span>
    </div>
  </Reveal>
);

/* Bảng IP Hash mod N. */
const HS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const CELL = 104;
const RLAB = 340;
const RemapRow = ({ label, kind, delay }: { label: ReactNode; kind: 'h' | 'n3' | 'n4' | 'chg'; delay: number }) => (
  <div className="k-in" style={cv({ display: 'flex', alignItems: 'center', height: 96, borderBottom: '1px solid var(--k-line)', '--d': `${delay}ms`, '--fy': '12px' })}>
    <div style={{ width: RLAB, fontSize: 32, color: 'var(--k-soft)' }}>{label}</div>
    {HS.map((h) => {
      const moved = h % 3 !== h % 4;
      const v = kind === 'h' ? h : kind === 'n3' ? h % 3 : kind === 'n4' ? h % 4 : moved ? 'có' : 'không';
      const hot = moved && (kind === 'n4' || kind === 'chg');
      const color = kind === 'h' ? 'var(--k-muted)' : hot ? (kind === 'chg' ? 'var(--k-bad)' : 'var(--k-warn)') : kind === 'chg' ? 'var(--k-faint)' : 'var(--k-text)';
      return (
        <div
          key={h}
          className="k-num"
          style={{
            width: CELL,
            height: 76,
            margin: '0 0',
            display: 'grid',
            placeItems: 'center',
            fontSize: kind === 'chg' ? 26 : 36,
            color,
            borderRadius: 12,
            background: hot && kind === 'n4' ? 'rgba(255,198,112,.10)' : undefined,
          }}
        >
          {v}
        </div>
      );
    })}
  </div>
);

/* Sơ đồ tuần tự: ghim bằng cookie. */
const SEQ_W = 1680;
const SEQ_H = 690;
const XK = 230;
const XL = 840;
const XS = 1450;

const Actor = ({ x, label, tone = 'plain', icon }: { x: number; label: string; tone?: 'plain' | 'accent'; icon: IconName }) => (
  <div
    className="k-in"
    style={cv({
      position: 'absolute',
      left: x - 160,
      top: 0,
      width: 320,
      height: 96,
      borderRadius: 22,
      border: `1px solid ${tone === 'accent' ? 'rgba(143,168,255,.55)' : 'rgba(255,255,255,.16)'}`,
      background: tone === 'accent' ? 'rgba(143,168,255,.10)' : 'rgba(255,255,255,.04)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 18,
      fontSize: 32,
      fontWeight: 500,
      '--d': '150ms',
    })}
  >
    <Icon name={icon} size={38} tone={tone === 'accent' ? 'accent' : 'plain'} />
    {label}
  </div>
);

const Msg = ({ y, x1, x2, label, dashed, hi, delay }: { y: number; x1: number; x2: number; label: string; dashed?: boolean; hi?: boolean; delay: number }) => {
  const dir = x2 > x1 ? 1 : -1;
  const stroke = hi ? K.accent : dashed ? K.muted : K.soft;
  return (
    <g className="k-in" style={cv({ '--d': `${delay}ms`, '--fy': '0px', '--fx': `${-dir * 14}px` })}>
      <line x1={x1 + dir * 8} y1={y} x2={x2 - dir * 4} y2={y} stroke={stroke} strokeWidth={3} strokeDasharray={dashed ? '12 9' : undefined} />
      <polyline points={`${x2 - dir * 20},${y - 11} ${x2 - dir * 3},${y} ${x2 - dir * 20},${y + 11}`} fill="none" stroke={stroke} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x1 + x2) / 2} y={y - 20} textAnchor="middle" style={{ font: `400 32px ${'var(--k-body)'}`, fill: hi ? K.accent : K.soft }}>
        {label}
      </text>
    </g>
  );
};

const Note = ({ y, text, tone, delay }: { y: number; text: string; tone: 'accent' | 'ok'; delay: number }) => {
  const c = tone === 'ok' ? K.ok : K.accent;
  const w = 760;
  return (
    <g className="k-in" style={cv({ '--d': `${delay}ms`, '--fy': '8px' })}>
      <rect x={XL - w / 2} y={y - 32} width={w} height={64} rx={16} fill={`color-mix(in oklab, ${c} 14%, #07080B)`} stroke={c} strokeOpacity={0.7} strokeWidth={2} />
      <text x={XL} y={y + 10} textAnchor="middle" style={{ font: `500 31px ${'var(--k-body)'}`, fill: c }}>
        {text}
      </text>
    </g>
  );
};

const SeqSticky = () => (
  <Scaled w={SEQ_W} h={SEQ_H} max={1.1}>
    <svg width={SEQ_W} height={SEQ_H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <line x1={XK} y1={100} x2={XK} y2={SEQ_H} stroke="rgba(255,255,255,.18)" strokeWidth={2} strokeDasharray="4 10" />
      <line x1={XL} y1={100} x2={XL} y2={SEQ_H} stroke="rgba(143,168,255,.35)" strokeWidth={2} strokeDasharray="4 10" />
      <line x1={XS} y1={100} x2={XS} y2={SEQ_H} stroke="rgba(255,255,255,.18)" strokeWidth={2} strokeDasharray="4 10" />
      <Msg y={175} x1={XK} x2={XL} label="request đầu (chưa có cookie)" delay={300} />
      <Note y={245} text="thuật toán chọn Server 2" tone="accent" delay={520} />
      <Msg y={335} x1={XL} x2={XS} label="chuyển tiếp" delay={720} />
      <Msg y={405} x1={XS} x2={XL} label="phản hồi" dashed delay={900} />
      <Msg y={475} x1={XL} x2={XK} label="phản hồi + Set-Cookie srv=2" dashed hi delay={1080} />
      <g className="k-in" style={cv({ '--d': '1260ms', '--fy': '0px' })}>
        <line x1={40} y1={522} x2={SEQ_W - 40} y2={522} stroke="rgba(255,255,255,.12)" strokeWidth={1.5} />
        <text x={SEQ_W - 40} y={510} textAnchor="end" style={{ font: '500 22px var(--k-mono)', letterSpacing: '.14em', fill: K.faint }}>
          CÁC LẦN SAU
        </text>
      </g>
      <Msg y={590} x1={XK} x2={XL} label="request sau (kèm cookie srv=2)" hi delay={1440} />
      <Note y={656} text="đọc cookie, bỏ qua thuật toán, gửi Server 2" tone="ok" delay={1640} />
    </svg>
    <Actor x={XK} label="Khách" icon="user" />
    <Actor x={XL} label="LB Layer 7" icon="balancer" tone="accent" />
    <Actor x={XS} label="Server 2" icon="server" />
  </Scaled>
);

/* ------------------------------------------------------------------ 1. mở bài */

const P1: Page = () => (
  <Page_.Cover
    index="3.2.2"
    kicker="Load Balancing · Bài 02"
    title={
      <>
        Chọn server <Em>nào</Em>?
      </>
    }
    question={QUESTION}
    scene={<SceneRacks width={1260} />}
  />
);
P1.transition = kitCoverTransition;

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống · giả định"
    glow="tr"
    titleSize="sm"
    title={
      <>
        LB chia đều <Em>tuyệt đối</Em>, hai máy cũ vẫn chạm trần
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 500px', gap: 90, alignItems: 'center' }}>
      <div>
        <Label style={{ marginBottom: 18 }}>CPU khi mỗi server nhận 150 req/s</Label>
        <Bars
          width={1060}
          labelW="auto"
          max={100}
          items={[
            { label: 'Máy cũ 1 · chịu 150', value: 100, tone: 'bad', text: '100%' },
            { label: 'Máy cũ 2 · chịu 150', value: 100, tone: 'bad', text: '100%' },
            { label: 'Máy mới · chịu 300', value: 50, tone: 'ok', text: '≈ 50%' },
          ]}
        />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={450} unit="req/s" label="tải cao điểm, chỉ bằng 75% tổng sức chứa 600" tone="accent" size={150} delay={500} labelW={420} />
      </div>
    </div>
    <Reveal delay={1200} style={{ marginTop: 64 }}>
      <Lede style={{ maxWidth: 1600 }}>
        p99 vọt lên dù còn dư sức chứa. LB làm <b>đúng</b> cấu hình. Sai ở đâu?
      </Lede>
    </Reveal>
  </Page_>
);

const P3: Page = () => (
  <Page_
    eyebrow="Vấn đề"
    glow="bl"
    title={
      <>
        Ba cách ngây thơ, <Em>ba kiểu hỏng</Em>
      </>
    }
  >
    <Grid cols={3} gap={36}>
      <IconCard icon="split" tone="bad" title="Chia đều số request" body="Đều về số lượng, không đều về công việc. Hỏng vì lệch tải." delay={250} minHeight={420} />
      <IconCard icon="clock" tone="warn" title="Hỏi từng server “rảnh không?”" body="Thêm một vòng mạng cho mọi request; câu trả lời cũ ngay khi nhận. Hỏng vì chậm và lỗi thời." delay={500} minHeight={420} />
      <IconCard icon="lock" tone="bad" title="Ghim mỗi khách theo IP" body="Nhiều người sau một IP dồn vào một server; đổi số server xáo trộn gần hết. Hỏng vì cứng nhắc." delay={750} minHeight={420} />
    </Grid>
    <Reveal delay={1250} style={{ marginTop: 48 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Câu hỏi thật: LB nên biết <Em>điều gì</Em>, rẻ đến đâu, và nếu thông tin đó sai thì sao?
      </Lede>
    </Reveal>
  </Page_>
);

const P4: Page = () => (
  <Page_
    eyebrow="Phép ví dụ"
    glow="br"
    titleSize="sm"
    title={
      <>
        LB như nhân viên <Em>dẫn khách</Em> vào quầy thu ngân
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '860px 1fr', gap: 64, alignItems: 'center' }}>
      <Reveal delay={150} from="none">
        <SceneQueue width={860} />
      </Reveal>
      <div>
        <MapRow from="Lần lượt từng quầy" to="luân phiên" delay={350} />
        <MapRow from="Quầy hai thu ngân: gấp đôi" to="trọng số" delay={500} />
        <MapRow from="Hàng đang ngắn nhất" to="ít kết nối nhất" delay={650} />
        <MapRow from="Quầy gần đây nhanh nhất" to="thời gian phản hồi" delay={800} />
        <MapRow from="Thẻ thành viên: quầy quen" to="hash, ghim" delay={950} />
      </div>
    </div>
  </Page_>
);

const P5: Page = () => (
  <Page_ fill eyebrow="Phép ví dụ · chỗ sai" glow="tl" title={<>Ba chỗ phép ví dụ <Em>sai</Em></>}>
    <Compare
      left={{
        label: 'Ở siêu thị',
        tone: 'dim',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
            <Bullet icon="check" tone="dim" size={40}>Khách thấy hàng và tự đổi hàng</Bullet>
            <Bullet icon="check" tone="dim" size={40}>Nhân viên nhìn thấy hàng ở mọi quầy</Bullet>
            <Bullet icon="check" tone="dim" size={40}>Giỏ hàng đầy hay vơi nhìn là thấy</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Ở load balancer',
        tone: 'warn',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
            <Bullet icon="alert" tone="warn" size={40}>Chọn một lần, không đổi giữa chừng</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Nhiều LB, mỗi cái chỉ đếm khách do mình dẫn</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Không biết trước request nặng hay nhẹ</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

const P6: Page = () => (
  <Page_
    eyebrow="Hình · bản đồ"
    glow="c"
    titleSize="sm"
    title={
      <>
        Sáu cơ chế, <Em>ba cách trả lời</Em>: LB biết gì khi chọn?
      </>
    }
  >
    <Fit>
      <Grid cols={3} gap={36} maxH={640}>
        <Group n="01" icon="gear" title="Theo cấu hình" info="Thứ tự, hoặc trọng số đặt tay. Không đo gì." delay={200}>
          <Mech name="Round Robin" note="thứ tự" />
          <Mech name="Weighted Round Robin" note="trọng số" />
        </Group>
        <Group n="02" icon="gauge" title="Theo số đo thực tế" info="Đo điều đang diễn ra. Thích nghi nhất, nhưng đắt và có thể sai." delay={400}>
          <Mech name="Least Connections" note="số kết nối đang mở" />
          <Mech name="Least Response Time" note="thời gian phản hồi gần đây" />
        </Group>
        <Group n="03" icon="key" title="Theo danh tính khách" info="Ai đang gọi. Rẻ nhưng cứng: LB ít tự do chọn." delay={600}>
          <Mech name="IP Hash" note="địa chỉ IP" />
          <Mech name="Sticky Session" note="cookie hoặc IP" />
        </Group>
      </Grid>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 2. theo cấu hình */

const P7: Page = () => (
  <Page_
    eyebrow="Round Robin · chạy tay"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Đều số request, A gánh <Em>18 giây</Em> việc
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 10 }}>
      <Text style={{ fontSize: 32 }}>
        Giả định: cứ 3 request có 1 request <b style={{ color: 'var(--k-warn)' }}>nặng 6 s</b>, còn lại nhẹ 1 s. Round Robin giao A, B, C, A, B, C…
      </Text>
    </Reveal>
    <Fit>
      <Scaled w={1680} h={470}>
        <TlHead />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 6 }}>
          <SrvRow name="A" lanes={2} work="18 s" count="3 request" tone="bad">
            <Band s={3} e={9} />
            <Job id="r1" s={0} e={6} heavy />
            <Job id="r4" s={3} e={9} heavy lane={1} />
            <Job id="r7" s={6} e={12} heavy />
          </SrvRow>
          <SrvRow name="B" work="3 s" count="3 request">
            <Job id="r2" s={1} e={2} />
            <Job id="r5" s={4} e={5} />
            <Job id="r8" s={7} e={8} />
          </SrvRow>
          <SrvRow name="C" work="3 s" count="3 request">
            <Job id="r3" s={2} e={3} />
            <Job id="r6" s={5} e={6} />
            <Job id="r9" s={8} e={9} />
          </SrvRow>
        </div>
        <Axis />
      </Scaled>
    </Fit>
    <Reveal delay={1500} style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="bad">giây 3–9: A chạy 2 request cùng lúc</Chip>
      <Chip tone="accent">tổng 24 s, lẽ ra mỗi server 8 s</Chip>
    </Reveal>
  </Page_>
);

const P8: Page = () => (
  <Page_
    eyebrow="Weighted Round Robin"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Trọng số 1 : 1 : 2 đưa cả ba server về <Em>75%</Em>
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 32 }}>
        Sức chứa <Num>150 / 150 / 300</Num> req/s, tải <Num>450</Num> (giả định). Tổng trọng số 4 → <Num>450 ÷ 4 = 112,5</Num> mỗi đơn vị.
      </Text>
    </Reveal>
    <Fit>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, width: '100%' }}>
        <div>
          <Label style={{ marginBottom: 6 }}>Round Robin · req/s nhận</Label>
          <Bars
            width={760}
            labelW="auto"
            rowH={104}
            max={100}
            marks={[{ value: 100, label: 'trần', tone: 'bad' }]}
            items={[
              { label: 'Máy cũ 1 · 150', value: 100, tone: 'bad', text: '100%' },
              { label: 'Máy cũ 2 · 150', value: 100, tone: 'bad', text: '100%' },
              { label: 'Máy mới · 150', value: 50, tone: 'accent', text: '50%' },
            ]}
          />
        </div>
        <div>
          <Label style={{ marginBottom: 6 }}>Weighted 1 : 1 : 2 · req/s nhận</Label>
          <Bars
            width={760}
            labelW="auto"
            rowH={104}
            max={100}
            marks={[{ value: 100, label: 'trần', tone: 'bad' }]}
            items={[
              { label: 'Máy cũ 1 · 112,5', value: 75, tone: 'ok', text: '75%' },
              { label: 'Máy cũ 2 · 112,5', value: 75, tone: 'ok', text: '75%' },
              { label: 'Máy mới · 225', value: 75, tone: 'ok', text: '75%' },
            ]}
          />
        </div>
      </div>
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="bad">540 req/s · RR: 120% · 120% · 60%</Chip>
      <Chip tone="ok">Weighted: đều 90%</Chip>
      <Chip tone="warn">trọng số đặt tay: máy chậm đi, LB không hay biết</Chip>
    </Reveal>
  </Page_>
);

const P9: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" titleSize="sm" title={<>Tổng sức chứa đủ, sao vẫn <Em>quá tải</Em>?</>}>
    <QA
      q="Ba server sức chứa 100, 100 và 200 req/s (tổng 400); tải 360 req/s. Tính mức sử dụng mỗi server với (a) Round Robin, (b) Weighted Round Robin 1 : 1 : 2."
      a={
        <>
          (a) Mỗi server 360 ÷ 3 = 120: hai máy 100 req/s ở <b style={{ color: 'var(--k-bad)' }}>120%</b>, máy 200 ở 60%. (b) 360 ÷ 4 = 90 mỗi đơn vị: 90, 90, 180 →{' '}
          <b style={{ color: 'var(--k-ok)' }}>90%</b> cả ba. Sức chứa chỉ dùng được khi tải chia <b>tỉ lệ</b> với nó.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 3. theo số đo thực tế */

const P10: Page = () => (
  <Page_
    eyebrow="Least Connections"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Gửi tới server có <Em>ít kết nối đang mở</Em> nhất
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 4 }}>
      <Text style={{ fontSize: 32 }}>
        Kết nối đang mở (in-flight): đã giao cho server, chưa xong. LB <b>tự đếm</b>: +1 khi giao, −1 khi xong, không phải hỏi ai.
      </Text>
    </Reveal>
    <Fit>
      <Diagram
        width={1400}
        height={430}
        nodes={[
          { id: 'r', x: 120, y: 215, label: 'r3', sub: 'đến lúc 2 s', icon: 'file', size: 'sm' },
          { id: 'lb', x: 470, y: 215, label: 'Load balancer', sub: 'đếm kết nối', icon: 'balancer', tone: 'accent', size: 'md' },
          { id: 'a', x: 1060, y: 70, w: 340, h: 120, label: 'Server A', sub: 'đang mở: 1', icon: 'server', size: 'sm', tone: 'warn' },
          { id: 'b', x: 1060, y: 215, w: 340, h: 120, label: 'Server B', sub: 'đang mở: 0', icon: 'server', size: 'sm', tone: 'ok' },
          { id: 'c', x: 1060, y: 360, w: 340, h: 120, label: 'Server C', sub: 'đang mở: 0', icon: 'server', size: 'sm' },
        ]}
        edges={[
          { from: 'r', to: 'lb', dur: 2.6 },
          { from: 'lb', to: 'b', tone: 'ok', label: 'chọn B', dur: 2.8 },
          { from: 'lb', to: 'a', tone: 'dim', dashed: true, pulse: false },
          { from: 'lb', to: 'c', tone: 'dim', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1200} style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="accent">hoà thì chọn server đứng trước</Chip>
      <Chip tone="accent">kết thúc đúng lúc request kế đến = đã xong</Chip>
    </Reveal>
  </Page_>
);

const P11: Page = () => (
  <Page_
    eyebrow="Least Connections · chạy tay"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Không ai phải chạy <Em>hai request</Em> cùng lúc
      </>
    }
  >
    <Fit>
      <Scaled w={1680} h={400}>
        <TlHead />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 6 }}>
          <SrvRow name="A" work="12 s" count="2 request" tone="warn">
            <Job id="r1" s={0} e={6} heavy />
            <Job id="r7" s={6} e={12} heavy />
          </SrvRow>
          <SrvRow name="B" work="8 s" count="3 request">
            <Job id="r2" s={1} e={2} />
            <Job id="r3" s={2} e={3} />
            <Job id="r4" s={3} e={9} heavy />
          </SrvRow>
          <SrvRow name="C" work="4 s" count="4 request">
            <Job id="r5" s={4} e={5} />
            <Job id="r6" s={5} e={6} />
            <Job id="r8" s={7} e={8} />
            <Job id="r9" s={8} e={9} />
          </SrvRow>
        </div>
        <Axis />
      </Scaled>
    </Fit>
    <Reveal delay={1500} style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="warn">không còn đều về số lượng: 2 · 3 · 4</Chip>
      <Chip tone="ok">nhưng đều hơn về công việc</Chip>
    </Reveal>
  </Page_>
);

const P12: Page = () => (
  <Page_
    eyebrow="So sánh · chạy tay"
    glow="br"
    titleSize="sm"
    title={
      <>
        Công việc từ 18 / 3 / 3 thành <Em>12 / 8 / 4</Em> giây
      </>
    }
  >
    <Fit>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, width: '100%' }}>
        <div>
          <Label style={{ marginBottom: 6 }}>Round Robin · đếm request</Label>
          <Bars
            width={780}
            labelW={70}
            rowH={104}
            max={18}
            marks={[{ value: 8, label: 'chia đều: 8 s', tone: 'ok' }]}
            items={[
              { label: 'A', value: 18, tone: 'bad', text: '18 s' },
              { label: 'B', value: 3, tone: 'accent', text: '3 s' },
              { label: 'C', value: 3, tone: 'accent', text: '3 s' },
            ]}
          />
        </div>
        <div>
          <Label style={{ marginBottom: 6 }}>Least Connections · đếm kết nối</Label>
          <Bars
            width={780}
            labelW={70}
            rowH={104}
            max={18}
            marks={[{ value: 8, label: 'chia đều: 8 s', tone: 'ok' }]}
            items={[
              { label: 'A', value: 12, tone: 'warn', text: '12 s' },
              { label: 'B', value: 8, tone: 'accent', text: '8 s' },
              { label: 'C', value: 4, tone: 'accent', text: '4 s' },
            ]}
          />
        </div>
      </div>
    </Fit>
    <Fact tag="Vẫn chưa hoàn hảo" tone="warn" size={36} delay={1300}>
      Lúc r7 đến, A và C cùng 0 kết nối, luật hoà chọn A: A nhận hai request nặng. Least Connections chỉ biết <i>số</i> kết nối, không biết nặng hay nhẹ.
    </Fact>
  </Page_>
);

const P13: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" titleSize="sm" title={<>Hai server, bốn request: <Em>ai gánh gì</Em>?</>}>
    <QA
      q="S1, S2. Bốn request đến lúc 0, 1, 2, 3 s, thời lượng 10 s, 1 s, 10 s, 1 s. Tổng công việc mỗi server với (a) Round Robin từ S1, (b) Least Connections (hoà chọn S1; xong đúng lúc request kế đến = đã xong)?"
      a={
        <>
          (a) r1, r3 → S1: <b style={{ color: 'var(--k-bad)' }}>20 s</b>; S2: 2 s. (b) r1 → S1; r2 → S2; r3 lúc 2 s: S2 đã xong r2 → S2; r4 lúc 3 s: hoà 1–1 → S1. S1 = 10 + 1 ={' '}
          <b style={{ color: 'var(--k-ok)' }}>11 s</b>, S2 = 1 + 10 = <b style={{ color: 'var(--k-ok)' }}>11 s</b>.
        </>
      }
    />
  </Page_>
);

const P14: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao · server mới"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Server mới 0 kết nối hút <Em>cả</Em> luồng mới
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 460px', gap: 60, alignItems: 'center', flex: 1, minHeight: 0 }}>
      <Fit>
        <Diagram
          width={1100}
          height={520}
          nodes={[
            { id: 'lb', x: 150, y: 260, label: 'Load balancer', sub: '30 kết nối/s', icon: 'balancer', tone: 'accent', size: 'md' },
            { id: 's1', x: 820, y: 62, w: 420, h: 100, label: 'Server 1 · 100 kết nối', icon: 'server', size: 'sm', tone: 'dim' },
            { id: 's2', x: 820, y: 192, w: 420, h: 100, label: 'Server 2 · 100 kết nối', icon: 'server', size: 'sm', tone: 'dim' },
            { id: 's3', x: 820, y: 322, w: 420, h: 100, label: 'Server 3 · 100 kết nối', icon: 'server', size: 'sm', tone: 'dim' },
            { id: 's4', x: 820, y: 460, w: 420, h: 124, label: 'Server 4 · 0 kết nối', sub: 'mới thêm', icon: 'server', size: 'sm', tone: 'bad', breathe: true },
          ]}
          edges={[
            { from: 'lb', to: 's1', tone: 'dim', dashed: true, pulse: false },
            { from: 'lb', to: 's2', tone: 'dim', dashed: true, pulse: false },
            { from: 'lb', to: 's3', tone: 'dim', dashed: true, pulse: false },
            { from: 'lb', to: 's4', tone: 'bad', dur: 1.6 },
          ]}
        />
      </Fit>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        <Stat value={3.3} decimals={1} prefix="≈ " unit="giây" label="100 ÷ 30: tới khi server mới cũng có 100 kết nối" tone="bad" size={130} delay={600} labelW={440} />
        <Reveal delay={1000}>
          <Text style={{ fontSize: 32 }}>
            Phần công bằng <Num>30 ÷ 4 = 7,5</Num>/s. Server mới nhận gấp <b>4 lần</b>.
          </Text>
        </Reveal>
      </div>
    </div>
    <Reveal delay={1300} style={{ marginTop: 18, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="warn">giả định: kết nối sống lâu</Chip>
      <Chip tone="ok">slow start: tăng dần phần tải</Chip>
      <Chip tone="ok" keepCase>
        nginx Plus slow_start · HAProxy slowstart · ALB 30–900 s
      </Chip>
    </Reveal>
  </Page_>
);

const P15: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao · nhiều LB"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Nhiều LB, mỗi cái <Em>chỉ đếm phần mình</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 620px', gap: 56, alignItems: 'center', flex: 1, minHeight: 0 }}>
      <Fit>
        <Diagram
          width={1000}
          height={500}
          nodes={[
            { id: 'l1', x: 170, y: 130, w: 300, h: 130, label: 'LB 1', sub: 'chỉ đếm phần mình', icon: 'balancer', tone: 'accent', size: 'sm' },
            { id: 'l2', x: 170, y: 370, w: 300, h: 130, label: 'LB 2', sub: 'chỉ đếm phần mình', icon: 'balancer', tone: 'accent', size: 'sm' },
            { id: 'o1', x: 800, y: 60, w: 320, h: 96, label: 'Server cũ', icon: 'server', size: 'sm', tone: 'dim' },
            { id: 'n', x: 800, y: 250, w: 320, h: 130, label: 'Server mới', sub: '“ít kết nối nhất”', icon: 'server', size: 'sm', tone: 'bad', breathe: true },
            { id: 'o2', x: 800, y: 440, w: 320, h: 96, label: 'Server cũ', icon: 'server', size: 'sm', tone: 'dim' },
          ]}
          edges={[
            { from: 'l1', to: 'n', tone: 'bad', dur: 1.8 },
            { from: 'l2', to: 'n', tone: 'bad', dur: 1.8, delay: -0.9 },
            { from: 'l1', to: 'o1', tone: 'dim', dashed: true, pulse: false },
            { from: 'l2', to: 'o2', tone: 'dim', dashed: true, pulse: false },
          ]}
        />
      </Fit>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Fact tag="Power of two choices" tone="ok" size={36} delay={700}>
          Chọn ngẫu nhiên <b>hai</b> server, lấy cái ít kết nối hơn: rẻ, kháng “bầy đàn”.
        </Fact>
        <Fact tag="Nhưng chỉ giảm" tone="warn" size={34} delay={1000}>
          Với 4 server, server mới vẫn nằm trong cặp khoảng 50% số lần và luôn thắng: vẫn cần slow start.
        </Fact>
      </div>
    </div>
    <Reveal delay={1300} style={{ marginTop: 18 }}>
      <Chip tone="warn">suy luận từ cách hoạt động, không phải sản phẩm nào cũng vậy</Chip>
    </Reveal>
  </Page_>
);

const P16: Page = () => (
  <Page_
    eyebrow="Least Response Time · hố đen"
    glow="br"
    titleSize="sm"
    title={
      <>
        S3 trông <Em>nhanh nhất</Em> vì đang trả lỗi
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 4 }}>
      <Text style={{ fontSize: 32 }}>
        Chọn server có thời gian phản hồi gần đây thấp nhất. Giả định: LB <b>không tính lỗi</b> vào thời gian phản hồi.
      </Text>
    </Reveal>
    <Fit>
      <Bars
        labelW="auto"
        max={140}
        items={[
          { label: 'S1 · trả đúng', value: 120, tone: 'ok', text: '120 ms' },
          { label: 'S2 · trả đúng', value: 120, tone: 'ok', text: '120 ms' },
          { label: 'S3 · toàn lỗi 500', value: 5, tone: 'bad', text: '5 ms · được ưu tiên' },
        ]}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 14, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="warn">suy luận từ cách thuật toán hoạt động</Chip>
      <Chip tone="ok">outlier detection</Chip>
      <Chip tone="ok">health check</Chip>
      <Chip tone="ok">tính lỗi như chậm, làm mượt số đo</Chip>
    </Reveal>
  </Page_>
);

const P17: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" titleSize="sm" title={<>Server hỏng mà <Em>hút traffic</Em></>}>
    <QA
      q="Vì sao một server trả 500 trong 5 ms có thể hút phần lớn traffic dưới Least Response Time? Nêu hai cách giảm thiểu."
      a={
        <>
          Thuật toán chỉ thấy <b>thời gian</b>, không phân biệt thành công với lỗi: lỗi về nhanh nên thời gian trung bình thấp nhất, ít kết nối mở nhất. Giảm: (1){' '}
          <b style={{ color: 'var(--k-ok)' }}>outlier detection</b> hoặc tính lỗi như rất chậm; (2) <b style={{ color: 'var(--k-ok)' }}>health check</b> mức ứng dụng. Trọng số thấp cho S3 không đủ: đặt tay, không kịp phản ứng.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 4. theo danh tính khách */

const P18: Page = () => (
  <Page_
    eyebrow="Hình · IP Hash"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Từ 3 lên 4 server: <Em>9 trên 12</Em> giá trị hash đổi chỗ
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 32 }}>
        <Num tone="accent">server = hash(IP) mod N</Num> · cùng IP luôn ra cùng server, LB không cần nhớ gì, chạy được ở Layer 4.
      </Text>
    </Reveal>
    <Fit>
      <Scaled w={RLAB + 12 * CELL} h={4 * 96} max={1.15}>
        <RemapRow label={<span className="k-num" style={{ color: 'var(--k-muted)' }}>giá trị hash h</span>} kind="h" delay={250} />
        <RemapRow label="N = 3 · h mod 3" kind="n3" delay={450} />
        <RemapRow label="N = 4 · h mod 4" kind="n4" delay={650} />
        <RemapRow label="đổi server?" kind="chg" delay={850} />
      </Scaled>
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="bad">thêm 1 vào N server: N / (N + 1) đổi chỗ</Chip>
      <Chip tone="warn">3 → 4: 75% · 4 → 5: 80%</Chip>
      <Chip tone="accent">cách giảm: Consistent Hashing</Chip>
    </Reveal>
  </Page_>
);

const P19: Page = () => (
  <Page_
    eyebrow="IP Hash · NAT"
    glow="br"
    titleSize="sm"
    title={
      <>
        Sau NAT, 2.000 người chỉ là <Em>một IP</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1600}
        height={480}
        nodes={[
          { id: 'u', x: 160, y: 240, w: 300, h: 140, label: '2.000 nhân viên', sub: '0,5 req/s mỗi người', icon: 'users', size: 'sm' },
          { id: 'nat', x: 520, y: 240, w: 260, h: 140, label: 'NAT', sub: '1 IP công cộng', icon: 'globe', size: 'sm', tone: 'warn' },
          { id: 'lb', x: 860, y: 240, w: 260, h: 140, label: 'LB · IP Hash', icon: 'balancer', tone: 'accent', size: 'sm' },
          { id: 'a', x: 1400, y: 80, w: 330, h: 104, label: 'Server 1', sub: 'rảnh', icon: 'server', size: 'sm', tone: 'dim' },
          { id: 'b', x: 1400, y: 240, w: 330, h: 120, label: 'Server 2', sub: 'sức chứa 150–300', icon: 'server', size: 'sm', tone: 'bad', breathe: true },
          { id: 'c', x: 1400, y: 400, w: 330, h: 104, label: 'Server 3', sub: 'rảnh', icon: 'server', size: 'sm', tone: 'dim' },
        ]}
        edges={[
          { from: 'u', to: 'nat', dur: 2.4 },
          { from: 'nat', to: 'lb', tone: 'warn', dur: 2.4, delay: -0.8 },
          { from: 'lb', to: 'b', tone: 'bad', label: '1.000 req/s', dur: 1.8 },
          { from: 'lb', to: 'a', tone: 'dim', dashed: true, pulse: false },
          { from: 'lb', to: 'c', tone: 'dim', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1200} style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="warn">giả định</Chip>
      <Chip tone="bad">thêm server không giúp: IP đó vẫn hash ra một chỗ</Chip>
    </Reveal>
  </Page_>
);

const P20: Page = () => (
  <Page_
    eyebrow="Sticky session"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Sticky là <Em>lớp phủ</Em> lên thuật toán
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 32 }}>Thuật toán chọn lần đầu, rồi ghim lại: dùng khi session hoặc cache cục bộ của khách nằm trên một server.</Text>
    </Reveal>
    <Fit>
      <Compare
        maxH={560}
        left={{
          label: 'Theo IP (IP Hash)',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
              <Bullet icon="check" tone="ok" size={38}>Đơn giản, chạy ở Layer 4</Bullet>
              <Bullet icon="alert" tone="warn" size={38}>Nhiều người chung IP (NAT)</Bullet>
              <Bullet icon="alert" tone="warn" size={38}>Đổi IP khi chuyển Wi-Fi sang 4G</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Theo cookie',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
              <Bullet icon="check" tone="ok" size={38}>LB gắn cookie “bạn thuộc server 2”</Bullet>
              <Bullet icon="check" tone="ok" size={38}>Chính xác hơn IP</Bullet>
              <Bullet icon="alert" tone="warn" size={38}>Cần Layer 7; HTTPS phải giải mã TLS</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
  </Page_>
);

const P21: Page = () => (
  <Page_
    eyebrow="Hình · ghim bằng cookie"
    glow="c"
    titleSize="sm"
    title={
      <>
        Từ lần thứ hai, <Em>cookie</Em> quyết định
      </>
    }
  >
    <Fit>
      <SeqSticky />
    </Fit>
  </Page_>
);

const P22: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao · sticky"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Một server chết: <Em>2.500 người</Em> mất phiên
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
      <div>
        <Label style={{ marginBottom: 30 }}>10.000 người online · 4 server (giả định)</Label>
        <ServerRow n={4} down={1} size={150} delay={300} />
        <div style={{ display: 'flex', gap: 36, marginTop: 22 }}>
          <span className="k-num" style={{ width: 150, textAlign: 'center', fontSize: 26, color: 'var(--k-muted)' }}>2.500</span>
          <span className="k-num" style={{ width: 150, textAlign: 'center', fontSize: 26, color: 'var(--k-bad)' }}>2.500</span>
          <span className="k-num" style={{ width: 150, textAlign: 'center', fontSize: 26, color: 'var(--k-muted)' }}>2.500</span>
          <span className="k-num" style={{ width: 150, textAlign: 'center', fontSize: 26, color: 'var(--k-muted)' }}>2.500</span>
        </div>
      </div>
      <Stat value={2500} unit="người" label="bị đăng xuất hoặc mất giỏ hàng; LB chọn server mới, gắn cookie mới" tone="bad" size={150} delay={700} labelW={640} />
    </div>
    <Reveal delay={1300} style={{ marginTop: 72, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="warn">tải lệch: người “nặng” ở lại server của họ</Chip>
      <Chip tone="warn">server mới lúc cao điểm không nhận người cũ</Chip>
      <Chip tone="ok">cách gốc: đưa session ra khỏi server</Chip>
    </Reveal>
  </Page_>
);

const P23: Page = () => (
  <Page_
    fill
    eyebrow="Nếu buộc phải dùng"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Dùng sticky sao cho <Em>ít hại</Em>
      </>
    }
  >
    <Stack est={130}>
      <Row icon="database" tone="ok" titleSize={46} title="Đưa trạng thái ra ngoài trước" body="cache dùng chung, database nếu làm được; sticky chỉ là cầu nối tạm thời" delay={200} />
      <Row icon="key" tone="accent" titleSize={46} title="Ưu tiên cookie hơn IP Hash" body="nếu có L7; thời hạn cookie ngắn để việc ghim tự hết, tải cân bằng lại" delay={400} />
      <Row icon="gauge" tone="warn" titleSize={46} title="Để dư sức chứa, đo độ lệch" body="tải sẽ lệch giữa các server" delay={600} />
      <Row icon="shield" tone="accent" titleSize={46} title="Thiết kế cho việc server chết" body="đăng nhập lại mượt; dữ liệu quan trọng ở nơi bền; gỡ server bằng draining" delay={800} />
    </Stack>
  </Page_>
);

const P24: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" titleSize="sm" title={<>Xếp sáu cơ chế vào <Em>ba nhóm</Em></>}>
    <QA
      q="Xếp vào nhóm theo cấu hình / theo số đo thực tế / theo danh tính khách: Round Robin, Weighted RR, Least Connections, Least Response Time, IP Hash, Sticky theo cookie. Cơ chế nào cần LB Layer 7?"
      a={
        <>
          Cấu hình: RR, Weighted RR. Số đo: Least Connections, Least Response Time. Danh tính: IP Hash, Sticky. Cần L7: <b style={{ color: 'var(--k-ok)' }}>sticky theo cookie</b>. Least
          Response Time tuỳ cách đo (đo từng phản hồi HTTP thì cần L7). IP Hash chạy được ở L4.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 5. so sánh, chọn, hỏng */

const P25: Page = () => (
  <Page_
    fill
    eyebrow="So sánh"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Không hàng nào <Em>thắng mọi cột</Em>
      </>
    }
  >
    <Table
      compact
      head={['Cơ chế', 'Hợp với', 'Điểm yếu', 'Cần L7?']}
      widths={['24%', '30%', '36%', '10%']}
      rows={[
        ['Round Robin', 'server giống nhau, request tương tự', 'request nặng dồn; không tính sức server', 'không'],
        ['Weighted RR', 'server khác sức; canary', 'trọng số tĩnh, dễ lỗi thời', 'không'],
        ['Least Connections', 'thời lượng khác nhau, kết nối dài', 'server mới bị dồn; không biết nặng nhẹ; nhiều LB đếm riêng', 'không'],
        ['Least Response Time', 'server có độ trễ khác nhau', '“hố đen” với server lỗi nhanh; số đo nhiễu', 'tuỳ'],
        ['IP Hash', 'cần ghim đơn giản ở L4', 'đổi N xáo trộn; NAT gây lệch', 'không'],
        ['Sticky (cookie)', 'trạng thái trong bộ nhớ server', 'lệch; mất phiên khi server chết; khó giảm server', 'có'],
      ]}
    />
  </Page_>
);

const P26: Page = () => (
  <Page_
    fill
    eyebrow="Đánh đổi"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Mỗi nhóm đổi <Em>một thứ</Em> lấy một thứ
      </>
    }
  >
    <Stack est={150}>
      <Row
        icon="gear"
        tone="accent"
        titleSize={48}
        title={<>Round Robin / Weighted: <Em>đơn giản</Em>, dự đoán được</>}
        body="Không số liệu nào để sai, nhưng không phản ứng khi thực tế lệch khỏi giả định."
        delay={200}
      />
      <Row
        icon="gauge"
        tone="ok"
        titleSize={48}
        title={<>Least Connections / Response Time: <Em>thích nghi</Em></>}
        body="Tải đều hơn theo công việc thật, nhưng số đo có thể trễ, nhiễu, bị đánh lừa."
        delay={420}
      />
      <Row
        icon="key"
        tone="warn"
        titleSize={48}
        title={<>IP Hash / Sticky: <Em>gắn kết</Em></>}
        body="Đúng khi gắn kết thật sự cần; cái giá là tải lệch, mất phiên. Một khoản nợ cần trả dần."
        delay={640}
      />
    </Stack>
  </Page_>
);

const P27: Page = () => (
  <Page_
    eyebrow="Quyết định"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Hỏi theo thứ tự, <Em>dừng ở câu “có” đầu tiên</Em>
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 4 }}>
      <Text style={{ fontSize: 32 }}>
        Trước hết: <b>bắt buộc</b> gắn khách? → sticky chồng lên (cookie nếu có L7, IP Hash nếu chỉ L4), kèm kế hoạch bỏ.
      </Text>
    </Reveal>
    <Fit>
      <Table
        head={['#', 'Câu hỏi', 'Chọn']}
        widths={['6%', '60%', '34%']}
        size={32}
        rows={[
          [<Num>1</Num>, 'Server khác sức, hoặc muốn chia theo phần trăm (canary)?', <b style={{ color: 'var(--k-accent)' }}>Weighted Round Robin</b>],
          [<Num>2</Num>, 'Thời lượng request / kết nối khác nhau nhiều (báo cáo nặng, WebSocket, tải lên)?', <b style={{ color: 'var(--k-ok)' }}>Least Connections + slow start</b>],
          [<Num>3</Num>, 'Độ trễ giữa các server khác nhau rõ, và LB có cơ chế loại server lỗi?', <b style={{ color: 'var(--k-warn)' }}>Least Response Time (cẩn thận hố đen)</b>],
          [<Num>4</Num>, 'Còn lại: server giống nhau, request nhẹ và tương tự', <b>Round Robin</b>],
        ]}
      />
    </Fit>
  </Page_>
);

const P28: Page = () => (
  <Page_
    fill
    eyebrow="Hỏng thì sao"
    glow="br"
    titleSize="sm"
    title={
      <>
        Hỏng theo đúng <Em>thông tin</Em> mình dựa vào
      </>
    }
  >
    <Table
      compact
      head={['Cơ chế', 'Hỏng thế nào', 'Giảm thiểu']}
      widths={['22%', '45%', '33%']}
      rows={[
        ['Round Robin', 'request nặng dồn; server chậm vẫn nhận phần bằng nhau', 'Least Connections hoặc trọng số; health check'],
        ['Weighted RR', 'trọng số lỗi thời khi đổi máy hay máy chậm đi', 'rà soát trọng số; theo dõi mức sử dụng'],
        ['Least Connections', 'server mới bị dồn; server từ chối ngay trông “rảnh”; nhiều LB đếm riêng', 'slow start; chọn hai ngẫu nhiên; health check'],
        ['Least Response Time', '“hố đen” với server lỗi nhanh; số đo nhiễu', 'tính lỗi như chậm; outlier detection; làm mượt'],
        ['IP Hash', 'thêm 1 vào N: N / (N + 1) khách đổi chỗ; NAT gây lệch', 'Consistent Hashing; cookie thay IP'],
        ['Sticky', 'server chết mất phiên cả nhóm (2.500 người); tải lệch', 'session ra ngoài; draining; dư sức chứa'],
      ]}
    />
  </Page_>
);

const P29: Page = () => (
  <Page_
    fill
    eyebrow="Quay lại cửa hàng"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Chọn theo <Em>đặc điểm lưu lượng</Em>
      </>
    }
  >
    <Table
      compact
      head={['Lưu lượng', 'Cơ chế', 'Vì sao']}
      widths={['30%', '30%', '40%']}
      hi={2}
      rows={[
        ['API thường (10–50 ms), server 150/150/300', 'Weighted RR 1 : 1 : 2', '450 req/s: đều 75% thay vì 100/100/50%'],
        ['Xuất báo cáo (vài giây đến vài chục giây)', 'Least Connections, cụm riêng, slow start', 'thời lượng khác nhau nhiều; server mới không bị dồn'],
        ['Đăng nhập, giỏ hàng', 'Không sticky: session ra cache dùng chung', 'tránh mất phiên cả nhóm khi server chết'],
        ['Thử bản mới', 'Weighted 95 : 5 (canary)', 'chia theo phần trăm, quay lui dễ'],
      ]}
    />
    <Reveal delay={1000} style={{ marginTop: 18, width: '100%' }}>
      <Chip tone="warn">cái giá: trọng số cập nhật tay · LC cần slow start · sticky tạm là nợ</Chip>
    </Reveal>
  </Page_>
);

const P30: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" titleSize="sm" title={<>Ba kịch bản, <Em>ba lựa chọn</Em></>}>
    <QA
      q="Chọn thuật toán (sticky hay không) và một thứ chấp nhận đánh đổi: (a) API REST không trạng thái, 4 server giống hệt, request 10–30 ms; (b) chat WebSocket, kết nối hàng giờ, thỉnh thoảng thêm server; (c) web cũ giữ giỏ hàng trong bộ nhớ từng server, 3 server."
      a={
        <>
          (a) <b>Round Robin</b>, chấp nhận lệch nhỏ. (b) <b>Least Connections + slow start</b>; server mới mất một lúc mới đủ tải. (c) <b>RR hoặc LC + sticky cookie tạm thời</b>, lập kế hoạch đưa
          session ra ngoài; server chết thì khoảng <b style={{ color: 'var(--k-bad)' }}>1/3</b> người mất giỏ. Không IP Hash nếu có L7.
        </>
      }
    />
  </Page_>
);

const P31: Page = () => (
  <Page_
    fill
    eyebrow="Hiểu lầm"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Bốn hiểu lầm, <Em>ai cũng từng tin</Em>
      </>
    }
  >
    <Grid cols={2} gap={32} maxH={700}>
      <Myth variant="card" myth="Round Robin công bằng nên luôn đủ tốt" why="Dễ tin vì chia số request đều tăm tắp." truth="Đều số lượng, không đều công việc: A 18 giây, B và C 3 giây." delay={200} />
      <Myth variant="card" myth="Least Connections chọn server rảnh nhất" why="Dễ tin vì tên gọi." truth="Chọn server ít kết nối đang mở nhất; không biết nặng nhẹ; server mới bị dồn." delay={400} />
      <Myth variant="card" myth="Nhanh nhất là tốt nhất" why="Dễ tin vì “nhanh” nghe là tốt." truth="Server lỗi trả về rất nhanh và hút thêm traffic nếu lỗi không bị tính." delay={600} />
      <Myth variant="card" myth="IP Hash giải quyết được session" why="Dễ tin vì cùng IP về cùng server." truth="NAT, đổi IP, đổi số server chuyển 75–80% khách: session vẫn mất." delay={800} />
    </Grid>
  </Page_>
);

const P32: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" title={<>Mọi thuật toán là <Em>một lựa chọn về thông tin</Em></>} body="Cấu hình: rẻ, mù. Số đo: thích nghi, nhưng có thể sai. Danh tính: gắn kết, nhưng cứng và lệch." delay={200} />
    <Point n="02" title="Chia đều số request không có nghĩa là đều tải" body="Trọng số khi server khác sức, Least Connections khi thời lượng khác nhau; thông tin động cần slow start, tính lỗi như chậm." delay={420} />
    <Point n="03" title="Sticky session là khoản nợ" body="Ưu tiên đưa trạng thái ra ngoài; nếu buộc dùng, ghim bằng cookie và chuẩn bị cho mất phiên." delay={640} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.2.2 · Chọn server nào: các thuật toán cân bằng tải',
  createdAt: '2026-12-04T07:06:47.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1
  'Mở bài bằng câu hỏi trung tâm. Bài trước ta biết LB đứng ở Layer 4 hay Layer 7; bài này hỏi: có nhiều server phía sau thì mỗi request giao cho ai, dựa vào thông tin gì, và khi nào nên ghim một người dùng vào một server.',
  // 2
  'Quay lại cửa hàng online ở bài trước, số liệu giả định. Ba server: hai máy cũ chịu khoảng 150 request mỗi giây, một máy mới gấp đôi, 300. Cao điểm khuyến mãi là 450. LB chia luân phiên, bảng điều khiển báo mỗi máy đúng 150, đều tuyệt đối. Vậy mà hai máy cũ chạm 100 phần trăm CPU, p99 vọt lên, máy mới chỉ khoảng 50 phần trăm. Tổng sức chứa 600, tải chỉ 75 phần trăm. Hỏi lớp: sai ở đâu?',
  // 3
  'Câu trả lời ngắn: LB chia đều số request, còn sức chứa và độ nặng thì không đều. Ba cách đội hay nghĩ tới đầu tiên: chia đều thì lệch tải; hỏi từng server trước mỗi request thì chậm và lỗi thời; ghim theo IP thì cứng nhắc. Mỗi thuật toán sắp tới là một câu trả lời khác nhau cho câu hỏi: LB nên biết gì, rẻ đến đâu, sai thì sao.',
  // 4
  'Phép ví dụ: LB là nhân viên dẫn khách vào các quầy thu ngân. Dẫn lần lượt là luân phiên; quầy có hai thu ngân thì dẫn gấp đôi là trọng số; dẫn vào hàng ngắn nhất là ít kết nối nhất; dẫn vào quầy gần đây nhanh nhất là thời gian phản hồi; khách có thẻ thành viên về đúng quầy quen là hash và ghim.',
  // 5
  'Nhưng phép ví dụ sai ở ba chỗ. Một: khách siêu thị thấy hàng và tự đổi hàng; LB chọn một lần rồi không đổi giữa chừng. Hai: có thể có nhiều nhân viên dẫn khách, tức nhiều LB, mỗi người chỉ đếm khách do mình dẫn; hệ quả sẽ gặp ở Least Connections. Ba: LB không biết trước giỏ hàng đầy hay vơi, tức không biết request nặng hay nhẹ.',
  // 6
  'Đây là xương sống của bài. Sáu cơ chế chỉ khác nhau ở thông tin LB dùng. Theo cấu hình: thứ tự hoặc trọng số đặt tay, không đo gì. Theo số đo thực tế: số kết nối đang mở, thời gian phản hồi gần đây; thích nghi nhất nhưng thông tin vừa đắt vừa có thể sai. Theo danh tính khách: IP hoặc cookie; rẻ nhưng cứng.',
  // 7
  'Round Robin: request một cho server một, hai cho server hai, hết vòng quay lại. LB chỉ cần nhớ đến lượt ai. Với server giống nhau và request tương tự thì đủ tốt. Giờ chạy tay, giả định minh hoạ: mỗi giây đến một request, cứ ba request có một cái nặng 6 giây, còn lại 1 giây; mỗi request là một kết nối ngắn. Chu kỳ 3 trùng đúng với 3 server để dễ thấy. Mỗi server nhận đúng 3 request, đều. Nhưng A gánh 6 cộng 6 cộng 6 là 18 giây việc, B và C mỗi cái 3 giây; tổng 24, lẽ ra mỗi server 8. Từ giây 3 đến giây 9, A luôn chạy hai request cùng lúc. Khi tải thật không đều như vậy thì lệch ít hơn, nhưng cơ chế giống nhau: RR đếm request, không đo công việc.',
  // 8
  'Weighted Round Robin: vẫn lần lượt, nhưng mỗi server nhận phần tỉ lệ với trọng số. Đặt 1, 1, 2 theo sức chứa 150, 150, 300. Tổng trọng số 4, ở 450 request mỗi giây mỗi đơn vị nhận 112,5: cả ba về 75 phần trăm. Tải lên 540: Round Robin cho mỗi máy 180, hai máy cũ 120 phần trăm, trong khi tổng mới 90 phần trăm; có trọng số thì đều 90. Nhiều LB xếp lịch cho mượt, nginx dùng smooth weighted round robin. Trọng số còn dùng cho canary: bản mới trọng số 5, bản cũ 95, khoảng 5 phần trăm request thử bản mới, tính trung bình. Nhưng trọng số là con số đặt tay: máy chậm đi bất thường mà không ai cập nhật thì LB không hay biết.',
  // 9
  'Cho học viên tự tính trước khi bấm. Round Robin: 120 mỗi server, hai máy nhỏ 120 phần trăm, máy lớn 60. Có trọng số: 90, 90, 180, cả ba 90 phần trăm. Sai lầm hay gặp: nghĩ tổng 400 lớn hơn 360 là Round Robin chắc đủ.',
  // 10
  'Least Connections gửi request mới tới server đang có ít kết nối đang mở nhất. LB đếm tăng khi giao, giảm khi xong: thông tin trạng thái rẻ nhưng chính xác hơn thứ tự. Giả định ngầm: kết nối nặng thường mở lâu hơn, nên số kết nối là hình ảnh thô của việc đang dở. Đây cũng là lời giải cho cách ngây thơ số hai: LB tự đếm thay vì hỏi. Ví dụ trên hình là lúc r3 đến ở giây thứ 2: A đang có 1, B và C có 0, hoà thì chọn server đứng trước, nên B. Hai quy tắc chạy tay: hoà chọn server đứng trước; kết thúc đúng lúc request kế đến thì tính là đã xong.',
  // 11
  'Cùng chín request, giờ qua Least Connections. r1 vào A. r2, r3 vào B vì B rảnh. r4, request nặng, cũng vào B vì lúc đó A có 1, B và C 0. r5, r6 vào C. r7 đến lúc A vừa xong r1, A và C cùng 0, hoà chọn A. r8, r9 vào C. Số request 2, 3, 4: không còn đều về số lượng. Nhưng không server nào phải chạy hai request cùng lúc.',
  // 12
  'Đặt cạnh nhau: Round Robin 18, 3, 3; Least Connections 12, 8, 4. Lý tưởng là 8 mỗi server. Vẫn chưa hoàn hảo: A nhận hai request nặng vì luật hoà. Least Connections chỉ biết số kết nối, không biết kết nối nào nặng.',
  // 13
  'Cho học viên chạy tay. Round Robin: S1 nhận hai request nặng, 20 giây; S2 2 giây. Least Connections: r3 lúc 2 giây, S2 đã xong r2 nên có 0, vào S2; r4 lúc 3 giây, mỗi bên 1, hoà chọn S1. Mỗi server 11 giây. Round Robin đếm request nên gom hai request nặng về một chỗ; Least Connections nhìn thấy S1 đang bận.',
  // 14
  'Cách hỏng đặc trưng của Least Connections: server mới. Giả định ba server mỗi cái 100 kết nối đang mở, kết nối sống lâu, 30 kết nối mới mỗi giây. Thêm server thứ tư với 0 kết nối. Phần công bằng là 7,5 mỗi giây, nhưng nó nhận toàn bộ 30, gấp 4 lần, trong khoảng 3,3 giây tới khi cũng có 100. Mà server mới thì cache chưa nóng, chưa chạy ổn định. Cách giảm: slow start, tăng dần phần tải. nginx Plus có slow_start, HAProxy có slowstart, AWS ALB cho 30 đến 900 giây; thời lượng tuỳ cấu hình, và ALB không bật slow start cùng least outstanding requests. Server từ chối kết nối ngay lập tức cũng có 0 kết nối nên cũng trông rảnh, cùng kiểu bẫy.',
  // 15
  'Còn một chuyện: khi có nhiều LB, mỗi LB thường chỉ đếm kết nối do chính nó giao. Nói rõ đây là suy luận từ cách hoạt động, không phải sản phẩm nào cũng vậy. Không LB nào biết server mới đang bị LB khác dồn, nên cả hai có thể cùng dồn vào đó. Một cách giảm: power of two choices, chọn ngẫu nhiên hai server rồi lấy cái ít kết nối hơn; rẻ, kháng hiệu ứng bầy đàn, và theo nghiên cứu của Mitzenmacher thì tốt hơn hẳn chọn một ngẫu nhiên. Envoy dùng nó cho least request khi các server cùng trọng số; nginx có random two least_conn. Nhưng nó chỉ giảm: với 4 server, server mới vẫn trong cặp khoảng một nửa số lần và luôn thắng.',
  // 16
  'Least Response Time chọn server có thời gian phản hồi gần đây thấp nhất, thường kết hợp số kết nối đang mở, ví dụ least_time của nginx. Phù hợp khi server có độ trễ khác nhau. Nhưng nhanh có thể nghĩa là đang hỏng. Giả định LB không tính lỗi: S1, S2 khoẻ, 120 mili giây; S3 lỗi cấu hình, trả 500 sau 5 mili giây. Thuật toán thấy S3 nhanh nhất và rảnh nhất, gửi thêm; S3 càng nhận, khách càng gặp lỗi. Nhấn mạnh: đây là suy luận từ cách thuật toán hoạt động, không phải hành vi ghi trong tài liệu một sản phẩm cụ thể. Cách giảm: loại hoặc giảm tải server lỗi nhiều, Envoy gọi là outlier detection, AWS ALB có Automatic Target Weights; kết hợp health check ở bài sau; và một ý tưởng thiết kế là tính lỗi như phản hồi rất chậm, làm mượt số đo.',
  // 17
  'Cho học viên trả lời. Mấu chốt: thuật toán chỉ thấy thời gian, không phân biệt thành công với lỗi. Đáp án đặt trọng số thấp cho S3 không đủ, vì trọng số đặt tay không phản ứng kịp với server vừa hỏng.',
  // 18
  'IP Hash: hash địa chỉ IP rồi lấy phần dư theo số server. Cùng IP luôn ra cùng server, LB không cần nhớ gì, chạy được ở Layer 4. Công thức là mô hình đơn giản hoá; nginx ip_hash còn chỉ băm ba octet đầu của IPv4. Cái giá lộ ra khi N đổi. Đọc bảng: chỉ 0, 1, 2 giữ nguyên, 9 trong 12 cột đổi. Dùng 12 vì là bội chung nhỏ nhất của 3 và 4, nên tỉ lệ đúng với mọi giá trị hash thật. Tổng quát thêm một server vào N làm N trên N cộng 1 khách đổi chỗ: 75 phần trăm khi 3 lên 4, 80 khi 4 lên 5. Cách giảm xáo trộn là Consistent Hashing, học ở bài partitioning.',
  // 19
  'Điểm yếu thứ hai là NAT. Giả định một công ty khách hàng 2.000 nhân viên dùng chung một IP công cộng, mỗi người 0,5 request mỗi giây, tức khoảng 1.000 request mỗi giây từ một IP. Với IP Hash, tất cả vào một server chỉ chịu 150 đến 300, các server khác rảnh. Thêm server cũng không giúp.',
  // 20
  'Sticky không phải thuật toán ngang hàng mà là lớp phủ: thuật toán chọn lần đầu, sticky ghim lại. Ta muốn vậy khi session, tức dữ liệu gắn với người dùng qua nhiều request như đăng nhập và giỏ hàng, nằm trong bộ nhớ server, hoặc server giữ cache cục bộ. Hai cách cài: theo IP, đơn giản nhưng chịu NAT và đổi IP; theo cookie, chính xác hơn nhưng cần Layer 7, với HTTPS phải giải mã TLS như bài trước.',
  // 21
  'Đọc sơ đồ từ trên xuống. Request đầu chưa có cookie: thuật toán chọn Server 2, LB chuyển tiếp, phản hồi về kèm Set-Cookie srv bằng 2. Các lần sau khách gửi kèm cookie, LB đọc cookie, bỏ qua thuật toán, gửi thẳng Server 2. Nếu Server 2 đã chết, LB chọn lại bằng thuật toán và gắn cookie mới, người dùng mất phiên trên server cũ.',
  // 22
  'Tính cái giá, số giả định: 10.000 người online, 4 server, mỗi server giữ khoảng 2.500 phiên. Một server chết thì 2.500 người mất phiên cùng lúc, bị đăng xuất hoặc mất giỏ hàng. Tải cũng lệch: người nặng ở lại server của họ, server mới thêm lúc cao điểm không nhận người cũ. Cách gốc đã thấy ở bài scaling the app: đưa session ra khỏi server. Twelve-Factor App còn coi sticky là điều không nên dựa vào; bài này thực dụng hơn: biết khi nào buộc phải dùng và dùng sao cho ít hại.',
  // 23
  'Bốn điều nếu vẫn phải dùng sticky. Đưa trạng thái ra ngoài trước nếu được. Ưu tiên cookie, thời hạn ngắn. Để dư sức chứa và đo độ lệch. Thiết kế cho việc server chết: đăng nhập lại mượt, dữ liệu quan trọng ở nơi bền khi có thể, chưa sửa được thì chấp nhận mất và báo rõ; gỡ server thì dùng draining, bài sau.',
  // 24
  'Cho học viên xếp nhóm. Chú ý câu hỏi phụ: chỉ sticky theo cookie chắc chắn cần Layer 7. Least Response Time tuỳ cách đo. IP Hash chạy được ở Layer 4.',
  // 25
  'Bảng so sánh tổng. Đọc theo cột điểm yếu: mỗi điểm yếu gắn với đúng thông tin cơ chế dựa vào. Không hàng nào thắng mọi cột: thông tin càng đúng và sát thực tế thì càng đắt và càng có thể sai theo kiểu riêng.',
  // 26
  'Ba đánh đổi. Round Robin và Weighted đổi khả năng thích nghi lấy đơn giản và dự đoán được. Least Connections và Least Response Time đổi đơn giản lấy thích nghi, phụ thuộc số đo có thể trễ, nhiễu, bị đánh lừa. IP Hash và sticky đổi tự do cân bằng lấy gắn kết, đúng khi gắn kết thật sự cần, nhưng nên coi là khoản nợ cần trả dần bằng cách đưa trạng thái ra ngoài.',
  // 27
  'Hai việc độc lập. Trước hết: có bắt buộc gắn khách với server không? Nếu có thì sticky chồng lên thuật toán, kèm kế hoạch bỏ. Rồi chọn thuật toán theo thứ tự, dừng ở câu đầu tiên trả lời có. Least Connections kèm slow start nếu LB hỗ trợ; một số tài liệu khuyến nghị nó cho phiên dài hơn là request HTTP rất ngắn. Least Response Time thì cẩn thận hố đen. Dù chọn gì, thuật toán chỉ chọn trong số server đang khoẻ. Đây là công cụ chọn, không phải luật.',
  // 28
  'Mỗi cơ chế hỏng theo đúng kiểu thông tin nó dựa vào. Thứ tự thì mù với request nặng; trọng số thì lỗi thời; số kết nối thì bị đánh lừa bởi server mới và server từ chối ngay; thời gian phản hồi thì bị đánh lừa bởi server lỗi nhanh; IP thì xáo trộn khi đổi N và lệch vì NAT; sticky thì mất phiên cả nhóm, 2.500 người trong ví dụ.',
  // 29
  'Quay lại cửa hàng, giả định có LB Layer 7 định tuyến theo đường dẫn như bài trước. API thường trên ba server khác sức: Weighted 1, 1, 2, ở 450 request mỗi giây được đều 75 phần trăm. Xuất báo cáo: Least Connections trên cụm riêng, có slow start. Đăng nhập và giỏ hàng: không sticky, session ra cache dùng chung. Thử bản mới: Weighted 95 và 5. Cái giá: trọng số cập nhật tay, Least Connections cần slow start, sticky tạm thời là nợ.',
  // 30
  'Ba kịch bản, cho học viên chọn trước. a: Round Robin, server giống nhau, request ngắn; Least Connections cũng dùng được nhưng ít lợi hơn. b: Least Connections cộng slow start, kết nối dài nên số kết nối phản ánh tải; chấp nhận server mới mất một lúc vì kết nối cũ không tự chuyển sang. c: sticky cookie tạm thời và kế hoạch đưa session ra ngoài; chấp nhận khi một server chết khoảng một phần ba người dùng mất giỏ. Không chọn IP Hash nếu có L7 vì đổi IP và NAT.',
  // 31
  'Bốn hiểu lầm, mỗi cái đều có lý do để người ta tin. Hỏi học viên cái nào họ từng tin.',
  // 32
  'Ba ý chốt. Mọi thuật toán là một lựa chọn về thông tin. Chia đều số request không có nghĩa là đều tải. Sticky session là khoản nợ. Bài sau: health check và draining, để LB chỉ chọn trong số server đang khoẻ.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P30,
  P31, P32,
] satisfies Page[];
