// lesson: intro/design-process/design-framework
// code: INTRO 2.1
// source: content/00-intro/02-design-process/01-design-framework/content.md
// content-sha: 8a4de1be0583
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng từ content.md.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Chip,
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
  Row,
  Stack,
  Stat,
  Table,
  Text,
  cv,
  defineStage,
  kitCoverTransition,
  kitTransition,
} from '../../kit';
import type { DEdge, DNode } from '../../kit';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: 'INTRO 2.1', module: 'Quy trình thiết kế' };
const QUESTION =
  'Khi nhận một bài toán thiết kế bất kỳ, nên đi theo trình tự nào để mỗi quyết định dựa trên quyết định trước (chứ không dựa vào cảm tính), và dừng ở đâu thì đủ?';
const Page_ = defineStage(FOOT);

const OK = { color: 'var(--k-ok)' } as const;
const WARN = { color: 'var(--k-warn)' } as const;
const BAD = { color: 'var(--k-bad)' } as const;
const MUTED = { color: 'var(--k-muted)' } as const;

/* ------------------------------------------------------------------ cảnh bìa: xương sống có vòng quay lại */

function LoopScene({ width = 1100 }: { width?: number }) {
  const pts: [number, number][] = [
    [140, 560],
    [340, 470],
    [540, 380],
    [740, 290],
    [940, 200],
  ];
  return (
    <svg viewBox="0 0 1100 720" width={width} height={(width * 720) / 1100} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="ls-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,.10)" />
          <stop offset="1" stopColor="rgba(255,255,255,.02)" />
        </linearGradient>
      </defs>
      {pts.slice(1).map(([x, y], i) => {
        const [px, py] = pts[i];
        return <line key={i} x1={px + 62} y1={py - 28} x2={x - 62} y2={y + 28} stroke="rgba(255,255,255,.22)" strokeWidth={2} />;
      })}
      <path d="M740 228 C 740 90, 340 90, 340 408" fill="none" stroke="#FFC670" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="3 10" strokeLinecap="round" />
      <path d="M940 138 C 940 -40, 140 -40, 140 498" fill="none" stroke="#8FA8FF" strokeOpacity={0.45} strokeWidth={2} strokeDasharray="3 10" strokeLinecap="round" />
      <path
        className="k-comet"
        d="M940 138 C 940 -40, 140 -40, 140 498"
        pathLength={100}
        stroke="#8FA8FF"
        style={cv({ '--dur': '5.4s', '--cd': '0s', color: '#8FA8FF' })}
      />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 56} y={y - 56} width={112} height={112} rx={26} fill="url(#ls-g)" stroke={i === 4 ? '#8FA8FF' : 'rgba(255,255,255,.22)'} strokeWidth={1.5} />
          <circle cx={x} cy={y} r={9} fill={i === 4 ? '#8FA8FF' : 'rgba(242,239,233,.55)'} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ bố cục chung của v0 / v1 (cùng toạ độ) */

const ARCH_W = 1340;
const ARCH_H = 500;
/** cùng một hệ số phóng cho v0, v0 dưới áp lực và v1 để so bằng mắt */
const ARCH_SCALE = 1.2;
const X = { u: 105, lb: 385, app: 700, col: 1160 };
const Y = { mid: 250, top: 140, bot: 360, cache: 72, rep: 428 };
const APP_W = 260;
const APP_H = 116;
const COL_W = 350;
/** khung máy chủ ứng dụng: v0 là một khối, v1 tách thành hai bản trong cùng khung */
const GROUP_W = APP_W + 44;
const GROUP_H = Y.bot - Y.top + APP_H + 40;

const userNode = (sub: ReactNode, tone?: DNode['tone']): DNode => ({ id: 'u', x: X.u, y: Y.mid, w: 210, h: 160, label: 'Người dùng', sub, icon: 'users', size: 'sm', tone });
const dbNode = (label: ReactNode, sub: ReactNode, tone?: DNode['tone']): DNode => ({ id: 'db', x: X.col, y: Y.mid, w: COL_W, h: 136, label, sub, icon: 'database', size: 'sm', tone });

/* ------------------------------------------------------------------ 1. mở bài */

const P1: Page = () => (
  <Page_.Cover
    index="2.1"
    kicker="Quy trình thiết kế · Bài 01"
    title={
      <>
        Mỗi quyết định
        <br />
        có <Em>cơ sở</Em>
      </>
    }
    question={QUESTION}
    scene={<LoopScene width={1040} />}
  />
);
P1.transition = kitCoverTransition;

function BoxWall() {
  const named = ['Kafka', 'Cassandra', 'Kubernetes', 'Cache 1', 'Cache 2', 'Cache 3'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const name = [0, 2, 5, 7, 8, 10].includes(i) ? named[[0, 2, 5, 7, 8, 10].indexOf(i)] : null;
        return (
          <div
            key={i}
            className="k-in"
            style={cv({
              '--d': `${200 + i * 55}ms`,
              '--fy': '10px',
              height: 74,
              borderRadius: 14,
              display: 'grid',
              placeItems: 'center',
              font: '500 22px/1 var(--k-mono)',
              letterSpacing: '.04em',
              color: name ? 'var(--k-soft)' : 'transparent',
              border: name ? '1px solid rgba(255,122,122,.45)' : '1px dashed rgba(255,255,255,.18)',
              background: name ? 'rgba(255,122,122,.06)' : 'rgba(255,255,255,.02)',
            })}
          >
            {name ?? '·'}
          </div>
        );
      })}
    </div>
  );
}

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống"
    glow="tr"
    titleSize="sm"
    title={
      <>
        12 hộp ngay, hay <Em>5 câu hỏi</Em> trước?
      </>
    }
  >
    <Compare
      height={520}
      left={{
        label: 'An · vẽ ngay',
        tone: 'bad',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <BoxWall />
            <Text style={{ fontSize: 32, ...MUTED }}>Trông rất chuyên nghiệp.</Text>
          </div>
        ),
      }}
      right={{
        label: 'Bình · hỏi rồi tính',
        tone: 'ok',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Stat value={116} unit="lượt chuyển hướng/s" label="trung bình" tone="ok" size={100} delay={500} />
            <Stat value={1} prefix="≈ " unit="link mới/s" tone="accent" size={100} delay={750} />
            <Text style={{ fontSize: 28, ...MUTED }}>giả định: 1 triệu người dùng/ngày, mỗi người bấm 10 link</Text>
          </div>
        ),
      }}
    />
    <Reveal delay={1300} style={{ marginTop: 30 }}>
      <Lede style={{ maxWidth: 1680 }}>
        “Con số hay yêu cầu nào buộc phải có <Em>Kafka</Em>?” An không chỉ ra được.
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
        Ba cách quen thuộc, <Em>ba kiểu hỏng</Em>
      </>
    }
  >
    <Grid cols={3} gap={36}>
      <IconCard icon="layers" tone="bad" title="Vẽ kiến trúc ngay" body="Giải bài toán chưa ai xác nhận: thừa (12 hộp cho 116 req/s) hoặc thiếu (quên link phải hết hạn)." delay={250} minHeight={440} />
      <IconCard icon="gear" tone="warn" title="Chọn công nghệ trước" body="“Dùng Kafka cho chắc”: chi phí học, vận hành, kiểu hỏng riêng, và không bảo vệ được khi bị hỏi." delay={500} minHeight={440} />
      <IconCard icon="clock" tone="warn" title="Hỏi và tính mãi" body="Không chốt: hết thời gian mà vẫn chưa có thiết kế nào." delay={750} minHeight={440} />
    </Grid>
    <Reveal delay={1250} style={{ marginTop: 44 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Câu hỏi thật: thứ tự nào khiến mỗi quyết định có cơ sở từ quyết định trước, và dừng ở <Em>độ sâu nào</Em> là đủ?
      </Lede>
    </Reveal>
  </Page_>
);

const HOUSE: [string, string][] = [
  ['Hỏi gia đình cần gì', 'yêu cầu'],
  ['Đo đất, đếm người ở', 'ước tính'],
  ['Vẽ mặt bằng', 'thiết kế tổng thể'],
  ['Bản vẽ điện nước', 'chi tiết'],
  ['Bão, cháy thì sao?', 'chịu áp lực'],
  ['Cân đối ngân sách', 'đánh đổi'],
];

const P4: Page = () => (
  <Page_
    eyebrow="Trực giác"
    glow="br"
    title={
      <>
        Xây nhà: không ai <Em>mua gạch</Em> trước
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1000px 1fr', gap: 80, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {HOUSE.map(([a, b], i) => (
          <div
            key={a}
            className="k-in"
            style={cv({
              '--d': `${200 + i * 120}ms`,
              '--fy': '12px',
              display: 'grid',
              gridTemplateColumns: '60px 1fr 330px',
              alignItems: 'center',
              padding: '20px 0',
              borderBottom: i < HOUSE.length - 1 ? '1px solid var(--k-line)' : undefined,
            })}
          >
            <span style={{ font: '500 24px/1 var(--k-mono)', color: 'var(--k-faint)' }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{ fontSize: 38 }}>{a}</span>
            <span className="k-serif" style={{ fontSize: 40, fontStyle: 'italic', color: 'var(--k-accent)' }}>
              → {b}
            </span>
          </div>
        ))}
      </div>
      <Fact tag="Chỗ phép ví dụ sai" tone="warn" size={40} delay={1100}>
        Nhà xây xong rất khó thêm tầng; phần mềm thêm dần, sửa dần. Nên quy trình là một <b>vòng lặp</b>, không phải đường thẳng.
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 2. tám bước, năm pha */

const stepCell = (n: number, name: string) => (
  <span>
    <Num tone="accent">{n}</Num>&nbsp;&nbsp;{name}
  </span>
);

const P5: Page = () => (
  <Page_
    eyebrow="Hình · tám bước 1/2"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Mỗi bước trả lời <Em>một câu hỏi</Em>, cho ra một đầu ra
      </>
    }
  >
    <Fit>
      <Table
        size={32}
        widths={['25%', '27%', '27%', '21%']}
        head={['Bước', 'Câu hỏi', 'Đầu ra', 'Bỏ qua thì']}
        rows={[
          [stepCell(1, 'Requirement Analysis'), 'Giải bài toán nào, tốt đến mức nào?', 'Yêu cầu chức năng, phi chức năng đo được, phạm vi loại trừ', <span style={BAD}>Giải nhầm bài toán</span>],
          [stepCell(2, 'Capacity Estimation'), 'Hệ thống lớn cỡ nào?', 'RPS trung bình và cao điểm, lưu trữ, băng thông', <span style={BAD}>Thừa hoặc thiếu theo cảm tính</span>],
          [stepCell(3, 'API Design'), 'Bên ngoài nói chuyện với hệ thống thế nào?', 'Endpoint, request, response, mã lỗi', <span style={BAD}>Ghép lại mới thấy lệch</span>],
          [stepCell(4, 'Database Design'), 'Lưu gì, ở đâu, truy cập ra sao?', 'Bảng, quan hệ, index, loại database', <span style={BAD}>Truy vấn chậm, mô hình khó đổi</span>],
        ]}
      />
    </Fit>
  </Page_>
);

const P6: Page = () => (
  <Page_
    eyebrow="Hình · tám bước 2/2"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Bỏ qua bước nào cũng để lại <Em>một hậu quả</Em>
      </>
    }
  >
    <Fit>
      <Table
        size={32}
        widths={['25%', '27%', '27%', '21%']}
        head={['Bước', 'Câu hỏi', 'Đầu ra', 'Bỏ qua thì']}
        rows={[
          [stepCell(5, 'High-Level Design'), 'Gồm thành phần nào, dữ liệu chảy ra sao?', 'Sơ đồ kiến trúc và luồng dữ liệu', <span style={BAD}>Không ai thấy bức tranh chung</span>],
          [stepCell(6, 'Detailed Design'), 'Chỗ khó nhất hoạt động thế nào?', 'Chi tiết các thành phần và luồng quan trọng', <span style={BAD}>Chỗ khó bỏ ngỏ đến lúc cài đặt</span>],
          [stepCell(7, 'Scaling & Reliability'), 'Tải tăng hoặc một thành phần chết thì sao?', 'Điểm nghẽn, cách mở rộng, cách chịu lỗi', <span style={BAD}>Sập đúng lúc đông người nhất</span>],
          [stepCell(8, 'Trade-off Analysis'), 'Chọn thế này thì mất gì?', 'Lý do chọn, phương án bị loại, cái giá', <span style={BAD}>Không bảo vệ được quyết định</span>],
        ]}
      />
    </Fit>
  </Page_>
);

const PHASES: { id: string; label: string; sub: string; icon: DNode['icon'] }[] = [
  { id: 'p1', label: 'Hiểu', sub: 'bước 1', icon: 'file' },
  { id: 'p2', label: 'Đo', sub: 'bước 2', icon: 'gauge' },
  { id: 'p3', label: 'Định hình', sub: 'bước 3–6', icon: 'layers' },
  { id: 'p4', label: 'Thử dưới áp lực', sub: 'bước 7', icon: 'bolt' },
  { id: 'p5', label: 'Cân nhắc và chốt', sub: 'bước 8', icon: 'split' },
];

const P7: Page = () => (
  <Page_
    eyebrow="Ghi nhớ nhanh"
    glow="c"
    title={
      <>
        Tám bước gom thành <Em>năm pha</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={270}
        maxScale={1.2}
        nodes={PHASES.map((p, i) => ({ id: p.id, x: 125 + i * 287.5, y: 135, w: 226, h: 220, label: p.label, sub: p.sub, icon: p.icon, size: 'md', tone: i === 2 ? 'accent' : undefined }))}
        edges={PHASES.slice(1).map((p, i) => ({ from: PHASES[i].id, to: p.id, dur: 2.8, delay: -i * 0.6 }))}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 24 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Năm pha này cũng là xương sống của các quy trình dài hơn: <b>HLD 10 bước</b> và <b>LLD 12 bước</b>, ở cuối bài.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3. bước 1: yêu cầu */

function ReqCol({ tag, tone, items, delay }: { tag: ReactNode; tone: 'accent' | 'ok' | 'warn' | 'dim'; items: ReactNode[]; delay: number }) {
  return (
    <Glass tone={tone} delay={delay} style={{ padding: '36px 40px', height: '100%' }}>
      <Label style={{ color: `var(--k-${tone === 'dim' ? 'muted' : tone})` }}>{tag}</Label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 26 }}>
        {items.map((t, i) => (
          <div key={i} style={{ fontSize: 33, lineHeight: 1.35, color: 'var(--k-soft)', paddingLeft: 22, borderLeft: '2px solid var(--k-line)' }}>
            {t}
          </div>
        ))}
      </div>
    </Glass>
  );
}

const P8: Page = () => (
  <Page_
    eyebrow="Bước 1 · yêu cầu"
    glow="tl"
    title={
      <>
        Đề bài ngắn thành <Em>ba danh sách</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr 0.85fr', gap: 28, alignItems: 'stretch' }}>
      <ReqCol
        tag="Chức năng · làm gì"
        tone="accent"
        delay={200}
        items={['Gửi URL dài, nhận lại link ngắn', 'Bấm link ngắn → chuyển hướng đến URL dài', 'Link có thể đặt ngày hết hạn']}
      />
      <ReqCol
        tag="Phi chức năng · số giả định"
        tone="ok"
        delay={400}
        items={[
          <>1 triệu người dùng/ngày × 10 link; đọc/ghi ≈ <Num>100:1</Num></>,
          <>≥ 99/100 lượt chuyển hướng dưới <Num>100 ms</Num></>,
          'Link sống 5 năm, không đổi đích',
          'Một máy chủ ứng dụng chết, dịch vụ không ngừng',
        ]}
      />
      <ReqCol tag="Ngoài phạm vi" tone="dim" delay={600} items={['Thống kê lượt bấm thời gian thực', 'Đăng nhập, quản lý tài khoản']} />
    </div>
    <Reveal delay={1200} style={{ marginTop: 34, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="bad" keepCase>
        “nhanh” không phải yêu cầu
      </Chip>
      <Chip tone="ok" keepCase>
        “hầu hết lượt dưới 100 ms” mới kiểm tra được
      </Chip>
    </Reveal>
  </Page_>
);

const P9: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" titleSize="sm" title={<>Chức năng hay <Em>phi chức năng</Em>?</>}>
    <QA
      q="Phân loại từng câu, và viết lại câu còn mơ hồ thành yêu cầu đo được: (a) “Người dùng xem được số lượt bấm của link mình tạo.” (b) “Hệ thống phải nhanh.” (c) “Không mất link đã tạo.”"
      a={
        <>
          (a) <b style={OK}>Chức năng</b>: hệ thống <i>làm</i> gì. (b) Phi chức năng, còn mơ hồ → “99% lượt chuyển hướng hoàn tất dưới 100 ms (giả định)”. (c) Phi chức năng (độ bền dữ liệu) → “link
          đã tạo truy cập được trong 5 năm, kể cả khi một máy hỏng”.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 4. bước 2: ước tính */

const calc = (s: string) => <Num>{s}</Num>;
const res = (s: ReactNode, tone?: 'ok' | 'warn' | 'accent') => <b style={tone ? { color: `var(--k-${tone})` } : undefined}>{s}</b>;

const P10: Page = () => (
  <Page_
    eyebrow="Bước 2 · ước tính 1/2"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Đo trước khi vẽ: <Em>tải</Em> và băng thông
      </>
    }
  >
    <Reveal delay={150} style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 8 }}>
      <Chip tone="accent">1.000.000 người dùng/ngày</Chip>
      <Chip tone="accent">10 lượt bấm/người</Chip>
      <Chip tone="warn">phản hồi 1 KB (giả định)</Chip>
      <Chip tone="warn">cao điểm ×3 (giả định)</Chip>
    </Reveal>
    <Fit>
      <Table
        compact
        size={31}
        hi={2}
        widths={['32%', '36%', '32%']}
        head={['Đại lượng', 'Phép tính', 'Kết quả']}
        rows={[
          ['Lượt chuyển hướng/ngày', calc('1.000.000 × 10'), res('10.000.000 lượt/ngày')],
          ['RPS trung bình', calc('10.000.000 ÷ 86.400 s'), res('≈ 116 req/s')],
          ['RPS cao điểm', calc('116 × 3'), res('≈ 350 req/s', 'warn')],
          ['Dữ liệu phản hồi/ngày', calc('10.000.000 × 1 KB'), res('≈ 10 GB/ngày')],
          ['Băng thông trung bình', calc('10 GB ÷ 86.400 s'), res(<>≈ 116 KB/s <span style={MUTED}>(≈ 0,9 Mbit/s)</span></>)],
          ['Băng thông cao điểm', calc('116 KB/s × 3'), res(<>≈ 350 KB/s <span style={MUTED}>(≈ 2,8 Mbit/s)</span></>)],
        ]}
      />
    </Fit>
  </Page_>
);

const P11: Page = () => (
  <Page_
    eyebrow="Bước 2 · ước tính 2/2"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Ghi ít, lưu <Em>≈ 91 GB</Em> sau 5 năm
      </>
    }
  >
    <Reveal delay={150} style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 8 }}>
      <Chip tone="accent">đọc/ghi 100:1</Chip>
      <Chip tone="warn">bản ghi 500 byte (giả định)</Chip>
      <Chip tone="accent">lưu 5 năm</Chip>
    </Reveal>
    <Fit>
      <Table
        size={34}
        hi={3}
        widths={['32%', '36%', '32%']}
        head={['Đại lượng', 'Phép tính', 'Kết quả']}
        rows={[
          ['Link mới/ngày', calc('10.000.000 ÷ 100'), res('100.000 link/ngày')],
          ['Link mới/giây', calc('100.000 ÷ 86.400'), res('≈ 1,2 link/giây')],
          ['Số link sau 5 năm', calc('100.000 × 365 × 5'), res('182.500.000 link')],
          ['Dung lượng 5 năm', calc('182.500.000 × 500 byte'), res('≈ 91 GB', 'ok')],
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ marginTop: 14 }}>
      <Text style={{ fontSize: 28, ...MUTED }}>86.400 = số giây trong một ngày · hệ thập phân: 1 GB = 1.000.000 KB</Text>
    </Reveal>
  </Page_>
);

const P12: Page = () => (
  <Page_
    eyebrow="Đọc kết quả"
    glow="c"
    titleSize="sm"
    title={
      <>
        Bậc độ lớn này <Em>không đòi</Em> Kafka
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0, marginTop: 10 }}>
      <Stat value={350} prefix="≈ " unit="req/s" label="cao điểm: vài trăm" tone="warn" size={128} delay={200} labelW={460} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 56 }}>
        <Stat value={1.2} decimals={1} prefix="≈ " unit="ghi/s" label="khoảng một lần ghi mỗi giây" tone="accent" size={128} delay={420} labelW={460} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 56 }}>
        <Stat value={91} prefix="≈ " unit="GB" label="sau 5 năm: chừng một trăm GB" tone="ok" size={128} delay={640} labelW={460} />
      </div>
    </div>
    <Reveal delay={1100} style={{ marginTop: 64 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Chỉ cần đúng <Em>bậc độ lớn</Em>: 116 hay 116.000 req/s là hai kiến trúc khác hẳn nhau.
      </Lede>
    </Reveal>
    <Reveal delay={1400} style={{ marginTop: 30 }}>
      <Chip tone="warn">ước tính sơ bộ: chưa tính overhead mạng, biến động tải; giả định cần đo thật</Chip>
    </Reveal>
  </Page_>
);

const P13: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" titleSize="sm" title={<>Tính tay một dịch vụ <Em>khác</Em></>}>
    <QA
      q="300.000 người dùng mỗi ngày, mỗi người 20 request, phản hồi trung bình 2 KB, hệ số cao điểm ×3. Tính request mỗi ngày, RPS trung bình, RPS cao điểm và dữ liệu phản hồi mỗi ngày."
      a={
        <>
          <Num>300.000 × 20 = 6.000.000</Num> request/ngày · <Num>6.000.000 ÷ 86.400 ≈</Num> <b>69 req/s</b> · <Num>69 × 3 ≈</Num> <b style={WARN}>208 req/s</b> ·{' '}
          <Num>6.000.000 × 2 KB = 12.000.000 KB =</Num> <b style={OK}>12 GB/ngày</b>. Lỗi hay gặp: quên chia 86.400, nhầm KB với MB.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 5. bước 3–6 */

const API_LINE = { fontSize: 34, color: 'var(--k-soft)', marginTop: 12, lineHeight: 1.45 } as const;
const CODE_H = { fontSize: 40, display: 'block' } as const;

const P14: Page = () => (
  <Page_
    eyebrow="Bước 3 và 4"
    glow="tr"
    title={
      <>
        API là <Em>hợp đồng</Em>, dữ liệu là hình dạng
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36 }}>
      <Glass tone="accent" delay={200} style={{ padding: '44px 50px' }}>
        <Label style={{ color: 'var(--k-accent)' }}>API · mức phác thảo</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 44, marginTop: 34 }}>
          <div>
            <span style={CODE_H}>
              <Num tone="accent">POST /links</Num>
            </span>
            <div style={API_LINE}>
              gửi <Num>{'{long_url, expires_at?}'}</Num>
              <br />→ <b style={OK}>201</b> <Num>{'{short_url}'}</Num> · <b style={BAD}>400</b> URL sai
            </div>
          </div>
          <div>
            <span style={CODE_H}>
              <Num tone="accent">{'GET /{code}'}</Num>
            </span>
            <div style={API_LINE}>
              → <b style={OK}>302</b> đến URL dài (header <Num>Location</Num>)
              <br />
              <b style={BAD}>404</b> không tồn tại · <b style={BAD}>410</b> đã hết hạn
            </div>
          </div>
        </div>
      </Glass>
      <Glass tone="ok" delay={450} style={{ padding: '44px 50px' }}>
        <Label style={{ color: 'var(--k-ok)' }}>Dữ liệu · mức phác thảo</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30, marginTop: 34 }}>
          <span style={{ fontSize: 34, lineHeight: 1.4 }}>
            <Num tone="ok">links(code, long_url, created_at, expires_at)</Num>
          </span>
          <div style={{ ...API_LINE, marginTop: 0 }}>
            <Num>code</Num> là khoá chính · thao tác nóng nhất: <b>tra theo một khoá</b>, hầu như không ghép bảng
          </div>
          <div style={{ ...API_LINE, marginTop: 0 }}>
            đọc nhiều hơn ghi <Num>100:1</Num> → ưu tiên <b style={OK}>tốc độ đọc theo khoá</b>
          </div>
        </div>
      </Glass>
    </div>
    <Reveal delay={1100} style={{ marginTop: 34 }}>
      <Text style={{ fontSize: 34, ...MUTED }}>Viết API sớm để lộ chỗ mơ hồ của yêu cầu trước khi vẽ kiến trúc.</Text>
    </Reveal>
  </Page_>
);

const P15: Page = () => (
  <Page_
    eyebrow="Hình · v0"
    glow="c"
    titleSize="sm"
    title={
      <>
        v0: một máy chủ, một database là <Em>đủ</Em>
      </>
    }
  >
    <Diagram
        width={ARCH_W}
        height={ARCH_H}
        scale={ARCH_SCALE}
        nodes={[
          userNode('cao điểm 350 req/s'),
          { id: 'a', x: X.app, y: Y.mid, w: GROUP_W, h: GROUP_H, label: 'Máy chủ ứng dụng', sub: '1 bản', icon: 'server', size: 'md', tone: 'accent' },
          dbNode('Database', '≈ 91 GB sau 5 năm', 'ok'),
        ]}
        edges={[
          { from: 'u', to: 'a', dur: 2.8 },
          { from: 'a', to: 'db', tone: 'ok', dur: 3.2, delay: -1.2 },
        ]}
      />
    <Reveal delay={1100} style={{ marginTop: 18, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="ok">mỗi hộp giải thích được bằng bước 2, 3, 4</Chip>
      <Chip tone="warn">chưa đạt: một máy chủ chết, dịch vụ ngừng</Chip>
    </Reveal>
  </Page_>
);

const P16: Page = () => (
  <Page_
    eyebrow="Bước 6 · chi tiết"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Bước 6: đào sâu <Em>chỗ khó nhất</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 640px', gap: 70, alignItems: 'center' }}>
      <Stack est={150}>
        <Row icon="alert" tone="warn" titleSize={44} title="Sinh mã ngắn, không trùng?" body="ngắn đến đâu (vd 7 ký tự)? đoán mò được không? hai request cùng lúc?" delay={200} />
        <Row icon="split" tone="accent" titleSize={44} title="So vài hướng" body="ngẫu nhiên rồi kiểm tra trùng · đếm tăng dần rồi đổi thành chuỗi ngắn" delay={420} />
        <Row icon="check" tone="ok" titleSize={44} title="Chọn và ghi lý do" body="ngẫu nhiên 7 ký tự (62 ký tự khả dĩ), trùng thì sinh lại; giá: mỗi lần tạo phải kiểm tra trùng" delay={640} />
      </Stack>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, paddingLeft: 56, borderLeft: '1px solid var(--k-line)' }}>
        <div>
          <Label>
            <span style={{ textTransform: 'none' }}>62⁷</span> · không gian mã
          </Label>
          <div style={{ marginTop: 12 }}>
            <Stat value={3.5} decimals={1} prefix="≈ " unit="nghìn tỉ" tone="ok" size={112} delay={600} labelW={560} />
          </div>
        </div>
        <div>
          <Label>link cần trong 5 năm</Label>
          <div style={{ marginTop: 12 }}>
            <Stat value={182.5} decimals={1} unit="triệu" label="nhỏ hơn rất nhiều → trùng hiếm" tone="accent" size={112} delay={850} labelW={560} />
          </div>
        </div>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 6. bước 7: áp lực, v1 */

const P17: Page = () => (
  <Page_
    eyebrow="Bước 7 · áp lực"
    glow="br"
    titleSize="sm"
    title={
      <>
        Tải ×10, <Em>một thành phần chết</Em>: v0 gãy ở đâu?
      </>
    }
  >
    <Diagram
        width={ARCH_W}
        height={ARCH_H}
        scale={ARCH_SCALE}
        nodes={[
          userNode('cao điểm 3.500 req/s', 'warn'),
          { id: 'a', x: X.app, y: Y.mid, w: GROUP_W, h: GROUP_H, label: 'Máy chủ ứng dụng', sub: '1 bản · SPOF', icon: 'server', size: 'md', tone: 'warn' },
          dbNode('Database · SPOF', '~1.000 req/s · giả định', 'bad'),
        ]}
        edges={[
          { from: 'u', to: 'a', tone: 'warn', label: '350 × 10', dur: 1.6 },
          { from: 'a', to: 'db', tone: 'bad', dur: 1.6, delay: -0.8 },
        ]}
      />
    <Reveal delay={1100} style={{ marginTop: 18, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="bad">điểm nghẽn: database chạm giới hạn trước</Chip>
      <Chip tone="warn">SPOF: hỏng một chỗ là cả hệ thống hỏng</Chip>
    </Reveal>
  </Page_>
);

const P18: Page = () => (
  <Page_
    eyebrow="Hình · v1"
    glow="c"
    titleSize="sm"
    title={
      <>
        v1: mỗi hộp mới trả lời <Em>một áp lực</Em>
      </>
    }
  >
    <Diagram
        width={ARCH_W}
        height={ARCH_H}
        scale={ARCH_SCALE}
        nodes={[
          userNode('cao điểm 3.500 req/s'),
          { id: 'lb', x: X.lb, y: Y.mid, w: 190, h: 150, label: 'Bộ chia tải', sub: 'tải ×10', icon: 'balancer', size: 'sm', tone: 'accent' },
          // khung "Máy chủ ứng dụng (2 bản)" như fig-v1 của bài: cùng tâm với máy chủ của v0, nhãn nằm ở khe giữa hai bản
          { id: 'g', x: X.app, y: Y.mid, w: GROUP_W, h: GROUP_H, label: 'Máy chủ ứng dụng', sub: '2 bản' },
          { id: 'a1', x: X.app, y: Y.top, w: APP_W - 20, h: APP_H - 16, label: 'Bản 1', size: 'sm' },
          { id: 'a2', x: X.app, y: Y.bot, w: APP_W - 20, h: APP_H - 16, label: 'Bản 2', sub: 'một máy chết', size: 'sm', tone: 'accent' },
          { id: 'c', x: X.col, y: Y.cache, w: COL_W, h: 116, label: 'Bộ nhớ đệm', sub: 'database nghẽn', icon: 'cache', size: 'sm', tone: 'accent' },
          dbNode('Database chính', '≈ 91 GB sau 5 năm'),
          { id: 'r', x: X.col, y: Y.rep, w: COL_W, h: 116, label: 'Bản sao database', sub: 'dự phòng dữ liệu', icon: 'copy', size: 'sm', tone: 'accent' },
        ]}
        edges={[
          { from: 'u', to: 'lb', dur: 2.6 },
          { from: 'lb', to: 'g', dur: 3, delay: -0.4 },
          { from: 'g', to: 'c', label: '1', dur: 3.2, delay: -0.8 },
          { from: 'g', to: 'db', tone: 'ok', label: '2', dur: 4.2, delay: -2.2 },
          { from: 'db', to: 'r', tone: 'ok', dur: 3.4, delay: -0.6 },
        ]}
      />
    <Reveal delay={1200} style={{ marginTop: 18, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="ok">1 · hỏi bộ nhớ đệm trước → 2 · thiếu mới đọc database</Chip>
    </Reveal>
  </Page_>
);

const P19: Page = () => (
  <Page_
    eyebrow="Kiểm tra bằng số"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Kiểm tra v1: database chỉ còn <Em>350 req/s</Em>
      </>
    }
  >
    <Fit>
      <Bars
        labelW="auto"
        max={4000}
        items={[
          { label: 'v0 · cao điểm', value: 350, tone: 'ok', text: '350' },
          { label: '×10 · không cache', value: 3500, tone: 'bad', text: '3.500 req/s' },
          { label: '×10 · cache trả 90% (giả định)', value: 350, tone: 'ok', text: '350' },
        ]}
        marks={[{ value: 1000, label: 'database ~1.000 req/s (giả định)', tone: 'warn' }]}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="ok" keepCase>
        3.500 × 10% = 350 req/s xuống database
      </Chip>
      <Chip tone="warn">90% phải đo thật, không có sẵn</Chip>
    </Reveal>
  </Page_>
);

const P20: Page = () => (
  <Page_
    eyebrow="Bước 8 · đánh đổi"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Mỗi hộp mới có <Em>một cái giá</Em>
      </>
    }
  >
    <Fit>
      <Table
        size={34}
        widths={['22%', '36%', '42%']}
        head={['Thành phần', 'Được', 'Mất']}
        rows={[
          ['Bộ nhớ đệm', <span style={OK}>phần lớn lượt chuyển hướng trả từ cache, đọc database giảm mạnh</span>, <span style={WARN}>có thể trả dữ liệu cũ (link vừa hết hạn vẫn chuyển hướng); thêm thứ phải vận hành</span>],
          ['Bộ chia tải', <span style={OK}>chia tải, chịu lỗi tầng ứng dụng</span>, <span style={WARN}>chính nó thành SPOF mới; phải vận hành</span>],
          ['Bản sao database', <span style={OK}>dữ liệu dự phòng, bớt tải đọc</span>, <span style={WARN}>thêm chi phí lưu trữ; bản sao có thể cũ hơn bản chính</span>],
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 18 }}>
      <Chip tone="bad" keepCase>
        không thêm cache khi tải còn xa giới hạn (v0 ở 350 req/s) hoặc dữ liệu phải luôn mới
      </Chip>
    </Reveal>
  </Page_>
);

const P21: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" titleSize="sm" title={<>v0 dưới áp lực: <Em>SPOF</Em> và điểm nghẽn</>}>
    <QA
      q="Trong v0 (một máy chủ + một database): (a) thành phần nào là SPOF? (b) Tải ×10, thành phần nào nhiều khả năng nghẽn đầu tiên (giả định database chịu cỡ 1.000 req/s)? (c) Thêm gì cho (b), và cái giá của nó?"
      a={
        <>
          (a) <b>Cả hai</b>: máy chủ ứng dụng lẫn database. (b) <b style={BAD}>Database</b>: mọi lượt chuyển hướng đều đọc từ nó, 3.500 so với ~1.000 req/s. (c) Vd <b style={OK}>bộ nhớ đệm</b>: bớt tải
          đọc, đổi lại có thể trả dữ liệu cũ. “Thêm Kafka” là chọn công nghệ trước áp lực: tải ở đây là đọc theo khoá.
        </>
      }
    />
  </Page_>
);

const P22: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" titleSize="sm" title={<>Đội này đã <Em>bỏ qua</Em> bước nào?</>}>
    <QA
      q="(a) Sập khi 5.000 người truy cập cùng lúc; không ai từng tính tải dự kiến. (b) Backend và mobile hiểu khác nhau về endpoint tạo link, ghép lại mới thấy lệch. (c) “Vì sao chọn Cassandra?”, không ai trả lời được."
      a={
        <>
          (a) <b>Bước 2</b> Capacity Estimation (và bước 7 nếu không thử tải ×10). (b) <b>Bước 3</b> API Design: hợp đồng chưa được viết ra trước. (c) <b>Bước 8</b> Trade-off Analysis: thiếu lý do,
          phương án bị loại, cái giá. Gán (c) cho bước 4 cũng hợp lý một phần.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 7. vòng lặp, ba phiên bản */

const LOOP_W = 1680;
const LOOP_H = 560;
const LX = [160, 500, 840, 1180, 1520];
const LY = [84, 476];
const LOOP_STEPS = [
  'Phân tích yêu cầu',
  'Ước tính tải',
  'Thiết kế API',
  'Thiết kế mô hình dữ\u00a0liệu',
  'Kiến trúc tổng thể',
  'Thiết kế luồng dữ\u00a0liệu',
  'Khả năng mở rộng',
  'Độ tin cậy và bảo\u00a0mật',
  'Phân tích đánh đổi',
  'Kiến trúc cuối cùng',
];
const LOOP_NODES: DNode[] = LOOP_STEPS.map((label, i) => ({
  id: `s${i + 1}`,
  x: i < 5 ? LX[i] : LX[9 - i],
  y: i < 5 ? LY[0] : LY[1],
  w: 270,
  h: 136,
  label,
  sub: `bước ${i + 1}`,
  size: 'sm',
  tone: i === 6 || i === 8 ? 'warn' : i === 9 ? 'ok' : undefined,
}));
const LOOP_EDGES: DEdge[] = LOOP_STEPS.slice(1).map((_, i) => ({ from: `s${i + 1}`, to: `s${i + 2}`, pulse: false }));

/** Ba mũi tên quay lại (vẽ đè lên sơ đồ, cùng hệ toạ độ). */
const BACK: { d: string; end: [number, number]; c2: [number, number]; label: string; lx: number; ly: number; dur: number; delay: number }[] = [
  { d: 'M1130 406 C 1130 300, 560 300, 560 154', end: [560, 154], c2: [560, 300], label: 'số đo không khớp giả định', lx: 845, ly: 296, dur: 4.2, delay: 0 },
  { d: 'M1240 406 C 1240 300, 1460 300, 1460 154', end: [1460, 154], c2: [1460, 300], label: 'số đo không đạt yêu cầu', lx: 1350, ly: 236, dur: 4.2, delay: -1.4 },
  { d: 'M440 406 C 440 300, 200 300, 200 154', end: [200, 154], c2: [200, 300], label: 'cái giá buộc đổi yêu cầu', lx: 320, ly: 236, dur: 4.2, delay: -2.8 },
];

function LoopFigure() {
  const warn = 'var(--k-warn)';
  return (
    <div style={{ position: 'relative', width: LOOP_W, height: LOOP_H, margin: '0 auto' }}>
      <Diagram width={LOOP_W} height={LOOP_H} scale={1} nodes={LOOP_NODES} edges={LOOP_EDGES} />
      <svg width={LOOP_W} height={LOOP_H} viewBox={`0 0 ${LOOP_W} ${LOOP_H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
        {BACK.map((b, i) => {
          const ang = (Math.atan2(b.end[1] - b.c2[1], b.end[0] - b.c2[0]) * 180) / Math.PI;
          return (
            <g key={i} className="k-in" style={cv({ '--d': `${900 + i * 250}ms`, '--fy': '0px', color: warn })}>
              <path className="k-edge" d={b.d} stroke={warn} data-dash={1} style={{ opacity: 0.85 }} />
              <path className="k-ah" d="M-15 -9 L0 0 L-15 9" stroke={warn} transform={`translate(${b.end[0]} ${b.end[1]}) rotate(${ang})`} />
              <path className="k-comet" d={b.d} pathLength={100} stroke={warn} style={cv({ '--dur': `${b.dur}s`, '--cd': `${b.delay}s` })} />
              <text className="k-elabel" x={b.lx} y={b.ly + 8} textAnchor="middle">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const P23: Page = () => (
  <Page_
    eyebrow="Hình · vòng lặp HLD 10 bước"
    glow="c"
    titleSize="sm"
    title={
      <>
        Quy trình là <Em>vòng lặp</Em>, không phải đường thẳng
      </>
    }
  >
    <LoopFigure />
    <Reveal delay={1500} style={{ marginTop: 22, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="warn">quay lại sớm = sửa còn rẻ</Chip>
      <Chip tone="dim">HLD: bước 7 = mở rộng · bước 9 = đánh đổi</Chip>
    </Reveal>
  </Page_>
);

const P24: Page = () => (
  <Page_
    eyebrow="Hình · năm pha"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Ba quy trình khác độ dài, <Em>cùng năm pha</Em>
      </>
    }
  >
    <Fit>
      <Table
        size={38}
        hi={1}
        widths={['25%', '9%', '7%', '15%', '23%', '21%']}
        head={['Quy trình', 'Hiểu', 'Đo', 'Định hình', 'Thử dưới áp lực', 'Cân nhắc và chốt']}
        rows={[
          ['8 bước tổng quát', calc('1'), calc('2'), calc('3–6'), calc('7'), calc('8')],
          ['10 bước HLD', calc('1'), calc('2'), calc('3–6'), calc('7–8'), calc('9–10')],
          ['12 bước LLD', calc('1–2'), <span style={MUTED}>—</span>, calc('3–9'), calc('10–11'), calc('12')],
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 18 }}>
      <Text style={{ fontSize: 30, ...MUTED }}>Hai cột phải là cách nhóm của khoá học để thấy tương quan, không phải chuẩn công nghiệp.</Text>
    </Reveal>
  </Page_>
);

const LLD: { phase: string; tone: 'accent' | 'ok' | 'warn' | 'dim'; steps: [number, string][] }[] = [
  { phase: 'Hiểu', tone: 'accent', steps: [[1, 'Requirement Analysis'], [2, 'Identify Use Cases']] },
  { phase: 'Đo', tone: 'dim', steps: [] },
  {
    phase: 'Định hình',
    tone: 'accent',
    steps: [
      [3, 'Entities and Objects'],
      [4, 'Responsibilities'],
      [5, 'Relationships'],
      [6, 'Classes and Interfaces'],
      [7, 'Design Principles and Patterns'],
      [8, 'Class and Sequence Diagram'],
      [9, 'Business Logic'],
    ],
  },
  { phase: 'Thử dưới áp lực', tone: 'warn', steps: [[10, 'Edge Cases and Concurrency'], [11, 'Unit Testing']] },
  { phase: 'Cân nhắc và chốt', tone: 'ok', steps: [[12, 'Refactoring']] },
];

const P25: Page = () => (
  <Page_
    eyebrow="LLD 12 bước"
    glow="br"
    titleSize="sm"
    title={
      <>
        LLD: áp lực là <Em>trường hợp biên</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.6fr 1.3fr 1.05fr 0.85fr', gap: 20, alignItems: 'stretch' }}>
      {LLD.map((col, ci) => (
        <Glass key={col.phase} tone={col.tone} delay={200 + ci * 150} style={{ padding: '30px 26px' }}>
          <Label style={{ color: `var(--k-${col.tone === 'dim' ? 'muted' : col.tone})` }}>{col.phase}</Label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 22 }}>
            {col.steps.length === 0 ? (
              <div style={{ fontSize: 31, color: 'var(--k-faint)', lineHeight: 1.35 }}>không có bước riêng</div>
            ) : (
              col.steps.map(([n, s]) => (
                <div key={n} style={{ fontSize: 31, lineHeight: 1.3, color: n === 8 ? 'var(--k-text)' : 'var(--k-soft)' }}>
                  <Num tone={col.tone === 'dim' ? undefined : col.tone}>{n}</Num>&nbsp; {s}
                </div>
              ))
            )}
          </div>
        </Glass>
      ))}
    </div>
    <Reveal delay={1200} style={{ marginTop: 26 }}>
      <Text style={{ fontSize: 30, ...MUTED }}>Không phải tải ×10 mà là trường hợp biên và xử lý đồng thời, kiểm bằng unit test.</Text>
    </Reveal>
  </Page_>
);

const P26: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" titleSize="sm" title={<>Vẽ sơ đồ class <Em>ngay</Em> thì sao?</>}>
    <QA
      q="Một đồng nghiệp thiết kế hệ thống đặt chỗ bằng cách vẽ ngay sơ đồ class (bước 8 của LLD). Theo năm pha, họ đã nhảy qua pha nào, những bước nào trước sơ đồ, và hậu quả có thể là gì?"
      a={
        <>
          Nhảy qua pha <b>hiểu</b> (bước 1–2: yêu cầu, use case) và đầu pha <b>định hình</b> (bước 3–6: đối tượng, trách nhiệm, quan hệ, class và interface). Hậu quả: sơ đồ đẹp nhưng{' '}
          <b style={BAD}>không chắc đúng nghiệp vụ</b>, lộ thêm trường hợp là sửa lớn. Sửa: quay về liệt kê use case và đối tượng trước.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8. độ sâu, hỏng, quyết định */

const P27: Page = () => (
  <Page_
    eyebrow="Đánh đổi · khi nào dừng"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Làm kỹ đến đâu: theo <Em>độ khó đảo ngược</Em>
      </>
    }
  >
    <Compare
      height={440}
      left={{
        label: 'Khó đảo ngược · làm đủ',
        tone: 'warn',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <Text>Mô hình dữ liệu</Text>
            <Text>Ranh giới giữa các service</Text>
            <Text>Lựa chọn loại database</Text>
          </div>
        ),
      }}
      right={{
        label: 'Dễ đảo ngược · làm gọn',
        tone: 'ok',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <Text>Thêm bộ nhớ đệm sau khi đo</Text>
            <Text>Đổi thư viện</Text>
            <div style={{ marginTop: 14, paddingTop: 20, borderTop: '1px solid var(--k-line)', fontSize: 30, fontStyle: 'italic', color: 'var(--k-muted)' }}>
              Làm gọn, để dữ liệu đo thật dẫn đường.
            </div>
          </div>
        ),
      }}
    />
    <Reveal delay={1100} style={{ marginTop: 30, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="bad">quá kỹ: phân tích tê liệt</Chip>
      <Chip tone="warn">quá sơ: sai nền</Chip>
      <Chip tone="accent">phỏng vấn 45 phút: chốt yêu cầu và số nhanh, dồn thời gian cho chỗ khó</Chip>
    </Reveal>
  </Page_>
);

const P28: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Quy trình cũng hỏng, theo <Em>bốn kiểu</Em>
      </>
    }
  >
    <Fit>
      <Table
        compact
        size={29}
        widths={['24%', '36%', '40%']}
        head={['Kiểu hỏng', 'Triệu chứng', 'Giảm thiểu']}
        rows={[
          [<span style={BAD}>Sai bậc độ lớn (350 hay 350.000)</span>, 'Quá nhỏ: sập khi tải thật tới; quá to: tốn tiền, khó vận hành', <span style={OK}>Ghi đơn vị cạnh mỗi số, tính lại bằng đường khác, đối chiếu số đo thật</span>],
          [<span style={BAD}>Yêu cầu mơ hồ</span>, 'Giao đúng đề nhưng sai ý người đặt hàng', <span style={OK}>Hỏi lại; yêu cầu phi chức năng thành số kiểm tra được; ghi “ngoài phạm vi”</span>],
          [<span style={BAD}>Đi một chiều</span>, 'Số đo bước 7 mâu thuẫn giả định bước 2 mà vẫn giữ thiết kế cũ', <span style={OK}>Coi mũi tên ngược là bình thường; kiểm lại giả định sau mỗi vòng</span>],
          [<span style={BAD}>Áp máy móc</span>, 'Hết thời gian ở bước 2 mà chưa có kiến trúc', <span style={OK}>Chọn độ sâu theo rủi ro; dừng ước tính khi đã biết bậc độ lớn</span>],
        ]}
      />
    </Fit>
  </Page_>
);

const P29: Page = () => (
  <Page_
    eyebrow="Quyết định"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Không chắc làm kỹ đến đâu? Hỏi <Em>theo thứ tự</Em>
      </>
    }
  >
    <Fit>
      <Stack est={130}>
        <Row icon="alert" tone="bad" titleSize={42} title="Sai ở đây phải thiết kế lại cả hệ thống?" body={<><Num>1</Num> · có → làm kỹ bước này, xác nhận giả định với người liên quan</>} delay={200} />
        <Row icon="gauge" tone="warn" titleSize={42} title="Con số này đổi bậc độ lớn của lựa chọn?" body={<><Num>2</Num> · có → tính cẩn thận và ghi giả định</>} delay={400} />
        <Row icon="bolt" tone="accent" titleSize={42} title="Đây là chỗ khó nhất hoặc ít quen nhất?" body={<><Num>3</Num> · có → dành nhiều thời gian đào sâu nhất ở đây</>} delay={600} />
        <Row icon="check" tone="ok" titleSize={42} title="Còn lại: sai thì sửa rẻ về sau?" body={<><Num>4</Num> · có → làm gọn, ghi giả định, đo thật khi có dữ liệu</>} delay={800} />
      </Stack>
    </Fit>
  </Page_>
);

const P30: Page = () => (
  <Page_ eyebrow="Checkpoint 6" glow="c" align="top" titleSize="sm" title={<>Đo ra 150 ms, yêu cầu là <Em>100 ms</Em></>}>
    <QA
      q="Ở bước 7, bạn đo thử: mỗi lượt chuyển hướng thực tế mất 150 ms, trong khi yêu cầu ở bước 1 là “99% dưới 100 ms”. Theo tinh thần “quy trình là vòng lặp”, bạn làm gì tiếp?"
      a={
        <>
          (1) Giữ yêu cầu, <b>quay về bước 5–7</b> tìm nguyên nhân và thêm thành phần (vd bộ nhớ đệm nếu độ trễ đến từ database), kèm cái giá ở bước 8; hoặc (2) giá quá cao thì{' '}
          <b>quay về bước 1</b>, bàn lại xem 100 ms có thật cần. <b style={BAD}>Không</b> lặng lẽ bỏ yêu cầu hay giữ nguyên rồi hy vọng. Cách nào cũng ghi lý do ở bước 8.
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
      <Myth variant="card" myth="Quy trình là đi một lượt từ bước 1 đến 8" why="Dễ tin vì danh sách đánh số." truth="Ở bước 7, 8 thường phát hiện số đo hoặc yêu cầu cần chỉnh, và quay lại." delay={200} />
      <Myth variant="card" myth="Ước tính phải chính xác" why="Dễ tin vì có phép tính." truth="Cần bậc độ lớn: sai 20% thường không đổi thiết kế, sai ×1000 thì đổi." delay={400} />
      <Myth variant="card" myth="Chọn công nghệ là bước đầu tiên" why="Dễ tin vì tên công nghệ dễ nói nhất." truth="Công nghệ là kết quả của yêu cầu và con số, đến sau." delay={600} />
      <Myth variant="card" myth="Đề bài đã rõ, khỏi hỏi" why="Dễ tin vì đề ngắn trông đơn giản." truth="Đề càng ngắn càng nhiều giả định ngầm, như An và Bình." delay={800} />
    </Grid>
  </Page_>
);

const P32: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" title={<>Hiểu → đo → định hình → thử → <Em>chốt</Em></>} body="Mỗi quyết định dựa vào đầu ra của bước trước: yêu cầu → con số → API và dữ liệu → kiến trúc → áp lực → đánh đổi." delay={200} />
    <Point n="02" title="Bắt đầu đơn giản, chỉ thêm khi có áp lực" body="Bản đầu đáp ứng con số đo được; mỗi thành phần mới kèm cái giá. Công nghệ là kết quả, không phải điểm xuất phát." delay={420} />
    <Point n="03" title="Quy trình là vòng lặp, độ sâu phải vừa" body="Quay lại khi số đo hoặc đánh đổi bác bỏ giả định; làm kỹ chỗ rủi ro, khó đảo ngược nhất." delay={640} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '2.1 · Quy trình phân tích & thiết kế một hệ thống',
  createdAt: '2026-12-04T07:07:26.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1
  'Mở bài bằng câu hỏi trung tâm: nhận một đề bài trắng thì đi theo thứ tự nào để mỗi quyết định có cơ sở từ quyết định trước, và dừng ở đâu là đủ. Bài này dạy phương pháp, không dạy kỹ thuật chi tiết của từng bước; ta đi qua cả quy trình bằng một ví dụ duy nhất là dịch vụ rút gọn link.',
  // 2
  'Hai bạn cùng nhận đề rút gọn link cho chiến dịch marketing. An mở bảng trắng, mười phút vẽ xong mười hai hộp: Kafka, Cassandra, Kubernetes, ba tầng cache. Bình hỏi trước năm câu: ai dùng và để làm gì, mỗi ngày bao nhiêu link mới và bao nhiêu lượt bấm, link sống bao lâu, có cần thống kê lượt bấm không, chậm bao nhiêu thì khách khó chịu. Rồi Bình tính: với giả định một triệu người dùng mỗi ngày, mỗi người bấm mười link, hệ thống nhận khoảng 116 lượt chuyển hướng mỗi giây và chỉ khoảng một link mới mỗi giây. Nhóm hỏi An con số nào buộc phải có Kafka, An không trả lời được.',
  // 3
  'Ba cách làm quen thuộc. Vẽ kiến trúc ngay là giải một bài toán chưa ai xác nhận: thừa, mười hai hộp cho 116 request mỗi giây, hoặc thiếu, quên rằng link phải hết hạn được. Chọn công nghệ trước: công nghệ nào cũng có chi phí học, vận hành và kiểu hỏng riêng. Còn hỏi và tính mãi thì hỏng theo hướng ngược lại: hết giờ mà chưa có thiết kế. Câu hỏi thật là thứ tự và độ sâu.',
  // 4
  'Phép ví dụ xây nhà: hỏi gia đình cần gì, đo đất và đếm người, vẽ mặt bằng, bản vẽ điện nước ở chỗ phức tạp, tự hỏi bão hay cháy thì sao, cân đối ngân sách. Không ai mua gạch trước khi biết xây gì. Nhưng chỗ sai: nhà xây xong khó thêm tầng, phần mềm thì thêm dần và sửa dần được, nên quy trình là vòng lặp. Phát hiện số đo sai thì quay lại sửa.',
  // 5
  'Bản đồ toàn cảnh, nửa đầu. Mỗi bước trả lời một câu hỏi và cho ra một đầu ra cụ thể. Bước 1 yêu cầu, bước 2 ước tính, bước 3 API, bước 4 database. Chỉ vào cột cuối: bỏ qua bước nào thì để lại hậu quả gì.',
  // 6
  'Nửa sau: high-level design, detailed design, scaling và reliability, trade-off analysis. Bước 8 là bước hay bị quên nhất, và chính nó giúp bạn bảo vệ được quyết định khi bị hỏi.',
  // 7
  'Ghi nhớ nhanh: bước 1 và 2 là hiểu và đo; bước 3 đến 6 là định hình; bước 7 là thử dưới áp lực; bước 8 là cân nhắc và chốt. Năm pha này sẽ quay lại ở cuối bài, khi ta so với quy trình HLD mười bước và LLD mười hai bước.',
  // 8
  'Bước 1. Đề bài luôn ngắn hơn bài toán thật, nên việc đầu tiên là biến nó thành ba danh sách. Yêu cầu chức năng là hệ thống phải làm gì. Yêu cầu phi chức năng là làm tốt đến mức nào, và một yêu cầu phi chức năng tốt có con số; các số ở đây là giả định của bài. Chữ nhanh không phải yêu cầu; hầu hết lượt dưới 100 ms mới là yêu cầu, vì kiểm tra được. Mục ngoài phạm vi là lời hứa rằng những thứ đó cố ý không có.',
  // 9
  'Cho học viên tự phân loại trước khi bấm. Câu c hay bị xếp nhầm vào chức năng; gợi ý tự hỏi: câu đó nói hệ thống làm việc gì, hay làm việc đó tốt đến đâu?',
  // 10
  'Bước 2: đo trước khi vẽ. Ước tính chỉ dùng nhân và chia, kèm đơn vị. Mười triệu lượt mỗi ngày chia 86.400 giây ra khoảng 116 request mỗi giây; cao điểm nhân ba, giả định, ra khoảng 350. Phản hồi một KB, giả định, ra khoảng mười GB mỗi ngày, tức băng thông trung bình khoảng 116 KB mỗi giây và cao điểm khoảng 350 KB mỗi giây. Cao điểm là mức tải lớn nhất trong ngày; hệ thống phải chịu được cao điểm chứ không chỉ trung bình.',
  // 11
  'Phía ghi: tỉ lệ đọc ghi 100 trên 1 nên chỉ khoảng một trăm nghìn link mới mỗi ngày, tức khoảng 1,2 link mỗi giây. Năm năm là 182,5 triệu link; mỗi bản ghi 500 byte, giả định, ra khoảng 91 GB. Trên bản web có một máy tính nhỏ để học viên tự đổi giả định và thấy bậc độ lớn thay đổi.',
  // 12
  'Đọc kết quả: vài trăm request mỗi giây ở cao điểm, khoảng một lần ghi mỗi giây, chừng một trăm GB dữ liệu. Đó là bậc độ lớn mà một thiết kế đơn giản thường xử lý được; nó không tự biện minh cho Kafka và ba tầng cache. Ước tính không cần chính xác, chỉ cần đúng bậc độ lớn, vì 116 và 116.000 request mỗi giây dẫn tới hai kiến trúc khác hẳn. Và đây là ước tính sơ bộ, giả định phải được xác nhận bằng số đo thật.',
  // 13
  'Cho học viên tính tay. Nếu lệch dưới mười phần trăm là chuyện làm tròn; lệch cả bậc độ lớn thì kiểm tra đơn vị.',
  // 14
  'Bước 3 và 4. API là hợp đồng mở ra cho bên ngoài: endpoint nào, gửi gì, nhận gì, báo lỗi ra sao. Nhắc mã trạng thái: 2xx thành công, 3xx chuyển hướng, 4xx lỗi do phía gọi. Nhìn vào API, thao tác nóng nhất là tra một mã để lấy URL dài, tra theo một khoá. Kết hợp với tỉ lệ đọc ghi 100 trên 1, ta biết nên ưu tiên tốc độ đọc theo khoá; chọn công nghệ cụ thể học ở các module về dữ liệu.',
  // 15
  'Bước 5: bản đơn giản nhất đáp ứng con số đo. Người dùng gọi vào máy chủ ứng dụng, máy chủ đọc ghi bảng links. Mọi hộp đều giải thích được bằng một dòng của các bước trước. Nhưng lưu ý: v0 đáp ứng tải, chưa đáp ứng yêu cầu một máy chủ chết không làm dịch vụ ngừng; bước 7 sẽ xử lý.',
  // 16
  'Bước 6 là chọn chỗ khó nhất để đào sâu, không đào đều. Với rút gọn link, chỗ khó là sinh mã ngắn không trùng, kể cả khi hai người tạo cùng lúc. Ví dụ minh hoạ: sinh ngẫu nhiên bảy ký tự từ 62 ký tự khả dĩ, kiểm tra trùng trong database, trùng thì sinh lại. Không gian mã khoảng 3,5 nghìn tỉ, lớn hơn rất nhiều so với 182,5 triệu link của năm năm, nên trùng hiếm. Cái giá là mỗi lần tạo phải kiểm tra trùng. Cách làm đầy đủ nằm ở bài toán rút gọn link của track thực hành.',
  // 17
  'Bước 7: tự hỏi hai câu. Một, chiến dịch thành công làm tải gấp mười, giả định: 3.500 request mỗi giây cao điểm. Giả sử, chỉ để minh hoạ, database đơn lẻ chịu cỡ một nghìn request đọc theo khoá mỗi giây: đủ cho 350, không đủ cho 3.500. Đây không phải năng lực của database cụ thể nào; số thật phải đo. Điểm nghẽn là thành phần chạm giới hạn trước và quyết định giới hạn cả hệ thống. Hai, một thành phần chết: trong v0 cả máy chủ lẫn database đều là SPOF, điểm lỗi đơn.',
  // 18
  'Cùng bố cục với v0: người dùng vẫn bên trái, database vẫn ở cuối. Mỗi máy chủ ứng dụng hỏi bộ nhớ đệm trước, theo mũi tên số 1; chỉ khi bộ nhớ đệm không có link đó mới đọc database, mũi tên số 2. Cách dùng này và các cách khác học ở module Caching. Phần mới: bộ chia tải và máy chủ thứ hai, cho tải gấp mười và một máy chết; bộ nhớ đệm, giữ bản sao dữ liệu hay đọc để bớt đọc database; bản sao database, để dự phòng dữ liệu và chia bớt tải đọc. Cách mỗi thành phần hoạt động học ở track HLD. Chú ý: bộ chia tải và database chính vẫn là điểm lỗi đơn; mỗi vòng chỉ giải được vài áp lực, bước 7 sẽ lặp lại cho v1.',
  // 19
  'Kiểm tra nhanh v1 bằng số: nếu giả định bộ nhớ đệm trả đúng 90 phần trăm lượt đọc, chỉ 3.500 nhân 10 phần trăm, tức 350 request mỗi giây rơi xuống database, nằm trong cỡ một nghìn đã giả định. Nhấn mạnh: con số 90 phần trăm phải đo thật.',
  // 20
  'Bước 8: mỗi hộp vừa thêm có giá, và nói rõ cái giá là thứ biến sơ đồ thành thiết kế bảo vệ được. Bộ nhớ đệm hợp với rút gọn link vì đọc nhiều hơn ghi rất nhiều và đích của link không đổi; nhưng một link vừa hết hạn vẫn có thể chuyển hướng cho đến khi bản trong cache hết thời gian lưu. Bộ chia tải tự nó thành điểm lỗi đơn mới. Bản sao database tốn thêm lưu trữ và có thể cũ hơn bản chính một chút.',
  // 21
  'Cho học viên trả lời ba ý trước khi bấm. Nếu ai trả lời thêm Kafka cho câu c, đó đúng là dấu hiệu chọn công nghệ trước khi có áp lực: tải ở đây là đọc theo khoá, không phải luồng sự kiện cần xếp hàng.',
  // 22
  'Ba tình huống, mỗi cái ứng với một bước bị bỏ. Câu c gán cho bước 4 cũng hợp lý một phần: bước 4 chọn database, nhưng bảo vệ lựa chọn bằng đánh đổi là việc của bước 8.',
  // 23
  'Thực tế quy trình hay quay lại. Đây là quy trình HLD mười bước nên đánh số khác tám bước: bước 7 của hình là mở rộng, đánh đổi là bước 9. Đọc mũi tên liền theo thứ tự thông thường, hàng trên trái sang phải, hàng dưới phải sang trái. Ba mũi tên nét đứt là những lần quay lại: từ mở rộng về ước tính khi số đo thật khác giả định; từ mở rộng về kiến trúc khi thiết kế hiện tại không đạt yêu cầu; từ đánh đổi về yêu cầu khi một cái giá hoá ra không chấp nhận được. Quay lại không phải thất bại, đó là cách phát hiện sai sớm khi sửa còn rẻ.',
  // 24
  'Ba quy trình khác độ dài nhưng cùng năm pha. Tám bước tổng quát, mười bước HLD, mười hai bước LLD bên trong một thành phần. LLD không có bước đo riêng. Nhắc rằng đây là cách nhóm của khoá học để thấy tương quan. Sau một bài HLD, nên tự trả lời được: cần thành phần nào, giao tiếp ra sao, dữ liệu ở đâu, vì sao chọn vậy, tải gấp mười hay một trăm thì sao, một thành phần lỗi thì sao, nhất quán, bảo mật và giám sát, chi phí, và đánh đổi.',
  // 25
  'Mười hai bước LLD theo năm pha. Giải nghĩa vài tên: use case là một tình huống người dùng làm việc với hệ thống, ví dụ khách đặt chuyến; entity là đối tượng nghiệp vụ như Booking, Driver; responsibility là việc một class phải chịu trách nhiệm. LLD cũng bắt đầu từ yêu cầu, nhưng thử dưới áp lực trông khác: không phải tải gấp mười mà là trường hợp biên và xử lý đồng thời, kiểm bằng unit test. Bước 8, sơ đồ class, nằm khá sâu trong pha định hình.',
  // 26
  'Cho học viên chỉ ra trên bảng trang trước. Đáp án: nhảy qua cả pha hiểu và bốn bước đầu của pha định hình.',
  // 27
  'Khi nào dừng. Làm kỹ từng bước tốn thời gian và có thể thành phân tích tê liệt; làm sơ thì rủi ro sai nền. Chọn độ sâu theo hai thứ: mức rủi ro nếu sai và độ khó đảo ngược. Quyết định khó đảo ngược đáng làm đủ các bước; quyết định dễ đảo ngược thì làm gọn và để số đo thật dẫn đường. Quy trình đầy đủ cho bài toán mới, lớn, nhiều rủi ro; bài nhỏ hay quen thì vài bước làm trong đầu.',
  // 28
  'Bốn kiểu hỏng của chính quy trình. Sai bậc độ lớn, nhầm 350 với 350.000, làm thiết kế sai quy mô. Yêu cầu mơ hồ thì giao đúng đề mà sai ý. Đi một chiều, không quay lại khi số đo mâu thuẫn. Và áp máy móc, hết giờ ở bước 2 mà chưa có kiến trúc.',
  // 29
  'Bảng quyết định: hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Khó đảo ngược thì làm kỹ; đổi bậc độ lớn thì tính cẩn thận; chỗ khó nhất thì đào sâu; còn lại thì làm gọn và đo thật sau.',
  // 30
  'Cho học viên chọn hướng trước. Cả hai hướng quay lại đều đúng tinh thần vòng lặp; điều không được làm là lặng lẽ bỏ yêu cầu hoặc giữ nguyên thiết kế và hy vọng. Và lý do luôn được ghi lại ở bước 8.',
  // 31
  'Bốn hiểu lầm, mỗi cái đều có lý do để tin. Hỏi học viên cái nào họ từng tin. Ví dụ bậc độ lớn: 350 so với 350.000 request mỗi giây là hai hệ thống khác hẳn.',
  // 32
  'Ba ý mang về: đi theo xương sống hiểu, đo, định hình, thử dưới áp lực, cân nhắc và chốt; bắt đầu từ bản đơn giản nhất đáp ứng con số đo và chỉ thêm khi có áp lực, kèm cái giá; quy trình là vòng lặp và độ sâu phải phù hợp. Bài sau: lộ trình học và tư duy.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P30,
  P31, P32,
] satisfies Page[];
