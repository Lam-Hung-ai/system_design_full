// lesson: hld/scale-and-performance/scalability/scale-up-vs-out
// code: HLD 3.1.1
// source: content/10-hld/03-scale-and-performance/01-scalability/01-scale-up-vs-out/content.md
// content-sha: 4a405e35ba73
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
  Icon,
  Label,
  Lede,
  LineChart,
  Meter,
  Myth,
  Num,
  Photo,
  Point,
  QA,
  Reveal,
  Row,
  ScenePhone,
  SceneKitchen,
  Stack,
  Stat,
  Table,
  Text,
  defineStage,
  formatVi,
  kitCoverTransition,
  kitTransition,
  useFitScale,
} from '../../kit';
import cray from '@assets/photos/cray2-single.jpg';
import servers from '@assets/photos/servers-blue-leds.jpg';
import campus from '@assets/photos/datacenter-campus-aerial.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const Page_ = defineStage({ code: 'HLD 3.1.1', module: 'Scalability' });

/* ------------------------------------------------------------------ thành phần riêng của deck (chỉ những thứ kit chưa có) */

/** Phóng cả một khung `w × h` (sơ đồ + nhãn đặt tay) cho vừa vùng `Fit` của trang. Sơ đồ bên trong phải đặt `scale={1}`. */
const Scaled = ({ w, h, max = 1.35, children }: { w: number; h: number; max?: number; children: ReactNode }) => {
  const s = useFitScale(w, h, max, 0.6);
  return (
    <div style={{ width: w * s, height: h * s }}>
      <div style={{ position: 'relative', width: w, height: h, transform: s === 1 ? undefined : `scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
};

/** Hàng biểu tượng máy: `n` máy, máy cuối là máy dự phòng nếu `spare`. */
const Units = ({ n, icon, tone, spare }: { n: number; icon: 'server' | 'rack'; tone: 'accent' | 'warn'; spare?: boolean }) => (
  <div style={{ display: 'flex', gap: 22 }}>
    {Array.from({ length: n }, (_, i) => (
      <Icon key={i} name={icon} size={92} tone={spare && i === n - 1 ? 'dim' : tone} />
    ))}
  </div>
);

/** Nhãn thanh hai dòng: tên + ghi chú mono nhỏ. */
const BarLabel = ({ name, note }: { name: string; note: string }) => (
  <div>
    <div>{name}</div>
    <div className="k-num" style={{ marginTop: 4, fontSize: 26, color: 'var(--k-muted)', letterSpacing: '.04em' }}>{note}</div>
  </div>
);

/** Cột của sơ đồ ba trục. */
const AxisCol = ({ label, line, delay, children }: { label: string; line: string; delay: number; children: ReactNode }) => (
  <div>
    <Reveal delay={delay}>
      <Label style={{ color: 'var(--k-accent)' }}>{label}</Label>
    </Reveal>
    <div style={{ marginTop: 16 }}>{children}</div>
    <Reveal delay={delay + 900} style={{ marginTop: 14 }}>
      <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>{line}</Text>
    </Reveal>
  </div>
);

/** Đường kẻ dọc mảnh giữa hai nửa của một sơ đồ so sánh. */
const VLine = ({ x, top, h }: { x: number; top: number; h: number }) => (
  <div className="k-in" style={{ position: 'absolute', left: x, top, height: h, width: 1, background: 'var(--k-line)', ['--d' as string]: '900ms' }} />
);

const axisName = (icon: 'copy' | 'layers' | 'split', name: string) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
    <Icon name={icon} size={44} tone="accent" />
    {name}
  </span>
);

/* ------------------------------------------------------------------ 1. bìa */

const P01: Page = () => (
  <Page_.Cover
    index="3.1.1"
    kicker="Scalability · Bài 01"
    title={
      <>
        Scale up hay <Em>scale out</Em>?
      </>
    }
    question="Khi một server không còn đủ tải, nên mua máy mạnh hơn hay thêm nhiều máy, và mỗi hướng đổi lấy điều gì?"
    photo={cray}
    alt="Một máy Cray-2 đứng một mình trên nền đen"
    tone="mid"
    textSide="all"
  />
);
P01.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2. tình huống */

const P02: Page = () => (
  <Page_ fill eyebrow="Tình huống" glow="tr" title={<>12:00, tải <Em>nhảy vọt</Em> gấp sáu lần</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '620px 1fr', gap: 100, alignItems: 'center', width: '100%' }}>
      <Reveal delay={150} from="none">
        <ScenePhone width={580} />
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
        <Stat value={3000} unit="req/s" label="cao điểm 12:00, gấp 6 lần sức chứa" tone="accent" size={180} delay={450} labelW={760} />
        <div style={{ display: 'flex', gap: 110 }}>
          <Stat value={500} unit="req/s" label="sức chứa một server" tone="bad" size={110} delay={800} labelW={420} />
          <Stat value={200} unit="req/s" label="ngày thường, khoảng 40%" size={110} delay={1000} labelW={420} />
        </div>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 3. cách 1: chờ */

const P03: Page = () => (
  <Page_ eyebrow="Cách 1 · chờ tải giảm" glow="bl" title={<>Hàng đợi dài thêm <Em>2.500 mỗi giây</Em></>}>
    <LineChart
      width={1680}
      height={600}
      xmax={10}
      ymax={27000}
      xticks={[0, 2, 4, 6, 8, 10]}
      yticks={[0, 5000, 10000, 15000, 20000, 25000]}
      xfmt={(v) => `${v} s`}
      yfmt={(v) => formatVi(v)}
      series={[{ name: 'queue', label: 'hàng đợi', pts: [[0, 0], [10, 25000]], tone: 'bad' }]}
      marks={[
        { x: 1, y: 2500, label: 'chờ 5 s', tone: 'warn', anchor: 'end', dx: -22, dy: -6 },
        { x: 5, y: 12500, label: 'chờ 25 s', tone: 'warn', anchor: 'end', dx: -22, dy: -6 },
        { x: 10, y: 25000, label: 'chờ 50 s', tone: 'warn', anchor: 'end', dx: -22, dy: -6 },
      ]}
    />
    <Reveal delay={1500} style={{ marginTop: 10 }}>
      <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>Đến 3.000, xử lý 500. Giả định đơn giản: hàng không giới hạn, không ai bỏ cuộc.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4. cách 2: mua máy to */

const P04: Page = () => (
  <Page_ fill eyebrow="Cách 2 · mua máy mạnh nhất" glow="tr" title={<>Giải được hôm nay, nhưng trả <Em>ba cái giá</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 90, alignItems: 'center', width: '100%' }}>
      <Stat value={100} unit="%" label="sức chứa mất khi cái máy duy nhất hỏng" tone="bad" size={270} delay={300} labelW={580} />
      <Stack est={150}>
        <Row icon="rack" tone="warn" title="Dự phòng cũng phải cỡ lớn" delay={500} titleSize={52} />
        <Row icon="clock" tone="warn" title="Nâng cấp thường phải dừng dịch vụ" delay={700} titleSize={52} />
        <Row icon="expand" tone="warn" title="Tải gấp 10 lần: có thể hết cỡ máy" delay={900} titleSize={52} />
      </Stack>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 5. hai hướng */

const P05: Page = () => (
  <Page_ fill eyebrow="Hai hướng" glow="c" title={<>Một máy lớn, hay <Em>nhiều máy nhỏ</Em>?</>}>
    <Scaled w={1680} h={540} max={1.6}>
      <Diagram
        width={1680}
        height={540}
        scale={1}
        nodes={[
          { id: 'u1', x: 100, y: 300, label: 'Người dùng', icon: 'users', size: 'sm' },
          { id: 'big', x: 440, y: 300, w: 300, h: 210, label: 'Máy lớn', sub: '4.000 req/s', icon: 'rack', tone: 'accent', breathe: true },
          { id: 'u2', x: 800, y: 300, label: 'Người dùng', icon: 'users', size: 'sm' },
          { id: 'lb', x: 1100, y: 300, label: 'Load balancer', icon: 'balancer', tone: 'accent', size: 'sm', breathe: true },
          { id: 's1', x: 1500, y: 140, label: 'Máy nhỏ', sub: '500 req/s', icon: 'server', size: 'sm' },
          { id: 's2', x: 1500, y: 300, label: 'Máy nhỏ', sub: '500 req/s', icon: 'server', size: 'sm' },
          { id: 's3', x: 1500, y: 460, label: 'Máy nhỏ', sub: '500 req/s', icon: 'server', size: 'sm' },
        ]}
        edges={[
          { from: 'u1', to: 'big', dur: 3.2 },
          { from: 'u2', to: 'lb', dur: 3.2 },
          { from: 'lb', to: 's1', dur: 3.2, delay: -0.4 },
          { from: 'lb', to: 's2', dur: 3.2, delay: -0.9 },
          { from: 'lb', to: 's3', dur: 3.2, delay: -1.4 },
        ]}
      />
      <VLine x={645} top={60} h={470} />
      <Reveal delay={300} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Label>Scale up · làm một máy to hơn</Label>
      </Reveal>
      <Reveal delay={450} style={{ position: 'absolute', left: 700, top: 0 }}>
        <Label>Scale out · thêm nhiều máy cùng loại</Label>
      </Reveal>
    </Scaled>
  </Page_>
);

/* ------------------------------------------------------------------ 6. phép ví dụ bếp */

const P06: Page = () => (
  <Page_ fill eyebrow="Phép ví dụ" glow="br" title={<>Ứng dụng như <Em>một bếp</Em> quá tải phiếu món</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '960px 1fr', gap: 80, alignItems: 'center', width: '100%' }}>
      <Reveal delay={150} from="none">
        <SceneKitchen width={960} />
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 52 }}>
        <Reveal delay={500}>
          <Label style={{ color: 'var(--k-accent)' }}>Giống ở đâu</Label>
          <Text style={{ marginTop: 14, fontSize: 38 }}>Một bếp công nghiệp to, hay nhiều bếp nhỏ cùng nấu: hai cách đổi lấy hai thứ khác nhau.</Text>
        </Reveal>
        <Reveal delay={800}>
          <Label style={{ color: 'var(--k-warn)' }}>Chỗ sai</Label>
          <Text style={{ marginTop: 14, fontSize: 38 }}>Chép phần mềm gần như miễn phí. Máy thì tốn tiền; dữ liệu và trạng thái không nhân bản miễn phí.</Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 7. ví dụ N+1 */

const P07: Page = () => (
  <Page_ fill eyebrow="Ví dụ chạy tay · dự phòng N+1" glow="tl" title={<>Cùng đỉnh 3.000 req/s: <Em>7 máy nhỏ</Em> hay 2 máy lớn?</>}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 56 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', gap: 72 }}>
        <div>
          <Label>Scale out · máy nhỏ 500 req/s</Label>
          <div style={{ marginTop: 20 }}>
            <Stat value={7} unit="đơn vị" label="6 máy đủ tải, cộng 1 dự phòng" tone="ok" size={160} delay={250} labelW={640} />
          </div>
          <Reveal delay={700} style={{ marginTop: 36 }}>
            <Units n={7} icon="server" tone="accent" spare />
          </Reveal>
        </div>
        <div style={{ background: 'var(--k-line)' }} />
        <div>
          <Label>Scale up · máy lớn 4.000 req/s, giá 12</Label>
          <div style={{ marginTop: 20 }}>
            <Stat value={24} unit="đơn vị" label="1 máy đủ tải, cộng 1 dự phòng" tone="warn" size={160} delay={450} labelW={640} />
          </div>
          <Reveal delay={900} style={{ marginTop: 36 }}>
            <Units n={2} icon="rack" tone="warn" spare />
          </Reveal>
        </div>
      </div>
      <Reveal delay={1500}>
        <Lede style={{ fontSize: 40 }}>
          24 ÷ 7 ≈ <Num>3,43</Num> = <Num>1,5</Num> (giá, giả định) × <Num>2,29</Num> (độ hạt). Máy nhỏ giá 1, máy lớn giá 12: giả định minh hoạ.
        </Lede>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 8. mất bao nhiêu khi hỏng một máy */

const P08: Page = () => (
  <Page_ fill eyebrow="Hỏng một máy" glow="bl" title={<>Mất <Em>14%</Em>, 50%, hay 100% sức chứa?</>}>
    <Bars
      max={100}
      labelW="auto"
      items={[
        { label: <BarLabel name="7 máy nhỏ" note="chạy 86% ở đỉnh" />, value: 14, tone: 'ok', text: '14%' },
        { label: <BarLabel name="2 máy lớn" note="chạy 37,5% ở đỉnh" />, value: 50, tone: 'warn', text: '50%' },
        { label: <BarLabel name="1 máy lớn, không dự phòng" note="chạy 75% ở đỉnh" />, value: 100, tone: 'bad', text: '100%' },
      ]}
    />
    <Reveal delay={1500} style={{ marginTop: 28 }}>
      <Text style={{ fontSize: 36 }}>Nhưng 7 máy nhỏ chạy <b>100%</b> khi đã mất một máy: không còn chỗ cho biến động.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 9. độ hạt */

const P09: Page = () => (
  <Page_ fill eyebrow="Độ hạt" glow="tr" title={<>Dự phòng cỡ lớn chỉ đắt khi <Em>số máy ít</Em></>}>
    <Bars
      max={2.6}
      labelW="auto"
      marks={[{ value: 1, label: 'bằng nhau', tone: 'ok' }]}
      items={[
        { label: <BarLabel name="3.000 req/s" note="16 so với 7 đơn vị" />, value: 2.29, tone: 'warn', text: '2,29×' },
        { label: <BarLabel name="8.000 req/s" note="24 so với 17 đơn vị" />, value: 1.41, tone: 'accent', text: '1,41×' },
        { label: <BarLabel name="30.000 req/s" note="72 so với 61 đơn vị" />, value: 1.18, tone: 'ok', text: '1,18×' },
      ]}
    />
    <Reveal delay={1500} style={{ marginTop: 28 }}>
      <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>Giá tỉ lệ với sức chứa (máy nhỏ 1, máy lớn 8), như bảng giá Azure cùng họ Dsv5.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 10. checkpoint 1 */

const P10: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Tính tay, rồi bấm <Em>→</Em></>}>
    <QA
      q="Đỉnh 4.200 req/s. Máy nhỏ: 500 req/s, giá 1. Máy lớn: 4.000 req/s, giá 12. Vẫn phải chịu được một máy hỏng. Mỗi hướng cần bao nhiêu máy, tốn bao nhiêu?"
      a={
        <>
          Scale out: 4.200 ÷ 500 = 8,4 → 9 máy, cộng 1 dự phòng = <b style={{ color: 'var(--k-ok)' }}>10 máy, chi phí 10</b>. Scale up: một máy lớn (4.000) không đủ; hai máy mất một còn 4.000 &lt; 4.200, nên cần{' '}
          <b style={{ color: 'var(--k-warn)' }}>3 máy lớn, chi phí 36</b>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11. sức chứa vs tốc độ */

const P11: Page = () => (
  <Page_ fill eyebrow="Sức chứa không phải tốc độ" glow="tl" title={<>Thêm máy chữa <Em>quá tải</Em>, không làm một request nhanh hơn</>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '560px 1fr', gap: 80, alignItems: 'center', width: '100%' }}>
      <Stat value={40} unit="ms" label="một request, dù 1 hay 7 máy (giả định)" tone="accent" size={190} delay={250} labelW={520} />
      <div>
        <Table
          head={['Tải đến', '1 máy · 500 req/s', '7 máy · 3.500 req/s']}
          hi={2}
          rows={[
            ['200 req/s', <Num key="a">~40 ms</Num>, <Num key="b">~40 ms</Num>],
            ['450 req/s', <Num key="c">~40 ms</Num>, <Num key="d">~40 ms</Num>],
            ['3.000 req/s', <Num key="e" tone="bad">chờ 5 s → 50 s…</Num>, <Num key="f" tone="ok">~40 ms</Num>],
          ]}
        />
        <Reveal delay={1000} style={{ marginTop: 28 }}>
          <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>500 req/s × 0,04 s ≈ 20 request chạy đồng thời trên một máy.</Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 12. checkpoint 2 */

const P12: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Thêm máy khi <Em>chưa quá tải</Em>?</>}>
    <QA
      q="Đang chạy 200 req/s trên một máy 500 req/s. Thêm hai máy sau load balancer, tải vẫn 200 req/s. Thời gian một request đổi thế nào? Xét riêng chịu lỗi và dư địa tăng tải, thêm máy có ích gì?"
      a={
        <>
          Gần như <b style={{ color: 'var(--k-ok)' }}>không đổi</b> (~40 ms): mỗi request vẫn do một máy xử lý và chưa có hàng đợi để rút ngắn. Có ích ở chỗ khác: dư địa cho tải sau (500 → 1.500 req/s) và mất một máy vẫn phục vụ được. Nếu không cần chịu lỗi cao thế, máy thứ ba là chi phí thừa.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 13. so sánh */

const P13: Page = () => (
  <Page_ fill eyebrow="So sánh" glow="tr" title={<>Không bên nào thắng mọi hàng: <Em>đơn giản</Em> đổi lấy <Em>sức chứa</Em></>} titleSize="sm">
    <Compare
      left={{
        label: 'Scale up · mua sự đơn giản',
        tone: 'warn',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            <Bullet icon="alert" tone="warn" size={40}>Có trần: cỡ máy lớn nhất mua được</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Máy duy nhất hỏng: mất cả</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Nâng cấp thường phải tạm dừng</Bullet>
            <Bullet icon="check" tone="ok" size={40}>Ứng dụng gần như không phải đổi</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Scale out · mua sức chứa',
        tone: 'accent',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            <Bullet icon="check" tone="ok" size={40}>Gần như không trần: thêm máy</Bullet>
            <Bullet icon="check" tone="ok" size={40}>Hỏng một máy: mất 1/M sức chứa</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Cần load balancer + stateless</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Dữ liệu phân tán, phức tạp hơn</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 14. đánh đổi: chưa cần mở rộng */

const P14: Page = () => (
  <Page_ fill eyebrow="Đánh đổi" glow="bl" title={<>Ở 200 req/s, <Em>chưa mở rộng</Em> mới là thiết kế đúng</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '780px 1fr', gap: 96, alignItems: 'center', width: '100%' }}>
      <Meter value={40} threshold={70} label="200 ÷ 500 req/s, ngày thường" size={760} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
        <Reveal delay={600}>
          <Lede>Dựng load balancer và cả đội máy chỉ để tránh việc chưa xảy ra là chi phí thừa.</Lede>
        </Reveal>
        <Reveal delay={900}>
          <Text style={{ color: 'var(--k-muted)', fontSize: 36 }}>Chọn theo hình dạng của tải và mức chịu lỗi cần có, không theo mốt.</Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 15. hỏng thì sao */

const P15: Page = () => (
  <Page_ fill eyebrow="Hỏng thì sao" glow="br" title={<>Thêm máy không xoá điểm hỏng đơn, chỉ <Em>chuyển nó</Em> sang thành phần dùng chung</>} titleSize="sm">
    <Diagram
      width={1400}
      height={470}
      maxScale={1.2}
      nodes={[
        { id: 'u', x: 100, y: 235, label: 'Người dùng', icon: 'users', size: 'sm' },
        { id: 'lb', x: 440, y: 235, label: 'Load balancer', sub: 'điểm hỏng đơn mới', icon: 'balancer', tone: 'bad', size: 'md' },
        { id: 's1', x: 820, y: 95, label: 'Máy A', icon: 'server', size: 'sm' },
        { id: 's2', x: 820, y: 235, label: 'Máy B', icon: 'server', size: 'sm' },
        { id: 's3', x: 820, y: 375, label: 'Máy C', icon: 'server', size: 'sm' },
        { id: 'db', x: 1230, y: 235, label: 'Database', sub: 'kho dùng chung', icon: 'database', tone: 'bad', size: 'md' },
      ]}
      edges={[
        { from: 'u', to: 'lb', dur: 3.2 },
        { from: 'lb', to: 's1', dur: 3.2, delay: -0.4 },
        { from: 'lb', to: 's2', dur: 3.2, delay: -0.9 },
        { from: 'lb', to: 's3', dur: 3.2, delay: -1.4 },
        { from: 's1', to: 'db', tone: 'warn', dur: 3.2, delay: -1.8 },
        { from: 's2', to: 'db', tone: 'warn', dur: 3.2, delay: -2.2 },
        { from: 's3', to: 'db', tone: 'warn', dur: 3.2, delay: -2.6 },
      ]}
    />
    <Reveal delay={1500} style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 20 }}>
      <Chip tone="ok">Load balancer: nhân đôi</Chip>
      <Chip tone="ok">Database: bản sao, chia dữ liệu</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 16. Shared Nothing (mở phần) */

const P16: Page = () => (
  <Page_ eyebrow="Shared Nothing" glow="c" bleed>
    <Photo src={servers} alt="Dãy rack giống hệt nhau, đèn xanh" tone="mid" textSide="all" />
    <div style={{ position: 'absolute', left: 120, bottom: 170, maxWidth: 1380 }}>
      <Reveal delay={150}>
        <Label>Stonebraker · 1986</Label>
      </Reveal>
      <Reveal delay={300} distance={34}>
        <div className="k-serif" style={{ fontSize: 150, lineHeight: 1.04, marginTop: 26 }}>
          Mỗi nút <Em>tự lo</Em> phần của mình
        </div>
      </Reveal>
      <Reveal delay={700}>
        <Lede style={{ marginTop: 38 }}>Không dùng chung bộ nhớ hay đĩa: thêm nút là thêm sức chứa gần như nguyên vẹn.</Lede>
      </Reveal>
    </div>
  </Page_>
);
P16.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 17. dùng chung vs không */

const P17: Page = () => (
  <Page_ fill eyebrow="Cổ chai" glow="c" title={<>Dùng chung một database thì <Em>nó là cổ chai</Em>; chia ra thì mỗi nút tự lo</>} titleSize="sm">
    <Scaled w={1680} h={560} max={1.6}>
      <Diagram
        width={1680}
        height={560}
        scale={1}
        nodes={[
          { id: 'a1', x: 120, y: 150, label: 'Máy 1', icon: 'server', size: 'sm' },
          { id: 'a2', x: 120, y: 320, label: 'Máy 2', icon: 'server', size: 'sm' },
          { id: 'a3', x: 120, y: 490, label: 'Máy 3', icon: 'server', size: 'sm' },
          { id: 'k', x: 590, y: 320, label: 'Database dùng chung', sub: 'cổ chai', icon: 'database', tone: 'bad', w: 290, h: 170, breathe: true },
          { id: 'b1', x: 1000, y: 150, label: 'Máy 1', icon: 'server', size: 'sm' },
          { id: 'b2', x: 1000, y: 320, label: 'Máy 2', icon: 'server', size: 'sm' },
          { id: 'b3', x: 1000, y: 490, label: 'Máy 3', icon: 'server', size: 'sm' },
          { id: 'g1', x: 1500, y: 150, label: 'Nhóm 1', sub: 'dữ liệu riêng', icon: 'database', tone: 'ok', size: 'sm', w: 240 },
          { id: 'g2', x: 1500, y: 320, label: 'Nhóm 2', sub: 'dữ liệu riêng', icon: 'database', tone: 'ok', size: 'sm', w: 240 },
          { id: 'g3', x: 1500, y: 490, label: 'Nhóm 3', sub: 'dữ liệu riêng', icon: 'database', tone: 'ok', size: 'sm', w: 240 },
        ]}
        edges={[
          { from: 'a1', to: 'k', tone: 'warn', dur: 3.2, delay: -0.3 },
          { from: 'a2', to: 'k', tone: 'warn', dur: 3.2, delay: -0.8 },
          { from: 'a3', to: 'k', tone: 'warn', dur: 3.2, delay: -1.3 },
          { from: 'b1', to: 'g1', tone: 'ok', dur: 3.2, delay: -0.3 },
          { from: 'b2', to: 'g2', tone: 'ok', dur: 3.2, delay: -0.8 },
          { from: 'b3', to: 'g3', tone: 'ok', dur: 3.2, delay: -1.3 },
        ]}
      />
      <VLine x={800} top={40} h={510} />
      <Reveal delay={300} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Label>Dùng chung</Label>
      </Reveal>
      <Reveal delay={450} style={{ position: 'absolute', left: 860, top: 0 }}>
        <Label>Không dùng chung</Label>
      </Reveal>
    </Scaled>
  </Page_>
);

/* ------------------------------------------------------------------ 18. checkpoint 3 */

const P18: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Mười máy, <Em>một</Em> database</>}>
    <QA
      q="10 máy ứng dụng, mỗi máy 500 req/s, kỳ vọng 5.000 req/s. Cả 10 cùng dùng một database 10.000 thao tác/giây, mỗi request cần 3 thao tác (giả định). Sức chứa thật là bao nhiêu, và thiết kế này vi phạm điều gì?"
      a={
        <>
          10.000 ÷ 3 ≈ <b style={{ color: 'var(--k-bad)' }}>3.333 req/s</b>, thấp hơn 5.000: từ máy thứ 7 thêm máy là vô ích. Vi phạm tinh thần Shared Nothing: các máy dùng chung một kho, nó là cổ chai và điểm hỏng đơn. Cách chữa nằm ở tầng dữ liệu.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 19. Scale Cube */

const P19: Page = () => (
  <Page_ fill eyebrow="Scale Cube" glow="tl" title={<><Em>Ba</Em> cách mở rộng, không chỉ hai</>}>
    <Scaled w={1680} h={640} max={1.2}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 520px)', gap: 60 }}>
        <AxisCol label="X · nhân bản" line="giống hệt nhau, chia tải" delay={200}>
          <Diagram
            width={520}
            height={460}
            scale={1}
            nodes={[
              { id: 'lb', x: 100, y: 230, label: 'Load balancer', icon: 'balancer', tone: 'accent', size: 'sm' },
              { id: 'c1', x: 420, y: 70, label: 'Bản sao 1', icon: 'server', size: 'sm' },
              { id: 'c2', x: 420, y: 230, label: 'Bản sao 2', icon: 'server', size: 'sm' },
              { id: 'c3', x: 420, y: 390, label: 'Bản sao 3', icon: 'server', size: 'sm' },
            ]}
            edges={[
              { from: 'lb', to: 'c1', dur: 3.2, delay: -0.4 },
              { from: 'lb', to: 'c2', dur: 3.2, delay: -0.9 },
              { from: 'lb', to: 'c3', dur: 3.2, delay: -1.4 },
            ]}
          />
        </AxisCol>
        <AxisCol label="Y · tách chức năng" line="khác nhau, chia chức năng" delay={400}>
          <Diagram
            width={520}
            height={460}
            scale={1}
            nodes={[
              { id: 'gw', x: 100, y: 230, label: 'Cổng vào', icon: 'globe', tone: 'accent', size: 'sm' },
              { id: 'm', x: 420, y: 70, label: 'Thực đơn', icon: 'file', size: 'sm' },
              { id: 'o', x: 420, y: 230, label: 'Đơn hàng', icon: 'queue', size: 'sm' },
              { id: 'p', x: 420, y: 390, label: 'Thanh toán', icon: 'lock', size: 'sm' },
            ]}
            edges={[
              { from: 'gw', to: 'm', dur: 3.2, delay: -0.4 },
              { from: 'gw', to: 'o', dur: 3.2, delay: -0.9 },
              { from: 'gw', to: 'p', dur: 3.2, delay: -1.4 },
            ]}
          />
        </AxisCol>
        <AxisCol label="Z · tách dữ liệu" line="mỗi nhóm giữ một phần dữ liệu" delay={600}>
          <Diagram
            width={520}
            height={460}
            scale={1}
            nodes={[
              { id: 'rt', x: 100, y: 230, label: 'Bộ định tuyến', icon: 'split', tone: 'accent', size: 'sm' },
              { id: 'ga', x: 410, y: 145, w: 220, label: 'Nhóm A', sub: '1–5.000', icon: 'database', size: 'sm' },
              { id: 'gb', x: 410, y: 315, w: 220, label: 'Nhóm B', sub: '5.001–10.000', icon: 'database', size: 'sm' },
            ]}
            edges={[
              { from: 'rt', to: 'ga', dur: 3.2, delay: -0.5 },
              { from: 'rt', to: 'gb', dur: 3.2, delay: -1.1 },
            ]}
          />
        </AxisCol>
      </div>
    </Scaled>
  </Page_>
);

/* ------------------------------------------------------------------ 20. bản đồ ba trục */

const P20: Page = () => (
  <Page_ fill eyebrow="Bản đồ cho ba bài sau" glow="br" title={<>Mỗi trục <Em>được gì</Em>, trả giá gì, học ở đâu</>}>
    <Table
      widths={['23%', '27%', '30%', '20%']}
      head={['Trục', 'Được gì', 'Cái giá', 'Học ở đâu']}
      rows={[
        [axisName('copy', 'X · tải'), 'Thêm sức chứa, chịu lỗi', 'Cần load balancer', <Num key="x">bài 02</Num>],
        [axisName('layers', 'Y · chức năng'), 'Dịch vụ gọn, đội độc lập', 'Thao tác qua nhiều dịch vụ', <Num key="y">architecture‑styles</Num>],
        [axisName('split', 'Z · dữ liệu'), 'Mỗi nhóm một phần, cô lập lỗi', 'Tự xây cách chia; chia lại khó', <Num key="z">bài 03</Num>],
      ]}
    />
    <Reveal delay={1200} style={{ marginTop: 36 }}>
      <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>Scale up không nằm trên trục nào (suy luận của bài): nó không chia công việc, chỉ làm một máy to hơn.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 21. checkpoint 4 */

const P21: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Thuộc <Em>trục</Em> nào?</>}>
    <QA
      q="(a) Chạy 5 bản ứng dụng giống nhau sau load balancer. (b) Tách chức năng thanh toán thành dịch vụ riêng. (c) Đơn hàng nhà hàng mã chẵn vào database A, mã lẻ vào database B. (d) Nâng RAM máy ứng dụng gấp đôi."
      a={
        <>
          (a) <b style={{ color: 'var(--k-accent)' }}>X</b> · (b) <b style={{ color: 'var(--k-accent)' }}>Y</b> · (c) <b style={{ color: 'var(--k-accent)' }}>Z</b>, cần bộ định tuyến biết mã chẵn/lẻ đi đâu · (d) <b style={{ color: 'var(--k-warn)' }}>không trục nào</b>: đó là scale up. Mẹo: giống hệt, chia tải → X; khác nhau, chia chức năng → Y; giống nhau, mỗi nhóm một phần dữ liệu → Z.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 22–23. cây quyết định */

const P22: Page = () => (
  <Page_ fill eyebrow="Chọn hướng nào · 1/2" glow="tr" title={<>Trước khi mở rộng, <Em>hỏi</Em> theo thứ tự</>}>
    <Table
      size={38}
      widths={['8%', '54%', '38%']}
      head={['#', 'Câu hỏi', 'Chọn']}
      rows={[
        [<Num key="0">0</Num>, 'Tải đỉnh hiện tại và dự báo gần còn dưới ~60–70% sức chứa một máy? (ngưỡng giả định)', <b key="0b">Chưa cần mở rộng</b>],
        [<Num key="1">1</Num>, 'Ứng dụng còn giữ trạng thái trong RAM từng máy, chưa kịp sửa?', 'Scale up tạm; sửa trạng thái rồi mới scale out (bài 02)'],
        [<Num key="2">2</Num>, 'Phần cần mở rộng là kho dữ liệu một nút (vd database chính)?', 'Scale up trước, rồi bản sao hoặc chia dữ liệu (bài 03)'],
      ]}
    />
    <Reveal delay={1100} style={{ marginTop: 30 }}>
      <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>Dừng ở câu đầu tiên trả lời Có.</Text>
    </Reveal>
  </Page_>
);

const P23: Page = () => (
  <Page_ fill eyebrow="Chọn hướng nào · 2/2" glow="bl" title={<>Rồi mới <Em>chọn</Em>: bước 3 đến 5</>}>
    <Table
      size={38}
      widths={['8%', '56%', '36%']}
      head={['#', 'Câu hỏi', 'Chọn']}
      rows={[
        [<Num key="3">3</Num>, 'Cần vượt trần cỡ máy lớn nhất, hoặc mỗi máy hỏng chỉ được mất tối đa ~1/4 sức chứa (giả định, từ 4 máy)?', <b key="3b">Scale out (trục X)</b>],
        [<Num key="4">4</Num>, 'Tải biến động mạnh giữa đỉnh và thường?', 'Scale out: thêm/bớt từng máy'],
        [<Num key="5">5</Num>, 'Còn lại: tải vừa phải, ổn định; mất nửa sức chứa khi một máy hỏng là chấp nhận được', 'Scale up: một máy mạnh + một dự phòng'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24–25. tải còn tăng nữa */

const P24: Page = () => (
  <Page_ eyebrow="Quay lại 12:00 · mùa lễ" glow="c" bleed>
    <Photo src={campus} alt="Toàn cảnh một khu data center nhìn từ trên cao" tone="mid" textSide="all" />
    <div style={{ position: 'absolute', left: 120, top: 150, maxWidth: 1400 }}>
      <Reveal delay={150}>
        <div className="k-serif" style={{ fontSize: 112, lineHeight: 1.08 }}>
          Tải ×10 lên <Em>30.000 req/s</Em>
        </div>
      </Reveal>
    </div>
    <div style={{ position: 'absolute', left: 120, bottom: 150, display: 'flex', gap: 120 }}>
      <div style={{ width: 740 }}>
        <Stat value={8} unit="máy lớn" label="Scale up cũng phải scale out; 9 với dự phòng, chi phí 108" tone="warn" size={150} delay={500} labelW={700} />
      </div>
      <div style={{ width: 740 }}>
        <Stat value={61} unit="máy nhỏ" label="60 máy cộng 1 dự phòng, chi phí 61" tone="ok" size={150} delay={800} labelW={700} />
      </div>
    </div>
  </Page_>
);

const P25: Page = () => (
  <Page_ fill eyebrow="Cổ chai chuyển chỗ" glow="br" title={<>Thêm máy ứng dụng chỉ <Em>đẩy tải xuống database</Em></>}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 56 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1180px 1fr', gap: 64, alignItems: 'center' }}>
        <Bars
          width={1180}
          labelW="auto"
          max={100000}
          unit="thao tác/s"
          items={[
            { label: 'Tải xuống database', value: 90000, tone: 'bad' },
            { label: 'Sức chứa một database', value: 10000, tone: 'ok' },
          ]}
        />
        <Stat value={9} unit="×" label="gấp 9 lần sức chứa" tone="bad" size={200} delay={800} labelW={340} />
      </div>
      <Reveal delay={1500} style={{ display: 'flex', gap: 20 }}>
        <Chip tone="accent">bài 02 · tầng ứng dụng</Chip>
        <Chip tone="accent">bài 03 · tầng dữ liệu</Chip>
        <Chip tone="accent">bài 04 · cổ chai ở đâu</Chip>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 26. checkpoint 5 */

const P26: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>Ba tình huống: <Em>chọn</Em> hướng, nêu lý do</>}>
    <QA
      q="Scale up, scale out hay chưa cần? (a) 20 req/s, ứng dụng giữ phiên đăng nhập trong RAM. (b) Database chính 80% CPU, ứng dụng đã không giữ trạng thái. (c) Đỉnh gấp 20 lần chỉ 30 phút mỗi ngày, ứng dụng không giữ trạng thái."
      a={
        <>
          (a) <b style={{ color: 'var(--k-ok)' }}>Chưa cần mở rộng</b>: 20 req/s chỉ 4% sức chứa; phiên trong RAM còn khiến thêm máy gây lỗi. (b) <b style={{ color: 'var(--k-warn)' }}>Scale up database trước</b>: dữ liệu một nút khó chia; thêm máy ứng dụng không giúp. (c) <b style={{ color: 'var(--k-accent)' }}>Scale out</b>: đừng trả tiền cả ngày cho đỉnh 30 phút; máy mới cần thời gian khởi động nên bật trước đỉnh.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 27. hiểu lầm */

const P27: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="tl" title={<>Bốn điều <Em>nghe có lý</Em> nhưng sai</>}>
    <Stack est={150}>
      <Myth delay={200} myth="Thêm máy thì mỗi request nhanh hơn." why="vì “nhiều máy = nhanh hơn”" truth="Một request chạy trọn trên một máy; thêm máy chỉ giúp khi quá tải." />
      <Myth delay={400} myth="Scale out luôn rẻ hơn scale up." why="vì máy nhỏ rẻ" truth="Ở tải nhỏ, một máy cộng một dự phòng rẻ và đơn giản hơn cả đội máy." />
      <Myth delay={600} myth="Scale out là cứ nhân bản ứng dụng." truth="Chỉ khi máy không giữ trạng thái và không cùng nghẽn một kho." />
      <Myth delay={800} myth="Chỉ có hai hướng." truth="Còn trục Y (chức năng) và Z (dữ liệu); up/out chỉ nói cỡ và số máy." />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ 28. cần nhớ + ghi công */

const P28: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tr" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" delay={200} title="Scale up đơn giản, có trần; scale out chịu lỗi, cần chia tải" body="Dự phòng cỡ lớn chỉ tốn kém khi số máy ít." />
    <Point n="02" delay={420} title="Scale out tăng sức chứa, không tăng tốc một request" body="Và luôn tính dự phòng N+1." />
    <Point n="03" delay={640} title="Scale Cube: nhân bản X, tách chức năng Y, tách dữ liệu Z" body="Shared Nothing: các nút không tranh nhau tài nguyên dùng chung." />
    <Credits
      items={[
        { title: 'Bìa: CRAY-2 IMG 9140', author: 'Rama', license: 'CC BY-SA 3.0 fr' },
        { title: 'Shared Nothing: NOIRLab HQ Server Racks', author: 'NOIRLab/NSF/AURA/T. Slovinský', license: 'CC BY 4.0' },
        { title: 'Mùa lễ: Google Mayes County P0004974a', author: 'Xpda', license: 'CC BY-SA 4.0' },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ meta, ghi chú diễn giả */

export const meta: SlideMeta = {
  title: '3.1.1 · Scale up hay scale out: hai hướng mở rộng cơ bản',
  createdAt: '2026-12-04T06:18:55.018Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1 Bìa
  'Mở bài bằng câu hỏi: một server không đủ thì mua máy to hơn hay thêm nhiều máy. Cuối bài mình có một cách tính để chọn, và một bản đồ cho ba bài sau trong module.',
  // 2 Tình huống
  'Ứng dụng đặt món, một server, khoảng 500 request mỗi giây; ngày thường chỉ 200 nên chưa ai lo. 12 giờ có khuyến mãi kèm thông báo đẩy, tải nhảy lên 3.000, gấp sáu lần sức chứa, đúng giờ cao điểm doanh thu. Nhắc: các con số là giả định.',
  // 3 Cách 1
  'Phản xạ đầu tiên: chờ tải giảm. Hỏi cả lớp: đến 3.000, xử lý 500 thì hàng đợi tăng bao nhiêu mỗi giây? 2.500. Sau 10 giây, request mới phải chờ 50 giây. Đây là mô hình đơn giản; thực tế người dùng bấm thử lại làm tải còn tăng.',
  // 4 Cách 2
  'Phản xạ thứ hai: mua máy mạnh nhất. Giải được hôm nay, nhưng ba cái giá: dự phòng cũng phải cỡ lớn, nâng cấp thường phải dừng dịch vụ, và máy duy nhất hỏng là mất 100% sức chứa. Tải gấp mười thì có thể không còn cỡ máy nào đủ.',
  // 5 Hai hướng
  'Câu hỏi thật sự: có những hướng nào, mỗi hướng đổi lấy gì. Trái: làm một máy to hơn, không cần thành phần mới để chia tải. Phải: sức chứa là tổng các máy nhỏ, có thêm load balancer, đó là cái giá về độ phức tạp. Định nghĩa nhanh: scale up là tăng tài nguyên một máy; scale out là thêm nhiều máy cùng loại; load balancer chỉ cần biết nó chia request cho các máy, cách chia học ở module Load Balancing.',
  // 6 Phép ví dụ
  'Hình dung ứng dụng là bếp nhà hàng. Một bếp công nghiệp to: ít phối hợp nhưng đắt, có cỡ tối đa, hỏng là dừng cả quán. Nhiều bếp nhỏ: một bếp hỏng vẫn còn bếp khác, nhưng cần người chia phiếu. Quan trọng nhất là chỗ phép ví dụ sai: phần mềm sao chép gần như miễn phí nhưng máy thì không; dữ liệu và trạng thái, tức thứ máy nhớ giữa hai request, không nhân bản miễn phí. Đó là lý do còn hai bài sau.',
  // 7 Ví dụ N+1
  'Tính cho đỉnh 3.000, yêu cầu chịu được một máy hỏng; đây là N cộng 1, N máy đủ tải cộng một dự phòng. Máy nhỏ: 6 máy đủ tải, cộng một là 7, chi phí 7. Bấm sang: máy lớn 4.000, một máy đủ tải nhưng chịu hỏng thì cần hai, chi phí 24. Chênh hơn 3,4 lần gồm hai phần nhân nhau: giá không tuyến tính, hệ số 1,5, là giả định; và độ hạt 2,29, vì dự phòng cỡ lớn buộc mua một máy cỡ 4.000. Nhấn: giả định minh hoạ, không phải giá thị trường. Giá Azure thật cùng họ máy thì tỉ lệ đúng theo vCPU, nên phần chênh chủ yếu đến từ độ hạt.',
  // 8 Hỏng một máy
  'Đọc theo chiều thanh: sức chứa mất khi hỏng một máy, từ 14% tới 50% tới 100%. Phần phụ dưới mỗi nhãn là độ sử dụng ở đỉnh, tức tải chia cho sức chứa: 86%, 37,5%, 75%. Mặt trái của dự phòng cỡ lớn là phần lớn tiền nằm không. Và lưu ý 7 máy nhỏ chạy 100% khi đã mất một máy, không còn chỗ cho biến động; bài bốn nói vì sao.',
  // 9 Độ hạt
  'Độ hạt chỉ nặng khi số máy ít. Với giá tỉ lệ: 3.000 request mỗi giây chênh 2,29 lần, 8.000 chênh 1,41 lần, 30.000 chỉ còn 1,18 lần. Kết luận dự phòng cỡ lớn tốn kém đúng khi tải còn gần một cỡ máy lớn.',
  // 10 Cp1
  'Cho học viên tự tính trước khi bấm. Scale out: 8,4 làm tròn lên 9, cộng một là 10. Scale up: hai máy lớn mà mất một còn 4.000, nhỏ hơn 4.200, nên cần ba máy lớn, chi phí 36. Bẫy: quên làm tròn lên.',
  // 11 Sức chứa vs tốc độ
  'Hiểu lầm phổ biến: thêm máy thì app nhanh hơn. Nhìn hai hàng trên, hai cột giống nhau, một request vẫn chạy trọn trên một máy. Chỉ ở hàng cuối, khi quá tải, thêm máy làm hàng đợi biến mất. Một máy làm khoảng 20 request cùng lúc nên 40 mili giây mỗi request vẫn khớp với 500 request mỗi giây. Muốn mỗi request nhanh hơn phải làm việc ít đi; đó là bài bốn.',
  // 12 Cp2
  'Hỏi lại ý chính: thêm máy khi chưa quá tải có làm request nhanh hơn không. Không. Nhưng nó có thể có ích cho chịu lỗi và dư địa tăng tải; nếu không cần thì máy thứ ba là chi phí thừa.',
  // 13 So sánh
  'Không bên nào thắng mọi hàng. Scale up mua sự đơn giản; scale out mua sức chứa và chịu lỗi bằng độ phức tạp. Thực tế hai hướng trộn lẫn: hai máy lớn sau một load balancer vừa là scale up vừa là scale out; khác nhau chính là cỡ và số máy.',
  // 14 Đánh đổi
  'Ở 200 request mỗi giây, một máy 500 dư sức: dựng load balancer và cả đội máy để tránh việc chưa xảy ra là chi phí thừa. Thiết kế đúng lúc này là chưa mở rộng gì ngoài một máy dự phòng. Ngược lại, tải biến động mạnh thì scale up chạm trần hoặc bắt trả tiền cho đỉnh cả ngày.',
  // 15 Hỏng thì sao
  'Mỗi hướng hỏng một kiểu, và scale out tạo ra những điểm hỏng đơn mới: load balancer, rồi kho dữ liệu dùng chung. Giảm thiểu: nhân đôi load balancer; bản sao và chia dữ liệu cho database. Ngoài ra: máy lớn duy nhất mất 100% sức chứa, một trong M máy nhỏ mất 1/M, và scale up còn chạm trần cỡ máy. Chốt: thêm máy không xoá điểm hỏng đơn, chỉ chuyển nó sang thành phần dùng chung.',
  // 16 Shared Nothing
  'Ở phần bếp ta nói các bếp không được tranh nhau một kho chung. Kiến trúc sư gọi đó là Shared Nothing. Stonebraker dùng thuật ngữ này năm 1986 khi so sánh với shared memory và shared disk. Lợi ích: không tranh tài nguyên dùng chung nên thêm nút là thêm sức chứa gần như nguyên vẹn.',
  // 17 Hình dùng chung
  'Bên trái, thêm máy thứ tư là thêm một mũi tên nữa vào cùng một database: nó là cổ chai, tức chỗ chạm giới hạn trước, và là điểm hỏng đơn. Bên phải, thêm máy là thêm cả phần dữ liệu của nó. Cái giá: phải quyết định máy nào giữ dữ liệu nào. Lưu ý hình vẽ tầng dữ liệu; nhiều máy ứng dụng cùng một database chưa phải Shared Nothing. Ở tầng ứng dụng ta tiến gần bằng cách không giữ trạng thái; ở tầng dữ liệu bằng cách chia dữ liệu; đây là suy luận của bài, không phải lời bài báo.',
  // 18 Cp3
  'Tính: 10.000 chia 3 khoảng 3.333 request mỗi giây, thấp hơn 5.000. Từ máy thứ bảy trở đi thêm máy là vô ích. Vi phạm tinh thần Shared Nothing vì các máy dùng chung một kho.',
  // 19 Scale Cube
  'Scale up hay out vẫn là cách nhìn hẹp. Scale Cube có ba trục: X nhân bản giống hệt, tức scale out cơ bản; Y tách theo chức năng; Z tách theo dữ liệu, cần bộ định tuyến theo một khoá, ở đây là mã nhà hàng. Ba trục có thể dùng cùng lúc, ví dụ mỗi nhóm ở trục Z lại được nhân bản theo trục X.',
  // 20 Bản đồ ba trục
  'Bảng này là bản đồ cho phần còn lại: X học ở bài hai, Z ở bài ba, Y ở module kiến trúc. Scale up không nằm trên trục nào, đó là suy luận của bài, không phải lời nguồn. Hai ý khác về trục Z, truy vấn đụng nhiều nhóm khó và chọn khoá kém gây quá tải một nhóm, cũng là suy luận của bài, sẽ học ở bài ba.',
  // 21 Cp4
  'Cho học viên phân loại bốn thay đổi. Mẹo nhanh: giống hệt chia tải thì X; khác nhau chia chức năng thì Y; giống nhau nhưng mỗi nhóm một phần dữ liệu thì Z.',
  // 22 Quyết định 1/2
  'Công cụ chọn, hỏi theo thứ tự và dừng ở câu đầu tiên trả lời có. Bước 0 hay bị quên: nếu tải còn thấp thì chưa cần mở rộng; ngưỡng 60 đến 70% là giả định. Bước 1 và 2: ứng dụng còn giữ trạng thái, hoặc phần cần mở rộng là database một nút thì scale up trước.',
  // 23 Quyết định 2/2
  'Bước 3 và 4 là lúc scale out: vượt trần cỡ máy hoặc cần mất tối đa một phần tư sức chứa khi hỏng, hoặc tải biến động mạnh. Bước 5 là phần còn lại. Nhắc đây là công cụ, không phải luật.',
  // 24 Mùa lễ
  'Quay lại tình huống 12 giờ khi tải còn tăng gấp mười, 30.000 request mỗi giây. Scale up cũng buộc phải scale out máy lớn: 8 máy, 9 với dự phòng. Scale out máy nhỏ cần 61. Nếu giá tỉ lệ thì máy lớn chỉ 72 so với 61, chênh còn 1,18 lần.',
  // 25 Cổ chai chuyển chỗ
  'Nhưng 61 máy ứng dụng hầu như chắc chắn chuyển cổ chai sang chỗ khác. Mỗi request cần 3 thao tác database, cùng hệ số với checkpoint trước: 30.000 nhân 3 là 90.000 thao tác mỗi giây, gấp 9 lần sức chứa giả định của một database. Đó là lý do có ba bài sau: tầng ứng dụng, tầng dữ liệu, và cách biết cổ chai ở đâu.',
  // 26 Cp5
  'Ba tình huống, mỗi cái nêu ít nhất hai lý do. (a) chưa cần mở rộng; (b) scale up database trước; (c) scale out vì đỉnh ngắn, nhớ máy mới cần thời gian khởi động nên phải bật trước đỉnh, chi tiết ở bài hai.',
  // 27 Hiểu lầm
  'Bốn hiểu lầm. Với mỗi cái hỏi học viên vì sao người ta tin vậy rồi mới đọc cách sửa.',
  // 28 Cần nhớ
  'Ba ý cần nhớ: một, scale up đơn giản nhưng có trần, scale out chịu lỗi nhưng cần chia tải; hai, scale out tăng sức chứa chứ không tăng tốc một request, luôn tính N cộng 1; ba, Scale Cube và Shared Nothing là bản đồ cho ba bài sau. Cuối trang là ghi công ba ảnh.',
];

export default [
  P01, P02, P03, P04, P05, P06, P07, P08, P09, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28,
] satisfies Page[];
