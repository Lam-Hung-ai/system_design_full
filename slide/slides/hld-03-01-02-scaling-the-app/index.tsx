// lesson: hld/scale-and-performance/scalability/scaling-the-app
// code: HLD 3.1.2
// source: content/10-hld/03-scale-and-performance/01-scalability/02-scaling-the-app/content.md
// content-sha: 366fbeb7c2f0
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng từ content.md.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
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
  Grid,
  IconCard,
  Lede,
  LineChart,
  Myth,
  Num,
  Point,
  QA,
  QueueFlow,
  Reveal,
  Row,
  SceneKitchen,
  Stack,
  Stat,
  Table,
  Text,
  Toast,
  defineStage,
  formatVi,
  kitCoverTransition,
  kitTransition,
} from '../../kit';
import hourglass from '@assets/photos/hourglass-dusk.jpg';
import kitchen from '@assets/photos/kitchen-flambe.jpg';
import sushi from '@assets/photos/sushi-belt.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const Page_ = defineStage({ code: 'HLD 3.1.2', module: 'Scalability' });

/* ------------------------------------------------------------------ 1. bìa, tình huống, vấn đề, phép ví dụ */

const P1: Page = () => (
  <Page_.Cover
    index="3.1.2"
    kicker="Scalability · Bài 02"
    title={
      <>
        Thêm server mà <Em>không ai nhận ra</Em>
      </>
    }
    question="Làm sao thêm hoặc bớt server ứng dụng mà người dùng không nhận ra, kể cả khi tải tăng đột ngột?"
    photo={kitchen}
    alt="Bếp nhà hàng giờ cao điểm"
    tone="mid"
    textSide="all"
  />
);
P1.transition = kitCoverTransition;

const P2: Page = () => (
  <Page_
    eyebrow="Tình huống"
    glow="tr"
    title={
      <>
        Thêm server thứ hai, khách <Em>bị văng</Em> đăng nhập
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '800px 1fr', gap: 100, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Toast icon="check" tone="ok" title="Đăng nhập thành công" delay={300} />
        <Reveal delay={650} from="none">
          <div style={{ paddingLeft: 44, color: 'var(--k-faint)', fontSize: 40 }}>↓</div>
        </Reveal>
        <Toast icon="lock" tone="bad" title="Đòi đăng nhập lại" sub="Giỏ hàng trống; log sạch, không server nào chết" delay={900} />
      </div>
      <div>
        <Stat value={3000} unit="req/s" label="cao điểm trưa, một server chịu 500" tone="accent" size={160} delay={500} labelW={640} />
        <Reveal delay={1300} style={{ marginTop: 52 }}>
          <Lede>
            Lỗi chỉ xuất hiện <b>từ khi có hai server</b>. Vì sao thêm tài nguyên lại làm hệ thống tệ đi?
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
      <IconCard icon="server" tone="warn" title="Server to hơn" body="Hết lỗi, nhưng đụng trần phần cứng và có điểm hỏng đơn." delay={250} minHeight={430} />
      <IconCard icon="lock" tone="bad" title="Sticky session" body="Ghim người vào một server: tải lệch, server chết là cả nhóm mất phiên." delay={500} minHeight={430} />
      <IconCard icon="copy" tone="bad" title="Sao chép session" body="Mỗi server giữ phiên của mọi người: càng mở rộng càng nặng." delay={750} minHeight={430} />
    </Grid>
    <Reveal delay={1250} style={{ marginTop: 44 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Cả ba né cùng một câu hỏi: trạng thái người dùng nên nằm <Em>ở đâu</Em>?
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
        Nhớ order trong đầu, hay ghi <Em>phiếu chung</Em>?
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1060px 1fr', gap: 56, alignItems: 'center' }}>
      <Reveal delay={150} from="none">
        <SceneKitchen width={1060} />
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
        <Reveal delay={500}>
          <Text>Phiếu ở quầy chung: nhân viên nào cũng nhận được bàn tiếp theo, thêm bớt người mà khách không để ý.</Text>
        </Reveal>
        <Fact tag="Chỗ phép ví dụ sai" tone="warn" size={36} delay={900}>
          Quầy chung là thứ mới mà cả nhà hàng phụ thuộc: nó hỏng thì cả nhà hàng đứng.
        </Fact>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 2. stateless */

const P5: Page = () => (
  <Page_
    eyebrow="Hình · lỗi session"
    glow="c"
    titleSize="sm"
    title={
      <>
        Session nằm trong RAM của A, request thứ hai rơi vào <Em>B</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={400}
        nodes={[
          { id: 'u', x: 130, y: 200, label: 'Người dùng', icon: 'users', size: 'sm' },
          { id: 'lb', x: 470, y: 200, label: 'Load balancer', icon: 'balancer', tone: 'accent', size: 'md' },
          { id: 'a', x: 990, y: 85, w: 320, h: 140, label: 'Server A', sub: 'session trong RAM', icon: 'server', tone: 'ok', size: 'md' },
          { id: 'b', x: 990, y: 315, w: 320, h: 140, label: 'Server B', sub: 'không biết gì', icon: 'server', tone: 'bad', size: 'md' },
        ]}
        edges={[
          { from: 'u', to: 'lb', dur: 2.8 },
          { from: 'lb', to: 'a', tone: 'ok', label: 'đăng nhập', dur: 3.2 },
          { from: 'lb', to: 'b', tone: 'bad', label: 'xem giỏ hàng', dur: 3.2, delay: -1.6 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20 }}>
      <Text>
        Load balancer không sai, nó chia đều. Lỗi nằm ở chỗ <b>trạng thái đặt trong server</b>.
      </Text>
    </Reveal>
  </Page_>
);

const P6: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Càng thêm server, càng dễ rơi <Em>sai server</Em>
      </>
    }
  >
    <Fit>
      <Bars
        labelW="auto"
        items={[
          { label: '1 server', value: 0, tone: 'ok', text: '0%' },
          { label: '2 server', value: 50, tone: 'warn', text: '50%' },
          { label: '4 server', value: 75, tone: 'bad', text: '75%' },
          { label: '10 server', value: 90, tone: 'bad', text: '90%' },
        ]}
        max={100}
      />
    </Fit>
    <Reveal delay={1400} style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
      <Text>
        Xác suất rơi sai = <Num>(N − 1) / N</Num> khi session nằm trong RAM của đúng một server.
      </Text>
      <Chip tone="bad">sticky + 10.000 người online: server chết, 5.000 người mất phiên</Chip>
    </Reveal>
  </Page_>
);

const P7: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" titleSize="sm" title={<>Thêm 6 server nữa có <Em>chữa</Em> được không?</>}>
    <QA
      q="4 server, session nằm trong RAM. Bao nhiêu % request tới đúng server giữ phiên? Thêm 6 server (tổng 10) thì sao?"
      a={
        <>
          4 server: <b style={{ color: 'var(--k-ok)' }}>25%</b> đúng (75% sai). 10 server: <b style={{ color: 'var(--k-ok)' }}>10%</b> đúng (90% sai). Thêm server làm lỗi{' '}
          <b>nặng hơn</b>; cách sửa là chuyển trạng thái ra ngoài server.
        </>
      }
    />
  </Page_>
);

const P8: Page = () => (
  <Page_
    eyebrow="Hình · stateless"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Session ra <Em>store dùng chung</Em>: server nào phục vụ cũng được
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={460}
        nodes={[
          { id: 'u', x: 120, y: 230, label: 'Người dùng', icon: 'users', size: 'sm' },
          { id: 'lb', x: 430, y: 230, label: 'Load balancer', icon: 'balancer', size: 'md' },
          { id: 'a', x: 840, y: 80, w: 236, h: 110, label: 'Server A', icon: 'server', size: 'sm' },
          { id: 'b', x: 840, y: 230, w: 236, h: 110, label: 'Server B', icon: 'server', size: 'sm' },
          { id: 'c', x: 840, y: 380, w: 236, h: 110, label: 'Server C', icon: 'server', size: 'sm', tone: 'ok' },
          { id: 's', x: 1250, y: 230, label: 'Session store', icon: 'cache', tone: 'accent', size: 'md', breathe: true },
        ]}
        edges={[
          { from: 'u', to: 'lb', dur: 2.8 },
          { from: 'lb', to: 'a', dur: 3.2 },
          { from: 'lb', to: 'b', dur: 3.2, delay: -0.8 },
          { from: 'lb', to: 'c', dur: 3.2, delay: -1.6 },
          { from: 'a', to: 's', tone: 'accent', dur: 3.2, delay: -0.4 },
          { from: 'b', to: 's', tone: 'accent', label: 'đọc / ghi', dur: 3.2, delay: -1.2 },
          { from: 'c', to: 's', tone: 'accent', dur: 3.2, delay: -2 },
        ]}
      />
    </Fit>
    <Reveal delay={1200} style={{ marginTop: 20, display: 'flex', gap: 20 }}>
      <Chip tone="accent">stateless: server nào cũng thay được server nào</Chip>
    </Reveal>
  </Page_>
);

const P9: Page = () => (
  <Page_
    eyebrow="So sánh"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Session đặt ở đâu: mỗi cách trả <Em>một giá</Em>
      </>
    }
  >
    <Fit>
      <Table
        head={['Cách', 'Server chết', 'Thêm / bớt server', 'Giá phải trả']}
        widths={['24%', '18%', '26%', '32%']}
        hi={2}
        rows={[
          ['Sticky session', 'mất cả nhóm', 'khó: người cũ ở lại', 'vi phạm stateless'],
          ['Sao chép session', 'không mất', 'phải nhận bản sao', 'RAM tăng theo N'],
          ['Store dùng chung', 'không mất', 'tự do', 'thêm một phụ thuộc'],
          ['Token ở client', 'không mất', 'tự do', 'khó thu hồi sớm'],
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 26 }}>
      <Text>Không cách nào thắng mọi cột. Web có đăng nhập thường chọn <b>store dùng chung</b>.</Text>
    </Reveal>
  </Page_>
);

const P10: Page = () => (
  <Page_
    eyebrow="Cách rà"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Trước khi scale out, <Em>rà</Em> mọi thứ server đang nhớ
      </>
    }
  >
    <Fit>
      <Stack est={150}>
        <Row icon="users" tone="bad" titleSize={46} title="Session, giỏ hàng trong RAM" body={<>bị văng, giỏ trống → <b>session store dùng chung</b></>} delay={200} />
        <Row icon="file" tone="warn" titleSize={46} title="Tệp tải lên ghi vào đĩa server" body={<>ảnh khi có khi 404 → <b>lưu trữ đối tượng dùng chung</b></>} delay={400} />
        <Row icon="cache" tone="warn" titleSize={46} title="Cache trong RAM từng server" body={<>mỗi server một giá trị → <b>cache dùng chung, hoặc TTL ngắn</b></>} delay={600} />
        <Row icon="clock" tone="accent" titleSize={46} title="Tác vụ định kỳ trong mỗi server" body={<>cùng việc chạy N lần → <b>chạy ở đúng một nơi</b></>} delay={800} />
      </Stack>
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 20 }}>
      <Chip tone="ok">thử thật: tắt một server ngẫu nhiên giữa lúc đang chạy</Chip>
    </Reveal>
  </Page_>
);

const P11: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" titleSize="sm" title={<>Ảnh đại diện báo <Em>404</Em> khi có hai server</>}>
    <QA
      q="Ảnh tải lên lưu trên đĩa server, database chỉ giữ đường dẫn. Thêm server thứ hai: một nửa lượt xem bị 404. Vì sao? Sticky session có sửa được không?"
      a={
        <>
          Tệp chỉ có trên đĩa server đã nhận nó. Sticky chỉ ghim <b>người xem</b>, không ghim ảnh của người khác. Cách đúng: lưu tệp vào{' '}
          <b style={{ color: 'var(--k-ok)' }}>lưu trữ đối tượng dùng chung</b>.
        </>
      }
    />
  </Page_>
);

const P12: Page = () => (
  <Page_
    eyebrow="Hỏng thì sao"
    glow="br"
    titleSize="sm"
    title={
      <>
        Session store chết thì <Em>mọi</Em> request cần đăng nhập đều lỗi
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={460}
        nodes={[
          { id: 'u', x: 120, y: 230, label: 'Người dùng', icon: 'users', size: 'sm' },
          { id: 'lb', x: 430, y: 230, label: 'Load balancer', icon: 'balancer', size: 'md' },
          { id: 'a', x: 840, y: 80, w: 236, h: 110, label: 'Server A', icon: 'server', size: 'sm', tone: 'warn' },
          { id: 'b', x: 840, y: 230, w: 236, h: 110, label: 'Server B', icon: 'server', size: 'sm', tone: 'warn' },
          { id: 'c', x: 840, y: 380, w: 236, h: 110, label: 'Server C', icon: 'server', size: 'sm', tone: 'warn' },
          { id: 's', x: 1250, y: 230, label: 'Session store', sub: 'chết hoặc chậm', icon: 'cache', tone: 'bad', size: 'md' },
        ]}
        edges={[
          { from: 'u', to: 'lb', dur: 2.8 },
          { from: 'lb', to: 'a', dur: 3.2 },
          { from: 'lb', to: 'b', dur: 3.2, delay: -0.8 },
          { from: 'lb', to: 'c', dur: 3.2, delay: -1.6 },
          { from: 'a', to: 's', tone: 'bad', dashed: true, pulse: false },
          { from: 'b', to: 's', tone: 'bad', dashed: true, pulse: false },
          { from: 'c', to: 's', tone: 'bad', dashed: true, pulse: false },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="ok">bản sao dự phòng</Chip>
      <Chip tone="ok">timeout ngắn</Chip>
      <Chip tone="ok">việc không cần đăng nhập vẫn chạy</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3. auto scaling */

const P13: Page = () => (
  <Page_.Opener
    photo={hourglass}
    alt="Đồng hồ cát chạng vạng"
    label="Chương 2 · Auto scaling"
    tone="mid"
    title={
      <>
        Số server <Em>tự đổi</Em> theo tải
      </>
    }
  />
);
P13.transition = kitCoverTransition;

const P14: Page = () => (
  <Page_
    eyebrow="Hình · vòng phản hồi"
    glow="c"
    titleSize="sm"
    title={
      <>
        Auto scaling là vòng phản hồi có <Em>hai độ trễ</Em>
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={470}
        nodes={[
          { id: 'm', x: 330, y: 115, w: 340, h: 160, label: 'Đo metric', sub: 'vd mỗi phút', icon: 'gauge', size: 'md', tone: 'accent' },
          { id: 'd', x: 1070, y: 115, w: 340, h: 160, label: 'So với target', sub: 'tính số server cần', icon: 'chart', size: 'md' },
          { id: 'l', x: 1070, y: 355, w: 340, h: 160, label: 'Thêm server', sub: 'yêu cầu khởi động', icon: 'plus', size: 'md' },
          { id: 'n', x: 330, y: 355, w: 340, h: 160, label: 'Server nhận tải', sub: 'sau warm-up', icon: 'server', size: 'md', tone: 'ok' },
        ]}
        edges={[
          { from: 'm', to: 'd', label: 'trễ 1: chu kỳ đo', tone: 'warn', dur: 3.2, delay: 0 },
          { from: 'd', to: 'l', tone: 'accent', dur: 3.2, delay: -0.8 },
          { from: 'l', to: 'n', label: 'trễ 2: warm-up', tone: 'warn', dur: 3.2, delay: -1.6 },
          { from: 'n', to: 'm', tone: 'ok', dur: 3.2, delay: -2.4 },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">metric &amp; target: CPU 60%</Chip>
      <Chip tone="warn">warm-up ≈ 2 phút</Chip>
      <Chip tone="ok">cooldown: chờ rồi mới đổi tiếp</Chip>
    </Reveal>
  </Page_>
);

// Số server theo thời gian (ví dụ ex-autoscale): mỗi vòng ~3 phút, CPU chạm trần 100%.
const STEPS_PTS: [number, number][] = [
  [0, 2],
  [3, 2],
  [3, 4],
  [6, 4],
  [6, 7],
  [9, 7],
  [9, 10],
  [12, 10],
];

const P15: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay"
    glow="tl"
    titleSize="sm"
    title={
      <>
        CPU chạm trần che mức quá tải: phải đi <Em>ba vòng</Em>
      </>
    }
  >
    <Reveal delay={200} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 34 }}>
        server mong muốn = <Num>ceil( hiện có × metric ÷ target )</Num> · tải 3.000 req/s, mỗi server 500 req/s
      </Text>
    </Reveal>
    <LineChart
      width={1680}
      height={560}
      xmax={12}
      ymax={13}
      xticks={[0, 3, 6, 9, 12]}
      yticks={[0, 2, 4, 6, 8, 10]}
      xfmt={(v) => `${v} phút`}
      series={[
        { name: 'du', label: 'đủ tải', pts: [[0, 7], [12, 7]], tone: 'warn', dashed: true },
        { name: 'sv', label: 'server', pts: STEPS_PTS, tone: 'accent' },
      ]}
      marks={[
        { x: 3, y: 4, label: '4 × 500 = 2.000 < 3.000', tone: 'bad', dy: 58, dx: 210 },
        { x: 6, y: 7, label: '7 · đủ tải', tone: 'warn', dy: -30, dx: -70 },
        { x: 9, y: 10, label: '10 · đủ headroom', tone: 'ok', dy: -28, dx: -90 },
      ]}
    />
  </Page_>
);

// Tải 3.000 req/s so với sức chứa theo thời gian (giây).
const GAP_DEMAND: [number, number][] = [[0, 3000], [420, 3000]];
const GAP_ONE: [number, number][] = [[0, 1000], [180, 1000], [180, 5000], [420, 5000]];
const GAP_CPU: [number, number][] = [[0, 1000], [180, 1000], [180, 2000], [360, 2000], [360, 3500], [420, 3500]];

const P16: Page = () => (
  <Page_
    eyebrow="Hình · khoảng trống"
    glow="br"
    titleSize="sm"
    title={
      <>
        Cộng hai độ trễ: khoảng trống <Em>180 giây</Em>, hoặc 6 phút nếu CPU chạm trần
      </>
    }
  >
    <div style={{ display: 'grid', gridTemplateColumns: '1160px 1fr', gap: 40, alignItems: 'center' }}>
      <LineChart
        width={1160}
        height={520}
        xmax={420}
        ymax={5500}
        xticks={[0, 60, 120, 180, 240, 300, 360, 420]}
        yticks={[0, 1000, 2000, 3000, 4000, 5000]}
        xfmt={(v) => `${v}s`}
        yfmt={(v) => formatVi(v)}
        series={[
          { name: 'tai', label: ' ', pts: GAP_DEMAND, tone: 'bad', dashed: true },
          { name: 'mot', label: ' ', pts: GAP_ONE, tone: 'ok' },
          { name: 'cpu', label: ' ', pts: GAP_CPU, tone: 'warn' },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
        <Stat value={360000} unit="request" label="một vòng là đủ" tone="warn" size={104} delay={600} labelW={400} />
        <Stat value={540000} unit="request" label="CPU chạm trần, ~6 phút" tone="bad" size={104} delay={900} labelW={400} />
      </div>
    </div>
    <Reveal delay={1300} style={{ marginTop: 24, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
      <Chip tone="bad">tải 3.000 req/s</Chip>
      <Chip tone="ok">sức chứa, một vòng là đủ</Chip>
      <Chip tone="warn">sức chứa, CPU chạm trần</Chip>
    </Reveal>
  </Page_>
);

const P17: Page = () => (
  <Page_
    eyebrow="Đánh đổi"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Bốn cách thu hẹp khoảng trống, mỗi cách <Em>một giá</Em>
      </>
    }
  >
    <Fit>
      <Stack est={130}>
        <Row icon="gauge" tone="accent" titleSize={50} title="Headroom" delay={200} body={<><b style={{ color: 'var(--k-ok)' }}>Được:</b> cú sốc nhỏ không phải chờ · <b style={{ color: 'var(--k-warn)' }}>Giá:</b> chạy dư, 6 → 10 server, đắt hơn ~67%</>} />
        <Row icon="clock" tone="ok" titleSize={50} title="Theo lịch" delay={400} body={<><b style={{ color: 'var(--k-ok)' }}>Được:</b> xoá khoảng trống của đỉnh biết giờ · <b style={{ color: 'var(--k-warn)' }}>Giá:</b> vô dụng với cú sốc bất ngờ</>} />
        <Row icon="bolt" tone="warn" titleSize={50} title="Khởi động nhanh" delay={600} body={<><b style={{ color: 'var(--k-ok)' }}>Được:</b> rút ngắn trễ 2 · <b style={{ color: 'var(--k-warn)' }}>Giá:</b> tốn công; không rút được chu kỳ đo</>} />
        <Row icon="queue" tone="accent" titleSize={50} title="Đệm hàng đợi" delay={800} body={<><b style={{ color: 'var(--k-ok)' }}>Được:</b> không cần phục vụ ngay · <b style={{ color: 'var(--k-warn)' }}>Giá:</b> thêm độ trễ xử lý</>} />
      </Stack>
    </Fit>
  </Page_>
);

const P18: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" titleSize="sm" title={<>Push biết trước: <Em>lịch</Em> hay hạ target?</>}>
    <QA
      q="Server mất 5 phút khởi động (+1 phút phát hiện); 2 server, tải 3.000 req/s. (a) Khoảng trống bao lâu, bao nhiêu request? (b) Push biết trước: hạ target xuống 40% hay scale theo lịch?"
      a={
        <>
          (a) 6 phút = 360 s; thiếu 2.000 req/s → <b style={{ color: 'var(--k-warn)' }}>720.000 request</b>. (b) <b style={{ color: 'var(--k-ok)' }}>Scale theo lịch</b>: biết giờ thì không trả
          tiền headroom cả ngày; hạ target không xoá khoảng trống khi tải nhảy 15 lần.
        </>
      }
    />
  </Page_>
);

const P19: Page = () => (
  <Page_
    eyebrow="Bớt server"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Bớt server <Em>êm</Em> cần ba điều cùng lúc
      </>
    }
  >
    <Fit>
      <Diagram
        width={1400}
        height={440}
        nodes={[
          { id: 'lb', x: 260, y: 220, label: 'Load balancer', icon: 'balancer', tone: 'accent', size: 'md' },
          { id: 'a', x: 780, y: 62, w: 270, h: 128, label: 'Server A', icon: 'server', size: 'sm' },
          { id: 'b', x: 780, y: 220, w: 270, h: 128, label: 'Server B', sub: 'chờ xong rồi tắt', icon: 'server', size: 'sm', tone: 'warn' },
          { id: 'c', x: 780, y: 378, w: 270, h: 128, label: 'Server C', icon: 'server', size: 'sm' },
          { id: 'x', x: 1230, y: 220, label: 'Tắt', icon: 'cross', size: 'sm', tone: 'dim' },
        ]}
        edges={[
          { from: 'lb', to: 'a', dur: 3.2 },
          { from: 'lb', to: 'c', dur: 3.2, delay: -1.6 },
          { from: 'lb', to: 'b', tone: 'warn', dashed: true, pulse: false, label: 'không nhận mới' },
          { from: 'b', to: 'x', tone: 'dim', dashed: true, pulse: false, label: 'hết request' },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 20, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="accent">1 · stateless</Chip>
      <Chip tone="warn">2 · gỡ êm (connection draining)</Chip>
      <Chip tone="ok">3 · giảm thận trọng: chờ 300 s (HPA)</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4. hàng đợi */

const P20: Page = () => (
  <Page_.Opener
    photo={sushi}
    alt="Băng chuyền sushi: các đĩa nối đuôi nhau"
    label="Chương 3 · Hàng đợi"
    tone="mid"
    title={
      <>
        Khi việc <Em>có thể chờ</Em>
      </>
    }
  />
);
P20.transition = kitCoverTransition;

const P21: Page = () => (
  <Page_
    eyebrow="Hình · hàng đợi"
    glow="br"
    title={
      <>
        Hàng đợi tách <Em>tốc độ nhận</Em> khỏi tốc độ xử lý
      </>
    }
  >
    <Fit>
      <QueueFlow arrival={6} service={3} backlog={11} capacity={16} workers={3} sourceLabel="Ứng dụng" />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', gap: 22, marginTop: 20, flexWrap: 'wrap' }}>
      <Chip tone="accent">đỉnh 600 đơn/s trong 60 s</Chip>
      <Chip tone="ok">3 worker: 300/s</Chip>
      <Chip tone="warn">backlog +300/s</Chip>
    </Reveal>
  </Page_>
);

const P22: Page = () => (
  <Page_
    eyebrow="Ví dụ chạy tay"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Ba worker: đơn cuối chờ <Em>1 phút</Em>, không phải 5
      </>
    }
  >
    <Fit>
      <Bars
        labelW="auto"
        items={[
          { label: '1 worker · rẻ nhất', value: 300, tone: 'bad', text: '5 phút' },
          { label: '3 worker · một nửa tiền', value: 60, tone: 'accent', text: '1 phút' },
          { label: '6 worker · không cần hàng đợi', value: 0, tone: 'ok', text: '0 s' },
        ]}
        max={320}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 26 }}>
      <Text>
        Backlog đỉnh = <Num>(600 − 300) × 60 = 18.000</Num> đơn. Ta <b>đổi thời gian chờ lấy tiền</b>.
      </Text>
    </Reveal>
  </Page_>
);

const P23: Page = () => (
  <Page_
    eyebrow="Hình · độ sâu hàng đợi"
    glow="bl"
    titleSize="sm"
    title={
      <>
        Backlog dâng <Em>300 đơn/s</Em> trong đỉnh, xả 250 đơn/s sau đó
      </>
    }
  >
    <LineChart
      width={1680}
      height={600}
      xmax={150}
      ymax={21000}
      xticks={[0, 30, 60, 90, 120, 150]}
      yticks={[0, 5000, 10000, 15000, 20000]}
      xfmt={(v) => `${v} s`}
      yfmt={(v) => formatVi(v)}
      series={[{ name: 'bl', label: ' ', pts: [[0, 0], [60, 18000], [132, 0]], tone: 'warn' }]}
      marks={[
        { x: 60, y: 18000, label: '18.000 đơn', tone: 'warn', dy: -28, dx: 0 },
        { x: 132, y: 0, label: 'xả xong · 132 s', tone: 'ok', dy: -36, dx: 24, anchor: 'start' },
      ]}
    />
  </Page_>
);

const P24: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" titleSize="sm" title={<>900 đơn/s trong 40 giây, <Em>4 worker</Em></>}>
    <QA
      q="Khuyến mãi mới: 900 đơn/s trong 40 s, sau đó 50 đơn/s. 4 worker, mỗi worker 100 đơn/s. Tính backlog đỉnh, thời gian chờ của đơn cuối và thời gian xả."
      a={
        <>
          Xử lý 4 × 100 = 400/s. Backlog <Num>(900 − 400) × 40 = </Num>
          <b style={{ color: 'var(--k-warn)' }}>20.000 đơn</b>. Đơn cuối chờ <Num>20.000 ÷ 400 = </Num>
          <b>50 s</b>. Xả <Num>20.000 ÷ (400 − 50) ≈ </Num>
          <b style={{ color: 'var(--k-ok)' }}>57 s</b> (quên trừ 50 đang đến thì ra 50 s).
        </>
      }
    />
  </Page_>
);

const P25: Page = () => (
  <Page_ eyebrow="Đánh đổi" glow="tr" title={<>Hàng đợi <Em>không miễn phí</Em></>}>
    <Fit>
      <Compare
        left={{
          label: 'Được',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
              <Bullet icon="check" tone="ok" size={44}>Không mua sức chứa cho đỉnh ngắn</Bullet>
              <Bullet icon="check" tone="ok" size={44}>Trả “đã nhận đơn” ngay</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Phải trả',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
              <Bullet icon="alert" tone="warn" size={44}>Độ trễ xử lý, trải nghiệm bất đồng bộ</Bullet>
              <Bullet icon="alert" tone="warn" size={44}>Có thể xử lý trùng, sai thứ tự</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 26 }}>
      <Chip tone="bad">không dùng cho việc cần trả lời ngay, như đọc thực đơn</Chip>
    </Reveal>
  </Page_>
);

const P26: Page = () => (
  <Page_ eyebrow="Hỏng thì sao" glow="br" titleSize="sm" title={<>Hàng đợi là <Em>đệm</Em>, không phải sức chứa</>}>
    <Reveal delay={200} style={{ marginBottom: 4 }}>
      <Text style={{ fontSize: 34 }}>
        Đơn đến <Num>120/s</Num>, worker xử lý <Num>100/s</Num>: backlog tăng 20/s, mãi mãi
      </Text>
    </Reveal>
    <LineChart
      width={1680}
      height={450}
      xmax={3600}
      ymax={80000}
      xticks={[0, 900, 1800, 2700, 3600]}
      yticks={[0, 24000, 48000, 72000]}
      xfmt={(v) => `${v / 60} phút`}
      yfmt={(v) => formatVi(v)}
      series={[{ name: 'bl', label: ' ', pts: [[0, 0], [3600, 72000]], tone: 'bad' }]}
      marks={[{ x: 3600, y: 72000, label: '72.000 đơn · chờ 12 phút', tone: 'bad', dy: -26, dx: -190 }]}
    />
    <Reveal delay={1200} style={{ marginTop: 14, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Chip tone="warn">dồn tải xuống phía sau</Chip>
      <Chip tone="warn">hàng đợi không bền</Chip>
      <Chip tone="ok">từ chối bớt ở đầu vào</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 5. chọn công cụ, kiểm tra, chốt */

const P27: Page = () => (
  <Page_
    eyebrow="Quyết định · 1/2"
    glow="tl"
    titleSize="sm"
    title={
      <>
        Chọn công cụ theo <Em>triệu chứng</Em>, hỏi theo thứ tự
      </>
    }
  >
    <Reveal delay={150} style={{ marginBottom: 6 }}>
      <Text style={{ fontSize: 34 }}>Luôn làm trước: dịch vụ đã <b>stateless</b> chưa?</Text>
    </Reveal>
    <Fit>
      <Stack est={120}>
        <Row icon="clock" tone="dim" titleSize={46} title="Chạy ở nơi riêng, hoặc dời sang giờ thấp tải" body={<><Num>1</Num> · job nặng định kỳ (báo cáo 23:00), không phải tải người dùng</>} delay={250} />
        <Row icon="queue" tone="accent" titleSize={46} title={<>Hàng đợi <Em>+ worker</Em></>} body={<><Num>2</Num> · việc chờ được; đỉnh ngắn hơn thời gian khởi động, hoặc phía sau có trần thấp</>} delay={450} />
        <Row icon="timer" tone="ok" titleSize={46} title="Scale theo lịch; dữ liệu đọc thì thêm cache / replica" body={<><Num>3</Num> · việc phải trả lời ngay (đọc thực đơn), cú sốc biết giờ chính xác</>} delay={650} />
      </Stack>
    </Fit>
  </Page_>
);

const P28: Page = () => (
  <Page_
    eyebrow="Quyết định · 2/2"
    glow="tr"
    titleSize="sm"
    title={
      <>
        Chọn công cụ theo <Em>triệu chứng</Em>, hỏi theo thứ tự
      </>
    }
  >
    <Fit>
      <Stack est={120}>
        <Row icon="cache" tone="warn" titleSize={46} title="Headroom, cache, replica, giới hạn tốc độ" body={<><Num>4</Num> · việc phải trả lời ngay, cú sốc không báo trước</>} delay={250} />
        <Row icon="gauge" tone="accent" titleSize={46} title={<>Auto scaling <Em>theo metric</Em></>} body={<><Num>5</Num> · tải tăng giảm thoải theo giờ, không có mốc chính xác</>} delay={450} />
        <Row icon="expand" tone="bad" titleSize={46} title="Thêm sức chứa thật hoặc bớt việc; đệm không cứu được" body={<><Num>6</Num> · tải trung bình lâu dài vượt khả năng</>} delay={650} />
      </Stack>
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 26 }}>
      <Lede style={{ maxWidth: 1680 }}>
        Stateless là điều kiện; lịch lo đỉnh biết giờ; hàng đợi lo đỉnh ngắn của việc chờ được; auto scaling lo dốc thoải. Bớt server: luôn gỡ êm.
      </Lede>
    </Reveal>
  </Page_>
);

const P29: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" titleSize="sm" title={<>Ba kịch bản, <Em>ba công cụ</Em></>}>
    <QA
      q="(a) Email xác nhận: 200/phút thường ngày, 5.000/phút trong 10 phút khuyến mãi, nhà cung cấp chỉ nhận 1.000/phút. (b) Báo cáo doanh thu nặng lúc 23:00 mỗi đêm. (c) Trang thực đơn chậm lúc 12:00, 3.000 req/s sau push đã lên lịch."
      a={
        <>
          (a) <b>Hàng đợi + worker</b>: lý do là trần phía sau; backlog 40.000, xả <Num>40.000 ÷ 800 = 50</Num> phút. (b) Job định kỳ: <b>chạy ở nơi riêng</b> hoặc giờ thấp tải. (c) Đọc
          cần ngay, biết giờ: <b>scale theo lịch</b> + cache / replica.
        </>
      }
    />
  </Page_>
);

const P30: Page = () => (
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
      <Myth variant="card" myth="Stateless nghĩa là không có trạng thái" why="Dễ tin vì cái tên." truth="Trạng thái chỉ được chuyển chỗ: hỏi giờ nó nằm ở đâu, ai phụ thuộc." delay={200} />
      <Myth variant="card" myth="Sticky session là cách rẻ nhất" why="Dễ tin vì chỉ một dòng cấu hình." truth="Server chết, cả nhóm mất phiên và tải lệch: 5.000 người bị văng." delay={400} />
      <Myth variant="card" myth="Có auto scaling là chịu được mọi cú sốc" why="Dễ tin vì chữ “auto”." truth="Vẫn có khoảng trống: 360.000 đến 540.000 request." delay={600} />
      <Myth variant="card" myth="Hàng đợi làm hệ thống nhanh hơn" why="Dễ tin vì API trả lời tức thì." truth="Chỉ dời chỗ chờ: nhận nhanh, xử lý không nhanh hơn." delay={800} />
    </Grid>
  </Page_>
);

const P31: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" title={<>Tầng ứng dụng mở rộng dễ nếu <Em>stateless</Em></>} body="Trạng thái ra nơi dùng chung; nơi đó thành phụ thuộc cần bảo vệ." delay={200} />
    <Point n="02" title="Auto scaling luôn chậm hơn cú sốc nhanh" body="Tính khoảng trống bằng số; dùng headroom, lịch hoặc đệm; bớt server phải êm." delay={420} />
    <Point n="03" title="Hàng đợi đổi độ trễ lấy sức chứa cho đỉnh ngắn" body="Nhưng chỉ là đệm, và không dùng cho việc cần trả lời ngay." delay={640} />
    <Credits
      items={[
        { title: 'Flambéing pork in the kitchen of a restaurant in Canada (bìa)', author: 'Marc-Lautenbacher', license: 'CC BY-SA 4.0' },
        { title: 'Sand clock Enschede (chương 2)', author: 'Gianluca Miscione', license: 'CC BY-SA 4.0' },
        { title: 'Conveyor belt sushi at Mashiro Sushi (chương 3)', author: 'JIP', license: 'CC BY-SA 4.0' },
      ]}
    />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.1.2 · Mở rộng tầng ứng dụng: stateless, auto scaling và queue',
  createdAt: '2026-12-04T06:20:31.738Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  'Mở bài bằng câu hỏi trung tâm. Ba chặng: trạng thái nằm ở đâu, số server tự đổi thế nào, và việc gì có thể chờ thay vì phải phục vụ ngay.',
  'Kể câu chuyện: cao điểm trưa lên khoảng 3.000 request mỗi giây, một server chỉ chịu 500, nên đội thêm server thứ hai đúng như sách dạy. Rồi khiếu nại đổ về: đăng nhập xong bị yêu cầu đăng nhập lại, giỏ hàng trống. Nhấn mạnh: log sạch, không server nào chết. Hỏi cả lớp: vì sao thêm tài nguyên lại làm tệ đi?',
  'Cho học viên tự nghĩ trước ba cách. Một: quay lại server to hơn, là lùi chứ không phải giải. Hai: sticky session, hết lỗi văng nhưng tải lệch và mất phiên cả nhóm khi server chết, server mới không nhận được người cũ. Ba: sao chép session, càng mở rộng càng nặng. Chốt: cả ba né cùng một câu hỏi, trạng thái nên nằm ở đâu.',
  'Phép ví dụ nhà hàng: nhân viên nhớ order trong đầu thì khách phải gọi đúng người, nhân viên nghỉ là order biến mất; ghi phiếu ở quầy chung thì ai cũng nhận được bàn tiếp theo. Đừng quên chỗ sai: quầy chung là thứ mới mà cả nhà hàng phụ thuộc. Phần hàng đợi sau này dùng thêm hình ảnh giá phiếu chờ bếp.',
  'Đọc sơ đồ từ trái sang phải. Đăng nhập rơi vào A, A nhớ người dùng trong RAM của riêng nó. Request thứ hai tình cờ rơi vào B, B không biết gì. Load balancer không làm gì sai, nó chia đều. Lỗi nằm ở chỗ trạng thái đặt trong server. Giới thiệu luôn từ stateful và stateless, session, sticky session.',
  'Giả định chia tựa ngẫu nhiên đều, xác suất rơi sai là N trừ 1 chia N. Hai server: một nửa số request rơi sai. Mười server: chín mươi phần trăm. Nghịch lý: thêm tài nguyên làm lỗi nặng hơn. Với sticky session và mười nghìn người online, mỗi server giữ khoảng 5.000 phiên: server chết thì 5.000 người cùng mất phiên.',
  'Cho học viên tự tính trước khi bấm hiện đáp án. Chốt: 25 phần trăm và 10 phần trăm, lỗi nặng hơn. Cách sửa là chuyển trạng thái ra ngoài, không phải thêm server.',
  'Cùng bố cục với trang lỗi session, nhưng mọi server đều hỏi session store. Thêm server C chỉ là thêm một mũi tên, gỡ B đi không ai mất phiên. Định nghĩa gọn: mở rộng tầng ứng dụng là chạy nhiều bản sao giống hệt nhau, và chỉ chạy được khi stateless. Có thể nhắc The Twelve-Factor App: process stateless và share-nothing, sticky session bị xem là vi phạm.',
  'Bốn cách đặt session, không cách nào thắng mọi cột. Với hầu hết ứng dụng web có đăng nhập, store dùng chung là mặc định hợp lý. Token hợp khi muốn server không phải tra cứu gì, chi tiết ở module identity and access.',
  'Session chỉ là một loại trạng thái. Bốn loại hay gặp, kèm dấu hiệu lỗi khi có từ hai server trở lên. Hỏi học viên đã gặp loại nào ở dự án thật. Cách thử cuối cùng: tắt một server ngẫu nhiên giữa lúc đang chạy; không ai nhận ra thì dịch vụ đã stateless.',
  'Cho học viên suy nghĩ ba câu hỏi: vì sao 404, sticky có sửa được không, cách đúng là gì. Điểm mấu chốt: sticky chỉ ghim người xem, ảnh của người khác vẫn nằm trên server khác.',
  'Stateless không xoá trạng thái, chỉ chuyển chỗ, và nơi mới là phụ thuộc của mọi server. Session store chết thì hỏng toàn bộ, tệ hơn sticky. Bốn cách giảm thiểu: bản sao dự phòng, timeout ngắn, cho tính năng không cần đăng nhập vẫn chạy, đặt TTL cho session. Chi phí thường trực là một lần gọi mạng mỗi request.',
  'Chuyển sang chương hai. Bây giờ thêm bớt server là việc dễ, nhưng ai làm và lúc nào? Người trực bấm nút thì chậm; giữ sẵn đủ server cho đỉnh trưa cả ngày thì phí tiền. Auto scaling là hệ thống tự scale out và scale in theo một quy tắc.',
  'Auto scaling là vòng phản hồi có hai độ trễ: chu kỳ đo và thời gian khởi động. Metric chỉ cho biết tải đã qua. Giống bộ điều nhiệt nhưng chậm. Các từ cần nhớ: metric và target, warm-up là thời gian từ lúc yêu cầu đến lúc nhận request thật, cooldown là khoảng chờ sau mỗi lần đổi, flapping là tăng giảm liên tục, scheduled scaling là đặt trước theo giờ biết trước.',
  'Công thức tỉ lệ của HPA. Điểm hay: CPU chạm trần 100 phần trăm nên che mất mức quá tải thật, ba trăm phần trăm. Vì vậy phải đi nhiều vòng, 2 lên 4 lên 7 lên 10. Mỗi vòng khoảng 3 phút giả định: sau 6 phút có 7 server, đủ tải tối thiểu; sau 9 phút có 10 server, đủ headroom. Nếu đổi sang metric không chạm trần thì đúng một vòng.',
  'Cộng hai độ trễ lại. Một vòng: 2.000 request thiếu mỗi giây trong 180 giây, 360.000 request. Nếu CPU chạm trần: thêm 180.000 trong khoảng 180 đến 360 giây, tổng 540.000 trong khoảng 6 phút. Auto scaling theo metric luôn chậm hơn một cú sốc đủ nhanh, đó là bản chất của vòng phản hồi chứ không phải lỗi cấu hình.',
  'Bốn cách thu hẹp khoảng trống: headroom, theo lịch, khởi động nhanh hơn, đệm. Mỗi cách một giá. Headroom: 3.000 request mỗi giây cần 6 server ở 100 phần trăm nhưng 10 server ở target 60 phần trăm, đắt hơn khoảng 67 phần trăm.',
  'Cho học viên tự tính. Đáp án quan trọng ở phần b: push biết trước nên dùng lịch, không trả tiền headroom cả ngày; hạ target xuống 40 phần trăm không xoá được khoảng trống khi tải nhảy gấp 15 lần, từ 200 lên 3.000.',
  'Nửa sau câu hỏi trung tâm: bớt server cũng không ai nhận ra. Ba điều kiện: stateless; gỡ êm bằng connection draining, ngừng giao request mới rồi chờ request đang chạy xong; và giảm thận trọng, HPA mặc định chờ 300 giây trước khi giảm. Hai quy tắc scale out và scale in mâu thuẫn nhau gây flapping.',
  'Chuyển sang chương ba, hàng đợi. Đơn đặt tăng từ 50 lên 600 mỗi giây trong 60 giây, kết thúc trước cả lúc server mới sẵn sàng. Ngay cả biết giờ trước, scale theo lịch vẫn phải bật server từ vài phút trước. Câu hỏi gợi ý: người đặt đơn cần xử lý xong ngay hay chỉ cần biết đã nhận?',
  'Ứng dụng là producer, chỉ làm việc rẻ và nhanh: kiểm tra đơn rồi đặt vào hàng đợi và trả ngay đã nhận đơn. Việc nặng nằm ở worker, là consumer. Backlog là số việc đang chờ; drain là xả dần về không. Giống giá phiếu chờ của nhà hàng: khách gọi theo nhịp của khách, bếp làm theo nhịp của bếp.',
  'Tính tay. Một worker thì rẻ nhất nhưng đơn cuối chờ 5 phút. Sáu worker thì không cần hàng đợi nhưng là mua sức chứa cho đỉnh 60 giây. Ba worker chỉ bằng một nửa mà đơn cuối chờ một phút. Ta đổi thời gian chờ lấy tiền.',
  'Đọc biểu đồ: trong đỉnh hàng đợi dâng 600 trừ 300, tức 300 đơn mỗi giây, đạt 18.000 ở giây 60. Sau đỉnh, worker xử lý 300 mỗi giây trong khi chỉ 50 đơn mỗi giây đến thêm, nên backlog giảm 250 mỗi giây: 18.000 chia 250 là 72 giây, về không ở giây 132.',
  'Cho học viên tự tính. Lỗi hay gặp: quên trừ 50 đơn mỗi giây vẫn đang đến khi xả, ra 50 giây thay vì 57.',
  'Hàng đợi không miễn phí. Nó đổi sức chứa lấy độ trễ và trải nghiệm bất đồng bộ; phần lớn dịch vụ giao ít nhất một lần nên có thể xử lý trùng, và nhiều consumer song song thì không bảo đảm thứ tự. Chi tiết ở module messaging. Và không dùng cho việc cần trả lời đồng bộ, như đọc thực đơn.',
  'Hàng đợi chỉ là đệm, không phải sức chứa. Ví dụ đơn đến 120 mỗi giây, xử lý 100: sau một giờ 72.000 đơn, đơn mới chờ 12 phút và vẫn tăng. Ngoài ra: thêm worker vô hạn thì dồn tải xuống database hoặc cổng thanh toán; hàng đợi không bền thì đơn đã báo nhận có thể biến mất; cách giảm thiểu: theo dõi độ sâu hàng đợi và từ chối bớt ở đầu vào.',
  'Bảng quyết định, hỏi theo thứ tự, dừng ở câu đầu tiên trả lời có. Luôn làm trước: dịch vụ đã stateless chưa. Ba hàng đầu: job định kỳ, việc chờ được, việc phải trả lời ngay và biết giờ trước.',
  'Ba hàng sau, rồi cả bài trong một câu: stateless là điều kiện; lịch lo đỉnh biết giờ; hàng đợi lo đỉnh ngắn của việc chờ được; auto scaling lo dốc thoải. Đây là công cụ ra quyết định chứ không phải luật, các công cụ hay được ghép. Mỗi lần bớt server thì gỡ êm.',
  'Ba kịch bản, cho học viên chọn trước. Chú ý kịch bản a: lý do chọn hàng đợi là trần phía sau 1.000 email mỗi phút, không phải đỉnh ngắn. Kịch bản b là job định kỳ. Kịch bản c: đọc cần ngay và biết giờ thì dùng lịch và cache.',
  'Bốn hiểu lầm, mỗi cái đều có lý do để người ta tin. Hỏi học viên cái nào họ từng tin.',
  'Ba ý chính: stateless để mở rộng dễ; auto scaling chậm hơn cú sốc nhanh và phải bớt server êm; hàng đợi đổi độ trễ lấy việc không phải mua sức chứa cho đỉnh ngắn nhưng chỉ là đệm. Bài sau: mở rộng tầng dữ liệu. Cuối trang là ghi công ba ảnh đã dùng.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P30,
  P31,
] satisfies Page[];
