// lesson: hld/scale-and-performance/rate-limiting/limiter-in-practice
// code: HLD 3.4.2
// source: content/10-hld/03-scale-and-performance/04-rate-limiting/02-limiter-in-practice/content.md
// content-sha: a8d8b5d7b57b
// Dựng bằng kit dùng chung slide/kit (xem slide/kit/README.md, docs/slide-guide.md). Số liệu chép đúng từ content.md.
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
  Fact,
  Fit,
  Glass,
  Grid,
  IconCard,
  Label,
  Lede,
  Myth,
  Point,
  QA,
  Reveal,
  Sequence,
  ServerRow,
  Stat,
  Table,
  defineStage,
  kitCoverTransition,
  kitTransition,
  toneColor,
} from '../../kit';
import type { Tone } from '../../kit';
import serverRacks from '@assets/photos/servers-blue-leds.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const FOOT = { code: 'HLD 3.4.2', module: 'Rate Limiting & Traffic Management' };
const QUESTION =
  'Khi API chạy trên nhiều server, rate limiter nên đặt ở tầng nào, bộ đếm nên nằm ở đâu để mọi server cùng thấy một con số, và nên từ chối request thế nào để client biết cách xử lý tiếp?';
const Page_ = defineStage(FOOT);

const G = ({ children }: { children: ReactNode }) => <b style={{ color: 'var(--k-ok)' }}>{children}</b>;
const B = ({ children }: { children: ReactNode }) => <b style={{ color: 'var(--k-bad)' }}>{children}</b>;
const M = ({ children }: { children: ReactNode }) => <span className="k-num" style={{ textTransform: 'none' }}>{children}</span>;
const list = { display: 'flex', flexDirection: 'column', gap: 32 } as const;
const Note = ({ children }: { children: ReactNode }) => (
  <div style={{ fontSize: 30, fontFamily: 'var(--k-body)', color: 'var(--k-muted)', marginTop: 14, lineHeight: 1.35, fontWeight: 300 }}>{children}</div>
);

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="3.4.2"
    kicker="Rate Limiting · Bài 02"
    photo={serverRacks}
    alt="Dãy tủ rack nhiều server giống nhau, đèn xanh"
    title={
      <>
        Rate limiter trên <Em>nhiều server</Em>
      </>
    }
    question={QUESTION}
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống */

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống · giả định"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Limit 100 request/phút, nhưng <Em>không request nào</Em> bị chặn
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 680px', rowGap: 70, columnGap: 80, alignItems: 'center' }}>
      <div>
        <Reveal delay={100}>
          <Label>4 instance · bộ đếm trong RAM từng máy</Label>
        </Reveal>
        <div style={{ marginTop: 28 }}>
          <ServerRow n={4} size={120} delay={200} />
        </div>
      </div>
      <Stat value={400} unit="/ 400 qua" label="Kiểm thử: một khách gửi 400 request trong một phút, kỳ vọng khoảng 300 lỗi" tone="warn" size={140} delay={350} labelW={640} />
      <div>
        <Reveal delay={700}>
          <Label>Đợt khuyến mãi · scale lên 20 instance</Label>
        </Reveal>
        <div style={{ marginTop: 28 }}>
          <ServerRow n={10} size={56} delay={800} />
          <div style={{ height: 14 }} />
          <ServerRow n={10} size={56} delay={900} />
        </div>
      </div>
      <Stat value={2000} unit="req/phút" label="Cùng khách đó, không ai bị chặn, không một dòng lỗi" tone="bad" size={140} delay={950} labelW={640} />
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · ba cách ngây thơ */

const P3: Page = () => (
  <Page_
    eyebrow="Ba cách đầu tiên"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Ba cách ai cũng nghĩ tới, hỏng theo <Em>ba kiểu</Em>
      </>
    }
  >
    <Grid cols={3} gap={32} maxH={540}>
      <IconCard icon="server" tone="warn" title="Mỗi máy đếm riêng" body={<>Quá <b>lỏng</b>: limit hiệu dụng là N × 100, đổi mỗi khi autoscale.</>} delay={150} />
      <IconCard icon="split" tone="warn" title="Chia limit cho N" body={<>Quá <b>cứng</b>: load balancer không chia đều tuyệt đối, khách chưa vượt limit vẫn bị chặn oan.</>} delay={350} />
      <IconCard icon="database" tone="bad" title="Store chung, đọc rồi ghi" body={<><b>Race</b>: hai máy cùng đọc 99, cùng cho qua. Và store thành <b>nút cổ chai</b> mới.</>} delay={550} />
    </Grid>
    <Reveal delay={1000} style={{ marginTop: 48 }}>
      <Lede>
        Câu hỏi thật: <b style={{ color: 'var(--k-text)' }}>đếm ở đâu, theo cách nào, đặt ở tầng nào</b>, và khi từ chối thì client nhận được gì?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · phép ví dụ */

const P4: Page = () => (
  <Page_
    eyebrow="Phép ví dụ"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Mỗi chi nhánh tự ghi sổ: khách đi 4 nơi được giảm <Em>12 lần</Em>
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 460px', gap: 60, alignItems: 'center', width: '100%' }}>
      <Diagram
        width={1080}
        height={560}
        nodes={[
          { id: 'k', x: 120, y: 280, w: 200, label: 'Khách', sub: 'tối đa 3 lần/ngày', icon: 'user', size: 'sm' },
          { id: 'c1', x: 760, y: 62, w: 400, h: 100, label: 'Chi nhánh 1', sub: 'sổ riêng: 3 lần', icon: 'file', tone: 'warn', size: 'sm' },
          { id: 'c2', x: 760, y: 207, w: 400, h: 100, label: 'Chi nhánh 2', sub: 'sổ riêng: 3 lần', icon: 'file', tone: 'warn', size: 'sm' },
          { id: 'c3', x: 760, y: 352, w: 400, h: 100, label: 'Chi nhánh 3', sub: 'sổ riêng: 3 lần', icon: 'file', tone: 'warn', size: 'sm' },
          { id: 'c4', x: 760, y: 497, w: 400, h: 100, label: 'Chi nhánh 4', sub: 'sổ riêng: 3 lần', icon: 'file', tone: 'warn', size: 'sm' },
        ]}
        edges={[
          { from: 'k', to: 'c1', tone: 'warn', dur: 3, delay: 0 },
          { from: 'k', to: 'c2', tone: 'warn', dur: 3, delay: -0.75 },
          { from: 'k', to: 'c3', tone: 'warn', dur: 3, delay: -1.5 },
          { from: 'k', to: 'c4', tone: 'warn', dur: 3, delay: -2.25 },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        <Stat value={12} unit="lần" label="thay vì 3: không chi nhánh nào thấy tổng" tone="bad" size={190} delay={700} labelW={440} />
        <Reveal delay={1100}>
          <Lede>
            Muốn đúng: mọi chi nhánh hỏi <b style={{ color: 'var(--k-text)' }}>một sổ chung</b> ở trụ sở.
          </Lede>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · chỗ phép ví dụ sai */

const P5: Page = () => (
  <Page_
    fill
    eyebrow="Chỗ phép ví dụ sai"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Store nhanh hơn trụ sở rất nhiều, còn <Em>“cùng lúc”</Em> thì phải tự bảo đảm
      </>
    }
  >
    <Compare
      left={{
        label: 'Chuỗi cửa hàng',
        tone: 'warn',
        children: (
          <div style={list}>
            <Bullet icon="clock" tone="warn" size={42}>Gọi về trụ sở mất vài phút</Bullet>
            <Bullet icon="users" tone="warn" size={42}>Nhân viên trụ sở tự nhiên nghe từng cuộc một</Bullet>
            <Bullet icon="alert" tone="warn" size={42}>Đứt đường dây: chi nhánh phải tự quyết cho giảm hay không</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Limiter thật',
        tone: 'accent',
        children: (
          <div style={list}>
            <Bullet icon="bolt" tone="ok" size={42}>Gọi store như Redis cỡ 1 mili-giây (giả định)</Bullet>
            <Bullet icon="lock" tone="accent" size={42}>Hai lời gọi cùng lúc: phải bảo đảm bằng thao tác nguyên tử</Bullet>
            <Bullet icon="alert" tone="warn" size={42}>Store chết: vẫn phải quyết cho qua hay chặn</Bullet>
          </div>
        ),
      }}
      icon="arrow"
    />
  </Page_>
);

/* ------------------------------------------------------------------ 6 · bộ đếm cục bộ */

const P6: Page = () => (
  <Page_
    fill
    eyebrow="Bộ đếm cục bộ"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Mỗi instance thấy 100, <Em>không ai</Em> thấy tổng 400
      </>
    }
  >
    <Fit>
      <Diagram
        width={1560}
        height={600}
        nodes={[
          { id: 'k', x: 130, y: 300, w: 230, label: 'Khách', sub: '400 req/phút', icon: 'user', size: 'sm' },
          { id: 'lb', x: 560, y: 300, w: 300, label: 'Load balancer', icon: 'balancer', size: 'md' },
          { id: 'i1', x: 1290, y: 70, w: 400, h: 106, label: 'Instance 1', sub: 'đếm riêng: 100 → cho qua', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'i2', x: 1290, y: 223, w: 400, h: 106, label: 'Instance 2', sub: 'đếm riêng: 100 → cho qua', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'i3', x: 1290, y: 377, w: 400, h: 106, label: 'Instance 3', sub: 'đếm riêng: 100 → cho qua', icon: 'server', tone: 'ok', size: 'sm' },
          { id: 'i4', x: 1290, y: 530, w: 400, h: 106, label: 'Instance 4', sub: 'đếm riêng: 100 → cho qua', icon: 'server', tone: 'ok', size: 'sm' },
        ]}
        edges={[
          { from: 'k', to: 'lb', dur: 2.4 },
          { from: 'lb', to: 'i1', dur: 3, delay: 0 },
          { from: 'lb', to: 'i2', dur: 3, delay: -0.75 },
          { from: 'lb', to: 'i3', dur: 3, delay: -1.5 },
          { from: 'lb', to: 'i4', dur: 3, delay: -2.25 },
        ]}
      />
    </Fit>
    <Reveal delay={1000} style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 20 }}>
      <Chip tone="bad" keepCase>
        N instance → limit hiệu dụng = N × limit
      </Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · chia limit / N */

const P7: Page = () => (
  <Page_
    eyebrow="Chia limit cho N · giả định"
    glow="br"
    titleSize="sm"
    title={
      <>
        Mỗi máy 100/4 = 25: dùng 80% limit vẫn bị chặn oan <Em>31,6%</Em> số phút
      </>
    }
  >
    <Label style={{ marginBottom: 8 }}>LB chọn máy ngẫu nhiên đều · xác suất bị từ chối oan ít nhất một request trong phút</Label>
    <Bars
      max={40}
      labelW={420}
      rowH={100}
      items={[
        { label: 'Khách gửi 40', value: 0, tone: 'ok', text: '≈ 0%' },
        { label: 'Khách gửi 60', value: 0.6, tone: 'warn', text: '≈ 0,6%' },
        { label: 'Khách gửi 80', value: 31.6, tone: 'bad', text: '≈ 31,6%' },
      ]}
    />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 40 }}>
      <Fact tag="Round-robin hoàn hảo" tone="ok" delay={1100} size={34}>
        Mỗi máy đúng 20: không sao
      </Fact>
      <Fact tag="Thực tế" tone="warn" delay={1300} size={34}>
        Nhiều LB, keep-alive, autoscale đổi N: không còn đều
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 8 · checkpoint 1 */

const CP1: Page = () => (
  <Page_
    eyebrow="Checkpoint 1"
    glow="c"
    align="top"
    title={
      <>
        6 instance, mỗi máy <Em>đếm riêng</Em>
      </>
    }
  >
    <QA
      q="Limit 60 request/phút, 6 instance đếm cục bộ, mỗi máy limit 60. Khách gửi 300/phút, round-robin hoàn hảo: bao nhiêu request qua? Nếu đổi sang 10 mỗi máy (60/6), khách chỉ gửi 40 với LB ngẫu nhiên, vì sao vẫn bị chặn oan?"
      a={
        <>
          Mỗi máy thấy 300/6 = 50 &lt; 60 nên <G>cả 300 request qua</G>, gấp 5 lần limit. Chia 10 mỗi máy: trung bình mỗi máy ≈ 6,7, nhưng ngẫu nhiên có máy nhận 11 trở lên; xác suất ít nhất một máy vượt 10 khoảng <B>33,6%</B> mỗi phút (chỉ để tham khảo), dù tổng 40 chưa chạm 60.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 9 · bộ đếm chung */

const P9: Page = () => (
  <Page_
    fill
    eyebrow="Bộ đếm chung"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Mọi instance hỏi <Em>một bộ đếm</Em>: thêm máy không đổi limit
      </>
    }
  >
    <Diagram
      width={1640}
      height={600}
      nodes={[
        { id: 'k', x: 120, y: 300, w: 210, label: 'Khách', sub: '400 req/phút', icon: 'user', size: 'sm' },
        { id: 'lb', x: 480, y: 300, w: 270, label: 'Load balancer', icon: 'balancer', size: 'md' },
        { id: 'i1', x: 930, y: 70, w: 260, h: 100, label: 'Instance 1', icon: 'server', size: 'sm' },
        { id: 'i2', x: 930, y: 223, w: 260, h: 100, label: 'Instance 2', icon: 'server', size: 'sm' },
        { id: 'i3', x: 930, y: 377, w: 260, h: 100, label: 'Instance 3', icon: 'server', size: 'sm' },
        { id: 'i4', x: 930, y: 530, w: 260, h: 100, label: 'Instance 4', icon: 'server', size: 'sm' },
        { id: 's', x: 1440, y: 300, w: 330, h: 180, label: 'Bộ đếm chung', sub: 'Redis · 100/phút', icon: 'database', tone: 'ok', size: 'md', breathe: true },
      ]}
      edges={[
        { from: 'k', to: 'lb', dur: 2.4 },
        { from: 'lb', to: 'i1', dur: 3, delay: 0, pulse: false },
        { from: 'lb', to: 'i2', dur: 3, delay: -0.75, pulse: false },
        { from: 'lb', to: 'i3', dur: 3, delay: -1.5, pulse: false },
        { from: 'lb', to: 'i4', dur: 3, delay: -2.25, pulse: false },
        { from: 'i1', to: 's', tone: 'ok', dur: 2.8, delay: 0 },
        { from: 'i2', to: 's', tone: 'ok', dur: 2.8, delay: -0.7 },
        { from: 'i3', to: 's', tone: 'ok', dur: 2.8, delay: -1.4 },
        { from: 'i4', to: 's', tone: 'ok', dur: 2.8, delay: -2.1 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 10 · race đọc rồi ghi */

const P10: Page = () => (
  <Page_
    fill
    eyebrow="Đọc rồi ghi · race condition"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Hai instance cùng đọc 99, cùng cho qua: <Em>101 request</Em> lọt
      </>
    }
  >
    <Sequence
      actors={['Instance A', 'Store', 'Instance B']}
      msgs={[
        { from: 0, to: 1, text: 'GET count' },
        { from: 1, to: 0, text: '99', ret: true },
        { from: 2, to: 1, text: 'GET count' },
        { from: 1, to: 2, text: '99', ret: true },
        { from: 0, to: 1, text: 'SET count = 100 (cho qua)', tone: 'warn' },
        { from: 2, to: 1, text: 'SET count = 100 (cho qua)', tone: 'bad' },
      ]}
      note="2 request qua, bộ đếm chỉ +1"
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11 · INCR nguyên tử */

const P11: Page = () => (
  <Page_
    fill
    eyebrow="Thao tác nguyên tử"
    glow="tl"
    titleSize="sm"
    title={
      <>
        <M>INCR</M> trả giá trị <Em>sau khi tăng</Em>: A nhận 100, B nhận 101
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 560px', gap: 60, width: '100%', height: '100%', alignItems: 'center' }}>
      <Fit style={{ height: '100%' }}>
        <Sequence
          width={980}
          rowH={96}
          actors={['Instance A', 'Store', 'Instance B']}
          msgs={[
            { from: 0, to: 1, text: 'INCR key' },
            { from: 1, to: 0, text: '100 → qua', tone: 'ok', ret: true },
            { from: 2, to: 1, text: 'INCR key' },
            { from: 1, to: 2, text: '101 → từ chối', tone: 'bad', ret: true },
          ]}
          note="Không còn chỗ để hai bên cùng thấy 99"
          noteTone="ok"
        />
      </Fit>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Fact tag="Fixed window" tone="ok" delay={1200} size={36}>
          Key theo số cửa sổ, vd <M>rl:khach-7:12345</M>, rồi <M>INCR</M>
        </Fact>
        <Fact tag="Token bucket" tone="accent" delay={1450} size={36}>
          Đọc, nạp lười, trừ token, ghi lại: trong <b>một script nguyên tử</b> (Lua chạy ngay trong Redis)
        </Fact>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · INCR rồi EXPIRE rời nhau */

const P12: Page = () => (
  <Page_
    eyebrow="Cẩn thận với TTL"
    glow="br"
    titleSize="sm"
    title={
      <>
        <M>INCR</M> rồi <M>EXPIRE</M> rời nhau: sập giữa chừng là key <Em>sống mãi</Em>
      </>
    }
  >
    <Diagram
      width={1680}
      height={300}
      nodes={[
        { id: 'a', x: 230, y: 150, w: 400, h: 150, label: 'INCR key', sub: 'count = 1, chưa có TTL', icon: 'plus', tone: 'ok', size: 'md' },
        { id: 'b', x: 840, y: 150, w: 360, h: 150, label: 'Process sập', sub: 'giữa hai lệnh', icon: 'cross', tone: 'bad', size: 'md', breathe: true },
        { id: 'c', x: 1440, y: 150, w: 400, h: 150, label: 'EXPIRE key', sub: 'không bao giờ chạy', icon: 'timer', tone: 'dim', size: 'md' },
      ]}
      edges={[
        { from: 'a', to: 'b', tone: 'bad', dur: 2.6 },
        { from: 'b', to: 'c', tone: 'dim', dashed: true, pulse: false },
      ]}
    />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 56 }}>
      <Fact tag="Hậu quả" tone="bad" delay={800} size={40}>
        Key không có TTL, bộ đếm không bao giờ về 0: khách bị chặn vĩnh viễn
      </Fact>
      <Fact tag="Sửa" tone="ok" delay={1050} size={40}>
        Tạo key và TTL trong một thao tác: một script, hoặc bọc trong <M>MULTI/EXEC</M>
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · cái giá của bộ đếm chung */

const P13: Page = () => (
  <Page_
    eyebrow="Cái giá"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Bộ đếm chung tốn <Em>một lần gọi store</Em> cho mỗi request
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '880px 1fr', gap: 80, alignItems: 'center' }}>
      <Diagram
        width={880}
        height={600}
        nodes={[
          { id: 'i1', x: 140, y: 75, w: 250, h: 96, label: 'Instance 1', icon: 'server', size: 'sm' },
          { id: 'i2', x: 140, y: 225, w: 250, h: 96, label: 'Instance 2', icon: 'server', size: 'sm' },
          { id: 'i3', x: 140, y: 375, w: 250, h: 96, label: 'Instance 3', icon: 'server', size: 'sm' },
          { id: 'i4', x: 140, y: 525, w: 250, h: 96, label: 'Instance 4', icon: 'server', size: 'sm' },
          { id: 's', x: 690, y: 300, w: 300, h: 170, label: 'Store', sub: 'mọi request đi qua', icon: 'database', tone: 'warn', size: 'md', breathe: true },
        ]}
        edges={[
          { from: 'i1', to: 's', tone: 'warn', dur: 1.6, delay: 0 },
          { from: 'i2', to: 's', tone: 'warn', dur: 1.6, delay: -0.4 },
          { from: 'i3', to: 's', tone: 'warn', dur: 1.6, delay: -0.8 },
          { from: 'i4', to: 's', tone: 'warn', dur: 1.6, delay: -1.2 },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
        <Stat value={2} unit="% độ trễ" label="1 ms mỗi lần gọi trên một API 50 ms (giả định)" tone="ok" size={150} delay={400} labelW={720} />
        <Stat value={10000} unit="thao tác/s" label="lên store khi API nhận 10.000 request/giây: store phải đủ sức" tone="warn" size={150} delay={750} labelW={720} />
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 14 · lượt cho phép theo lô */

const P14: Page = () => (
  <Page_
    eyebrow="Lượt cho phép theo lô (lease) · giả định"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Lấy trước lô 10 lượt: <Em>ít gọi store</Em> hơn, đổi lấy lượt bị kẹt
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 90, width: '100%' }}>
      <div>
        <Reveal delay={100}>
          <Label style={{ color: 'var(--k-ok)' }}>Được · khách 6.000/phút ≈ 100 req/s</Label>
        </Reveal>
        <div style={{ fontSize: 28, color: 'var(--k-muted)', margin: '10px 0 18px', fontWeight: 300 }}>thao tác/giây lên store cho khách này</div>
        <Bars
          width={760}
          labelW={300}
          rowH={120}
          max={100}
          items={[
            { label: 'Hỏi từng request', value: 100, tone: 'warn', text: '~100' },
            { label: 'Lấy lô 10', value: 10, tone: 'ok', text: '~10' },
          ]}
        />
      </div>
      <div>
        <Reveal delay={300}>
          <Label style={{ color: 'var(--k-bad)' }}>Mất · 3 máy × 10 = 30 lượt kẹt</Label>
        </Reveal>
        <div style={{ fontSize: 28, color: 'var(--k-muted)', margin: '10px 0 18px', fontWeight: 300 }}>phần limit mất tối đa, trường hợp xấu nhất</div>
        <Bars
          width={760}
          labelW={300}
          rowH={120}
          max={100}
          items={[
            { label: 'Limit 6.000', value: 0.5, tone: 'ok', text: '0,5%' },
            { label: 'Limit 100', value: 30, tone: 'bad', text: '30%' },
          ]}
        />
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 52 }}>
      <Fact tag="Quy tắc" tone="accent" delay={1100} size={38}>
        Lô phải <b>rất nhỏ so với limit</b>
      </Fact>
      <Fact tag="Hướng sai số" tone="ok" delay={1300} size={38}>
        Chặn dư, không bao giờ cho lọt quá limit
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 15 · checkpoint 2 */

const CP2: Page = () => (
  <Page_
    eyebrow="Checkpoint 2"
    glow="c"
    align="top"
    title={
      <>
        Hai request đến khi <Em>key = 99</Em>
      </>
    }
  >
    <QA
      q={
        <>
          Limiter dùng Redis: <M>n = GET key; if n &lt; 100 {'{'} SET key n+1; cho qua {'}'}</M>. Hai request đến cùng lúc khi key = 99. Chuyện gì xảy ra, và sửa thế nào cho fixed window?
        </>
      }
      a={
        <>
          Cả hai đọc 99, cùng cho qua, cùng ghi 100: <B>hai request qua</B> khi chỉ còn một chỗ, tổng 101. Sửa bằng lệnh nguyên tử <G>INCR key</G>: trả giá trị mới, ≤ 100 thì qua (A nhận 100 qua, B nhận 101 bị từ chối). “Đọc lại sau khi ghi” hay “ngủ ngẫu nhiên” chỉ làm race hiếm hơn, không loại bỏ nó.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 16 · ba tầng đặt limiter */

/** Nội dung trong nút của sơ đồ ba tầng: chặn theo gì, biết gì. */
const Layer = ({ by, knows, tone = 'accent' }: { by: string; knows: string; tone?: Tone }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, marginTop: 6 }}>
    <div style={{ font: '500 24px/1.3 var(--k-mono)', color: tone === 'dim' ? 'var(--k-soft)' : toneColor(tone), letterSpacing: '.02em', minHeight: 62, display: 'flex', alignItems: 'center' }}>{by}</div>
    <div style={{ width: 120, height: 1, background: 'rgba(255,255,255,.18)' }} />
    <div style={{ font: '500 20px/1 var(--k-mono)', letterSpacing: '.14em', color: 'var(--k-faint)' }}>BIẾT</div>
    <div style={{ font: '400 28px/1.3 var(--k-body)', color: 'var(--k-text)', letterSpacing: 0, marginTop: -10, minHeight: 110 }}>{knows}</div>
  </div>
);

const P16: Page = () => (
  <Page_
    fill
    eyebrow="Đặt limiter ở tầng nào"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Ba tầng, mỗi tầng biết <Em>một loại thông tin</Em> khác nhau
      </>
    }
  >
    <Diagram
      width={1400}
      height={500}
      nodes={[
        { id: 'c', x: 160, y: 250, w: 300, h: 460, label: 'Client / SDK', sub: <Layer by="tự kiềm chế" knows="chỉ chính nó" tone="dim" />, icon: 'phone', tone: 'dim', size: 'lg' },
        { id: 'g', x: 545, y: 250, w: 300, h: 460, label: 'API gateway', sub: <Layer by="theo IP, API key" knows="IP, API key, đường dẫn, kích thước request" />, icon: 'shield', tone: 'accent', size: 'lg', breathe: true },
        { id: 's', x: 930, y: 250, w: 300, h: 460, label: 'Service', sub: <Layer by="theo tenant, endpoint" knows="tenant, gói cước, thao tác đắt hay rẻ" />, icon: 'server', tone: 'accent', size: 'lg' },
        { id: 'd', x: 1270, y: 250, w: 240, h: 220, label: 'Database', icon: 'database', size: 'lg' },
      ]}
      edges={[
        { from: 'c', to: 'g', dur: 2.6 },
        { from: 'g', to: 's', dur: 2.6, delay: -0.9 },
        { from: 's', to: 'd', dur: 2.6, delay: -1.8 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 17 · so sánh ba tầng */

const P17: Page = () => (
  <Page_
    fill
    eyebrow="So sánh ba tầng"
    glow="br"
    titleSize="sm"
    title={
      <>
        Nhiều lớp: ngoài <Em>thô và rẻ</Em>, trong tinh và biết ngữ cảnh
      </>
    }
  >
    <Table
      compact
      widths={['17%', '25%', '29%', '29%']}
      head={['Tầng', 'Biết gì', 'Bảo vệ gì', 'Bỏ lọt gì']}
      rows={[
        [
          'Client / SDK',
          'chỉ biết chính nó',
          <>tiết kiệm request vô ích; tôn trọng <M>Retry-After</M></>,
          <><B>không tin được</B>: kẻ xấu bỏ qua SDK</>,
        ],
        [
          'API gateway',
          'IP, API key, đường dẫn, kích thước request',
          'chặn sớm, trước khi tốn tài nguyên service; một nơi cho mọi service',
          'thiếu ngữ cảnh nghiệp vụ; không thấy lưu lượng nội bộ giữa các service',
        ],
        [
          'Service',
          'tenant, gói cước, thao tác đắt hay rẻ',
          'giới hạn theo chi phí thật, theo từng tài nguyên',
          'request đã tốn một phần tài nguyên; mỗi service tự cài thì lặp và lệch',
        ],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 18 · ví dụ endpoint đắt */

const P18: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay · giả định"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Gateway thấy 800 &lt; 1.000; chỉ service biết mỗi báo cáo tốn <Em>5 giây CPU</Em>
      </>
    }
  >
    <Reveal delay={100} style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginBottom: 40 }}>
      <Chip keepCase>gateway: 1.000 request/phút mỗi API key</Chip>
      <Chip keepCase tone="ok">gói free: 10 báo cáo/phút</Chip>
      <Chip keepCase tone="warn">khách free gửi 800 yêu cầu</Chip>
    </Reveal>
    <Label style={{ marginBottom: 8 }}>Số lõi CPU chạy hết công suất trong cả phút</Label>
    <Bars
      max={70}
      labelW={520}
      rowH={130}
      items={[
        { label: 'Chỉ có gateway', value: 67, tone: 'bad', text: '800 × 5 s = 4.000 s CPU ≈ 67 lõi' },
        { label: '+ limiter ở service', value: 0.83, tone: 'ok', text: '10 × 5 s = 50 s CPU ≈ 0,83 lõi' },
      ]}
    />
    <Reveal delay={1200} style={{ marginTop: 40 }}>
      <Chip tone="dim" keepCase>
        67 lõi là mức nhu cầu, chưa tính hàng đợi và việc server chậm lại khi quá tải
      </Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · checkpoint 3 */

const CP3: Page = () => (
  <Page_
    eyebrow="Checkpoint 3"
    glow="c"
    align="top"
    title={
      <>
        Chọn <Em>tầng</Em> cho từng kịch bản
      </>
    }
  >
    <QA
      q="Chọn tầng chính và nêu điều nó bỏ lọt: (a) chặn bot quét 5.000 request/giây trước khi tốn tài nguyên xác thực; (b) tenant gói free chỉ được 10 báo cáo đắt mỗi phút; (c) app di động chính chủ không muốn gửi thừa khi đang bị giới hạn."
      a={
        <>
          (a) <G>Gateway</G> theo IP/API key: sớm, rẻ; lọt bot xoay nhiều IP, nhiều key, không phân biệt endpoint. (b) <G>Service</G> (hoặc gateway sau xác thực) khoá tenant + endpoint; lọt: request đã tốn một phần xử lý. (c) <G>Client/SDK</G>: tiết kiệm; không bảo vệ trước client độc hại nên không được là tầng duy nhất.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 20 · phản hồi 429 */

const httpLine = (k: string, v: string, tone: Tone = 'accent') => (
  <div>
    <span style={{ color: toneColor(tone) }}>{k}</span>
    <span style={{ color: 'var(--k-soft)' }}>{v}</span>
  </div>
);

const P20: Page = () => (
  <Page_
    eyebrow="Khi từ chối"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Từ chối chuẩn: <M>429</M> kèm <Em>Retry-After</Em>, nói rõ bao giờ thử lại
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '900px 1fr', gap: 64, alignItems: 'center' }}>
      <Glass tone="accent" delay={150} style={{ padding: '40px 46px' }}>
        <div className="k-num" style={{ fontSize: 30, lineHeight: 1.6, whiteSpace: 'pre' }}>
          {httpLine('HTTP/1.1 ', '429 Too Many Requests', 'bad')}
          {httpLine('Retry-After: ', '18', 'warn')}
          {httpLine('Content-Type: ', 'application/json', 'dim')}
          <div style={{ height: 22 }} />
          <div style={{ color: 'var(--k-soft)' }}>{'{'}</div>
          {httpLine('  "error": ', '"rate_limited",', 'ok')}
          {httpLine('  "message": ', '"Vượt 100 request/phút",', 'ok')}
          {httpLine('  "retry_after_seconds": ', '18', 'ok')}
          <div style={{ color: 'var(--k-soft)' }}>{'}'}</div>
        </div>
      </Glass>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Bullet icon="alert" tone="bad" size={36} delay={400}>
          <b>429 Too Many Requests</b>: bạn gửi quá nhiều (RFC 6585)
        </Bullet>
        <Bullet icon="clock" tone="warn" size={36} delay={600}>
          <b>Retry-After</b>: số giây nên chờ, hoặc một mốc thời gian HTTP
        </Bullet>
        <Bullet icon="chart" tone="accent" size={36} delay={800}>
          Tuỳ chọn: <M>X-RateLimit-*</M>, tên chưa thống nhất; bản thảo IETF đề xuất <M>RateLimit</M>, chưa phải chuẩn
        </Bullet>
        <Bullet icon="file" tone="ok" size={36} delay={1000}>
          Thân phản hồi: mã lỗi máy đọc được và thông điệp cho người
        </Bullet>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 21 · Retry-After tính từ trạng thái */

const P21: Page = () => (
  <Page_
    eyebrow="Retry-After · giả định"
    glow="br"
    titleSize="sm"
    title={
      <>
        <M>Retry-After</M> tính từ <Em>trạng thái limiter</Em>, không phải số cố định
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, marginTop: 8 }}>
      <div>
        <Reveal delay={100}>
          <Label>Fixed window theo phút</Label>
        </Reveal>
        <div style={{ marginTop: 24 }}>
          <Stat value={18} unit="giây" label="Từ chối lúc 12:00:42, cửa sổ hết lúc 12:01:00: 60 − 42 = 18" tone="accent" size={140} delay={250} labelW={760} />
        </div>
      </div>
      <div>
        <Reveal delay={300}>
          <Label>Token bucket · r = 0,5 token/giây</Label>
        </Reveal>
        <div style={{ marginTop: 24 }}>
          <Stat value={2} unit="giây" label="Mỗi request tốn 1 token; xô còn 0,25: cần 0,75 token, mất 0,75 / 0,5 = 1,5 giây, làm tròn lên 2" tone="accent" size={140} delay={500} labelW={760} />
        </div>
      </div>
    </div>
    <div style={{ marginTop: 44 }}>
      <Fact tag="Cẩn thận" tone="warn" delay={1100} size={36}>
        Mọi client cùng nhận 18 sẽ quay lại <b>đúng 12:01:00</b>, tạo một đợt sóng mới: cần jitter (bài retry-discipline)
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · 429 khác 503 */

const P22: Page = () => (
  <Page_
    eyebrow="429 khác 503"
    glow="tr"
    titleSize="sm"
    title={
      <>
        <M>429</M>: <Em>bạn</Em> gửi quá nhiều. <M>503</M>: <Em>server</Em> không phục vụ được
      </>
    }
  >
    <Compare
      left={{
        label: '429 Too Many Requests',
        tone: 'warn',
        children: (
          <div style={list}>
            <Bullet icon="user" tone="warn" size={42}>Bạn vượt hạn mức của chính bạn</Bullet>
            <Bullet icon="minus" tone="accent" size={42}>Client nên giảm tốc độ của mình</Bullet>
          </div>
        ),
      }}
      right={{
        label: '503 Service Unavailable',
        tone: 'bad',
        children: (
          <div style={list}>
            <Bullet icon="server" tone="bad" size={42}>Server quá tải hoặc bảo trì, bất kể ai gửi</Bullet>
            <Bullet icon="clock" tone="accent" size={42}>Client nên chờ, thử lại có kiểm soát</Bullet>
          </div>
        ),
      }}
      icon="split"
      minHeight={400}
    />
    <Reveal delay={1000} style={{ marginTop: 40 }}>
      <Lede>Dùng 503 cho giới hạn theo khách khiến client tưởng lỗi là của server.</Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · checkpoint 4 */

const CP4: Page = () => (
  <Page_
    eyebrow="Checkpoint 4"
    glow="c"
    align="top"
    title={
      <>
        <Em>Retry-After</Em> bao nhiêu?
      </>
    }
  >
    <QA
      q="Token bucket với r = 2 token/giây. Một request bị từ chối khi xô có 0,5 token. Nên trả Retry-After bao nhiêu? Vì sao không nên trả Retry-After: 30 cho mọi request bị từ chối “cho chắc ăn”?"
      a={
        <>
          Cần thêm 1 − 0,5 = 0,5 token, mất 0,5 / 2 = 0,25 giây, làm tròn lên <G>1 giây</G> (Retry-After là số nguyên giây). Trả 30 bắt khách chờ lâu hơn cần thiết gấp 30 lần, và mọi client cùng nhận một số nên <B>cùng quay lại một lúc</B>, tạo đợt sóng mới.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24 · khoá đếm, rate limit vs quota */

const P24: Page = () => (
  <Page_
    eyebrow="Khoá đếm"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Chọn khoá theo câu hỏi: <Em>ai phải được bảo vệ</Em> khỏi ai
      </>
    }
  >
    <Table
      compact
      size={28}
      widths={['24%', '34%', '42%']}
      head={['Khoá', 'Ưu', 'Nhược']}
      rows={[
        ['IP', 'có ngay, không cần xác thực', 'nhiều người sau một NAT bị chặn oan; kẻ xấu đổi IP dễ'],
        ['User id', 'công bằng giữa người dùng', 'chỉ có sau xác thực; một tenant có thể có nghìn user'],
        ['API key', 'gắn với ứng dụng/khách', 'một khách có nhiều key thì né được'],
        ['Tenant (+ endpoint)', 'khớp hợp đồng và chi phí', 'cần biết tenant khi quyết định, nên thường ở service'],
      ]}
      hi={3}
    />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 28 }}>
      <Fact tag="Rate limit · tốc độ ngắn hạn" tone="accent" delay={900} size={32}>
        100 request/giây
      </Fact>
      <Fact tag="Quota · ngân sách dài hạn" tone="warn" delay={1100} size={32}>
        1.000.000 request/tháng
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 25 · max-min fairness */

const P25: Page = () => (
  <Page_
    eyebrow="Công bằng · giả định: 1.000 req/s, cần A 900 · B 100 · C 50"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Max-min: ai cần ít được đủ, <Em>phần dư</Em> cho ai cần nhiều
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 90, width: '100%' }}>
      <div>
        <Reveal delay={200}>
          <Label style={{ color: 'var(--k-text)', display: 'block', marginBottom: 14 }}>Chia đều cứng · mỗi tenant tối đa 333</Label>
        </Reveal>
        <Bars
          width={760}
          labelW={120}
          rowH={80}
          max={1000}
          marks={[{ value: 333, label: 'trần 333', tone: 'warn' }]}
          items={[
            { label: 'A', value: 333, tone: 'bad', text: '333 / 900' },
            { label: 'B', value: 100, tone: 'ok', text: '100' },
            { label: 'C', value: 50, tone: 'ok', text: '50' },
          ]}
        />
        <Reveal delay={1000} style={{ marginTop: 20 }}>
          <Chip tone="bad" keepCase>dùng 483 · bỏ phí 517</Chip>
        </Reveal>
      </div>
      <div>
        <Reveal delay={400}>
          <Label style={{ color: 'var(--k-text)', display: 'block', marginBottom: 14 }}>Max-min · B, C đủ trước</Label>
        </Reveal>
        <Bars
          width={760}
          labelW={120}
          rowH={80}
          max={1000}
          marks={[{ value: 1000, label: 'sức chứa 1.000', tone: 'dim' }]}
          items={[
            { label: 'A', value: 850, tone: 'accent', text: '850 / 900' },
            { label: 'B', value: 100, tone: 'ok', text: '100' },
            { label: 'C', value: 50, tone: 'ok', text: '50' },
          ]}
        />
        <Reveal delay={1200} style={{ marginTop: 20 }}>
          <Chip tone="ok" keepCase>dùng 1.000 · bỏ phí 0</Chip>
        </Reveal>
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 44 }}>
      <Fact tag="Hai tenant cùng cần nhiều" tone="accent" delay={1400} size={32}>
        Công suất 600; cần 400, 400, 50: tenant nhỏ đủ 50, hai bên lớn mỗi bên (600 − 50) / 2 = 275
      </Fact>
      <Fact tag="Đánh đổi" tone="warn" delay={1600} size={32}>
        Phần dư cho A mượn có thể phải thu hồi ngay khi B hoặc C tăng nhu cầu
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · từ chối hay làm chậm */

const Lines = ({ items }: { items: [string, string][] }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
    {items.map(([k, v]) => (
      <div key={k}>
        <span className="k-label" style={{ fontSize: 20 }}>{k}</span>
        <div style={{ color: 'var(--k-soft)', fontSize: 30, lineHeight: 1.3, marginTop: 4 }}>{v}</div>
      </div>
    ))}
  </div>
);

const P26: Page = () => (
  <Page_
    eyebrow="Throttling = làm chậm (trong khoá này)"
    glow="br"
    titleSize="sm"
    title={
      <>
        Làm chậm <Em>không miễn phí</Em>: server phải giữ kết nối trong lúc chờ
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 440px', gap: 28, alignItems: 'stretch' }}>
      <IconCard
        icon="cross"
        tone="accent"
        title="Từ chối (429)"
        body={<Lines items={[['Client', 'lỗi ngay, biết bao giờ thử lại'], ['Server', 'gần như không tốn gì'], ['Hợp', 'API tương tác']]} />}
        delay={150}
      />
      <IconCard
        icon="clock"
        tone="warn"
        title="Làm chậm"
        body={<Lines items={[['Client', 'chậm hơn nhưng thành công'], ['Server', 'giữ kết nối và bộ nhớ'], ['Hợp', 'việc nền, batch']]} />}
        delay={350}
      />
      <IconCard
        icon="layers"
        tone="ok"
        title="Giảm chất lượng"
        body={<Lines items={[['Client', 'kết quả kém hơn nhưng nhanh'], ['Server', 'ít hơn xử lý đầy đủ'], ['Hợp', 'tìm kiếm, gợi ý']]} />}
        delay={550}
      />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 24 }}>
        <Stat value={1000} unit="treo" label="500 request/giây, mỗi cái bị giữ tối đa 2 giây: 500 × 2, mỗi cái giữ một kết nối" tone="warn" size={130} delay={900} labelW={420} />
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 27 · fail open vs fail closed */

const P27: Page = () => (
  <Page_
    fill
    eyebrow="Nếu limiter hỏng · store chết 10 phút"
    glow="bl"
    titleSize="sm"
    title={
      <>
        <Em>Fail open</Em> mất bảo vệ; <Em>fail closed</Em> tự gây sự cố
      </>
    }
  >
    <Compare
      left={{
        label: 'Fail open · cho qua',
        tone: 'warn',
        children: (
          <div style={list}>
            <Bullet icon="alert" tone="warn" size={38}>10 phút không giới hạn: một khách lỗi có thể dồn tải lên backend</Bullet>
            <Bullet icon="check" tone="ok" size={38}>Hợp API thường</Bullet>
            <Bullet icon="shield" tone="accent" size={38}>Kèm: thời gian chờ ngắn cho lời gọi limiter, bộ đếm cục bộ dự phòng</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Fail closed · từ chối',
        tone: 'bad',
        children: (
          <div style={list}>
            <Bullet icon="cross" tone="bad" size={38}>10 phút mọi khách nhận 429 dù backend hoàn toàn khoẻ</Bullet>
            <Bullet icon="check" tone="ok" size={38}>Hợp đăng nhập, OTP, thao tác tốn tiền</Bullet>
            <Bullet icon="lock" tone="accent" size={38}>Kèm: giới hạn cục bộ chặt, vd 5 lần thử đăng nhập/phút mỗi tài khoản</Bullet>
          </div>
        ),
      }}
      icon="alert"
    />
  </Page_>
);

/* ------------------------------------------------------------------ 28 · hot key và các hỏng khác */

const P28: Page = () => (
  <Page_
    eyebrow="Nếu limiter hỏng"
    glow="tr"
    titleSize="sm"
    title={
      <>
        <Em>Hot key</Em>: một khách rất lớn dồn mọi lệnh vào một node
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '960px 1fr', gap: 60, alignItems: 'center' }}>
      <div>
        <Diagram
          width={960}
          height={480}
          nodes={[
            { id: 'k', x: 150, y: 240, w: 250, label: 'Khách rất lớn', sub: 'một key', icon: 'users', tone: 'warn', size: 'sm' },
            { id: 'n1', x: 720, y: 75, w: 400, h: 110, label: 'Store node 1', sub: 'quá tải', icon: 'database', tone: 'bad', size: 'sm', breathe: true },
            { id: 'n2', x: 720, y: 240, w: 400, h: 110, label: 'Store node 2', sub: 'nhàn', icon: 'database', tone: 'dim', size: 'sm' },
            { id: 'n3', x: 720, y: 405, w: 400, h: 110, label: 'Store node 3', sub: 'nhàn', icon: 'database', tone: 'dim', size: 'sm' },
          ]}
          edges={[{ from: 'k', to: 'n1', tone: 'bad', dur: 1.4 }]}
        />
        <Reveal delay={900} style={{ marginTop: 24 }}>
          <Chip tone="ok" keepCase>giảm: chia vài key con rồi cộng, hoặc lấy lượt theo lô</Chip>
        </Reveal>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Fact tag="Đồng hồ lệch" tone="warn" delay={1100} size={36}>
          Mỗi máy dùng giờ riêng: hai máy tưởng đang ở hai cửa sổ khác nhau
          <Note>Giảm thiểu: dùng thời gian của chính store</Note>
        </Fact>
        <Fact tag="Limiter chậm" tone="warn" delay={1350} size={36}>
          Store chậm kéo cả API chậm theo
          <Note>Giảm thiểu: thời gian chờ ngắn cho lời gọi limiter</Note>
        </Fact>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 29 · checkpoint 5 */

const CP5: Page = () => (
  <Page_
    eyebrow="Checkpoint 5"
    glow="c"
    align="top"
    title={
      <>
        Chia <Em>công bằng</Em>, và hỏng thì sao
      </>
    }
  >
    <QA
      q="(a) Công suất 600 request/giây; X = 500, Y = 80, Z = 40. Chia max-min thì mỗi tenant được bao nhiêu? So với chia đều cứng tối đa 200, bỏ phí bao nhiêu? (b) API tìm kiếm công khai và endpoint đăng nhập: fail open hay fail closed khi store chết?"
      a={
        <>
          (a) Y, Z đủ 80 và 40; X được 600 − 120 = <G>480</G>. Chia đều cứng: X bị chặn ở 200, dùng 320, <B>bỏ phí 280</B>. (b) Tìm kiếm: <G>fail open</G> kèm giới hạn cục bộ dự phòng. Đăng nhập: <G>fail closed hoặc giới hạn cục bộ chặt</G>, vì không giới hạn là cho thử mật khẩu vô hạn. Tuỳ hậu quả, không có đáp án tuyệt đối.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 30 · chọn thế nào */

const P30: Page = () => (
  <Page_
    eyebrow="Chọn thế nào"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Nơi đếm: hỏi theo thứ tự, dừng ở câu <Em>đầu tiên</Em> trả lời “Có”
      </>
    }
  >
    <Table
      compact
      size={30}
      widths={['6%', '52%', '42%']}
      head={['#', 'Câu hỏi', 'Chọn']}
      rows={[
        ['1', 'Vượt limit gây hậu quả nặng (đăng nhập, OTP, tiền), cần chính xác?', <><G>Store chung + nguyên tử</G>, fail closed hoặc cục bộ chặt</>],
        ['2', 'Tần suất rất cao trên mỗi key, chấp nhận sai số nhỏ?', <><G>Lượt cho phép theo lô</G> (lô ≪ limit)</>],
        ['3', 'Chỉ cần bảo vệ từng instance, không cần công bằng theo khách?', <G>Bộ đếm cục bộ</G>],
        ['4', 'Còn lại', <><G>Store chung</G> + token bucket nguyên tử + fail open + timeout ngắn + dự phòng cục bộ</>],
      ]}
    />
    <div style={{ marginTop: 36 }}>
      <Fact tag="Tầng đặt" tone="accent" delay={900} size={34}>
        Gateway thô trước (IP, API key), thêm lớp tinh ở service khi cần tenant, gói cước, chi phí endpoint; client không bao giờ là tầng duy nhất. Luôn 429 kèm Retry-After.
      </Fact>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 31 · hiểu lầm */

const P31: Page = () => (
  <Page_
    fill
    eyebrow="Hiểu lầm thường gặp"
    glow="br"
    titleSize="sm"
    title={
      <>
        Bốn điều nghe <Em>có lý</Em> nhưng không đúng
      </>
    }
  >
    <Grid cols={2}>
      <Myth variant="card" myth="Thêm limiter vào code là xong." why="vì thử trên một instance thì đúng" truth="Bộ đếm trong RAM chỉ đếm request tới máy đó: limit hiệu dụng là N × limit." delay={150} />
      <Myth variant="card" myth="429 và 503 là một." why="vì cả hai là từ chối tạm thời" truth="429: bạn gửi quá nhiều. 503: server đang quá tải. Client phản ứng khác nhau." delay={300} />
      <Myth variant="card" myth="Giới hạn theo IP là công bằng." why="vì IP có ngay, không cần xác thực" truth="Nhiều người sau một NAT bị chặn oan, còn kẻ xấu đổi IP rất dễ." delay={450} />
      <Myth variant="card" myth="Limiter phải chính xác tuyệt đối." why="vì nghe như một hợp đồng" truth="Với đa số API, sai số vài phần trăm đổi lấy ít lần gọi store là đáng; chính xác tuyệt đối cho đăng nhập, OTP." delay={600} />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 32 · cần nhớ + ghi công */

const P32: Page = () => (
  <Page_
    eyebrow="Cần nhớ"
    glow="tl"
    title={
      <>
        Ba điều <Em>mang về</Em>
      </>
    }
  >
    <Point n="01" title="Mọi server cùng thấy một bộ đếm, cập nhật nguyên tử" body="Giá: một lần gọi store mỗi request (giảm bằng lượt cho phép theo lô) và một thành phần mới có thể hỏng." delay={200} />
    <Point n="02" title="Nhiều lớp: gateway thô và rẻ, service tinh" body="Client không bao giờ là tầng duy nhất. Khoá đếm theo tenant/API key, chia phần dư công bằng." delay={420} />
    <Point n="03" title="Khi từ chối, nói cho client biết" body="429 kèm Retry-After tính từ trạng thái limiter; quyết định trước fail open hay fail closed." delay={640} />
    <Credits items={[{ title: 'NOIRLab HQ Server Racks (6V6A0404-CC)', author: 'NOIRLab/NSF/AURA/T. Slovinský', license: 'CC BY 4.0' }]} />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.4.2 · Đưa rate limiter vào hệ thống: phân tán, vị trí và phản hồi',
  createdAt: '2026-12-04T07:06:33.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1
  'Bài trước dạy cách đếm, với một giả định ngầm: chỉ có một bộ đếm. Hôm nay hệ thống có nhiều server, nhiều tầng, nhiều loại khách. Câu hỏi trung tâm: limiter đặt ở tầng nào, bộ đếm nằm ở đâu để mọi server cùng thấy một con số, và từ chối thế nào để client biết làm gì tiếp.',
  // 2
  'Tình huống giả định. API chạy trên 4 instance, đội thêm quy tắc 100 request mỗi phút cho mỗi khách, bộ đếm nằm trong RAM của từng máy. Họ gửi thử 400 request trong một phút, chờ thấy khoảng 300 lỗi, nhưng cả 400 đều qua. Rồi scale lên 20 instance cho khuyến mãi: cùng khách đó gửi được 2.000 request mỗi phút. Không lỗi, không cảnh báo. Trên từng máy limiter chạy đúng. Vậy sai ở đâu?',
  // 3
  'Ba cách ai cũng nghĩ tới đầu tiên. Một: mỗi máy giữ bộ đếm riêng với limit 100, quá lỏng. Hai: chia limit cho N, quá cứng và không ổn định khi N đổi. Ba: một bộ đếm chung nhưng đọc rồi ghi, dính race, cộng thêm mỗi request một lần gọi store. Câu hỏi thật sự là đếm ở đâu, theo cách nào, đặt ở tầng nào, và client nhận được gì khi bị từ chối.',
  // 4
  'Phép ví dụ: chuỗi cửa hàng cho mỗi khách giảm giá tối đa 3 lần một ngày. Nếu mỗi chi nhánh tự ghi sổ, khách đi 4 chi nhánh được giảm 12 lần. Muốn đúng thì mọi chi nhánh phải hỏi một sổ chung ở trụ sở. Nhưng gọi về trụ sở cho mỗi lần tính tiền thì chậm, và nếu đứt đường dây thì chi nhánh phải tự quyết.',
  // 5
  'Chỗ phép ví dụ sai. Gọi trụ sở mất vài phút, còn gọi store như Redis cỡ một mili-giây, con số này là giả định. Và ngoài đời nhân viên trụ sở tự nhiên nghe từng cuộc một; trong hệ thống, hai lời gọi cùng lúc thì ta phải bảo đảm bằng thao tác nguyên tử. Phần còn đúng: khi mất liên lạc với sổ chung, vẫn phải quyết cho qua hay chặn, ta sẽ quay lại ở phần limiter hỏng.',
  // 6
  'Dựng lại tình huống thành sơ đồ. Load balancer chia 400 request thành 4 phần 100. Mỗi instance thấy đúng 100, không vượt limit 100 của riêng nó, nên cho qua hết. Không máy nào biết tổng. Với N instance, limit hiệu dụng là N nhân limit.',
  // 7
  'Còn cách chia limit cho N? Giả định minh hoạ: limit 100, 4 instance, mỗi máy cho tối đa 25. Load balancer chọn máy ngẫu nhiên đều. Cả ba trường hợp đều dưới limit 100. Gửi 40: gần như không bị chặn oan. Gửi 60: khoảng 0,6%. Gửi 80: khoảng 31,6% số phút có ít nhất một request bị từ chối oan, tính theo phân phối đa thức. Round-robin hoàn hảo thì mỗi máy đúng 20 và không sao; nhưng nhiều load balancer hoặc kết nối keep-alive làm phân phối không còn đều, và autoscale đổi N. Mô hình đơn giản hoá; điều cần nhớ là hướng của kết luận: chia cứng limit trên N không bao giờ chính xác.',
  // 8
  'Cho học viên tính trước khi bấm. Phần một: mỗi máy thấy 50, dưới 60, nên cả 300 qua, gấp 5 lần limit. Phần hai chỉ cần giải thích hướng: trung bình mỗi máy 6,7 nhưng ngẫu nhiên có máy nhận 11 trở lên; con số 33,6% là để tham khảo.',
  // 9
  'Giải pháp tự nhiên: đưa bộ đếm ra ngoài instance, vào một store mà tất cả cùng hỏi. So với hình trước chỉ có một thay đổi: bốn mũi tên nối tới một bộ đếm chung. Thêm instance không làm thay đổi limit. Nhưng cách cập nhật bộ đếm mới quyết định đúng hay sai.',
  // 10
  'Đọc từ trên xuống. A và B hỏi gần như cùng lúc, cả hai nhận 99, cả hai kết luận còn chỗ và cho qua, cả hai ghi 100. Bộ đếm cuối là 100 nhưng đã có thêm hai request, tổng 101. Đây là race condition đã gặp ở bài cache.',
  // 11
  'Sửa bằng cách gộp đọc, kiểm tra và tăng thành một thao tác nguyên tử ở phía store. Với fixed window: đặt tên key theo số cửa sổ và dùng INCR, lệnh trả về giá trị sau khi tăng. A nhận 100, qua; B nhận 101, bị từ chối. Với token bucket và các thuật toán nhiều bước, đọc trạng thái, nạp lười, trừ token, ghi lại phải chạy trong một script nguyên tử, ví dụ Lua chạy ngay trong Redis, hoặc một giao dịch có kiểm tra điều kiện.',
  // 12
  'Một bẫy hay gặp: INCR rồi mới EXPIRE bằng hai lệnh rời nhau. Nếu process sập giữa hai lệnh, key không có thời hạn, bộ đếm không bao giờ về 0 và khách bị chặn vĩnh viễn. Hãy đặt TTL trong cùng thao tác tạo key: trong một script, hoặc bọc INCR và EXPIRE trong MULTI/EXEC.',
  // 13
  'Cái giá của bộ đếm chung là một lần gọi store cho mỗi request. Với giả định 1 mili-giây mỗi lần, một API 50 mili-giây chỉ chậm thêm khoảng 2%. Nhưng 10.000 request mỗi giây nghĩa là 10.000 thao tác mỗi giây lên store, và store phải đủ sức. Có một cách giảm tải, đổi lấy độ chính xác.',
  // 14
  'Lượt cho phép theo lô, còn gọi là lease. Giả định: 4 instance, mỗi máy lấy trước một lô 10 lượt, dùng hết mới hỏi lô tiếp. Khách lớn có limit 6.000 mỗi phút, khoảng 100 request mỗi giây: hỏi từng request là khoảng 100 thao tác mỗi giây, lấy lô 10 còn khoảng 10. Cái giá: lượt đã lấy mà chưa dùng nằm kẹt ở máy khác. Xấu nhất 3 máy kia giữ 30 lượt: với limit 6.000 mất 0,5%, với limit 100 mất 30%, khách bị chặn khi mới dùng khoảng 70. Lưu ý thuật ngữ: lượt cho phép theo lô khác với quota; quota là ngân sách dài hạn, sẽ gặp ở phần sau.',
  // 15
  'Cho học viên trả lời trước khi bấm. Nhấn mạnh: các cách như đọc lại sau khi ghi hay ngủ ngẫu nhiên vài mili-giây chỉ làm race hiếm hơn chứ không loại bỏ nó. Chỉ thao tác nguyên tử mới đóng hẳn khe hở.',
  // 16
  'Bộ đếm đã đúng, câu hỏi tiếp: limiter chạy ở đâu trên đường đi của request. Client hoặc SDK tự kiềm chế, và chỉ biết chính nó. API gateway chặn theo IP, API key; nó thấy IP, API key, đường dẫn, kích thước request. Service chặn theo tenant, endpoint; nó biết tenant, gói cước, thao tác nào đắt hay rẻ. Mỗi tầng biết một loại thông tin khác nhau nên chặn ở độ chi tiết khác nhau.',
  // 17
  'Client chỉ biết chính nó, tiết kiệm request vô ích và tôn trọng Retry-After, nhưng không tin được vì kẻ xấu bỏ qua SDK. Gateway chặn sớm, một nơi cho mọi service, nhưng thiếu ngữ cảnh nghiệp vụ như gói cước hay chi phí thật của endpoint, và không thấy lưu lượng giữa các service nội bộ. Service giới hạn theo chi phí thật, theo từng tài nguyên như database hay hàng đợi, nhưng request đã tới nơi nên đã tốn một phần. Thực tế thường dùng nhiều lớp.',
  // 18
  'Giả định: endpoint tạo báo cáo tốn 5 giây CPU mỗi lần. Gateway cho 1.000 request mỗi phút mỗi API key; gói free chỉ nên được 10 báo cáo mỗi phút. Một khách free gửi 800 yêu cầu: gateway không chặn. Tải: 800 nhân 5 là 4.000 giây CPU, chia 60 là khoảng 67 lõi chạy hết công suất cả phút. Có limiter theo tenant và endpoint ở service: 10 nhân 5 là 50 giây, khoảng 0,83 lõi. Mô hình bỏ qua hàng đợi và việc server chậm lại khi quá tải, nên 67 lõi là mức nhu cầu.',
  // 19
  'Cho học viên chọn trước. Ý chính: gateway chặn sớm và rẻ nhưng mù về chi phí; service có ngữ cảnh nhưng request đã vào tới nơi; client chỉ là lịch sự, không bao giờ là tầng duy nhất.',
  // 20
  'Từ chối mà không nói gì thì client đoán mò, và client đoán thường là thử lại ngay. Phản hồi chuẩn: mã 429 Too Many Requests, định nghĩa ở RFC 6585. Header Retry-After: số giây nên chờ, hoặc một mốc thời gian HTTP. Tuỳ chọn thêm thông tin giới hạn như các header X-RateLimit; tên không thống nhất giữa các nhà cung cấp, và bản thảo IETF đề xuất header RateLimit-Policy và RateLimit, chưa phải chuẩn chính thức. Cuối cùng là thân phản hồi có mã lỗi máy đọc được.',
  // 21
  'Retry-After nên tính từ trạng thái limiter. Fixed window theo phút: bị từ chối lúc 12 giờ 0 phút 42 giây, cửa sổ hết lúc 12 giờ 1 phút, nên chờ 18 giây. Token bucket với tốc độ nạp 0,5 token mỗi giây, mỗi request tốn 1 token, xô còn 0,25: cần thêm 0,75 token, mất 1,5 giây, làm tròn lên 2 vì Retry-After là số giây nguyên. Cẩn thận: nếu mọi client cùng nhận 18 thì tất cả quay lại đúng một khoảnh khắc và tạo đợt sóng mới; bài retry-discipline bàn về jitter, kể cả phía server cộng thêm độ lệch ngẫu nhiên vào Retry-After.',
  // 22
  '429 nói bạn đang gửi quá nhiều so với hạn mức của bạn: client nên giảm tốc độ của chính mình. 503 Service Unavailable nói server đang không phục vụ được, quá tải hay bảo trì, bất kể ai gửi: client nên chờ và thử lại có kiểm soát. Dùng 503 cho giới hạn theo khách làm client hiểu lầm lỗi là của server.',
  // 23
  'Cho học viên tính trước khi bấm. Đáp án 1 giây. Ý thứ hai nối với trang trước: một con số cố định cho mọi người vừa làm khách chờ vô cớ, vừa đồng bộ hoá đợt quay lại.',
  // 24
  'Một bộ đếm đúng vẫn chưa đủ nếu khoá sai. Chọn khoá theo câu hỏi ai phải được bảo vệ khỏi ai. IP có ngay nhưng nhiều người sau một NAT, tức cùng dùng một IP công khai, bị chặn oan. User id công bằng giữa người dùng nhưng chỉ có sau xác thực. API key gắn với ứng dụng nhưng một khách nhiều key thì né được. Tenant cộng endpoint khớp với hợp đồng và chi phí, thường nằm ở service. Hai thuật ngữ hay lẫn: rate limit là tốc độ ngắn hạn, quota là ngân sách dài hạn; hệ thống thường dùng cả hai.',
  // 25
  'Công bằng còn là chia thế nào khi tổng nhu cầu vượt sức chứa. Giả định: hệ thống chịu 1.000 request mỗi giây, ba tenant cần 900, 100 và 50. Chia đều cứng mỗi tenant tối đa 333: A bị chặn ở 333, từ chối 567 request của A, trong khi 517 công suất để không. Max-min: thoả mãn B và C trước, phần còn lại 850 thuộc về A. Cách mô tả tương đương: nâng mọi tenant cùng nhịp tới khi ai đó đủ, rồi chia tiếp phần dư. Khi hai tenant cùng cần nhiều: công suất 600, nhu cầu 400, 400, 50, tenant nhỏ đủ 50, hai bên lớn mỗi bên 275. Đánh đổi: phần dư cho mượn có thể phải thu hồi ngay, nên cần cơ chế bảo vệ phía sau ở bài overload-protection; tenant trả nhiều có thể có trọng số lớn hơn.',
  // 26
  'Từ chối ngay không phải phản ứng duy nhất. Throttling trong khoá này nghĩa là làm chậm: giữ request lại và xử lý sau. Nhiều tài liệu dùng chữ throttling cho cả việc từ chối, nên luôn kiểm tra tác giả muốn nói hành vi nào. Từ chối hợp API tương tác; làm chậm hợp công việc nền, batch; giảm chất lượng hợp tìm kiếm, gợi ý. Giá của làm chậm: 500 request mỗi giây, mỗi cái bị giữ tối đa 2 giây là tới 1.000 request treo cùng lúc, mỗi cái giữ một kết nối.',
  // 27
  'Limiter cũng là một thành phần có thể hỏng, nhất là khi phụ thuộc store chung. Giả định store chết 10 phút. Fail open, tức cho qua khi không hỏi được: API chạy tiếp nhưng 10 phút không giới hạn. Hợp API thường, kèm thời gian chờ ngắn và bộ đếm cục bộ dự phòng. Fail closed, tức từ chối khi không hỏi được: 10 phút mọi khách nhận 429 dù backend khoẻ, limiter tự gây sự cố. Hợp đăng nhập, OTP, thao tác tốn tiền, nhưng nên kèm giới hạn cục bộ chặt, ví dụ mỗi instance tự cho tối đa 5 lần thử đăng nhập mỗi phút cho mỗi tài khoản thay vì chặn hết.',
  // 28
  'Hot key: một khách rất lớn dồn mọi lệnh vào một key, tức một node của store, làm node đó quá tải trong khi các node khác nhàn. Giảm bằng cách chia bộ đếm của khách đó thành vài key con rồi cộng lại, hoặc lấy lượt cho phép theo lô. Đồng hồ lệch: nếu mỗi instance tự đưa thời gian của mình vào thuật toán cửa sổ, hai máy có thể nghĩ đang ở hai cửa sổ khác nhau; dùng thời gian của chính store, hoặc chấp nhận sai số nhỏ. Và lời gọi limiter cần thời gian chờ ngắn để limiter chậm không kéo cả API chậm. Lỗi INCR rồi EXPIRE rời nhau ta đã gặp ở trang trước.',
  // 29
  'Cho học viên làm trước khi bấm. Phần a lặp lại cách tính max-min. Phần b không có đáp án đúng tuyệt đối: chọn theo hậu quả của việc mất giới hạn so với việc chặn tất cả.',
  // 30
  'Nơi đếm: hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Hậu quả nặng và cần chính xác: store chung cộng thao tác nguyên tử. Tần suất rất cao, chấp nhận sai số nhỏ: lượt cho phép theo lô, lô nhỏ hơn nhiều so với limit. Chỉ cần bảo vệ từng instance khỏi quá tải: bộ đếm cục bộ. Còn lại: store chung, token bucket nguyên tử, fail open, thời gian chờ ngắn, dự phòng cục bộ. Tầng đặt: bắt đầu thô ở gateway, thêm lớp tinh ở service khi cần.',
  // 31
  'Bốn hiểu lầm, mỗi cái dễ tin vì một lý do. Thêm limiter vào code là xong: dễ tin vì thử trên một instance thì đúng. 429 và 503 là một: cả hai là từ chối tạm thời. Giới hạn theo IP là công bằng: nhiều người sau một NAT bị chặn oan. Limiter phải chính xác tuyệt đối: với đa số API, sai số vài phần trăm đổi lấy ít lần gọi store là đáng.',
  // 32
  'Ba ý chốt. Một: limiter trên nhiều server chỉ đúng khi mọi server thấy một bộ đếm và cập nhật nguyên tử. Hai: đặt nhiều lớp, khoá theo tenant hoặc API key, chia phần dư công bằng. Ba: khi từ chối, trả 429 kèm Retry-After và quyết định trước fail open hay fail closed. Bài sau, overload-protection, bàn chuyện server tự bảo vệ khi chính nó quá tải. Ảnh bìa có ghi công ở cuối trang.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, CP1, P9, P10,
  P11, P12, P13, P14, CP2, P16, P17, P18, CP3, P20,
  P21, P22, CP4, P24, P25, P26, P27, P28, CP5, P30,
  P31, P32,
] satisfies Page[];
