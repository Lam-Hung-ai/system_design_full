// lesson: hld/scale-and-performance/load-balancing/lb-layers
// code: HLD 3.2.1
// source: content/10-hld/03-scale-and-performance/02-load-balancing/01-lb-layers/content.md
// content-sha: 626251c9b825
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
  Grid,
  IconCard,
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
  Toast,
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

const FOOT = { code: 'HLD 3.2.1', module: 'Load Balancing' };
const QUESTION =
  'Khi đặt một load balancer trước các server, nó nên nhìn request ở mức nào — chỉ địa chỉ và cổng (Layer 4) hay cả nội dung HTTP (Layer 7) — và chứng chỉ TLS nên được giải mã ở đâu?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ trợ giúp nhỏ */

/** Ô bảng có màu theo nghĩa: thấy/có (xanh lá), không (đỏ). */
const Yes = ({ children = 'thấy' }: { children?: ReactNode }) => <span style={{ color: 'var(--k-ok)' }}>{children}</span>;
const No = ({ children = 'không' }: { children?: ReactNode }) => <b style={{ color: 'var(--k-bad)', fontWeight: 600 }}>{children}</b>;
/** Mã/đường dẫn trong câu: mono, giữ chữ thường. */
const Code = ({ children, tone }: { children: ReactNode; tone?: 'ok' | 'bad' | 'warn' | 'accent' }) => (
  <span className="k-num" style={{ fontSize: '0.86em', color: tone ? `var(--k-${tone})` : 'var(--k-text)', whiteSpace: 'nowrap' }}>
    {children}
  </span>
);
/** Số lớn trong ô bảng (ví dụ chứng chỉ). */
const Big = ({ children, tone }: { children: ReactNode; tone: 'ok' | 'bad' | 'warn' | 'accent' }) => (
  <span className="k-serif" style={{ fontSize: 72, lineHeight: 1, color: `var(--k-${tone})` }}>
    {children}
  </span>
);

/* ------------------------------------------------------------------ 1. bìa, tình huống, vấn đề, phép ví dụ */

const P1: Page = () => (
  <Page_.Cover
    index="3.2.1"
    kicker="Load Balancing · Bài 01"
    title={
      <>
        Load balancer <Em>hiểu</Em> request đến đâu?
      </>
    }
    question={QUESTION}
    scene={<SceneRacks width={1100} />}
  />
);
P1.transition = kitCoverTransition;

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Ba việc nghe rất đơn giản, LB <Em>không làm được</Em> việc nào
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1000px 1fr', gap: 80, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <Toast icon="split" tone="warn" title={<>Tách /api/* và /images/*</>} sub="sang hai cụm server khác nhau" delay={300} />
        <Toast icon="shield" tone="warn" title="Chặn bot theo User-Agent" sub="một header của request" delay={600} />
        <Toast icon="lock" tone="bad" title="Chứng chỉ hết hạn ở 1/3 server" sub="300 req/s thấy cảnh báo bảo mật" delay={900} />
      </div>
      <div>
        <Stat value={900} unit="req/s" label="cao điểm, 3 app server sau một LB (giả định)" tone="accent" size={160} delay={400} labelW={520} />
        <Reveal delay={1300} style={{ marginTop: 48 }}>
          <Lede>
            LB chỉ chuyển gói theo <b>địa chỉ và cổng</b>. Nó nằm giữa <Em>mọi</Em> request, vậy mà bó tay.
          </Lede>
        </Reveal>
      </div>
    </div>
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
      <IconCard icon="balancer" tone="warn" title="Chỉ chuyển gói" body="LB mù nội dung, không định tuyến theo path; chứng chỉ vẫn ở 3 nơi. Thiếu năng lực." delay={250} minHeight={440} />
      <IconCard icon="server" tone="bad" title="Server tự chuyển tiếp" body="Mỗi request thêm một lượt mạng và ăn CPU của server ứng dụng. Chậm và đắt." delay={500} minHeight={440} />
      <IconCard icon="key" tone="bad" title="LB đọc HTTP mọi traffic" body="Tốn thêm tài nguyên, không hiểu database hay MQTT, phải giữ khoá riêng TLS. Rủi ro tập trung." delay={750} minHeight={440} />
    </Grid>
    <Reveal delay={1250} style={{ marginTop: 44 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Hai câu hỏi thật: LB nên hiểu request <Em>đến đâu</Em>? TLS nên được giải mã <Em>ở đâu</Em>?
      </Lede>
    </Reveal>
  </Page_>
);

const P4: Page = () => (
  <Page_
    eyebrow="Phép ví dụ"
    glow="br"
    title={
      <>
        LB là <Em>phòng thư</Em> của một toà nhà
      </>
    }
  >
    <Fit>
      <Compare
        icon="file"
        maxH={600}
        left={{
          label: 'Bảo vệ ở quầy · Layer 4',
          tone: 'accent',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
              <Bullet icon="file" tone="accent" size={40}>Chỉ nhìn phong bì: số phòng, tên người nhận</Bullet>
              <Bullet icon="arrow" tone="accent" size={40}>Chuyển đi mà không bóc</Bullet>
              <Bullet icon="bolt" tone="warn" size={40}>Nhanh, nhưng không biết bên trong viết gì</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Thư ký · Layer 7',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
              <Bullet icon="copy" tone="ok" size={40}>Bóc thư, đọc nội dung</Bullet>
              <Bullet icon="split" tone="ok" size={40}>“Gửi phòng Kế toán, việc hoá đơn” → đúng bộ phận</Bullet>
              <Bullet icon="gear" tone="ok" size={40}>Có thể ghi chú lên phong bì</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 26 }}>
      <Chip tone="warn">thư niêm phong (TLS) chỉ bóc được nếu có chìa</Chip>
    </Reveal>
  </Page_>
);

const P5: Page = () => (
  <Page_
    eyebrow="Phép ví dụ · chỗ sai"
    glow="tl"
    title={
      <>
        Phép ví dụ <Em>sai</Em> ở ba chỗ
      </>
    }
  >
    <Grid cols={3} gap={36}>
      <IconCard icon="balancer" tone="warn" title="L4 không chỉ “ném thư qua cửa”" body="Có loại nhận kết nối rồi gửi lại cho server (proxy TCP); chỉ là không hiểu nội dung." delay={200} minHeight={500} />
      <IconCard icon="chip" tone="warn" title="Cái đắt là CPU, không phải “đọc”" body="Chi phí thật nằm ở việc bóc thư hàng nghìn lần mỗi giây." delay={450} minHeight={500} />
      <IconCard icon="lock" tone="warn" title="Bóc xong, niêm phong lại được" body="Thư ký có thể niêm phong lại (re-encrypt) trước khi chuyển; xem phần TLS." delay={700} minHeight={500} />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 2. LB nhìn thấy gì */

const P6: Page = () => (
  <Page_
    eyebrow="Hình · LB nhìn thấy gì"
    glow="c"
    titleSize="sm"
    title={
      <>
        Layer 4 chỉ thấy <Em>phong bì</Em>; Layer 7 đọc cả thư
      </>
    }
  >
    <div style={{ height: 24 }} />
    <Fit>
      <Table
        head={['Thông tin', 'LB Layer 4 · transport', 'LB Layer 7 · application']}
        widths={['38%', '31%', '31%']}
        size={32}
        hi={5}
        rows={[
          ['IP nguồn và IP đích', <Yes key="a" />, <Yes key="b" />],
          ['Cổng, giao thức (TCP/UDP)', <Yes key="a" />, <Yes key="b" />],
          [<>Method, path, Host <Code>GET /api/orders/42</Code></>, <No key="a" />, <Yes key="b" />],
          ['Header, cookie', <No key="a" />, <Yes key="b" />],
          ['Mã trạng thái (200, 503)', <No key="a" />, <Yes key="b" />],
          ['HTTPS chưa giải mã', 'chỉ byte mã hoá (vài LB đọc được SNI)', <>chỉ đọc được <b>sau khi giải mã TLS</b></>],
        ]}
      />
    </Fit>
  </Page_>
);

const P7: Page = () => (
  <Page_
    eyebrow="Hình · luồng Layer 4"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Layer 4: <Em>một luồng</Em> đi xuyên qua, LB không đọc nội dung
      </>
    }
  >
    <Fit>
      <Diagram
        width={1300}
        height={300}
        nodes={[
          { id: 'k', x: 120, y: 150, w: 230, h: 150, label: 'Khách', sub: '203.0.113.7', icon: 'user', size: 'md' },
          { id: 'lb', x: 650, y: 150, w: 300, h: 160, label: 'LB Layer 4', sub: 'chỉ thấy IP, cổng', icon: 'balancer', tone: 'accent', size: 'md' },
          { id: 's', x: 1170, y: 150, w: 250, h: 150, label: 'Server 2', sub: 'bắt tay TLS', icon: 'server', tone: 'ok', size: 'md' },
        ]}
        edges={[
          { from: 'k', to: 'lb', label: 'TLS :443', dur: 3 },
          { from: 'lb', to: 's', label: 'nguyên luồng', tone: 'ok', dur: 3, delay: -1.5 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">chuyển tiếp gói: server thấy IP khách</Chip>
      <Chip tone="warn">proxy TCP: hai kết nối, server thấy IP của LB</Chip>
    </Reveal>
  </Page_>
);

const P8: Page = () => (
  <Page_
    eyebrow="Hình · luồng Layer 7"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Layer 7: <Em>hai kết nối</Em>, LB đứng giữa đọc đường dẫn
      </>
    }
  >
    <Fit>
      <Diagram
        width={1300}
        height={380}
        nodes={[
          { id: 'k', x: 120, y: 190, w: 230, h: 150, label: 'Khách', sub: 'GET /api/…', icon: 'user', size: 'md' },
          { id: 'lb', x: 650, y: 190, w: 300, h: 160, label: 'LB Layer 7', sub: 'giải mã, đọc /api/', icon: 'balancer', tone: 'accent', size: 'md', breathe: true },
          { id: 'a', x: 1170, y: 72, w: 250, h: 140, label: 'Cụm API', sub: '200 OK', icon: 'server', tone: 'ok', size: 'md' },
          { id: 'i', x: 1170, y: 308, w: 250, h: 140, label: 'Cụm ảnh', sub: 'không nhận', icon: 'server', tone: 'dim', size: 'md' },
        ]}
        edges={[
          { from: 'k', to: 'lb', label: 'kết nối 1', dur: 3 },
          { from: 'lb', to: 'a', label: 'kết nối 2', tone: 'ok', dur: 3, delay: -1.5 },
          { from: 'lb', to: 'i', tone: 'dim', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">kết nối 1: TLS · kết nối 2: HTTP thường hoặc TLS khác</Chip>
      <Chip tone="ok">đứng giữa nên đọc, sửa, thử lại, trả lời thay server</Chip>
    </Reveal>
  </Page_>
);

const P9: Page = () => (
  <Page_
    eyebrow="Ví dụ · một request"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Một request, hai LB: L4 thấy <Em>địa chỉ</Em>, L7 thấy đường dẫn
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 10 }}>
      <Text style={{ fontSize: 32 }}>
        <Code>GET /api/orders/42</Code> · <Code>Host: shop.example</Code> · khách <Code>203.0.113.7</Code> → LB <Code>198.51.100.10</Code> (minh hoạ)
      </Text>
    </Reveal>
    <Fit>
      <Table
        compact
        head={['Bước', 'LB Layer 4', 'LB Layer 7']}
        widths={['22%', '36%', '42%']}
        rows={[
          ['Nhận được', <Code key="a">203.0.113.7:51234 → …:443</Code>, <>cùng gói, rồi <b>giải mã TLS</b></>],
          ['Đọc được', 'địa chỉ và cổng', <><Code key="b">GET /api/orders/42</Code>, Host, cookie, header</>],
          ['Chọn server theo', 'quy tắc chia trên cả nhóm (bài sau)', <>path <Code key="c">/api/</Code> → cụm API, rồi chia trong cụm</>],
          ['Làm thêm', <No key="a" />, <>thêm header, chuyển hướng, trả <Code key="d">403</Code> cho bot</>],
          [<>Server trả <Code key="e">503</Code></>, <No key="a">không biết</No>, 'thấy, có thể thử server khác (chỉ request idempotent như GET)'],
        ]}
      />
    </Fit>
  </Page_>
);

const P10: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" titleSize="sm" title={<>LB Layer 4 có tách được <Em>/images/*</Em>?</>}>
    <QA
      q={
        <>
          Khách mở <Code>https://shop.example/images/logo.png</Code>. LB Layer 4 không giải mã TLS. Nó có gửi riêng <Code>/images/*</Code> sang cụm ảnh được không? Muốn tách cụm ảnh mà vẫn
          dùng LB này thì sao?
        </>
      }
      a={
        <>
          <b style={{ color: 'var(--k-bad)' }}>Không</b>: path nằm trong phần mã hoá, LB chỉ thấy IP và cổng 443. Hai hướng: (1) <b>LB Layer 7</b>, giải mã TLS tại LB để đọc path; (2){' '}
          <b style={{ color: 'var(--k-ok)' }}>tên miền riêng</b> <Code>images.shop.example</Code> trỏ về cụm ảnh qua DNS. Vài LB L4 đọc được tên miền (SNI), nên tách theo tên miền vẫn làm được ở L4.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 3. đơn vị cân bằng */

const P11: Page = () => (
  <Page_
    eyebrow="Hình · đơn vị cân bằng"
    glow="tl"
    titleSize="sm"
    title={
      <>
        L4 chọn server <Em>một lần</Em> mỗi kết nối; L7 chọn lại mỗi request
      </>
    }
  >
    <Fit>
      <Diagram
        width={1500}
        height={560}
        nodes={[
          { id: 'c4', x: 170, y: 134, w: 270, h: 130, label: '1 kết nối', sub: 'nhiều request', icon: 'user', size: 'sm' },
          { id: 'l4', x: 700, y: 134, w: 320, h: 140, label: 'LB Layer 4', sub: 'chọn khi mở kết nối', icon: 'balancer', tone: 'accent', size: 'sm' },
          { id: 'a1', x: 1270, y: 50, w: 250, h: 70, label: 'Server 1', tone: 'bad', size: 'sm' },
          { id: 'a2', x: 1270, y: 134, w: 250, h: 70, label: 'Server 2', tone: 'dim', size: 'sm' },
          { id: 'a3', x: 1270, y: 218, w: 250, h: 70, label: 'Server 3', tone: 'dim', size: 'sm' },
          { id: 'c7', x: 170, y: 414, w: 270, h: 130, label: '1 kết nối', sub: 'nhiều request', icon: 'user', size: 'sm' },
          { id: 'l7', x: 700, y: 414, w: 320, h: 140, label: 'LB Layer 7', sub: 'chọn mỗi request', icon: 'balancer', tone: 'accent', size: 'sm' },
          { id: 'b1', x: 1270, y: 330, w: 250, h: 70, label: 'Server 1', tone: 'ok', size: 'sm' },
          { id: 'b2', x: 1270, y: 414, w: 250, h: 70, label: 'Server 2', tone: 'ok', size: 'sm' },
          { id: 'b3', x: 1270, y: 498, w: 250, h: 70, label: 'Server 3', tone: 'ok', size: 'sm' },
        ]}
        edges={[
          { from: 'c4', to: 'l4', dur: 2.6 },
          { from: 'l4', to: 'a1', tone: 'bad', label: 'mọi request', dur: 2.6, delay: -1.3 },
          { from: 'c7', to: 'l7', dur: 2.6 },
          { from: 'l7', to: 'b1', tone: 'ok', dur: 2.6, delay: -0.4 },
          { from: 'l7', to: 'b2', tone: 'ok', dur: 2.6, delay: -1.2 },
          { from: 'l7', to: 'b3', tone: 'ok', dur: 2.6, delay: -2 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 16 }}>
      <Chip tone="accent">keep-alive, HTTP/2: một kết nối mang rất nhiều request</Chip>
    </Reveal>
  </Page_>
);

const P12: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay"
    glow="br"
    titleSize="sm"
    title={
      <>
        Cùng 900 req/s: L4 dồn <Em>700</Em> vào một server
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 32 }}>
        Giả định: mỗi server tối đa <Num>500</Num> req/s · đối tác 1 kết nối HTTP/2 <Num>600</Num> req/s · 300 người web × 1 req/s · tổng <Num>900</Num> = 60% của <Num>1.500</Num>
      </Text>
    </Reveal>
    <Fit>
      <Bars
        labelW="auto"
        max={800}
        marks={[{ value: 500, label: 'sức chứa 500', tone: 'warn' }]}
        items={[
          { label: 'L4 · Server 1 (600 + 100)', value: 700, tone: 'bad', text: '700 · 140%' },
          { label: 'L4 · Server 2', value: 100, tone: 'accent', text: '100' },
          { label: 'L4 · Server 3', value: 100, tone: 'accent', text: '100' },
          { label: 'L7 · mỗi server', value: 300, tone: 'ok', text: '300 · 60%' },
        ]}
      />
    </Fit>
    <Reveal delay={1400} style={{ marginTop: 18 }}>
      <Chip tone="bad">không thiếu sức, chỉ chia lệch vì đơn vị cân bằng</Chip>
    </Reveal>
  </Page_>
);

const P13: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" titleSize="sm" title={<>Đối tác tăng lên <Em>800 req/s</Em></>}>
    <QA
      q="Giữ giả định trên, đối tác tăng lên 800 req/s trên cùng một kết nối (web vẫn 300). (a) Với L4, Server 1 chịu bao nhiêu? (b) Với L7, mỗi server bao nhiêu? (c) Thêm server thứ 4 có giúp L4 không?"
      a={
        <>
          (a) <Num>800 + 100 =</Num> <b style={{ color: 'var(--k-bad)' }}>900</b> req/s = 180% sức chứa. (b) <Num>(800 + 300) / 3 ≈</Num> <b style={{ color: 'var(--k-ok)' }}>367</b> (khoảng 73%). (c){' '}
          <b>Không</b>: kết nối đối tác dính một server suốt đời kết nối; thêm server chỉ chia bớt phần web. Phải chia lưu lượng đối tác ra nhiều kết nối, hoặc cân bằng theo request.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 4. TLS */

const tlsRow = (y: number, id: string, label: string, sub: string, edge: string, edgeTone: 'accent' | 'warn', key: 'lb' | 's') => ({
  nodes: [
    { id: `k${id}`, x: 120, y, w: 210, h: 120, label: 'Khách', icon: 'user' as const, size: 'sm' as const },
    { id: `l${id}`, x: 640, y, w: 340, h: 140, label, sub, icon: (key === 'lb' ? 'key' : 'balancer') as 'key' | 'balancer', tone: (key === 'lb' ? 'warn' : 'accent') as 'warn' | 'accent', size: 'sm' as const },
    { id: `s${id}`, x: 1180, y, w: 240, h: 120, label: 'Server', sub: key === 's' || id === 'r' ? 'giữ khoá' : undefined, icon: (key === 's' || id === 'r' ? 'key' : 'server') as 'key' | 'server', tone: (key === 's' || id === 'r' ? 'ok' : undefined) as 'ok' | undefined, size: 'sm' as const },
  ],
  edges: [
    { from: `k${id}`, to: `l${id}`, label: 'TLS', dur: 3 },
    { from: `l${id}`, to: `s${id}`, label: edge, tone: edgeTone, dur: 3, delay: -1.5 },
  ],
});

const TLS_P = tlsRow(80, 'p', 'Passthrough', 'không giải mã', 'vẫn mã hoá', 'accent', 's');
const TLS_T = tlsRow(280, 't', 'Termination', 'giải mã · giữ khoá', 'HTTP thường', 'warn', 'lb');
const TLS_R = tlsRow(480, 'r', 'Re-encryption', 'giải mã, mã hoá lại', 'TLS riêng', 'accent', 'lb');

const P14: Page = () => (
  <Page_
    eyebrow="Hình · TLS"
    glow="c"
    titleSize="sm"
    title={
      <>
        <Em>Ai giải mã</Em> TLS quyết định LB đọc được gì
      </>
    }
  >
    <Fit>
      <Diagram width={1310} height={560} nodes={[...TLS_P.nodes, ...TLS_T.nodes, ...TLS_R.nodes]} edges={[...TLS_P.edges, ...TLS_T.edges, ...TLS_R.edges]} />
    </Fit>
  </Page_>
);

const P15: Page = () => (
  <Page_
    eyebrow="So sánh · TLS"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Mỗi kiểu đổi <Em>ai giữ khoá</Em> lấy khả năng đọc của LB
      </>
    }
  >
    <Fit>
      <Table
        size={32}
        hi={1}
        head={['Kiểu', 'LB đọc HTTP?', 'Khoá nằm ở', 'Hợp khi']}
        widths={['22%', '20%', '22%', '36%']}
        rows={[
          ['Passthrough', <No key="a">không (chỉ L4)</No>, 'từng server', 'cần mã hoá đầu-cuối, LB không được giữ khoá'],
          ['Termination', <Yes key="a">có</Yes>, 'LB (một nơi)', 'mạng nội bộ tin cậy; cần L7; muốn gọn chứng chỉ'],
          ['Re-encryption', <Yes key="a">có</Yes>, 'LB và từng server', 'cần L7, không chấp nhận chữ thường trong mạng nội bộ'],
        ]}
      />
    </Fit>
  </Page_>
);

const P16: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Gom chứng chỉ: sai <Em>ít hơn</Em>, nhưng sai là sai hết
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 32 }}>
        Giả định: <Num>20</Num> server; mỗi lần gia hạn, cài ở mọi nơi giữ khoá; mỗi nơi <Num>1%</Num> khả năng cài sót hoặc sai
      </Text>
    </Reveal>
    <Fit>
      <Table
        head={['', 'Passthrough', 'Termination ở LB']}
        widths={['40%', '30%', '30%']}
        rows={[
          ['Số nơi cần cài', <Big key="a" tone="warn">20</Big>, <Big key="b" tone="ok">1</Big>],
          [<>Ít nhất một nơi sai <span style={{ color: 'var(--k-muted)', fontSize: 26 }}>(1 − 0,99²⁰)</span></>, <Big key="a" tone="warn">≈ 18%</Big>, <Big key="b" tone="ok">1%</Big>],
          ['Khách bị ảnh hưởng nếu sai', <Big key="a" tone="ok">5%</Big>, <Big key="b" tone="bad">100%</Big>],
        ]}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 18, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">kỳ vọng tương đương: 20 × 1% × 5% = 1% · 1% × 100% = 1%</Chip>
      <Chip tone="ok">lợi thật: một nơi, dễ tự động hoá</Chip>
    </Reveal>
  </Page_>
);

const P17: Page = () => (
  <Page_
    eyebrow="Cái giá của termination"
    glow="br"
    titleSize="sm"
    title={
      <>
        Termination <Em>có giá</Em>: LB gánh CPU, đọc dữ liệu, giữ khoá
      </>
    }
  >
    <Fit>
      <Stack est={150}>
        <Row
          icon="chip"
          tone="warn"
          titleSize={50}
          title="LB gánh phần bắt tay TLS"
          body="phần tốn CPU nhất của HTTPS (theo tài liệu nginx); đáng kể nhất khi có rất nhiều kết nối mới mỗi giây"
          delay={200}
        />
        <Row icon="file" tone="warn" titleSize={50} title="LB đọc được dữ liệu của khách" body="một thành phần trung gian giờ thấy toàn bộ nội dung request" delay={420} />
        <Row icon="key" tone="bad" titleSize={50} title="LB giữ khoá riêng" body="thứ chứng minh với trình duyệt rằng đây đúng là site của bạn" delay={640} />
      </Stack>
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 18 }}>
      <Chip tone="accent">với đa số hệ thống, bớt CPU cho server chỉ là lợi ích phụ so với gom chứng chỉ</Chip>
    </Reveal>
  </Page_>
);

const P18: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" titleSize="sm" title={<>Không ai ở giữa <Em>được giải mã</Em></>}>
    <QA
      q="Công ty thanh toán bị yêu cầu: dữ liệu mã hoá từ trình duyệt đến tận ứng dụng, không thành phần trung gian nào được giải mã. LB phải cân bằng 10.000 kết nối. Chọn kiểu TLS và tầng LB nào? Mất gì?"
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>Passthrough ở Layer 4.</b> Termination và re-encryption đều giải mã ở LB (re-encryption mã hoá lại <i>sau đó</i>) nên vi phạm. Cái giá: không định
          tuyến theo path, không thử lại theo mã lỗi, không log URL; chứng chỉ rải rác (18% rủi ro sót với 20 server) — cần quy trình tự động.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 5. IP khách */

const P19: Page = () => (
  <Page_
    eyebrow="Hệ quả · IP khách"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Sau LB Layer 7, server thấy <Em>một IP</Em> cho cả thế giới
      </>
    }
  >
    <Diagram
      width={1680}
      height={300}
      nodes={[
        { id: 'u', x: 180, y: 150, w: 320, h: 160, label: 'Mọi khách', sub: '203.0.113.7, …', icon: 'users', size: 'md' },
        { id: 'lb', x: 840, y: 150, w: 360, h: 160, label: 'LB Layer 7', sub: 'phía server: 10.0.1.5', icon: 'balancer', tone: 'accent', size: 'md' },
        { id: 's', x: 1500, y: 150, w: 320, h: 160, label: 'Server', sub: 'nguồn: 10.0.1.5', icon: 'server', tone: 'bad', size: 'md' },
      ]}
      edges={[
        { from: 'u', to: 'lb', label: 'IP thật', dur: 3 },
        { from: 'lb', to: 's', label: 'IP của LB', tone: 'bad', dur: 3, delay: -1.5 },
      ]}
    />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 48, marginTop: 56 }}>
      <Stat value={100} unit="req/phút" label="giới hạn mỗi IP (giả định)" size={104} delay={500} labelW={460} />
      <Stat value={300} unit="req/s" label="mỗi server nhận, cùng một IP" tone="accent" size={104} delay={750} labelW={460} />
      <Stat value={0.33} decimals={2} unit="giây" label="là chạm giới hạn: gần như mọi khách bị chặn" tone="bad" size={104} delay={1000} labelW={480} />
    </div>
  </Page_>
);

const P20: Page = () => (
  <Page_
    eyebrow="Khôi phục IP khách"
    glow="br"
    titleSize="sm"
    title={
      <>
        Lấy lại IP khách: <Em>header</Em> ở L7, PROXY protocol ở L4
      </>
    }
  >
    <Fit>
      <Compare
        maxH={640}
        icon="split"
        left={{
          label: 'Layer 7 · X-Forwarded-For',
          tone: 'accent',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <div className="k-num" style={{ fontSize: 30, lineHeight: 1.5, color: 'var(--k-soft)' }}>
                X-Forwarded-For:
                <br />
                <span style={{ color: 'var(--k-bad)', textDecoration: 'line-through' }}>1.2.3.4</span>, <span style={{ color: 'var(--k-ok)' }}>203.0.113.7</span>
              </div>
              <Bullet icon="cross" tone="bad" size={34}>1.2.3.4: khách tự bịa</Bullet>
              <Bullet icon="check" tone="ok" size={34}>chỉ tin entry do LB của mình thêm (thường là cuối)</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Layer 4 · PROXY protocol',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Bullet icon="plus" tone="ok" size={34}>LB chèn địa chỉ gốc ở đầu mỗi kết nối</Bullet>
              <Bullet icon="alert" tone="warn" size={34}>phía nhận phải chờ nó, nếu không thường lỗi (vd HTTP 400)</Bullet>
              <Bullet icon="check" tone="ok" size={34}>L4 chuyển tiếp gói: giữ nguyên IP nguồn</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
  </Page_>
);

const P21: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" titleSize="sm" title={<>Log toàn <Em>10.0.1.5</Em></>}>
    <QA
      q={
        <>
          Sau khi đặt LB Layer 7, log của server toàn ghi <Code>10.0.1.5</Code>. Nêu hai hệ quả, một cách sửa, và vì sao không nên tin vô điều kiện header <Code>X-Forwarded-For</Code>.
        </>
      }
      a={
        <>
          Hệ quả: giới hạn theo IP coi cả thế giới là <b style={{ color: 'var(--k-bad)' }}>một khách</b> (chặn tất cả); log và điều tra mất IP thật. Sửa: LB thêm <Code>X-Forwarded-For</Code>,
          ứng dụng đọc ở đó (hoặc PROXY protocol ở L4). Không tin vô điều kiện vì khách tự gửi header giả để lách giới hạn; <b style={{ color: 'var(--k-ok)' }}>chỉ tin phần LB của mình thêm</b>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 6. so sánh, đánh đổi, chọn */

const P22: Page = () => (
  <Page_
    eyebrow="So sánh"
    glow="tl"
    titleSize="sm"
    title={
      <>
        L4 thắng <Em>chi phí</Em> và độ phổ quát; L7 thắng phần hiểu nội dung
      </>
    }
  >
    <div style={{ height: 20 }} />
    <Fit>
      <Table
        compact
        head={['Tiêu chí', 'Layer 4', 'Layer 7']}
        widths={['34%', '30%', '36%']}
        rows={[
          ['LB hiểu', 'IP, cổng, TCP/UDP', 'method, path, header, cookie, status'],
          ['Đơn vị cân bằng', 'kết nối', 'request (thường)'],
          ['Định tuyến theo path/host/header', <No key="a" />, <Yes key="b">có</Yes>],
          ['Thấy lỗi ứng dụng', <No key="a" />, <Yes key="b">có, và có thể thử lại</Yes>],
          ['Quan sát', 'số kết nối, byte', 'URL, mã trạng thái, thời gian từng request'],
          ['Chi phí CPU và độ trễ thêm', <Yes key="a">thấp</Yes>, <span key="b" style={{ color: 'var(--k-warn)' }}>thường cao hơn</span>],
          ['Giao thức hỗ trợ', <Yes key="a">mọi thứ trên TCP/UDP</Yes>, 'chỉ giao thức nó hiểu (HTTP, gRPC, WebSocket…)'],
        ]}
      />
    </Fit>
  </Page_>
);

const P23: Page = () => (
  <Page_ eyebrow="Đánh đổi" glow="tr" title={<>Mỗi tầng trả <Em>một giá</Em></>}>
    <Fit>
      <Compare
        maxH={640}
        icon="layers"
        left={{
          label: 'Chọn L7: LB làm thông minh',
          tone: 'accent',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <Bullet icon="check" tone="ok" size={34}>định tuyến theo nội dung, chặn bot</Bullet>
              <Bullet icon="check" tone="ok" size={34}>thử lại theo mã lỗi; cân bằng theo request</Bullet>
              <Bullet icon="alert" tone="warn" size={34}>thường tốn thêm CPU và độ trễ</Bullet>
              <Bullet icon="alert" tone="warn" size={34}>đọc được dữ liệu, giữ khoá riêng</Bullet>
              <Bullet icon="alert" tone="warn" size={34}>chỉ hiểu giao thức nó biết</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Chọn L4: đơn giản, nhanh',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <Bullet icon="check" tone="ok" size={34}>nhiều kết nối, giao thức không phải HTTP</Bullet>
              <Bullet icon="check" tone="ok" size={34}>mã hoá đầu-cuối (thường passthrough)</Bullet>
              <Bullet icon="alert" tone="warn" size={34}>mất mọi khả năng dựa trên nội dung</Bullet>
              <Bullet icon="alert" tone="warn" size={34}>cân bằng theo kết nối có thể lệch</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 22 }}>
      <Chip tone="warn">gom chứng chỉ: nhiều nơi dễ sót → một nơi rất quan trọng, điểm hỏng chung</Chip>
    </Reveal>
  </Page_>
);

const P24: Page = () => (
  <Page_
    eyebrow="Quyết định"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Hỏi <Em>theo thứ tự</Em>, dừng ở câu đầu tiên trả lời “Có”
      </>
    }
  >
    <Fit>
      <Stack est={120}>
        <Row icon="database" tone="ok" titleSize={46} title="Layer 4" body={<><Num>1</Num> · Giao thức không phải HTTP (database, MQTT, UDP…)?</>} delay={200} />
        <Row icon="lock" tone="ok" titleSize={46} title="Layer 4 + TLS passthrough" body={<><Num>2</Num> · Không thành phần trung gian nào được giải mã dữ liệu?</>} delay={400} />
        <Row
          icon="split"
          tone="accent"
          titleSize={46}
          title={<>Layer 7</>}
          body={<><Num>3</Num> · Định tuyến theo path/host/header, thử lại theo mã lỗi, WAF, hoặc kết nối dài mang nhiều request?</>}
          delay={600}
        />
        <Row icon="bolt" tone="dim" titleSize={46} title="Layer 4" body={<><Num>4</Num> · Còn lại: cần throughput tối đa, nội dung không quan trọng</>} delay={800} />
      </Stack>
    </Fit>
  </Page_>
);

const P25: Page = () => (
  <Page_
    eyebrow="Quyết định · sau khi chọn L7"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Mặc định web/API: <Em>L7 + termination</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1000px 1fr', gap: 56, alignItems: 'center' }}>
      <Diagram
        width={800}
        height={440}
        scale={1.25}
        nodes={[
          { id: 'q', x: 140, y: 220, w: 260, h: 170, label: 'Bắt buộc mã hoá', sub: 'đoạn LB → server?', icon: 'lock', size: 'sm' },
          { id: 'r', x: 610, y: 85, w: 340, h: 150, label: 'Re-encryption', sub: 'mạng không tin cậy', icon: 'key', tone: 'warn', size: 'sm' },
          { id: 't', x: 610, y: 355, w: 340, h: 150, label: 'Termination', sub: 'mạng riêng tin cậy', icon: 'balancer', tone: 'ok', size: 'sm', breathe: true },
        ]}
        edges={[
          { from: 'q', to: 'r', label: 'Có', tone: 'warn', dur: 3 },
          { from: 'q', to: 't', label: 'Không', tone: 'ok', dur: 3, delay: -1.5 },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Fact tag="Hai lớp xếp chồng" tone="accent" size={36} delay={700}>
          Ví dụ AWS: một ALB (L7) làm đích của một NLB (L4) — IP cố định của L4 cùng định tuyến L7.
        </Fact>
        <Reveal delay={1000}>
          <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>IP cố định hữu ích khi đối tác cần đưa địa chỉ vào danh sách cho phép.</Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 7. hỏng, quay lại, kiểm tra, chốt */

const P26: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao"
    glow="bl"
    titleSize="sm"
    title={
      <>
        LB hỏng thì hỏng <Em>rộng</Em> hơn một server
      </>
    }
  >
    <Fit>
      <Table
        compact
        head={['Điều hỏng', 'Chuyện gì xảy ra', 'Giảm thiểu']}
        widths={['31%', '33%', '36%']}
        hi={1}
        rows={[
          ['L7 quá tải CPU (nhiều kết nối TLS mới)', 'mọi khách chậm, kể cả khi server còn rảnh', 'nhiều LB; tái sử dụng kết nối; theo dõi CPU, kết nối mới/s'],
          ['Chứng chỉ ở LB hết hạn', <b key="a" style={{ color: 'var(--k-bad)' }}>mọi khách lỗi cùng lúc</b>, 'gia hạn tự động; cảnh báo sớm trước hạn'],
          ['Khoá riêng ở LB bị lộ', 'giả mạo site; chen vào đường đi thì đọc được kết nối mới', 'hạn chế quyền truy cập; lưu an toàn; xoay khoá'],
          [<>Route sai (<Code key="a">/api/</Code> → cụm rỗng)</>, <><Code key="b">503</Code> cho cả nhóm đường dẫn</>, 'kiểm tra cấu hình trước; triển khai từ từ'],
          ['L4: cổng mở, ứng dụng trả lỗi', <>vẫn gửi khách tới server hỏng (không thấy <Code key="c">5xx</Code>)</>, 'health check mức ứng dụng (bài lb-reliability)'],
        ]}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 16 }}>
      <Chip tone="warn">chỉ một bản LB = điểm lỗi đơn → bài lb-reliability</Chip>
    </Reveal>
  </Page_>
);

const P27: Page = () => (
  <Page_
    eyebrow="Quay lại cửa hàng"
    glow="c"
    titleSize="sm"
    title={
      <>
        Cửa hàng: <Em>L7</Em> cho web, L4 cho database
      </>
    }
  >
    <Fit>
      <Diagram
        width={1330}
        height={460}
        nodes={[
          { id: 'k', x: 105, y: 230, w: 200, h: 140, label: 'Khách', sub: 'HTTPS', icon: 'users', size: 'sm' },
          { id: 'l7', x: 480, y: 230, w: 330, h: 180, label: 'LB Layer 7', sub: 'termination · chặn bot', icon: 'balancer', tone: 'accent', size: 'md', breathe: true },
          { id: 'api', x: 880, y: 80, w: 240, h: 136, label: 'Cụm API', sub: '/api/*', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'img', x: 880, y: 380, w: 240, h: 136, label: 'Cụm ảnh', sub: '/images/*', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'l4', x: 1210, y: 80, w: 230, h: 136, label: 'LB Layer 4', sub: 'không phải HTTP', icon: 'balancer', size: 'sm' },
          { id: 'db', x: 1210, y: 380, w: 230, h: 136, label: 'Bản sao đọc', sub: 'database', icon: 'database', size: 'sm' },
        ]}
        edges={[
          { from: 'k', to: 'l7', dur: 3 },
          { from: 'l7', to: 'api', tone: 'ok', dur: 3, delay: -0.8 },
          { from: 'l7', to: 'img', tone: 'ok', dur: 3, delay: -1.8 },
          { from: 'api', to: 'l4', dur: 3, delay: -1.2 },
          { from: 'l4', to: 'db', dur: 3, delay: -2.2 },
        ]}
      />
    </Fit>
    <Reveal delay={1200} style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">LB → server: HTTP thường (giả định)</Chip>
      <Chip tone="warn">giá: LB tốn CPU, giữ khoá riêng</Chip>
    </Reveal>
  </Page_>
);

const P28: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" titleSize="sm" title={<>Ba kịch bản, <Em>ba lựa chọn</Em></>}>
    <QA
      q={
        <>
          Chọn tầng LB (và kiểu TLS nếu có), kèm một thứ chấp nhận đánh đổi: (a) web và API REST định tuyến theo <Code>/v1</Code>, <Code>/v2</Code>, có WAF; (b) ba bản sao đọc PostgreSQL; (c)
          500.000 thiết bị IoT giữ kết nối MQTT dài.
        </>
      }
      a={
        <>
          (a) <b style={{ color: 'var(--k-accent)' }}>L7 + termination</b>: đọc path, áp WAF; chấp nhận LB giữ khoá, tốn CPU. (b) <b style={{ color: 'var(--k-ok)' }}>L4</b>: PostgreSQL không phải
          HTTP; LB không biết lệnh đọc hay ghi nên chỉ trỏ vào bản sao đọc. (c) <b style={{ color: 'var(--k-ok)' }}>L4</b>: không phải HTTP, rất nhiều kết nối, cần nhẹ; chấp nhận không định tuyến
          theo nội dung và tải lệch dần vì kết nối sống lâu.
        </>
      }
    />
  </Page_>
);

const P29: Page = () => (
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
      <Myth variant="card" myth="L7 luôn tốt hơn vì thông minh hơn" why="vì L7 làm được nhiều việc hơn" truth="L7 tốn thêm CPU, chỉ hiểu giao thức nó biết; giao thức khác hay rất nhiều kết nối thì L4 hợp hơn." delay={200} />
      <Myth variant="card" myth="TLS termination nghĩa là không an toàn" why="vì đoạn LB → server đi chữ thường" truth="Có thể re-encrypt hoặc dùng mạng riêng tin cậy. Câu hỏi đúng: ai giữ khoá, ai đọc được dữ liệu." delay={400} />
      <Myth variant="card" myth="Thêm LB là tải tự đều" why="vì tên “cân bằng”" truth="L4 chia theo kết nối: vài kết nối dài dồn một server (700 so với 100)." delay={600} />
      <Myth variant="card" myth="Sau LB, server vẫn thấy IP của khách" why="vì ứng dụng quen đọc “IP của request”" truth="Thường chỉ thấy IP của LB, trừ khi có X-Forwarded-For hoặc PROXY protocol." delay={800} />
    </Grid>
  </Page_>
);

const P30: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" title={<>L4 hay L7 là câu hỏi LB <Em>hiểu request đến đâu</Em></>} body="L4: địa chỉ và cổng, nhanh, cân bằng theo kết nối. L7: đọc HTTP, định tuyến theo nội dung, theo request, tốn CPU hơn." delay={200} />
    <Point n="02" title="L7 với HTTPS nghĩa là LB phải giải mã TLS" body="Gọn chứng chỉ, đổi lại LB giữ khoá và đọc được dữ liệu; mã hoá đầu-cuối thì passthrough và mất khả năng L7." delay={420} />
    <Point n="03" title="Proxy ở giữa có hệ quả" body="Server mất IP khách (X-Forwarded-For, PROXY protocol); LB thành điểm hỏng mới cần thiết kế để không gục." delay={640} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.2.1 · Load balancer ở tầng nào: Layer 4, Layer 7 và TLS termination',
  createdAt: '2026-12-04T07:06:46.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1
  'Mở bài bằng câu hỏi trung tâm. Ai đã scale out đều đặt một load balancer trước các server, nhưng load balancer không phải một thứ duy nhất: có loại chỉ nhìn địa chỉ và cổng, có loại đọc cả nội dung HTTP. Hôm nay ta trả lời hai câu: LB nên hiểu request đến đâu, và chứng chỉ TLS nên được giải mã ở đâu.',
  // 2
  'Kể tình huống: một cửa hàng online giả định, 3 app server, khoảng 900 request mỗi giây lúc cao điểm. Đội chọn LB nhanh nhất có thể, chỉ chuyển gói theo địa chỉ và cổng. Vài tuần sau có ba yêu cầu: tách /api và /images sang hai cụm, chặn bot theo User-Agent, và một chứng chỉ hết hạn ở 1 trong 3 server làm khoảng 1/3 khách, tức 300 request mỗi giây, thấy cảnh báo bảo mật. Vì LB không giải mã HTTPS nên mỗi server tự giữ chứng chỉ. Hỏi lớp: LB nằm giữa mọi request, sao lại không làm được việc nào?',
  // 3
  'Ba cách đội sẽ nghĩ tới đầu tiên. Một: giữ LB chỉ chuyển gói, để server tự lo, rẻ nhưng thiếu năng lực. Hai: server nhận mọi request rồi tự chuyển request sai chỗ sang cụm đúng, thêm một lượt mạng và tốn CPU của server ứng dụng. Ba: bắt LB đọc HTTP cho mọi loại traffic, linh hoạt nhưng tốn tài nguyên, không hiểu database hay MQTT, và phải giữ khoá riêng TLS, thứ chứng minh với trình duyệt rằng đây đúng là site của bạn. Chốt hai câu hỏi thật.',
  // 4
  'Phép ví dụ phòng thư. Bảo vệ ở quầy chỉ nhìn phong bì, số phòng, tên người nhận, rồi chuyển đi mà không bóc: đó là Layer 4. Thư ký bóc thư, đọc nội dung, chuyển đúng bộ phận và có thể ghi chú lên phong bì: đó là Layer 7. Thư niêm phong là TLS, chỉ bóc được nếu có chìa.',
  // 5
  'Nhưng phép ví dụ sai ở ba chỗ. Một: LB Layer 4 không chỉ ném thư qua cửa, có loại nhận kết nối rồi gửi lại cho server, gọi là proxy TCP; nó vẫn không hiểu nội dung. Hai: cái đắt không phải việc đọc mà là CPU để bóc thư hàng nghìn lần mỗi giây. Ba: bóc xong có thể niêm phong lại, gọi là re-encrypt, ta sẽ gặp ở phần TLS.',
  // 6
  'Định nghĩa trước: Layer 4 là tầng transport, TCP và UDP; LB Layer 4 chỉ dùng IP, cổng, loại giao thức. Layer 7 là tầng application, với web là HTTP: method, path, Host, header, cookie, mã trạng thái. Đọc bảng từ trên xuống. Dòng cuối là chìa khoá: với HTTPS, nội dung HTTP nằm bên trong lớp mã hoá. Chưa giải mã thì L7 cũng mù như L4; một số LB chỉ đọc thêm được tên miền SNI ở lời chào TLS. Đó là lý do TLS nằm cùng bài này.',
  // 7
  'Luồng Layer 4. Khách kết nối tới cổng 443; bắt tay TLS đi thẳng tới server. LB chỉ thấy IP và cổng, chọn Server 2, rồi chuyển tiếp nguyên luồng, không đọc nội dung. Có hai kiểu Layer 4: chuyển tiếp gói thì giữ nguyên IP nguồn, một luồng TCP đi thẳng khách tới server; proxy TCP thì có hai kết nối nối đuôi nhau và server thấy IP của LB. Cả hai đều không đọc nội dung.',
  // 8
  'Cùng bố cục ba cột, giờ là Layer 7. LB kết thúc kết nối của khách, giải mã, đọc path /api/, chọn cụm API, rồi mở một kết nối riêng: HTTP thường hoặc một TLS khác. Hai kết nối tách biệt. Vì đứng giữa, LB có thể đọc, sửa, thử lại hoặc trả lời thay server. Về cơ bản LB Layer 7 là một reverse proxy biết chia tải.',
  // 9
  'Đi một request cụ thể qua cả hai loại. Địa chỉ là minh hoạ. L4 nhận gói TCP và chỉ đọc được địa chỉ, cổng; nó chọn server theo quy tắc chia trên cả nhóm, bài sau nói kỹ. L7 giải mã, đọc được GET /api/orders/42, Host, cookie, header; chọn cụm API rồi chia trong cụm; có thể thêm header, chuyển hướng, trả 403 cho bot. Nếu server trả 503, L4 không biết; L7 thấy và có thể thử server khác, tuỳ cấu hình và chỉ an toàn với request idempotent như GET. Nếu chỉ có L4 thì muốn tách lưu lượng phải cho khách tới địa chỉ khác nhau, hoặc đặt thêm một LB L7.',
  // 10
  'Cho học viên nghĩ trước khi bấm. Điểm mấu chốt: path nằm trong phần mã hoá. Đáp án sai hay gặp: L4 đọc được path nếu cấu hình khéo. Không: path không có trong tay LB. Nhưng tên miền thì có thể, nhờ SNI, nên tách bằng tên miền riêng qua DNS vẫn làm được với L4.',
  // 11
  'Khác biệt thứ hai: đơn vị cân bằng. Một kết nối là một đường TCP; với keep-alive hay HTTP/2 nó mang rất nhiều request liên tiếp, nhắc lại từ module Networking. L4 chỉ thấy kết nối nên chọn server một lần khi kết nối mở, mọi request sau đi cùng server đó. L7 thấy từng request nên thường chọn lại cho mỗi request. Nghe nhỏ, nhưng có hệ quả đo được.',
  // 12
  'Giả định: mỗi server chịu tối đa 500 request mỗi giây, LB chia luân phiên cho dễ tính. Một gateway đối tác mở một kết nối HTTP/2 duy nhất, gửi 600 request mỗi giây; 300 người dùng web mỗi người một kết nối, 1 request mỗi giây. Tổng 900, bằng 60 phần trăm sức chứa 1.500. Kết nối đối tác đến trước rơi vào Server 1; 300 kết nối web chia luân phiên từ Server 2, mỗi server 100. Với L4, Server 1 chịu 700, 140 phần trăm, quá tải. Với L7, mỗi server 900 chia 3 bằng 300. Tổng tải như nhau, chỉ chia lệch vì đơn vị cân bằng. Dùng thuật toán khác thì kết luận một kết nối dính một server vẫn đúng.',
  // 13
  'Cho học viên tự tính. Đáp án: 900, tức 180 phần trăm; L7 khoảng 367 mỗi server, khoảng 73 phần trăm. Câu c là câu hay: thêm server không giúp, vì kết nối đối tác vẫn dính một server suốt đời kết nối.',
  // 14
  'Phần TLS. Như đã thấy, L7 chỉ đọc được HTTPS nếu giải mã. TLS termination là LB đóng vai đầu cuối của TLS: giữ chứng chỉ và khoá riêng, giải mã rồi chuyển tiếp. Passthrough: LB không giải mã, chuyển nguyên byte mã hoá tới server. Re-encryption: LB giải mã để đọc, rồi mã hoá lại bằng một kết nối TLS khác tới server. Lưu ý: termination không chỉ có ở L7, một số LB Layer 4 cũng giải mã TLS rồi chuyển TCP thô, khi đó vẫn không đọc HTTP.',
  // 15
  'Bảng tóm ba kiểu: passthrough thì LB không đọc được HTTP, khoá ở từng server, hợp khi cần mã hoá đầu-cuối. Termination thì LB đọc được, khoá ở một nơi, hợp khi mạng nội bộ tin cậy, cần L7 và muốn gọn chứng chỉ. Re-encryption thì khoá ở cả LB và từng server, hợp khi cần L7 nhưng không chấp nhận chữ thường trong mạng nội bộ.',
  // 16
  'Một lý do rất thực tế để chọn termination là quản lý chứng chỉ. Giả định 20 server, mỗi nơi 1 phần trăm khả năng cài sót. Passthrough: 20 nơi, xác suất ít nhất một nơi sai là 1 trừ 0,99 mũ 20, khoảng 18 phần trăm, nhưng nếu sai chỉ khoảng 1/20 tức 5 phần trăm khách, 45 trong 900 request mỗi giây. Termination: một nơi, 1 phần trăm, nhưng sai thì 100 phần trăm khách. Kỳ vọng thiệt hại hai bên tương đương, 1 phần trăm. Cái lợi thật là ít việc thủ công, dễ tự động hoá. Phép tính giả định các lần cài độc lập. Nhắc: sự cố mở đầu chỉ có 3 server nên một server sót là 1/3 khách.',
  // 17
  'Termination có giá. Bắt tay TLS là phần tốn CPU nhất của HTTPS, theo tài liệu nginx, và termination chuyển việc đó sang LB; đáng kể nhất khi có rất nhiều kết nối mới mỗi giây. Với đa số hệ thống đó chỉ là lợi ích phụ so với gom chứng chỉ, nhưng LB phải gánh nó. Và LB giờ đọc được dữ liệu của khách và giữ khoá riêng.',
  // 18
  'Cho học viên chọn. Bẫy: re-encryption nghe có vẻ an toàn, nhưng vẫn giải mã ở LB nên vi phạm yêu cầu. Chỉ còn passthrough ở Layer 4, và phải chấp nhận mất mọi khả năng L7.',
  // 19
  'Hệ quả của proxy ở giữa. LB Layer 7 mở kết nối mới tới server, nên với server, nguồn là LB. Giả định ứng dụng giới hạn 100 request mỗi phút cho mỗi IP. Mọi request đều mang IP nội bộ của LB, 10.0.1.5, khác địa chỉ công khai 198.51.100.10 phía khách. Mỗi server nhận khoảng 300 request mỗi giây từ cùng IP đó, chạm giới hạn sau 100 chia 300, khoảng 0,33 giây; từ đó gần như mọi khách bị chặn. Log cũng vô dụng: toàn dòng 10.0.1.5.',
  // 20
  'Cách khôi phục tuỳ tầng. Ở Layer 7, LB thêm header X-Forwarded-For. Cẩn thận: khách có thể tự gửi header giả, nên nhiều LB nối IP thật vào cuối danh sách. Ví dụ 1.2.3.4 do khách bịa, 203.0.113.7 do LB của mình thêm: chỉ tin entry của LB mình. Ở Layer 4 hoặc passthrough, LB không đọc HTTP nên không thêm header được; dùng PROXY protocol, dùng được cả ở L7: LB chèn một đoạn tiêu đề chứa địa chỉ gốc ở đầu mỗi kết nối. Phía nhận phải được cấu hình để chờ nó, nếu không thường lỗi, ví dụ HTTP 400. Riêng L4 chuyển tiếp gói thì giữ nguyên IP nguồn.',
  // 21
  'Cho học viên trả lời bốn ý. Nhấn mạnh phần cuối: header do khách gửi được, nên chỉ tin phần LB của mình thêm.',
  // 22
  'Bảng so sánh tổng. Không bên nào thắng mọi hàng: L4 thắng ở chi phí và độ phổ quát, chạy được mọi thứ trên TCP và UDP; L7 thắng mọi thứ còn lại liên quan đến hiểu nội dung: định tuyến, thấy lỗi ứng dụng, quan sát theo URL và mã trạng thái. Về TLS: L4 thường passthrough, L7 thường termination hoặc re-encryption.',
  // 23
  'Đánh đổi. Chọn L7 khi cần LB làm thông minh; cái giá là CPU và độ trễ, LB đọc được dữ liệu và giữ khoá, và chỉ hiểu giao thức nó biết. Chọn L4 khi cần đơn giản, nhanh, không quan tâm nội dung; cái giá là mất mọi khả năng dựa trên nội dung và cân bằng theo kết nối có thể lệch. Gom chứng chỉ vào LB đổi nhiều nơi dễ sót lấy một nơi rất quan trọng: ít việc vận hành hơn, nhưng LB thành mục tiêu đáng giá và điểm hỏng chung.',
  // 24
  'Bảng quyết định: hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Giao thức không phải HTTP thì L4. Không ai ở giữa được giải mã thì L4 với passthrough. Cần định tuyến theo nội dung, thử lại, WAF, hoặc có kết nối dài mang nhiều request thì L7. Còn lại, cần throughput tối đa và nội dung không quan trọng thì L4.',
  // 25
  'Nếu đã chọn L7, hỏi thêm: có bắt buộc mã hoá cả đoạn LB tới server không, do quy định hoặc mạng nội bộ không tin cậy? Có thì re-encryption; không thì termination với HTTP thường. Mặc định hợp lý cho web và API là L7 với termination. Hai lớp cũng xếp chồng được: ví dụ AWS cho đăng ký một ALB làm đích của một NLB, để có IP cố định của L4 cùng định tuyến L7. Đây là công cụ chọn, không phải luật.',
  // 26
  'LB nằm trên đường đi của mọi request nên hỏng của nó rộng hơn hỏng của một server. Đi qua năm hàng. Nhấn hàng chứng chỉ: gom một nơi nghĩa là hỏng một lần là hỏng tất cả, nên gia hạn tự động và cảnh báo sớm là bắt buộc. Hàng cuối: L4 không thấy 5xx nên cần health check ở mức ứng dụng. Và bản thân LB một bản là điểm lỗi đơn: chủ đề bài lb-reliability.',
  // 27
  'Quay lại cửa hàng. Tách /api và /images: LB Layer 7 định tuyến theo path, vì chỉ L7 đọc được path. Chặn bot: luật ở LB L7, hoặc WAF phía trước. Chứng chỉ: termination ở LB, một nơi thay vì 3, hết lỗi 1/3 khách. Đoạn LB tới server: HTTP thường nếu mạng riêng tin cậy, giả định; re-encryption nếu có yêu cầu tuân thủ. Giữ IP khách: X-Forwarded-For, ứng dụng chỉ tin header từ LB. Database đọc: một LB Layer 4 riêng. Cái giá: LB tốn thêm CPU, giữ khoá riêng, thành điểm cần bảo vệ.',
  // 28
  'Ba kịch bản, cho học viên chọn trước và nêu một thứ chấp nhận mất. Kịch bản b: LB không biết câu lệnh nào đọc hay ghi, nên chỉ trỏ vào bản sao đọc. Kịch bản c: kết nối sống lâu nên tải có thể lệch dần theo thời gian.',
  // 29
  'Bốn hiểu lầm, mỗi cái đều có lý do để tin. Hỏi học viên đã từng tin cái nào. Hiểu lầm thứ ba gắn với ví dụ 700 so với 100.',
  // 30
  'Ba ý chính. L4 hay L7 là câu hỏi LB hiểu request đến đâu. Muốn L7 với HTTPS thì LB phải giải mã TLS, đổi chứng chỉ gọn lấy việc LB giữ khoá. Proxy ở giữa có hệ quả: mất IP khách, và LB thành điểm hỏng mới. Bài sau: LB chọn server bằng thuật toán nào.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P30,
] satisfies Page[];
