// lesson: hld/scale-and-performance/load-balancing/lb-reliability
// code: HLD 3.2.3
// source: content/10-hld/03-scale-and-performance/02-load-balancing/03-lb-reliability/content.md
// content-sha: 39ad1d995148
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng từ content.md; số giả định ghi "giả định".
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Bullet,
  Chip,
  Compare,
  Diagram,
  Em,
  FONT,
  Fact,
  Fit,
  Glass,
  Grid,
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
  SceneRacks,
  Stack,
  Stat,
  Table,
  Text,
  cv,
  defineStage,
  kitCoverTransition,
  kitTransition,
  toneColor,
  useFitScale,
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

const FOOT = { code: 'HLD 3.2.3', module: 'Load Balancing' };
const QUESTION = 'Làm sao để tầng cân bằng tải không trở thành điểm lỗi đơn — khi một server hỏng, khi chính load balancer hỏng, và khi cả một vùng hỏng?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ hình tự vẽ riêng của deck */

const mono = { fontFamily: FONT.mono, fontWeight: 500 } as const;
const fade = (d: number) => ({ className: 'k-in', style: cv({ '--d': `${d}ms`, '--fy': '0px' }) });

/** Mũi tên dọc trong SVG (thân + đầu). */
const VArrow = ({ x, y1, y2, color, dashed }: { x: number; y1: number; y2: number; color: string; dashed?: boolean }) => {
  const s = Math.sign(y2 - y1) || 1;
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth={3} strokeDasharray={dashed ? '6 8' : undefined} strokeLinecap="round" opacity={0.85} />
      <path d={`M${x - 10} ${y2 - s * 15} L${x} ${y2} L${x + 10} ${y2 - s * 15}`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/**
 * fig-probe: dòng thời gian thăm dò. Trục 0–20 s; LB thăm dò lúc 0 (thành công), 5, 10, 15 (hụt, chờ hết timeout 2 s);
 * lúc 17 s đánh dấu unhealthy.
 */
function ProbeTimeline() {
  const W = 1640;
  const H = 520;
  const sc = useFitScale(W, H, 1.15);
  const x = (t: number) => 230 + t * 64;
  const LB = 130;
  const SV = 330;
  const AX = 430;
  const fail = (t: number, n: number, d: number) => (
    <g {...fade(d)}>
      <VArrow x={x(t)} y1={LB + 26} y2={SV - 26} color={K.accent} />
      <rect x={x(t)} y={LB - 13} width={x(t + 2) - x(t)} height={26} rx={6} fill={K.warn} opacity={0.32} />
      <text x={x(t + 1)} y={LB - 34} textAnchor="middle" fill={K.warn} style={{ ...mono, fontSize: 26 }}>
        ✕ hụt {n}/3
      </text>
    </g>
  );
  return (
    <svg width={W * sc} height={H * sc} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
      <g {...fade(0)}>
        <text x={0} y={LB + 10} fill={K.text} style={{ fontFamily: FONT.body, fontSize: 32, fontWeight: 500 }}>
          LB
        </text>
        <text x={0} y={SV + 10} fill={K.text} style={{ fontFamily: FONT.body, fontSize: 32, fontWeight: 500 }}>
          Server 2
        </text>
        <line x1={x(0) - 30} y1={LB} x2={x(20)} y2={LB} stroke={K.line} strokeWidth={2} />
        <line x1={x(0) - 30} y1={AX} x2={x(20)} y2={AX} stroke="rgba(255,255,255,.22)" strokeWidth={2} />
        {[0, 5, 10, 15, 20].map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={AX} x2={x(t)} y2={AX + 12} stroke="rgba(255,255,255,.35)" strokeWidth={2} />
            <text x={x(t)} y={AX + 46} textAnchor="middle" fill={K.muted} style={{ ...mono, fontSize: 26 }}>
              {t} s
            </text>
          </g>
        ))}
      </g>
      {/* trạng thái server: khoẻ rồi treo */}
      <g {...fade(200)}>
        <rect x={x(0) - 30} y={SV - 22} width={x(0.7) - x(0) + 30} height={44} rx={8} fill={K.ok} opacity={0.3} />
        <rect x={x(0.7)} y={SV - 22} width={x(20) - x(0.7)} height={44} rx={8} fill="rgba(255,122,122,.12)" stroke="rgba(255,122,122,.5)" strokeWidth={1.5} />
        <text x={x(7.4)} y={SV + 9} textAnchor="middle" fill={K.bad} style={{ fontFamily: FONT.body, fontSize: 27 }}>
          treo: vẫn nhận kết nối, không trả lời
        </text>
      </g>
      {/* lần thăm dò thành công lúc 0 s */}
      <g {...fade(450)}>
        <VArrow x={x(0) - 8} y1={LB + 26} y2={SV - 26} color={K.ok} />
        <VArrow x={x(0) + 10} y1={SV - 26} y2={LB + 26} color={K.ok} dashed />
        <text x={x(0)} y={LB - 34} textAnchor="middle" fill={K.ok} style={{ ...mono, fontSize: 26 }}>
          ✓ đạt
        </text>
      </g>
      {fail(5, 1, 800)}
      {fail(10, 2, 1100)}
      {fail(15, 3, 1400)}
      {/* chú thích chu kỳ / timeout dưới trục */}
      <g {...fade(1600)}>
        <path d={`M${x(5)} ${AX + 70} v10 H${x(10)} v-10`} fill="none" stroke={K.muted} strokeWidth={2} />
        <text x={x(7.5)} y={AX + 112} textAnchor="middle" fill={K.soft} style={{ ...mono, fontSize: 24 }}>
          chu kỳ 5 s
        </text>
        <path d={`M${x(15)} ${AX + 70} v10 H${x(17)} v-10`} fill="none" stroke={K.warn} strokeWidth={2} />
        <text x={x(16)} y={AX + 112} textAnchor="middle" fill={K.warn} style={{ ...mono, fontSize: 24 }}>
          timeout 2 s
        </text>
      </g>
      {/* lúc 17 s: unhealthy */}
      <g {...fade(1900)}>
        <line x1={x(17)} y1={34} x2={x(17)} y2={AX + 12} stroke={K.bad} strokeWidth={3} strokeDasharray="8 8" />
        <text x={x(17) + 18} y={LB + 62} fill={K.bad} style={{ ...mono, fontSize: 30 }}>
          17 s
        </text>
        <text x={x(17) + 18} y={LB + 100} fill={K.soft} style={{ fontFamily: FONT.body, fontSize: 27 }}>
          unhealthy,
        </text>
        <text x={x(17) + 18} y={LB + 134} fill={K.soft} style={{ fontFamily: FONT.body, fontSize: 27 }}>
          ngừng gửi
        </text>
      </g>
    </svg>
  );
}

type Actor = { id: string; x: number; label: string; tone?: Tone };
type Msg = { from: string; to: string; label: string; tone?: Tone; dashed?: boolean } | { note: string; over: string; tone?: Tone };

/** Sơ đồ tuần tự gọn (fig-dns-flow): đầu cột + đường đời + mũi tên ngang có nhãn, hoặc ghi chú trên một cột. */
function Seq({ actors, msgs, width = 1560, rowH = 72 }: { actors: Actor[]; msgs: Msg[]; width?: number; rowH?: number }) {
  const top = 112;
  const H = top + 40 + msgs.length * rowH;
  const sc = useFitScale(width, H, 1.2);
  const ax = Object.fromEntries(actors.map((a) => [a.id, a]));
  return (
    <svg width={width * sc} height={H * sc} viewBox={`0 0 ${width} ${H}`} style={{ overflow: 'visible' }}>
      {actors.map((a, i) => {
        const c = toneColor(a.tone ?? 'plain');
        return (
          <g key={a.id} {...fade(i * 90)}>
            <line x1={a.x} y1={top} x2={a.x} y2={H - 6} stroke="rgba(255,255,255,.18)" strokeWidth={2} strokeDasharray="4 10" />
            <rect x={a.x - 185} y={8} width={370} height={top - 26} rx={22} fill="rgba(255,255,255,.05)" stroke={a.tone ? `${c}88` : 'rgba(255,255,255,.16)'} strokeWidth={1.5} />
            <text x={a.x} y={8 + (top - 26) / 2 + 12} textAnchor="middle" fill={c} style={{ fontFamily: FONT.body, fontSize: 31, fontWeight: 500 }}>
              {a.label}
            </text>
          </g>
        );
      })}
      {msgs.map((m, i) => {
        const y = top + 40 + i * rowH + rowH / 2;
        const d = 500 + i * 320;
        if ('note' in m) {
          const a = ax[m.over];
          const c = toneColor(m.tone ?? 'accent');
          return (
            <g key={i} {...fade(d)}>
              <rect x={a.x - 240} y={y - 28} width={480} height={56} rx={12} fill={`${c}1f`} stroke={`${c}77`} strokeWidth={1.5} />
              <text x={a.x} y={y + 10} textAnchor="middle" fill={K.text} style={{ fontFamily: FONT.body, fontSize: 28 }}>
                {m.note}
              </text>
            </g>
          );
        }
        const a = ax[m.from];
        const b = ax[m.to];
        const c = toneColor(m.tone ?? 'accent');
        const s = Math.sign(b.x - a.x) || 1;
        const x1 = a.x + s * 8;
        const x2 = b.x - s * 8;
        return (
          <g key={i} {...fade(d)}>
            <line x1={x1} y1={y + 8} x2={x2} y2={y + 8} stroke={c} strokeWidth={3} strokeDasharray={m.dashed ? '8 9' : undefined} opacity={0.85} strokeLinecap="round" />
            <path d={`M${x2 - s * 16} ${y - 2} L${x2} ${y + 8} L${x2 - s * 16} ${y + 18}`} fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <text
              x={(x1 + x2) / 2}
              y={y - 12}
              textAnchor="middle"
              fill={K.soft}
              style={{ ...mono, fontSize: 27, paintOrder: 'stroke', stroke: 'rgba(7,8,11,.94)', strokeWidth: 12, strokeLinejoin: 'round' }}
            >
              {m.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Hàng chip dưới hình. */
const Chips = ({ children, delay = 1100 }: { children: ReactNode; delay?: number }) => (
  <Reveal delay={delay} style={{ marginTop: 22, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
    {children}
  </Reveal>
);

/** Toạ độ dùng chung cho hai hình HA (fig-ha-ap, fig-ha-aa): cùng bố cục để so sánh bằng mắt. */
const HA = { W: 1520, H: 540, k: 130, mid: 460, lb: 960, sv: 1390, top: 135, bot: 405, scale: 1.08 };

/* ------------------------------------------------------------------ 1. mở đầu */

const P1: Page = () => (
  <Page_.Cover
    index="3.2.3"
    kicker="Load Balancing · Bài 03"
    title={
      <>
        Cân bằng tải <Em>không gục</Em> khi một thứ hỏng
      </>
    }
    question={QUESTION}
    scene={<SceneRacks width={1100} />}
  />
);
P1.transition = kitCoverTransition;

const P2: Page = () => (
  <Page_
    fill
    eyebrow="Tình huống · giả định"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Một tuần khuyến mãi, <Em>ba sự cố</Em>
      </>
    }
  >
    <Reveal delay={100} style={{ marginBottom: 30, alignSelf: 'flex-start' }}>
      <Chip raw tone="accent">
        cửa hàng online: 3 server sau một LB, ≈ 900 req/s
      </Chip>
    </Reveal>
    <Grid cols={3} gap={32} maxH={520}>
      <IconCard icon="server" tone="bad" title="Thứ Ba 20:03: server treo" body="LB vẫn gửi 1/3 tải (300 req/s); mỗi request chờ 30 s rồi lỗi. On-call biết sau 12 phút." delay={250} />
      <IconCard icon="gear" tone="warn" title="Thứ Năm: triển khai" body="Khởi động lại từng server; khách đang thanh toán bị đứt giữa chừng." delay={500} />
      <IconCard icon="balancer" tone="bad" title="Chủ nhật: LB khởi động lại" body="LB là một máy duy nhất: cả site sập 4 phút dù 3 server vẫn khoẻ." delay={750} />
    </Grid>
    <Reveal delay={1200} style={{ marginTop: 30, alignSelf: 'flex-start' }}>
      <Lede style={{ maxWidth: 1680 }}>
        Ba tầng khác nhau: <b>server</b>, <b>cách rút server</b>, <b>chính LB</b>. Không tầng nào tự xử lý.
      </Lede>
    </Reveal>
  </Page_>
);

const P3: Page = () => (
  <Page_
    eyebrow="Vấn đề"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Ba cách đầu tiên, <Em>ba kiểu hỏng</Em>
      </>
    }
  >
    <Fit>
      <Stack est={130}>
        <Row icon="user" tone="bad" titleSize={48} title="Chờ khách báo, gỡ bằng tay" body={<>12 phút × 300 req/s = <b>216.000</b> request lỗi: phát hiện chậm</>} delay={200} />
        <Row icon="copy" tone="warn" titleSize={48} title="Để client tự thử lại" body="vẫn 1/3 lần trúng server chết, thêm 30 s chờ và thêm tải: che lỗi" delay={420} />
        <Row icon="balancer" tone="warn" titleSize={48} title="Thêm LB thứ hai cạnh LB cũ" body="khách chỉ biết một địa chỉ: ai chọn LB nào? Câu hỏi chỉ bị đẩy lên một tầng" delay={640} />
      </Stack>
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 18, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      <Chip tone="ok">phát hiện tự động</Chip>
      <Chip tone="ok">rút server không cắt khách</Chip>
      <Chip tone="ok">LB không là điểm lỗi đơn</Chip>
      <Chip tone="ok">chuyển vùng khi vùng hỏng</Chip>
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
        LB như <Em>tổng đài taxi</Em>, sai ở ba chỗ
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 700px', gap: 64, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Bullet icon="phone" tone="accent" size={36} delay={200}>
          Gọi hỏi từng xe “còn chạy không?” → <b style={{ color: 'var(--k-text)' }}>health check</b>
        </Bullet>
        <Bullet icon="clock" tone="accent" size={36} delay={400}>
          Xe đi bảo dưỡng: ngừng giao chuyến mới, chở nốt khách → <b style={{ color: 'var(--k-text)' }}>draining</b>
        </Bullet>
        <Bullet icon="users" tone="accent" size={36} delay={600}>
          Một nhân viên trực ốm là hãng đứng, nên cần hai người → <b style={{ color: 'var(--k-text)' }}>HA</b>
        </Bullet>
        <Bullet icon="globe" tone="accent" size={36} delay={800}>
          Điều phối cấp vùng khi một thành phố mất điện → <b style={{ color: 'var(--k-text)' }}>global</b>
        </Bullet>
      </div>
      <Glass tone="warn" delay={1100} style={{ padding: '36px 42px' }}>
        <Label style={{ color: 'var(--k-warn)', fontSize: 24 }}>Chỗ phép ví dụ sai</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 22, fontSize: 32, lineHeight: 1.38, color: 'var(--k-soft)' }}>
          <div>
            <b style={{ color: 'var(--k-text)' }}>(a)</b> Tài xế tự báo hỏng; server treo thì <b style={{ color: 'var(--k-text)' }}>im lặng</b>.
          </div>
          <div>
            <b style={{ color: 'var(--k-text)' }}>(b)</b> Hai tổng đài mất liên lạc có thể cùng giao một chuyến: <b style={{ color: 'var(--k-text)' }}>split-brain</b>.
          </div>
          <div>
            <b style={{ color: 'var(--k-text)' }}>(c)</b> Vùng kia chưa chắc có <b style={{ color: 'var(--k-text)' }}>dữ liệu</b> của vùng này.
          </div>
        </div>
      </Glass>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 2. tầng 1: health check */

const P5: Page = () => (
  <Page_
    eyebrow="Tầng 1 · Server hỏng"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Health check: LB <Em>tự hỏi</Em> server còn sống không
      </>
    }
  >
    <Reveal delay={100} style={{ display: 'grid', gridTemplateColumns: 'auto auto', justifyContent: 'start', gap: '14px 18px', marginBottom: 30 }}>
      <Chip raw tone="accent">interval: chu kỳ giữa hai lần kiểm</Chip>
      <Chip raw tone="accent">timeout: chờ tối đa mỗi lần</Chip>
      <Chip raw tone="warn">unhealthy threshold: số lần hụt liên tiếp để gỡ</Chip>
      <Chip raw tone="ok">healthy threshold: số lần đạt liên tiếp để nhận lại</Chip>
    </Reveal>
    <Fit>
      <Compare
        maxH={500}
        icon="plus"
        left={{
          label: 'Chủ động (active)',
          tone: 'accent',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <Bullet icon="arrow" tone="accent" size={34}>
                LB tự gửi thăm dò định kỳ, vd <Num>GET /healthz</Num> mỗi 5 s
              </Bullet>
              <Bullet icon="cross" tone="bad" size={34}>
                Thất bại: hết timeout, hoặc mã trả về không phải thành công
              </Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Thụ động (passive)',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <Bullet icon="check" tone="ok" size={34}>
                Quan sát request thật; lỗi liên tiếp thì tạm loại. Không tốn thăm dò
              </Bullet>
              <Bullet icon="alert" tone="warn" size={34}>
                Khách thật chịu lỗi đầu tiên; server không có traffic thì không bị phát hiện
              </Bullet>
            </div>
          ),
        }}
      />
    </Fit>
  </Page_>
);

const P6: Page = () => (
  <Page_
    eyebrow="Hình · thăm dò"
    glow="c"
    titleSize="sm"
    title={
      <>
        Server treo bị gỡ sau <Em>ba lần</Em> thăm dò hụt
      </>
    }
  >
    <Fit>
      <ProbeTimeline />
    </Fit>
    <Chips delay={2100}>
      <Chip raw tone="warn">
        phát hiện tối đa ≈ chu kỳ × ngưỡng + timeout
      </Chip>
    </Chips>
  </Page_>
);

const P7: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay · giả định"
    glow="tl"
    titleSize="sm"
    title={
      <>
        17 giây thay vì 12 phút: <Em>hơn 40 lần</Em> ít lỗi
      </>
    }
  >
    <Reveal delay={100}>
      <div className="k-serif" style={{ fontSize: 56, lineHeight: 1.2 }}>
        <Num>5 × 3 + 2 = </Num>
        <span style={{ color: 'var(--k-ok)' }}>
          <Num>17 s</Num>
        </span>
        <span style={{ fontSize: 34, color: 'var(--k-muted)', fontFamily: 'var(--k-body)', marginLeft: 28 }}>chu kỳ 5 s · ngưỡng 3 · timeout 2 s</span>
      </div>
    </Reveal>
    <Fit>
      <Bars
        labelW="auto"
        max={216000}
        items={[
          { label: 'Gỡ bằng tay · 720 s × 300 req/s', value: 216000, tone: 'bad', text: '216.000' },
          { label: 'Health check · 17 s × 300 req/s', value: 5100, tone: 'ok', text: '5.100' },
        ]}
      />
    </Fit>
    <Chips delay={1300}>
      <Chip raw tone="ok">
        nhận lại: healthy threshold 5 → 5 × 5 = 25 s thăm dò thành công
      </Chip>
      <Chip raw tone="warn">
        nhận lại chậm hơn gỡ ra, để tránh flapping
      </Chip>
    </Chips>
  </Page_>
);

const P8: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" titleSize="sm" title={<>Chu kỳ 10 s, ngưỡng 2: <Em>bao nhiêu</Em> lỗi?</>}>
    <QA
      q="Chu kỳ 10 s, timeout 3 s, unhealthy threshold 2; 4 server, 800 req/s chia đều. (a) Phát hiện tối đa bao lâu? (b) Một server treo gây bao nhiêu request lỗi? (c) Giảm chu kỳ xuống 5 s thì đổi lại gì?"
      a={
        <>
          (a) <Num>10 × 2 + 3 =</Num> <b style={{ color: 'var(--k-ok)' }}>23 s</b>. (b) Mỗi server <Num>800 / 4 = 200</Num> req/s → <Num>200 × 23 =</Num>{' '}
          <b style={{ color: 'var(--k-ok)' }}>4.600</b> lỗi. (c) <Num>5 × 2 + 3 = 13</Num> s, tức 2.600 lỗi; đổi lại tải thăm dò gấp đôi và dễ <b>gỡ nhầm</b> server chỉ chậm
          thoáng qua.
        </>
      }
    />
  </Page_>
);

const P9: Page = () => (
  <Page_
    eyebrow="Độ sâu health check"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Kiểm <Em>cái gì</Em> quan trọng như kiểm bao lần
      </>
    }
  >
    <Fit>
      <Table
        head={['Mức', 'Kiểm tra gì', 'Bắt được', 'Bỏ sót / rủi ro']}
        widths={['15%', '29%', '19%', '37%']}
        size={32}
        hi={2}
        rows={[
          ['TCP', 'cổng có mở được không', 'tiến trình đã chết', 'server treo vẫn mở được cổng tới khi accept queue đầy (suy luận)'],
          ['HTTP nông', 'GET /healthz: tiến trình sống, chạy được', 'treo, lỗi nội bộ', 'database hỏng mà tiến trình vẫn sống'],
          ['HTTP sâu', 'thêm database, cache, dịch vụ phụ thuộc', 'phụ thuộc hỏng', <span key="r">phụ thuộc chung chậm: <b style={{ color: 'var(--k-bad)' }}>mọi</b> server fail cùng lúc</span>],
        ]}
      />
    </Fit>
  </Page_>
);

const P10: Page = () => (
  <Page_
    eyebrow="Ví dụ · giả định"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Database chậm, health check sâu gỡ <Em>cả cụm</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1150px 1fr', gap: 40, alignItems: 'center' }}>
      <Diagram
        width={1150}
        height={520}
        nodes={[
          { id: 'lb', x: 120, y: 260, w: 220, h: 150, label: 'LB', sub: 'không fail-open', icon: 'balancer', tone: 'accent', size: 'sm' },
          { id: 's1', x: 540, y: 90, w: 270, h: 120, label: 'Server 1', sub: '/healthz fail', icon: 'server', tone: 'bad', size: 'sm' },
          { id: 's2', x: 540, y: 260, w: 270, h: 120, label: 'Server 2 … 9', sub: '/healthz fail', icon: 'server', tone: 'bad', size: 'sm' },
          { id: 's3', x: 540, y: 430, w: 270, h: 120, label: 'Server 10', sub: '/healthz fail', icon: 'server', tone: 'bad', size: 'sm' },
          { id: 'db', x: 990, y: 260, w: 280, h: 170, label: 'Database', sub: '5 s mỗi truy vấn', icon: 'database', tone: 'bad', size: 'sm' },
        ]}
        edges={[
          { from: 'lb', to: 's1', tone: 'bad', dashed: true, pulse: false },
          { from: 'lb', to: 's2', tone: 'bad', dashed: true, pulse: false, label: 'gỡ' },
          { from: 'lb', to: 's3', tone: 'bad', dashed: true, pulse: false },
          { from: 's1', to: 'db', tone: 'warn', dur: 3.2 },
          { from: 's2', to: 'db', tone: 'warn', dur: 3.2, delay: -1.1 },
          { from: 's3', to: 'db', tone: 'warn', dur: 3.2, delay: -2.2 },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <Stat value={100} unit="%" label="request lỗi, sau khoảng 17 s" tone="bad" size={150} delay={600} labelW={460} />
        <Reveal delay={1200}>
          <Text style={{ fontSize: 34 }}>
            <b>10/10 server unhealthy</b>: sự cố một phần thành sự cố toàn phần. Database hồi phục thì 10 server cùng quay lại sau 25 s, dồn tải vào nó.
          </Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

const P11: Page = () => (
  <Page_
    eyebrow="Giảm lỗi dây chuyền"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Nông để gỡ, <Em>fail-open</Em> khi cạn
      </>
    }
  >
    <Fit>
      <Stack est={150}>
        <Row
          icon="layers"
          tone="ok"
          titleSize={46}
          title="Health check nông để quyết định gỡ"
          body="kiểm tra phụ thuộc chỉ để cảnh báo, hoặc ở một điểm cuối riêng"
          delay={200}
        />
        <Row
          icon="shield"
          tone="accent"
          titleSize={46}
          title="Fail-open khi tỉ lệ server khoẻ dưới ngưỡng"
          body="gửi tới tất cả server, kể cả server chết thật. Envoy: panic threshold mặc định 50%; AWS ALB: chỉ khi không còn target khoẻ"
          delay={420}
        />
        <Row
          icon="clock"
          tone="warn"
          titleSize={46}
          title="Gỡ nhanh, nhận lại chậm: chống flapping"
          body="không chống gỡ cả cụm. ALB: gỡ sau 2, nhận sau 5; HAProxy ngược lại: nhận sau 2, gỡ sau 3. Hãy tự đặt"
          delay={640}
        />
      </Stack>
    </Fit>
  </Page_>
);

const P12: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" titleSize="sm" title={<>8 server cùng hỏi <Em>một database</Em></>}>
    <QA
      q="/healthz của 8 server đều kiểm tra database. Database quá tải, mỗi truy vấn mất 5 s, trong khi timeout health check là 2 s. Chuyện gì xảy ra với LB? Nêu hai cách giảm."
      a={
        <>
          LB gỡ cả 8 server: <b style={{ color: 'var(--k-bad)' }}>100% lỗi</b>, dù server vẫn sống và phục vụ được phần không cần database; database hồi phục còn bị dồn tải. Giảm: (1){' '}
          <b style={{ color: 'var(--k-ok)' }}>health check nông</b> để gỡ, kiểm tra phụ thuộc tách riêng; (2) <b style={{ color: 'var(--k-ok)' }}>fail-open</b> khi tỉ lệ khoẻ dưới ngưỡng.
          Ngưỡng bất đối xứng chỉ chống flapping, không sửa lỗi này.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 3. rút server: draining */

const P13: Page = () => (
  <Page_
    eyebrow="Rút server có chủ ý"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Gỡ khỏi LB <Em>trước</Em>, tắt <Em>sau</Em>
      </>
    }
  >
    <Reveal delay={100} style={{ marginBottom: 10 }}>
      <Text>
        <b>Connection draining</b>: ngừng gửi request <b>mới</b>, để request đang dở chạy xong (trong một thời hạn) rồi mới tắt.
      </Text>
    </Reveal>
    <Fit>
      <Diagram
        width={1500}
        height={250}
        nodes={[
          { id: 'a', x: 165, y: 125, w: 310, h: 210, label: 'Đánh dấu draining', sub: 'ngừng request mới', icon: 'minus', tone: 'accent', size: 'md' },
          { id: 'b', x: 555, y: 125, w: 310, h: 210, label: 'Chờ request dở', sub: 'tối đa drain timeout', icon: 'timer', size: 'md' },
          { id: 'c', x: 945, y: 125, w: 310, h: 210, label: 'Tắt, triển khai', sub: 'khi về 0 / hết hạn', icon: 'gear', size: 'md' },
          { id: 'd', x: 1335, y: 125, w: 310, h: 210, label: 'Nhận lại', sub: 'health check đủ ngưỡng', icon: 'check', tone: 'ok', size: 'md' },
        ]}
        edges={[
          { from: 'a', to: 'b', dur: 3 },
          { from: 'b', to: 'c', dur: 3, delay: -1 },
          { from: 'c', to: 'd', tone: 'ok', dur: 3, delay: -2 },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip raw tone="bad">
        tắt trước: LB còn gửi tới server đã chết cho tới khi health check kịp phát hiện
      </Chip>
    </Chips>
  </Page_>
);

const P14: Page = () => (
  <Page_
    eyebrow="Ví dụ · giả định"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Draining: gần 0 lỗi, trả bằng <Em>thời gian</Em>
      </>
    }
  >
    <Reveal delay={100} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 34 }}>
        10 server, mỗi server 100 req/s, mỗi request 0,2 s → <Num>100 × 0,2 = 20</Num> request đang dở trên một server.
      </Text>
    </Reveal>
    <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 600px', gap: 56, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <Bars
          width={1020}
          labelW={300}
          rowH={120}
          max={17200}
          items={[
            { label: 'Tắt thẳng', value: 17200, tone: 'bad', text: '≈ 17.200' },
            { label: 'Draining 30 s', value: 0, tone: 'ok', text: '≈ 0' },
          ]}
        />
        <Reveal delay={900}>
          <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>
            Mỗi lần tắt thẳng: 20 bị cắt + <Num>100 × 17 = 1.700</Num> gửi tới server đã tắt ≈ <b>1.720</b>; cả đợt 10 server.
          </Text>
        </Reveal>
      </div>
      <Glass tone="warn" delay={1100} style={{ padding: '36px 40px' }}>
        <Label style={{ color: 'var(--k-warn)', fontSize: 24 }}>Cái giá</Label>
        <div style={{ marginTop: 18 }}>
          <Stat value={19} prefix="≈ " unit="phút" label={<>10 × (30 + 60 + 25) = <span style={{ whiteSpace: 'nowrap' }}>1.150 s</span></>} size={120} delay={1300} labelW={520} />
        </div>
        <div style={{ marginTop: 10, fontSize: 28, color: 'var(--k-muted)', lineHeight: 1.4 }}>drain 30 s · khởi động 60 s · nhận lại 25 s, từng server</div>
        <div style={{ marginTop: 18, fontSize: 32, color: 'var(--k-soft)' }}>
          sức chứa lúc rút: <b style={{ color: 'var(--k-warn)', whiteSpace: 'nowrap' }}>9/10 = 90%</b>
        </div>
      </Glass>
    </div>
  </Page_>
);

const P15: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" titleSize="sm" title={<>Tắt trước, gỡ sau: <Em>sai ở đâu</Em>?</>}>
    <QA
      q="Một đội tắt server trước rồi mới gỡ khỏi LB. Health check chu kỳ 5 s, timeout 2 s, ngưỡng 3; mỗi server 100 req/s, mỗi request 0,2 s. Vì sao khách vẫn thấy lỗi? Ước lượng số lỗi mỗi lần, nêu thứ tự đúng."
      a={
        <>
          LB vẫn gửi tới server đã tắt cho tới khi health check gỡ (≤ 17 s): <Num>100 × 17 = 1.700</Num>, cộng ≈ 20 request dở bị cắt →{' '}
          <b style={{ color: 'var(--k-bad)' }}>≈ 1.720</b> lỗi mỗi lần. Đúng: <b style={{ color: 'var(--k-ok)' }}>drain</b> → chờ request dở xong (hoặc hết hạn) → tắt → khởi động bản
          mới → health check đủ ngưỡng → nhận lại. Health check chỉ là lưới an toàn cho server hỏng bất ngờ.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 4. tầng 2: HA */

const P16: Page = () => (
  <Page_
    eyebrow="Tầng 2 · Chính LB hỏng"
    glow="br"
    titleSize="sm"
    title={
      <>
        Ba server khoẻ, <Em>một LB</Em> chết: cả site sập
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={460}
        nodes={[
          { id: 'u', x: 130, y: 230, label: 'Khách', icon: 'users', size: 'sm' },
          { id: 'lb', x: 540, y: 230, label: 'LB', sub: 'một máy duy nhất', icon: 'balancer', tone: 'bad', size: 'md' },
          { id: 'a', x: 1100, y: 80, w: 260, h: 110, label: 'Server 1', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'b', x: 1100, y: 230, w: 260, h: 110, label: 'Server 2', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'c', x: 1100, y: 380, w: 260, h: 110, label: 'Server 3', icon: 'server', tone: 'ok', size: 'sm' },
        ]}
        edges={[
          { from: 'u', to: 'lb', tone: 'bad', dur: 2.6 },
          { from: 'lb', to: 'a', tone: 'bad', dashed: true, pulse: false },
          { from: 'lb', to: 'b', tone: 'bad', dashed: true, pulse: false },
          { from: 'lb', to: 'c', tone: 'bad', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Chips>
      <Chip raw tone="bad">
        SPOF (điểm lỗi đơn): nó hỏng là cả hệ thống hỏng
      </Chip>
      <Chip raw tone="ok">
        HA: nhiều bản, để vẫn chạy khi một bản hỏng
      </Chip>
    </Chips>
  </Page_>
);

const P17: Page = () => (
  <Page_
    eyebrow="Hình · active-passive"
    glow="c"
    titleSize="sm"
    title={
      <>
        Active-passive: một VIP, <Em>một</Em> LB làm việc
      </>
    }
  >
    <Fit>
      <Diagram
        width={HA.W}
        height={HA.H}
        scale={HA.scale}
        nodes={[
          { id: 'k', x: HA.k, y: 270, label: 'Khách', icon: 'users', size: 'sm' },
          { id: 'v', x: HA.mid, y: 270, w: 250, h: 160, label: 'VIP', sub: 'trên máy active', icon: 'key', tone: 'accent', size: 'md' },
          { id: 'a', x: HA.lb, y: HA.top, w: 270, h: 140, label: 'LB-A', sub: 'active', icon: 'balancer', tone: 'ok', size: 'sm' },
          { id: 'b', x: HA.lb, y: HA.bot, w: 270, h: 140, label: 'LB-B', sub: 'passive', icon: 'balancer', tone: 'dim', size: 'sm' },
          { id: 's1', x: HA.sv, y: HA.top, w: 240, h: 120, label: 'Server 1', icon: 'server', size: 'sm' },
          { id: 's2', x: HA.sv, y: HA.bot, w: 240, h: 120, label: 'Server 2', icon: 'server', size: 'sm' },
        ]}
        edges={[
          { from: 'k', to: 'v', dur: 2.6 },
          { from: 'v', to: 'a', tone: 'ok', dur: 2.6, delay: -0.6 },
          { from: 'v', to: 'b', tone: 'dim', dashed: true, pulse: false, label: 'khi A chết' },
          { from: 'a', to: 'b', tone: 'warn', dashed: true, pulse: false, plain: true, label: 'heartbeat' },
          { from: 'a', to: 's1', tone: 'ok', dur: 3, delay: -1.2 },
          { from: 'a', to: 's2', tone: 'ok', dur: 3, delay: -2 },
          { from: 'b', to: 's1', tone: 'dim', dashed: true, pulse: false },
          { from: 'b', to: 's2', tone: 'dim', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Chips>
      <Chip raw tone="warn">
        failover ≈ 3–4 s (VRRP mặc định)
      </Chip>
      <Chip raw tone="bad">
        B không có bảng kết nối của A: kết nối đang mở bị cắt
      </Chip>
    </Chips>
  </Page_>
);

const P18: Page = () => (
  <Page_
    eyebrow="Hình · active-active"
    glow="c"
    titleSize="sm"
    title={
      <>
        Active-active: <Em>lớp phía trên</Em> chia cho mọi LB
      </>
    }
  >
    <Fit>
      <Diagram
        width={HA.W}
        height={HA.H}
        scale={HA.scale}
        nodes={[
          { id: 'k', x: HA.k, y: 270, label: 'Khách', icon: 'users', size: 'sm' },
          { id: 'd', x: HA.mid, y: 270, w: 250, h: 160, label: 'Lớp phân phối', sub: 'DNS hoặc router', icon: 'split', tone: 'accent', size: 'md' },
          { id: 'a', x: HA.lb, y: HA.top, w: 270, h: 140, label: 'LB-A', sub: 'active', icon: 'balancer', tone: 'ok', size: 'sm' },
          { id: 'b', x: HA.lb, y: HA.bot, w: 270, h: 140, label: 'LB-B', sub: 'active', icon: 'balancer', tone: 'ok', size: 'sm' },
          { id: 's1', x: HA.sv, y: HA.top, w: 240, h: 120, label: 'Server 1', icon: 'server', size: 'sm' },
          { id: 's2', x: HA.sv, y: HA.bot, w: 240, h: 120, label: 'Server 2', icon: 'server', size: 'sm' },
        ]}
        edges={[
          { from: 'k', to: 'd', dur: 2.6 },
          { from: 'd', to: 'a', tone: 'ok', dur: 2.6, delay: -0.6 },
          { from: 'd', to: 'b', tone: 'ok', dur: 2.6, delay: -1.9 },
          { from: 'a', to: 's1', tone: 'ok', dur: 3, delay: -1.2 },
          { from: 'a', to: 's2', tone: 'ok', dur: 3, delay: -2 },
          { from: 'b', to: 's1', tone: 'ok', dur: 3, delay: -0.4 },
          { from: 'b', to: 's2', tone: 'ok', dur: 3, delay: -2.6 },
        ]}
      />
    </Fit>
    <Chips>
      <Chip raw tone="accent">
        ECMP: router chia luồng theo băm địa chỉ, cổng
      </Chip>
      <Chip raw tone="bad">
        mất LB, hoặc băm lại: vài kết nối đứt
      </Chip>
    </Chips>
  </Page_>
);

const P19: Page = () => (
  <Page_
    eyebrow="Ví dụ · giả định"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Hai LB: 8,76 giờ xuống <Em>32 giây</Em>, trên giấy
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 1fr', alignItems: 'center', marginTop: 10 }}>
      <Stat value={8.76} decimals={2} unit="giờ/năm" label="một LB 99,9%: 0,1% × 8.760 giờ" tone="warn" size={150} delay={200} labelW={620} />
      <Reveal delay={600} from="none" style={{ textAlign: 'center', fontSize: 64, color: 'var(--k-faint)' }}>
        →
      </Reveal>
      <Stat value={32} prefix="≈ " unit="giây/năm" label="hai LB độc lập: 0,001 × 0,001 = 10⁻⁶ × 8.760 giờ" tone="ok" size={150} delay={800} labelW={620} />
    </div>
    <Reveal delay={1400} style={{ marginTop: 64 }}>
      <Fact tag="Vì sao thực tế thấp hơn" tone="warn" size={38}>
        Con số lý tưởng giả định hỏng độc lập và failover tức thì. Hai LB thường cùng cấu hình, cùng phiên bản, đôi khi cùng rack; mỗi lần failover mất vài giây.
      </Fact>
    </Reveal>
  </Page_>
);

const P20: Page = () => (
  <Page_
    eyebrow="Cẩn thận"
    glow="br"
    titleSize="sm"
    title={
      <>
        Hai LB vẫn có thể hỏng <Em>cùng lúc</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginTop: 8 }}>
      {[
        {
          tone: 'bad' as const,
          title: 'Split-brain',
          body: 'Heartbeat đứt do mạng, B tưởng A chết và cũng nhận VIP: hai LB cùng trả lời một địa chỉ, khách chập chờn. Giảm: heartbeat nhiều đường, quy tắc ưu tiên rõ, fencing.',
          nodes: [
            { id: 'k', x: 120, y: 160, label: 'Khách', icon: 'users' as const, size: 'sm' as const },
            { id: 'a', x: 560, y: 60, w: 300, h: 100, label: 'LB-A · VIP', tone: 'bad' as const, size: 'sm' as const },
            { id: 'b', x: 560, y: 260, w: 300, h: 100, label: 'LB-B · VIP', tone: 'bad' as const, size: 'sm' as const },
          ],
          edges: [
            { from: 'k', to: 'a', tone: 'bad' as const, dur: 2.4 },
            { from: 'k', to: 'b', tone: 'bad' as const, dur: 2.4, delay: -1.2 },
            { from: 'a', to: 'b', tone: 'bad' as const, dashed: true, pulse: false, plain: true, label: 'heartbeat đứt' },
          ],
          delay: 250,
        },
        {
          tone: 'warn' as const,
          title: 'Cấu hình chung sai',
          body: 'HA chống hỏng một nút, không chống lỗi dùng chung: đẩy một cấu hình sai tới cả hai LB thì cả hai cùng hỏng. Giảm: triển khai dần, kiểm tra trước khi áp dụng, rollback nhanh.',
          nodes: [
            { id: 'c', x: 140, y: 160, w: 250, h: 140, label: 'Cấu hình', sub: 'một bản sai', icon: 'file' as const, tone: 'warn' as const, size: 'sm' as const },
            { id: 'a', x: 580, y: 60, w: 260, h: 100, label: 'LB-A', tone: 'bad' as const, size: 'sm' as const },
            { id: 'b', x: 580, y: 260, w: 260, h: 100, label: 'LB-B', tone: 'bad' as const, size: 'sm' as const },
          ],
          edges: [
            { from: 'c', to: 'a', tone: 'warn' as const, dur: 2.4 },
            { from: 'c', to: 'b', tone: 'warn' as const, dur: 2.4, delay: -1.2 },
          ],
          delay: 500,
        },
      ].map((c) => (
        <Reveal key={c.title} delay={c.delay}>
          <Glass tone={c.tone} style={{ padding: '28px 36px 34px' }}>
            <Diagram width={720} height={320} nodes={c.nodes} edges={c.edges} />
            <div className="k-serif" style={{ fontSize: 50, lineHeight: 1.12, margin: '18px 0 12px' }}>
              {c.title}
            </div>
            <div style={{ fontSize: 31, lineHeight: 1.45, color: 'var(--k-muted)', fontWeight: 300, textWrap: 'pretty' }}>{c.body}</div>
          </Glass>
        </Reveal>
      ))}
    </div>
  </Page_>
);

const P21: Page = () => (
  <Page_
    eyebrow="So sánh"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Active-passive hay active-active: <Em>đánh đổi</Em>
      </>
    }
  >
    <Fit>
      <Table
        head={['Tiêu chí', 'Active-passive', 'Active-active']}
        widths={['22%', '36%', '42%']}
        compact
        rows={[
          ['Ai nhận traffic', 'một LB (active)', 'tất cả LB'],
          ['Máy dự phòng', 'nhàn rỗi', 'đều làm việc'],
          ['Khi một LB chết', 'failover vài giây; kết nối đang mở bị cắt', 'LB còn lại gánh tiếp; kết nối qua nút chết bị cắt, vài kết nối bị đổi chỗ'],
          ['Dung lượng', 'một LB đủ cho cả tải', 'N LB, còn đủ khi mất một'],
          ['Độ phức tạp', 'thấp (VIP + heartbeat)', 'cao hơn (cần lớp phân phối phía trên)'],
          ['Rủi ro riêng', 'split-brain', 'lớp phân phối cần bảo vệ; mỗi LB giữ bảng kết nối riêng'],
        ]}
      />
    </Fit>
  </Page_>
);

const P22: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" titleSize="sm" title={<>Nhỏ và rẻ, hay <Em>không được giảm</Em>?</>}>
    <QA
      q="Active-passive hay active-active cho: (a) LB nội bộ của một dịch vụ nhỏ, ngân sách hạn chế; (b) LB công khai 100.000 req/s, không chấp nhận giảm công suất khi mất một nút? Rủi ro nào vẫn còn?"
      a={
        <>
          (a) <b style={{ color: 'var(--k-ok)' }}>Active-passive</b> (VIP + hai máy): đơn giản, rẻ; chấp nhận máy nhàn rỗi và kết nối bị cắt khi failover; còn rủi ro split-brain. (b){' '}
          <b style={{ color: 'var(--k-ok)' }}>Active-active N+1</b>: vd 3 nút × 50.000 = 150.000, mất một còn 100.000, vừa đủ, nên 4 nút để có dư. Còn rủi ro: lớp phân phối phía
          trên và lỗi cấu hình chung.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 5. tầng 3: global */

const P23: Page = () => (
  <Page_
    eyebrow="Tầng 3 · Cả vùng hỏng"
    glow="c"
    titleSize="sm"
    title={
      <>
        DNS-based: câu trả lời DNS <Em>chọn vùng</Em>
      </>
    }
  >
    <Fit>
      <Seq
        actors={[
          { id: 'k', x: 175, label: 'Khách' },
          { id: 'r', x: 579, label: 'Resolver' },
          { id: 'g', x: 983, label: 'DNS có health check', tone: 'accent' },
          { id: 'v', x: 1387, label: 'Vùng Singapore', tone: 'ok' },
        ]}
        msgs={[
          { from: 'k', to: 'r', label: 'shop.example là IP nào?' },
          { from: 'r', to: 'g', label: 'hỏi (nếu chưa có trong cache)' },
          { note: 'Singapore khoẻ và gần khách', over: 'g' },
          { from: 'g', to: 'r', label: 'IP Singapore, TTL 60 s', tone: 'ok', dashed: true },
          { from: 'r', to: 'k', label: 'IP Singapore', tone: 'ok', dashed: true },
          { from: 'k', to: 'v', label: 'kết nối tới vùng', tone: 'ok' },
        ]}
      />
    </Fit>
    <Chips delay={2600}>
      <Chip raw tone="accent">
        GSLB: chia traffic giữa các vùng
      </Chip>
      <Chip raw tone="warn">
        TTL: resolver giữ câu trả lời bao lâu
      </Chip>
    </Chips>
  </Page_>
);

const P24: Page = () => (
  <Page_
    eyebrow="Ví dụ · giả định"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Failover DNS = phát hiện + <Em>TTL</Em>
      </>
    }
  >
    <Reveal delay={100}>
      <Text style={{ fontSize: 34 }}>Health check của DNS phát hiện vùng chết sau 15 s; resolver tuân thủ TTL.</Text>
    </Reveal>
    <Fit>
      <Bars
        labelW={300}
        max={330}
        items={[
          { label: 'TTL 300 s', value: 315, tone: 'bad', text: '315 s · 1× truy vấn' },
          { label: 'TTL 60 s', value: 75, tone: 'warn', text: '75 s · 5×' },
          { label: 'TTL 30 s', value: 45, tone: 'ok', text: '45 s · 10×' },
        ]}
      />
    </Fit>
    <Chips delay={1300}>
      <Chip raw tone="warn">
        mức tối đa lý tưởng: vài % resolver giữ lâu hơn TTL
      </Chip>
      <Chip raw tone="dim">
        DNS thấy resolver, không hẳn thấy khách
      </Chip>
    </Chips>
  </Page_>
);

const P25: Page = () => (
  <Page_
    eyebrow="Hình · anycast"
    glow="br"
    titleSize="sm"
    title={
      <>
        Anycast: <Em>một IP</Em>, mạng tự chọn vùng gần
      </>
    }
  >
    <Fit>
      <Diagram
        width={1500}
        height={500}
        nodes={[
          { id: 'ka', x: 170, y: 110, w: 280, h: 130, label: 'Khách châu Á', icon: 'users', size: 'sm' },
          { id: 'ke', x: 170, y: 390, w: 280, h: 130, label: 'Khách châu Âu', icon: 'users', size: 'sm' },
          { id: 'sg', x: 1260, y: 110, w: 400, h: 150, label: 'Singapore', sub: 'quảng bá 203.0.113.10', icon: 'globe', tone: 'ok', size: 'md' },
          { id: 'fr', x: 1260, y: 390, w: 400, h: 150, label: 'Frankfurt', sub: 'quảng bá 203.0.113.10', icon: 'globe', tone: 'ok', size: 'md' },
        ]}
        edges={[
          { from: 'ka', to: 'sg', tone: 'ok', dur: 3, label: 'vùng gần nhất', curve: 0 },
          { from: 'ke', to: 'fr', tone: 'ok', dur: 3, delay: -1.5, label: 'vùng gần nhất', curve: 0 },
          { from: 'ka', to: 'fr', tone: 'warn', dashed: true, pulse: false, label: 'nếu Singapore ngừng quảng bá' },
        ]}
      />
    </Fit>
    <Chips>
      <Chip raw tone="accent">
        BGP: nhà mạng báo nhau “IP này đi qua tôi”
      </Chip>
      <Chip raw tone="warn">
        hội tụ: trung bình ~3 phút (nghiên cứu cũ), có khi tới 15 phút
      </Chip>
    </Chips>
  </Page_>
);

const P26: Page = () => (
  <Page_
    eyebrow="So sánh"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Kiểm soát, hay <Em>không dính cache</Em>
      </>
    }
  >
    <Fit>
      <Table
        head={['Tiêu chí', 'DNS-based', 'Anycast']}
        widths={['22%', '38%', '40%']}
        compact
        rows={[
          ['Cách chọn vùng', 'trả IP khác nhau theo vị trí, sức khoẻ, trọng số', 'một IP quảng bá từ nhiều vùng; mạng chọn vùng gần nhất'],
          ['Failover chậm vì', 'cache DNS: ≈ phát hiện + TTL', 'hội tụ BGP: biến thiên rộng (TB ≈ 3 phút)'],
          ['Kiểm soát', 'cao (tải, trọng số, chính sách)', 'thấp (định tuyến mạng quyết)'],
          ['Kết nối đang mở', 'giữ nguyên (đã có IP cụ thể)', 'có thể gãy nếu đường đổi giữa chừng'],
          ['Cần', 'nhà cung cấp DNS có GSLB', 'địa chỉ IP, BGP (thường qua CDN, cloud)'],
          ['Hợp với', 'cần kiểm soát; kết nối dài', 'kết nối ngắn (DNS, HTTP ngắn, CDN)'],
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip raw tone="ok">
        hay dùng cùng nhau: anycast cho DNS và lớp biên, DNS-based chọn vùng ứng dụng
      </Chip>
    </Chips>
  </Page_>
);

const P27: Page = () => (
  <Page_
    eyebrow="Ví dụ · giả định"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Mất một vùng, vùng kia gánh <Em>120%</Em>
      </>
    }
  >
    <Reveal delay={100}>
      <Text style={{ fontSize: 34 }}>Hai vùng, mỗi vùng chịu 10.000 req/s; tổng tải 12.000 req/s.</Text>
    </Reveal>
    <Fit>
      <Bars
        labelW="auto"
        max={130}
        marks={[
          { value: 100, label: 'sức chứa một vùng', tone: 'bad' },
          { value: 50, label: '≤ 50%: chịu được mất một vùng', tone: 'ok', side: 'bottom' },
        ]}
        items={[
          { label: 'Bình thường: mỗi vùng', value: 60, tone: 'accent', text: '6.000 req/s · 60%' },
          { label: 'Mất một vùng: vùng còn lại', value: 120, tone: 'bad', text: '12.000 · 120%' },
        ]}
      />
    </Fit>
    <Chips delay={1300}>
      <Chip raw tone="accent">
        ba vùng, mất một: mỗi vùng ≤ 2/3 ≈ 67%
      </Chip>
      <Chip raw tone="warn">
        cái giá: dung lượng nhàn rỗi, hoặc suy giảm có chủ ý
      </Chip>
    </Chips>
  </Page_>
);

const P28: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" titleSize="sm" title={<>TTL 300 s: khách kẹt <Em>bao lâu</Em>?</>}>
    <QA
      q="DNS-based GSLB, TTL 300 s; health check phát hiện vùng chết sau 15 s. (a) Khách còn bị gửi vào vùng chết tối đa bao lâu? (b) Muốn dưới 1 phút thì làm gì, đổi lại gì? (c) Vì sao global LB không đủ để chịu mất vùng?"
      a={
        <>
          (a) <Num>15 + 300 =</Num> <b style={{ color: 'var(--k-bad)' }}>315 s</b> (≈ 5 phút 15 giây). (b) TTL 30 s → 45 s, đổi lại truy vấn DNS gấp 10; hoặc anycast, đổi lại kém
          kiểm soát, rủi ro với kết nối dài; resolver không tuân thủ TTL vẫn có thể chậm hơn. (c) GSLB chỉ lái traffic: vùng còn lại phải <b style={{ color: 'var(--k-ok)' }}>đủ sức</b> (≤ 50%
          mỗi vùng với hai vùng) và <b style={{ color: 'var(--k-ok)' }}>có dữ liệu</b>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 6. tổng hợp */

const P29: Page = () => (
  <Page_
    eyebrow="Đánh đổi"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Mỗi lớp bảo vệ là <Em>một đánh đổi</Em>
      </>
    }
  >
    <Fit>
      <Table
        head={['Lựa chọn', 'Được', 'Mất']}
        widths={['30%', '32%', '38%']}
        compact
        rows={[
          ['Phát hiện nhanh', 'gỡ server hỏng sớm', 'tải thăm dò, gỡ nhầm (flapping)'],
          ['Health check sâu', 'thấy nhiều hỏng thật', 'gỡ cả cụm khi phụ thuộc chung chậm'],
          ['Draining dài', 'bảo vệ request dài', 'rút và triển khai chậm'],
          ['Active-active', 'tận dụng mọi máy, mất một nút ít đau', 'phức tạp, cần lớp phân phối phía trên'],
          ['TTL ngắn', 'failover nhanh hơn', 'nhiều truy vấn DNS hơn'],
          ['Dung lượng nhàn rỗi', 'chịu được mất một vùng', 'chi phí: mỗi vùng ≤ 50% (hai vùng)'],
        ]}
      />
    </Fit>
  </Page_>
);

const P30: Page = () => (
  <Page_
    eyebrow="Chọn thế nào"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Năm lớp <Em>độc lập</Em>: chọn theo vấn đề bạn có
      </>
    }
  >
    <Fit>
      <Table
        head={['#', 'Vấn đề', 'Dùng']}
        widths={['6%', '42%', '52%']}
        compact
        rows={[
          ['1', 'Server hỏng bất ngờ phải được loại tự động', 'health check chủ động (HTTP nông) + thụ động; fail-open; gỡ nhanh, nhận chậm'],
          ['2', 'Rút server có chủ ý', 'connection draining: gỡ khỏi LB trước, tắt sau'],
          ['3', 'LB là điểm lỗi đơn, tải vừa phải', 'LB do cloud quản lý (nhiều nút), hoặc active-passive + VIP'],
          ['4', 'Công suất lớn, không chấp nhận giảm khi mất một nút', 'active-active, dự phòng N+1'],
          ['5', 'Khách ở nhiều nơi, hoặc phải chịu mất vùng', 'global LB + sao chép dữ liệu + dung lượng đủ'],
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip raw tone="warn">
        một vùng đủ và chấp nhận downtime khi mất vùng → đừng thêm global LB
      </Chip>
    </Chips>
  </Page_>
);

const P31: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Mỗi tầng hỏng có <Em>thời gian mất</Em> riêng
      </>
    }
  >
    <Fit>
      <Table
        head={['Tầng', 'Phát hiện bởi', 'Hành động', 'Thời gian mất']}
        widths={['22%', '24%', '26%', '28%']}
        compact
        size={28}
        rows={[
          ['Server treo, lỗi', 'health check', 'gỡ khỏi nhóm', 'chu kỳ × ngưỡng + timeout (17 s)'],
          ['Server rút có chủ ý', 'người vận hành', 'draining', '≈ 0 nếu đúng thứ tự'],
          ['Nút LB chết', 'heartbeat, hoặc health check lớp trên', 'failover VIP / rút khỏi lớp phân phối', 'vài giây (VIP), theo TTL (DNS)'],
          ['Cấu hình LB chung sai', 'giám sát tỉ lệ lỗi', 'rollback; triển khai dần', 'tuỳ rollback; HA không cứu'],
          ['Vùng mất điện, mạng', 'health check toàn cục', 'GSLB đổi vùng', 'phát hiện + TTL, hoặc hội tụ BGP'],
          ['Nhà cung cấp DNS lỗi', 'giám sát ngoài', 'nhiều nhà cung cấp DNS', 'chỉ một nhà: không với tới được'],
        ]}
      />
    </Fit>
    <Chips delay={1300}>
      <Chip raw tone="accent">
        không lớp nào xoá hết điểm lỗi đơn: chỉ đẩy nó lên tầng trên
      </Chip>
    </Chips>
  </Page_>
);

const P32: Page = () => (
  <Page_
    eyebrow="Quay lại tình huống · giả định"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Ba sự cố, <Em>ba cơ chế</Em>
      </>
    }
  >
    <Fit>
      <Table
        head={['Sự cố', 'Cơ chế', 'Kết quả']}
        widths={['26%', '36%', '38%']}
        compact
        hi={0}
        rows={[
          ['Server 2 treo', 'health check 5 s, ngưỡng 3, timeout 2 s', '≤ 17 s; 5.100 lỗi thay vì 216.000'],
          ['Triển khai cắt khách', 'draining 30 s, gỡ khỏi LB trước khi tắt', '≈ 0; tắt thẳng ≈ 15.480 cả đợt 3 server'],
          ['LB đơn khởi động lại', 'active-passive + VIP, hoặc LB cloud nhiều nút', 'failover vài giây thay vì sập 4 phút'],
          ['Cái giá', 'máy LB dự phòng; tải thăm dò, nguy cơ flapping; cấu hình phức tạp hơn', ''],
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip raw tone="accent">
        hai vùng: mỗi vùng ≤ 50%, sao chép dữ liệu; chuyển vùng ≈ 75 s với TTL 60 s
      </Chip>
    </Chips>
  </Page_>
);

const P33: Page = () => (
  <Page_
    fill
    eyebrow="Hiểu lầm"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Bốn hiểu lầm, <Em>nghe rất hợp lý</Em>
      </>
    }
  >
    <Grid cols={2} gap={32} maxH={640}>
      <Myth variant="card" myth="Health check càng sâu càng tốt" why="vì kiểm nhiều thì biết nhiều" truth="Phụ thuộc chung chậm: mọi server cùng fail, LB gỡ cả cụm, 100% lỗi." delay={200} />
      <Myth variant="card" myth="Có hai LB là hết điểm lỗi đơn" why="vì có dự phòng" truth="Ai chọn giữa hai LB? Cùng cấu hình sai thì cùng hỏng; heartbeat đứt thì split-brain." delay={400} />
      <Myth variant="card" myth="Global LB là đã multi-region" why="vì traffic đã sang vùng khác" truth="LB chỉ lái traffic: vùng đích cần đủ sức (≤ 50%) và có dữ liệu." delay={600} />
      <Myth variant="card" myth="TTL 60 s là failover trong 60 s" why="vì TTL là thời gian sống" truth="Cộng thêm thời gian phát hiện, và resolver có thể giữ lâu hơn TTL." delay={800} />
    </Grid>
  </Page_>
);

const P34: Page = () => (
  <Page_ fill eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Stack est={150}>
      <Point n="01" title="Mỗi tầng hỏng cần cơ chế riêng" body="Health check, draining, HA, global LB. Thời gian mất = phát hiện + chuyển." delay={200} />
      <Point n="02" title="Health check đủ sâu để thấy hỏng, không gỡ cả cụm" body="Nông để gỡ, fail-open, gỡ nhanh nhận chậm; luôn gỡ khỏi LB trước, tắt sau." delay={420} />
      <Point n="03" title="Mỗi lớp đẩy điểm lỗi đơn lên tầng trên" body="Hỏi “ai theo dõi, ai chọn” tới khi chấp nhận được; mất một đơn vị vẫn đủ sức." delay={640} />
    </Stack>
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.2.3 · Cân bằng tải đáng tin cậy: health check, HA và đa vùng',
  createdAt: '2026-12-04T07:06:47.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1
  'Mở bài bằng câu hỏi trung tâm. Hai bài trước ta giả định mọi server LB chọn đều chạy tốt và bản thân LB không bao giờ hỏng. Hôm nay bỏ cả hai giả định đó, đi qua ba tầng: một server hỏng, chính LB hỏng, và cả một vùng hỏng. Ở mỗi tầng, hỏi thêm: lớp bảo vệ này đổi lấy điều gì.',
  // 2
  'Kể câu chuyện, nhấn mạnh đây là cửa hàng giả định: 3 server sau một LB, khoảng 900 request mỗi giây. Thứ Ba lúc 20 giờ 03, server 2 bị treo: vẫn nhận kết nối nhưng không trả lời, LB vẫn gửi cho nó một phần ba tải, tức 300 request mỗi giây, mỗi request chờ 30 giây rồi lỗi, và on-call chỉ biết sau 12 phút. Thứ Năm triển khai, khách đang thanh toán bị đứt. Chủ nhật LB, vốn chỉ là một máy, tự khởi động lại để vá: sập 4 phút dù cả ba server vẫn khoẻ. Ba tầng khác nhau, không tầng nào tự xử lý.',
  // 3
  'Ba cách đội sẽ nghĩ tới đầu tiên. Gỡ bằng tay: 12 phút nhân 300 request mỗi giây là 216.000 request lỗi, hỏng vì phát hiện chậm. Để client tự thử lại: vẫn một phần ba lần trúng server chết, mỗi lần thêm 30 giây, lại sinh thêm tải, tức là che lỗi. Thêm LB thứ hai: khách chỉ biết một địa chỉ, vậy ai chọn LB nào? Câu hỏi bị đẩy lên một tầng. Bốn chip cuối trang là bốn việc bài này phải giải.',
  // 4
  'Phép ví dụ tổng đài taxi: gọi hỏi từng xe là health check, cho xe chở nốt khách rồi mới đi bảo dưỡng là draining, hai người trực là HA, điều phối cấp vùng là global. Nhưng nhớ ba chỗ sai. Tài xế biết tự nói tôi hỏng, còn server treo thì im lặng nên LB phải tự phát hiện. Hai nhân viên mất liên lạc có thể cùng giao một chuyến, đó là split-brain. Và tổng đài hai thành phố không đưa xe sang nhau được: dữ liệu của vùng này chưa chắc có ở vùng kia.',
  // 5
  'Tầng một: server hỏng. Health check là LB tự kiểm tra server còn phục vụ được không và chỉ gửi request cho server khoẻ. Bốn tham số trên đầu trang. Hai kiểu: chủ động, LB tự gửi thăm dò, ví dụ GET healthz mỗi 5 giây; thụ động, LB nhìn request thật. Thụ động không tốn thăm dò nhưng khách thật chịu lỗi đầu tiên, request thật có khi phải chờ hết timeout của chính nó nên không nhất thiết nhanh hơn, và server không có traffic thì không bị phát hiện. Hai kiểu bổ sung nhau, thường dùng cùng nhau.',
  // 6
  'Đọc dòng thời gian từ trái sang. Lúc 0 giây thăm dò còn thành công, ngay sau đó server treo. Thăm dò lúc 5, 10, 15 giây đều không được trả lời, mỗi lần LB chờ hết timeout 2 giây. Lần hụt thứ ba có kết quả lúc 15 cộng 2 là 17 giây: LB đánh dấu unhealthy và ngừng gửi request. Công thức: chu kỳ nhân ngưỡng cộng timeout.',
  // 7
  'Số giả định: chu kỳ 5 giây, timeout 2, ngưỡng gỡ 3, ngưỡng nhận lại 5. Phát hiện tối đa 17 giây, 300 request mỗi giây nhân 17 là 5.100 request lỗi, so với 216.000 khi gỡ bằng tay: giảm hơn 40 lần. Server tắt hẳn thì từ chối kết nối ngay nên phát hiện nhanh hơn; 17 giây là cận trên cho server treo. Nhận lại nên chậm hơn: 5 lần thành công nhân 5 giây là 25 giây, vì server vừa sống lại thường chưa ổn định, nhận sớm quá dễ bị gỡ rồi nhận liên tục, gọi là flapping. Bản web có máy tính để tự đổi các tham số này.',
  // 8
  'Cho học viên tự tính trước khi bấm. Đáp án: 23 giây; mỗi server 200 request mỗi giây nên 4.600 lỗi; chu kỳ 5 giây còn 13 giây và 2.600 lỗi, nhưng tải thăm dò gấp đôi và dễ gỡ nhầm server chỉ chậm thoáng qua.',
  // 9
  'Kiểm cái gì quan trọng không kém kiểm bao nhiêu lần. TCP chỉ bắt được tiến trình đã chết: server treo vẫn có thể mở cổng vì hệ điều hành vẫn hoàn tất bắt tay cho tới khi hàng đợi accept đầy; đó là suy luận từ cách TCP hoạt động. HTTP nông bắt được treo và lỗi nội bộ nhưng bỏ sót database hỏng. HTTP sâu nghe an toàn nhất, nhưng có một cái bẫy dây chuyền.',
  // 10
  'Giả định: LB không có chế độ fail-open, 10 server, healthz mỗi server truy vấn database với timeout 2 giây, tham số health check như trước. Database quá tải, mỗi truy vấn 5 giây. Cả 10 server đều fail, sau khoảng 17 giây LB coi 10 trên 10 unhealthy, không còn nơi để gửi: 100 phần trăm lỗi, trong khi server vẫn phục vụ được trang tĩnh và dữ liệu cache. Database hồi phục thì 10 server cùng quay lại sau 25 giây và cùng dồn tải vào nó.',
  // 11
  'Hai cách giảm và một thói quen. Một: dùng health check nông để quyết định gỡ. Hai: fail-open, còn gọi chế độ hoảng loạn: khi tỉ lệ server khoẻ dưới ngưỡng, LB gửi tới tất cả thay vì không gửi gì, chấp nhận lỗi một phần hơn sập hoàn toàn; giá là request cũng tới cả server chết thật. Envoy có panic threshold mặc định 50 phần trăm; ALB mặc định chỉ fail-open khi không còn target nào khoẻ. Ba: gỡ nhanh nhận chậm để chống flapping, nhưng đó là mẫu thiết kế chứ không phải mặc định chung: ALB gỡ sau 2 nhận sau 5, HAProxy ngược lại. Tên và mặc định khác nhau tuỳ LB.',
  // 12
  'Cho học viên trả lời. Điểm mấu chốt: ngưỡng bất đối xứng không cứu được trường hợp này; phải là health check nông hoặc fail-open.',
  // 13
  'Health check xử lý server hỏng. Còn khi ta chủ động rút server để triển khai, giảm số server hay bảo trì, server vẫn khoẻ và đang giữ request dở. Connection draining, có hệ thống gọi là deregistration delay: đánh dấu draining để ngừng request và kết nối mới, chờ request dở xong tối đa một thời hạn, tắt hoặc triển khai, khởi động bản mới và chỉ nhận lại khi health check đủ ngưỡng. Thứ tự là cốt lõi: gỡ trước, tắt sau.',
  // 14
  'Giả định: 10 server, 1.000 request mỗi giây, mỗi request 0,2 giây, health check như trước. Số request đang dở là tốc độ đến nhân thời gian xử lý, 20. Tắt thẳng: 20 bị cắt cộng 1.700 request gửi tới server đã tắt trong 17 giây, khoảng 1.720 mỗi lần, cả đợt khoảng 17.200. Draining 30 giây: gần 0. Cái giá là thời gian: 30 giây drain, 60 giây khởi động, 25 giây nhận lại, nhân 10 server là 1.150 giây, gần 19 phút, và trong lúc đó sức chứa chỉ 90 phần trăm. Với kết nối rất dài như WebSocket, thời hạn draining sẽ cắt chúng: client phải tự kết nối lại sau một khoảng chờ ngẫu nhiên để hàng nghìn client không cùng kết nối lại một lúc.',
  // 15
  'Cho học viên ước lượng. Đáp án khoảng 1.720 lỗi mỗi lần. Health check chỉ là lưới an toàn cho server hỏng bất ngờ, không thay thế việc báo trước cho LB.',
  // 16
  'Tầng hai: chính LB hỏng. Sự cố Chủ nhật cho thấy LB là điểm lỗi đơn, SPOF: thành phần mà nó hỏng thì cả hệ thống hỏng dù mọi thứ khác đều tốt. HA, tính sẵn sàng cao, là thiết kế để vẫn chạy khi một thành phần hỏng, thường bằng cách có nhiều bản. Nhưng có hai LB thì lại hỏi: ai chọn LB nào cho khách? Có hai cách trả lời, ta vẽ cùng một bố cục để so sánh.',
  // 17
  'Active-passive. VIP không phải thiết bị riêng mà là một địa chỉ IP gắn vào card mạng của máy đang active; khách luôn kết nối tới địa chỉ đó. LB-B theo dõi A bằng heartbeat, tín hiệu tôi còn sống gửi định kỳ. Khi A im lặng đủ lâu, B gắn địa chỉ vào card mạng của mình và báo cho mạng biết: đó là failover, khoảng 3 đến 4 giây với tham số mặc định của VRRP; Keepalived là phần mềm phổ biến cài giao thức này. B không có bảng kết nối của A nên kết nối đang mở bị cắt.',
  // 18
  'Cùng bố cục, chỉ khác cột giữa. Active-active: không LB nào nằm chờ, nhưng cần một lớp ở trên chia khách, câu hỏi ai chọn được đẩy lên một tầng. Lớp đó là DNS trả nhiều IP, hoặc router chia luồng theo băm địa chỉ và cổng, kỹ thuật ECMP. Mất một LB thì kết nối qua nó bị cắt; thêm bớt LB có thể làm router băm lại, chuyển một số kết nối đang mở sang LB khác và làm chúng đứt. Mỗi LB giữ bảng kết nối riêng. Trên cloud, LB do nhà cung cấp quản lý thường đã có nhiều nút ở nhiều vùng khả dụng; nên dùng thay vì tự dựng, trừ khi có lý do.',
  // 19
  'Giả định một LB sẵn sàng 99,9 phần trăm: không sẵn sàng 0,1 phần trăm của 8.760 giờ, tức 8,76 giờ mỗi năm. Hai LB độc lập, chỉ cần một chạy: không sẵn sàng khi cả hai cùng hỏng, 0,001 nhân 0,001 là một phần triệu, khoảng 32 giây mỗi năm. Đó là con số lý tưởng; thực tế thấp hơn vì hỏng tương quan và failover mất vài giây. Toán đầy đủ ở bài availability-math.',
  // 20
  'Hai điều cẩn thận. Split-brain: heartbeat đứt do mạng chứ không phải A chết, B cũng nhận VIP, hai máy cùng trả lời một địa chỉ. Giảm bằng heartbeat nhiều đường, quy tắc ưu tiên rõ, hoặc fencing: ngắt nguồn hay loại một nút khỏi mạng qua đường điều khiển riêng. Đây là kỹ thuật phổ biến trong vận hành, chưa trích từ một nguồn riêng; giải pháp chặt chẽ dựa vào đồng thuận, học ở bài consensus-raft. Lỗi cấu hình chung: HA không cứu được khi cả hai cùng nhận một cấu hình sai.',
  // 21
  'Bảng so sánh. Active-passive đơn giản, một máy nhàn rỗi, failover cắt kết nối, rủi ro split-brain. Active-active tận dụng mọi máy, mất một nút ít đau hơn, nhưng cần lớp phân phối phía trên và lớp đó lại là điểm cần bảo vệ.',
  // 22
  'Cho học viên chọn và nêu rủi ro. Phần b: 3 nút mỗi nút 50.000 thì tổng 150.000, mất một còn đúng 100.000, vừa đủ, nên 4 nút để có dư.',
  // 23
  'Tầng ba: cả vùng hỏng. Giả định cửa hàng chạy ở hai vùng, Singapore và Frankfurt; vùng là một khu vực địa lý gồm nhiều trung tâm dữ liệu. Global load balancing, còn gọi GSLB, chia traffic giữa các vùng theo vị trí khách, sức khoẻ vùng và trọng số. Cơ chế thứ nhất, DNS-based: máy chủ DNS có health check trả IP của vùng gần và khoẻ. Đọc sơ đồ: khách hỏi resolver, resolver hỏi DNS nếu chưa có trong cache, DNS trả IP Singapore kèm TTL 60 giây. TTL là thời gian resolver được giữ câu trả lời: trong khoảng đó khách vẫn đi tới IP cũ dù vùng đã chết.',
  // 24
  'Giả định health check ở tầng DNS phát hiện vùng chết sau 15 giây, đây là tham số riêng của dịch vụ DNS, không liên quan con số 17 giây ở trên. TTL 300 giây: tối đa 315 giây, khoảng 5 phút 15 giây. TTL 60: 75 giây. TTL 30: 45 giây, nhưng resolver hỏi lại DNS nhiều gấp 10. Và đây là mức tối đa lý tưởng: vài phần trăm resolver trong các đo lường đã công bố, cùng một số ứng dụng, giữ câu trả lời lâu hơn TTL. Thêm nữa DNS thấy địa chỉ resolver, không hẳn của khách, nên vị trí khách chỉ là ước lượng.',
  // 25
  'Cơ chế thứ hai, anycast: nhiều vùng cùng quảng bá một IP duy nhất, ở đây là địa chỉ minh hoạ 203.0.113.10. BGP là giao thức nhà mạng dùng để báo nhau IP này đi qua tôi. Mạng đưa gói tới vùng gần nhất theo đường mạng, không hẳn theo địa lý. Khi Singapore ngừng quảng bá, do chủ động thu hồi hoặc do nhà mạng láng giềng thấy phiên BGP đứt, mạng cần một lúc để hội tụ sang Frankfurt: một nghiên cứu cũ ghi trung bình khoảng 3 phút, có trường hợp tới 15 phút. Kết nối TCP đang mở có thể gãy nếu đường đổi giữa chừng, trên thực tế hiếm nhưng có thể.',
  // 26
  'Đọc bảng theo hai cột. DNS-based: kiểm soát cao, kết nối đang mở giữ nguyên, nhưng failover chậm theo TTL. Anycast: không dính cache DNS, nhưng thời gian hội tụ biến thiên rộng, khó kiểm soát khách nào vào vùng nào, cần hạ tầng địa chỉ và BGP nên thường dùng qua CDN hoặc cloud. Hai cách hay dùng cùng nhau.',
  // 27
  'Trước khi dựa vào global LB để chịu mất vùng, hỏi: vùng còn lại có đủ sức không. Giả định hai vùng, mỗi vùng chịu 10.000 request mỗi giây, tổng tải 12.000, mỗi vùng chạy 60 phần trăm. Mất một vùng, vùng kia gánh 12.000, quá tải 120 phần trăm, lỗi dây chuyền ngay cả khi GSLB làm đúng việc. Muốn chịu mất một trong hai vùng thì mỗi vùng chỉ nên chạy tối đa 50 phần trăm; ba vùng thì khoảng 67. Cái giá là dung lượng nhàn rỗi, hoặc chấp nhận suy giảm có chủ ý, học ở bài failover-and-regions.',
  // 28
  'Cho học viên tính. Phần c là điểm quan trọng: GSLB chỉ lái traffic; vùng còn lại phải đủ sức và có dữ liệu, sao chép dữ liệu giữa vùng học ở module Database Scaling.',
  // 29
  'Tổng hợp đánh đổi. Không có lớp bảo vệ nào miễn phí. Gỡ nhanh nhận chậm là một điểm cân bằng thường được khuyên dùng; fail-open đổi lỗi toàn phần lấy lỗi một phần.',
  // 30
  'Đây là các lớp bảo vệ độc lập, đi từ tầng thấp lên tầng cao; hệ thống thật có thể cần cả năm. DNS-based khi cần kiểm soát; anycast khi kết nối ngắn và muốn không phụ thuộc cache DNS. Nhưng nếu một vùng là đủ và chấp nhận downtime khi mất vùng thì đừng thêm global LB. Đây là công cụ chọn, không phải luật.',
  // 31
  'Mỗi tầng có cách phát hiện, hành động và thời gian mất riêng. Ba cách hỏng đặc biệt cần nhớ: health check sâu gỡ cả cụm, split-brain ở active-passive, và vùng còn lại quá tải khi mất một vùng. Không lớp nào làm mọi thứ hết điểm lỗi đơn, chỉ đẩy nó lên tầng cao hơn; hãy hỏi đến khi tầng trên cùng không còn điểm lỗi đơn mà bạn không chấp nhận.',
  // 32
  'Quay lại cửa hàng ở đầu bài, mọi số là giả định. Server treo: tối đa 17 giây, 5.100 lỗi thay vì 216.000. Triển khai: draining gần 0; tắt thẳng thì mỗi server 300 request mỗi giây mất khoảng 300 nhân 17 cộng 60 request đang dở, giả định mỗi request xử lý 0,2 giây như ví dụ draining, tức 5.160 request, cả đợt 3 server khoảng 15.480. LB đơn: cặp active-passive, failover vài giây thay vì sập 4 phút. Mở rộng ra hai vùng: thêm global LB, mỗi vùng tối đa 50 phần trăm, sao chép dữ liệu; chuyển vùng khoảng 75 giây với TTL 60.',
  // 33
  'Bốn hiểu lầm, mỗi cái đều có lý do để tin. Hỏi học viên cái nào họ từng tin.',
  // 34
  'Ba ý mang về. Một: mỗi tầng hỏng cần cơ chế riêng, thời gian mất bằng thời gian phát hiện cộng thời gian chuyển. Hai: health check đủ sâu để thấy hỏng nhưng không gỡ cả cụm, và luôn gỡ khỏi LB trước, tắt server sau. Ba: mỗi lớp bảo vệ đẩy điểm lỗi đơn lên tầng trên, nên hỏi ai theo dõi, ai chọn, và nhớ dung lượng phải đủ khi mất một đơn vị.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P30,
  P31, P32, P33, P34,
] satisfies Page[];
