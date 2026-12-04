// Deck mẫu của kit dùng chung (slide/kit): mỗi thành phần xuất hiện ít nhất một lần. Số liệu minh hoạ lấy từ module Scalability.
// Xem slide/kit/README.md để biết API. Trang dùng `fill` (hoặc <Fit>) để hình lớn tự lấp phần còn lại của trang.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Bullet,
  Checkpoint,
  Columns,
  Chip,
  Compare,
  Credits,
  Diagram,
  Divider,
  Em,
  Fact,
  Fit,
  FitScene,
  Glass,
  Grid,
  Icon,
  IconCard,
  Label,
  Ladder,
  Lede,
  LineChart,
  LoadBalancerDiagram,
  Meter,
  Myth,
  Num,
  Photo,
  Point,
  QA,
  QueueFlow,
  Quote,
  Reveal,
  Row,
  Scaled,
  SceneRacks,
  SceneHourglass,
  SceneShelves,
  ScenePhone,
  ServerRow,
  Sequence,
  Stack,
  StackedBars,
  Stat,
  Table,
  Text,
  Timeline,
  Toast,
  ToolCard,
  defineStage,
  kitCoverTransition,
  kitTransition,
} from '../../kit';
import archive from '@assets/photos/archive-aisle.jpg';
import catalog from '@assets/photos/card-catalog.jpg';
import servers from '@assets/photos/servers-blue-leds.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

/** Chân trang `HLD 3.1.1 · SCALABILITY` + `NN / TT`. Mã mục sinh từ vị trí bài trong cây content/ (xem docs/slide-guide.md). */
const Page_ = defineStage({ code: 'HLD 3.1.1', module: 'Scalability' });

/* ------------------------------------------------------------------ mở đầu */

const P1: Page = () => (
  <Page_.Cover
    index="3.1.1"
    kicker="Scalability · Bài 01"
    title={
      <>
        Scale up hay <Em>scale out</Em>?
      </>
    }
    question="Khi một server không còn đủ tải, nên mua máy mạnh hơn hay thêm nhiều máy, và mỗi hướng đổi lấy điều gì?"
    scene={<SceneRacks width={1260} />}
  />
);
P1.transition = kitCoverTransition;

const P2: Page = () => (
  <Page_.Opener photo={servers} alt="Dãy rack giống hệt nhau, đèn xanh" label="Chương 1" tone="light" title={<>Mở rộng <Em>hệ thống</Em></>} />
);
P2.transition = kitCoverTransition;

const ToneBox = ({ src, tone, name }: { src: string; tone: 'light' | 'mid' | 'deep'; name: string }) => (
  <div>
    <div style={{ position: 'relative', height: 470, borderRadius: 28, overflow: 'hidden', border: '1px solid var(--k-line)' }}>
      <Photo src={src} tone={tone} textSide="none" />
    </div>
    <div className="k-label" style={{ marginTop: 22 }}>
      tone="{name}"
    </div>
  </div>
);

const P3: Page = () => (
  <Page_ eyebrow="Ảnh" glow="tr" title={<>Ba mức <Em>độ sáng</Em>: ảnh dày chi tiết vẫn nhìn ra chủ thể</>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 36 }}>
      <Reveal delay={150}><ToneBox src={catalog} tone="light" name="light" /></Reveal>
      <Reveal delay={300}><ToneBox src={catalog} tone="mid" name="mid" /></Reveal>
      <Reveal delay={450}><ToneBox src={catalog} tone="deep" name="deep" /></Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ số, sơ đồ, đồ thị (lấp khoảng trống) */

const P4: Page = () => (
  <Page_ eyebrow="Tình huống" glow="tr" title={<>Một server chịu <Em>500</Em>, cao điểm cần <Em>3.000</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0, marginTop: 36 }}>
      <Stat value={200} unit="req/s" label="Ngày thường" delay={200} labelW={420} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={3000} unit="req/s" label="Cao điểm trưa" tone="accent" delay={420} labelW={420} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={500} unit="req/s" label="Sức chịu của một server" tone="bad" delay={640} labelW={420} />
      </div>
    </div>
    <Reveal delay={1000} style={{ marginTop: 84 }}>
      <Lede>
        Giả định minh hoạ. Cao điểm gấp <b>sáu</b> lần sức một máy, còn máy hỏng thì cả hệ thống đứng.
      </Lede>
    </Reveal>
  </Page_>
);

const P5: Page = () => (
  <Page_ fill eyebrow="Hình" glow="c" title={<>Thêm máy sau load balancer: <Em>sức chứa</Em> tăng, một request không nhanh hơn</>} titleSize="sm">
    <LoadBalancerDiagram servers={3} serverSub="500 req/s" dbSub="dùng chung" />
  </Page_>
);

const P6: Page = () => (
  <Page_ fill eyebrow="Cache" glow="c" title={<>Đọc trúng cache thì <Em>không chạm</Em> database</>}>
    <Diagram
      width={1500}
      height={420}
      nodes={[
        { id: 'a', x: 170, y: 210, label: 'Ứng dụng', icon: 'server', size: 'sm' },
        { id: 'b', x: 750, y: 210, label: 'Cache', sub: '1 ms', icon: 'cache', tone: 'accent', breathe: true, size: 'sm' },
        { id: 'c', x: 1330, y: 210, label: 'Database', sub: '22 ms', icon: 'database', tone: 'warn', size: 'sm' },
      ]}
      edges={[
        { from: 'a', to: 'b', label: 'hit 90%', dur: 2.4 },
        { from: 'b', to: 'c', tone: 'warn', dashed: true, label: 'miss 10%', dur: 3.4 },
      ]}
    />
  </Page_>
);

const P7: Page = () => (
  <Page_ fill eyebrow="Ví dụ chạy tay" glow="bl" title={<>Sửa một nút cổ chai, <Em>nút kế tiếp</Em> lộ ra</>}>
    <Bars
      labelW="auto"
      items={[
        { label: 'Ban đầu: cổng thanh toán', value: 800, tone: 'bad' },
        { label: 'Nâng hạn mức: database', value: 1200, tone: 'warn' },
        { label: 'Sửa N+1: cổng thanh toán', value: 1600, tone: 'accent' },
        { label: 'Thêm server: hai tầng hoà', value: 2400, tone: 'ok' },
      ]}
      max={2800}
      unit="đơn/s"
      marks={[
        { value: 1500, label: 'nhu cầu 1.500', tone: 'warn' },
        { value: 2143, label: 'headroom 2.143', tone: 'ok', side: 'bottom' },
      ]}
    />
  </Page_>
);

const amdahl = (n: number) => 1 / (0.1 + 0.9 / n);
const AM_PTS: [number, number][] = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64].map((n) => [n, amdahl(n)]);

const P8: Page = () => (
  <Page_ eyebrow="Giới hạn" glow="tl" title={<>Thêm server mãi cũng <Em>chạm trần</Em>: 10% tuần tự thì tối đa 10×</>} titleSize="sm">
    <LineChart
      width={1680}
      height={600}
      xmax={64}
      ymax={10.5}
      xticks={[1, 8, 16, 32, 48, 64]}
      yticks={[0, 2, 4, 6, 8, 10]}
      yfmt={(v) => `${v}×`}
      xlabel="số server"
      series={[
        { name: 'ideal', label: 'tuyến tính', pts: [[1, 1], [10.5, 10.5]], tone: 'dim', dashed: true },
        { name: 'amdahl', label: 'Amdahl 10%', pts: AM_PTS, tone: 'accent' },
      ]}
      marks={[
        { x: 8, y: amdahl(8), label: '4,7×', tone: 'warn', dy: 46 },
        { x: 64, y: amdahl(64), label: '8,8×', tone: 'ok', dy: -26, dx: -30 },
      ]}
    />
  </Page_>
);

const P9: Page = () => (
  <Page_ eyebrow="Hàng đợi" glow="br" title={<>Hàng đợi tách <Em>tốc độ nhận</Em> khỏi tốc độ xử lý</>}>
    <Fit>
      <QueueFlow arrival={6} service={3} backlog={11} capacity={16} workers={3} />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', gap: 24, marginTop: 8 }}>
      <Chip tone="accent">đến 600/s</Chip>
      <Chip tone="ok">xử lý 300/s</Chip>
      <Chip tone="warn">backlog +300/s</Chip>
    </Reveal>
  </Page_>
);

const P10: Page = () => (
  <Page_ fill eyebrow="So sánh" glow="tr" title={<>Session nằm ở đâu thì <Em>thêm bớt server</Em> mới êm</>}>
    <Compare
      left={{
        label: 'Trong RAM từng server',
        tone: 'bad',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            <Bullet icon="cross" tone="bad" size={42}>Request kế tiếp tới server khác thì bị văng</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Server chết, mất phiên của cả nhóm</Bullet>
            <Bullet icon="cross" tone="bad" size={42}>Server mới không nhận được người cũ</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Store dùng chung',
        tone: 'ok',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            <Bullet icon="check" tone="ok" size={42}>Server nào phục vụ cũng được</Bullet>
            <Bullet icon="check" tone="ok" size={42}>Gỡ một server, không ai mất phiên</Bullet>
            <Bullet icon="check" tone="ok" size={42}>Đổi lại: thêm một phụ thuộc cần bảo vệ</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

const P11: Page = () => (
  <Page_ fill eyebrow="Bảng" glow="bl" title={<>Bốn cách đặt session, <Em>mỗi cách một giá</Em></>}>
    <Table
      head={['Cách', 'Thêm / bớt server', 'Server chết', 'Giá phải trả']}
      hi={2}
      widths={['22%', '26%', '22%', '30%']}
      rows={[
        ['Sticky session', 'khó: người cũ không sang máy mới', 'mất phiên cả nhóm', 'vi phạm stateless'],
        ['Sao chép session', 'máy mới phải nhận bản sao', 'không mất', 'RAM và lưu lượng tăng theo N'],
        ['Store dùng chung', 'tự do', 'không mất', 'thêm một phụ thuộc'],
        ['Token do client giữ', 'tự do', 'không mất', 'khó thu hồi sớm hơn hạn'],
      ]}
    />
  </Page_>
);

const P12: Page = () => (
  <Page_ fill eyebrow="Bảng gọn" glow="tl" title={<>Cùng bảng, <Em>cỡ chữ nhỏ</Em> khi nhiều hàng</>}>
    <Table
      compact
      balance
      head={['Tầng', 'Sức chứa', 'Mức sử dụng', 'Kết luận']}
      hi={4}
      rows={[
        ['Load balancer', <Num>50.000</Num>, <Num>1,6%</Num>, 'còn rất thừa'],
        ['Ứng dụng · CPU', <Num>2.000</Num>, <Num>40%</Num>, 'CPU dư, chưa nói gì'],
        ['Ứng dụng · luồng', <Num>4 × 500</Num>, <Num>cao</Num>, 'nạn nhân của tầng sau'],
        ['Database', <Num>1.200</Num>, <Num>67%</Num>, 'còn dư'],
        ['Cổng thanh toán', <Num>800</Num>, <Num>100%</Num>, 'nút cổ chai'],
      ]}
    />
  </Page_>
);

const P13: Page = () => (
  <Page_ eyebrow="Mức sử dụng" glow="bl" title={<>Chữ của đồng hồ <Em>co theo kích thước</Em></>}>
    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
      <Meter value={40} threshold={70} label="ngày thường" size={440} />
      <Meter value={86} threshold={70} label="đỉnh, 7 máy" size={560} />
      <Meter value={100} threshold={70} label="sau khi mất một máy" size={440} />
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ khối giao diện dùng lại */

const P14: Page = () => (
  <Page_ fill eyebrow="Hàng icon" glow="tr" title={<>Ba cách ngây thơ, <Em>mỗi cách hỏng một kiểu</Em></>}>
    <Stack>
    <Row icon="server" tone="bad" title={<>Thêm server cho tầng <Em>nghi nhất</Em></>} body="Đoán sai thì tiền mất, hệ thống vẫn thế." delay={150} />
    <Row icon="gear" tone="warn" title={<>Tối ưu <Em>mọi thứ</Em> một chút</>} body="Tốn công khắp nơi, tầng thật sự chặn vẫn nguyên." delay={320} />
    <Row icon="plus" tone="accent" title={<>Thêm <Em>tới khi hết lỗi</Em></>} body="Mỗi server thêm đóng góp ít hơn server trước." delay={490} />
    </Stack>
  </Page_>
);

const P15: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="tl" title={<>Ba điều nghe có lý nhưng <Em>sai</Em></>}>
    <Stack est={120}>
    <Myth myth="Thêm server luôn làm nhanh hơn" why="vì thêm máy thường hết lỗi quá tải" truth="Chỉ tăng sức chứa; một request không nhanh hơn" delay={150} />
    <Myth myth="CPU thấp nghĩa là tầng đó rảnh" why="vì CPU là số dễ thấy nhất" truth="Luồng có thể đang đứng chờ tầng sau" delay={330} />
    <Myth myth="Có auto scaling là chịu mọi cú sốc" why="vì cái tên 'auto'" truth="Luôn có khoảng trống bằng trễ đo cộng trễ khởi động" delay={510} />
    </Stack>
  </Page_>
);

const P16: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="br" title={<>Cùng nội dung, <Em>bố cục thẻ</Em> cho lưới 2×2</>}>
    <Grid cols={2}>
      <Myth variant="card" myth="Sticky session là cách rẻ nhất" truth="Server chết thì cả nhóm bị ghim mất phiên." delay={150} />
      <Myth variant="card" myth="Stateless là không có trạng thái" truth="Trạng thái được chuyển chỗ, không biến mất." delay={300} />
      <Myth variant="card" myth="Hàng đợi làm hệ thống nhanh hơn" truth="Nó dời chỗ chờ; tổng việc không đổi." delay={450} />
      <Myth variant="card" myth="Shard là cách đầu tiên nên thử" truth="Thử thứ rẻ trước: index, gộp ghi, hàng đợi." delay={600} />
    </Grid>
  </Page_>
);

const P17: Page = () => (
  <Page_ fill eyebrow="Bậc thang" glow="bl" title={<>Thứ bậc tối ưu: <Em>rẻ trước</Em>, đắt sau</>}>
    <Ladder
      steps={[
        { title: 'Bớt việc', note: 'gộp truy vấn, bỏ việc thừa', icon: 'minus', tone: 'ok' },
        { title: 'Dùng lại', note: 'cache, tái dùng kết quả', icon: 'cache', tone: 'accent' },
        { title: 'Làm rẻ hơn', note: 'index, batch, thuật toán', icon: 'bolt', tone: 'warn' },
        { title: 'Thêm sức', note: 'máy to hơn, replica, shard', icon: 'plus', tone: 'bad' },
      ]}
      w={380}
    />
  </Page_>
);

const P18: Page = () => (
  <Page_ fill eyebrow="Thanh xếp chồng" glow="c" title={<>Mỗi node <Em>làm lại mọi lần ghi</Em>, phần còn lại mới để đọc</>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 100, width: '100%' }}>
      <div>
        <Label style={{ color: 'var(--k-text)', marginBottom: 30 }}>W = 1.500 ghi/s</Label>
        <StackedBars
          max={10000}
          rows={[
            { label: 'Primary', segments: [{ value: 1500, tone: 'warn' }, { value: 8500, tone: 'accent' }], text: 'đọc 8.500', textTone: 'accent' },
            { label: 'Replica 1', segments: [{ value: 1500, tone: 'warn' }, { value: 8500, tone: 'accent' }], text: 'đọc 8.500', textTone: 'accent' },
            { label: 'Replica 2', segments: [{ value: 1500, tone: 'warn' }, { value: 8500, tone: 'accent' }], text: 'đọc 8.500', textTone: 'accent' },
          ]}
        />
      </div>
      <div>
        <Label style={{ color: 'var(--k-text)', marginBottom: 30 }}>W = 9.000 ghi/s</Label>
        <StackedBars
          delay={300}
          max={10000}
          rows={[
            { label: 'Primary', segments: [{ value: 9000, tone: 'warn' }, { value: 1000, tone: 'bad' }], text: 'đọc 1.000', textTone: 'bad' },
            { label: 'Replica 1', segments: [{ value: 9000, tone: 'warn' }, { value: 1000, tone: 'bad' }], text: 'đọc 1.000', textTone: 'bad' },
            { label: 'Replica 2', segments: [{ value: 9000, tone: 'warn' }, { value: 1000, tone: 'bad' }], text: 'đọc 1.000', textTone: 'bad' },
          ]}
        />
      </div>
    </div>
  </Page_>
);

const P19: Page = () => (
  <Page_ fill eyebrow="Ba loại công cụ" glow="tr" title={<>Mỗi loại giải <Em>một phần</Em> khác nhau</>}>
    <Grid cols={3}>
      <ToolCard letter="A" tone="ok" title="Tối ưu, máy to hơn" solves="Đọc và ghi, ở mức một máy" notSolves="Trần phần cứng, điểm lỗi đơn" price="chi phí máy" delay={150} />
      <ToolCard letter="B" tone="accent" title="Thêm replica" solves="Đọc" notSolves="Ghi, dung lượng dữ liệu" price="máy thêm, replication lag" delay={300} />
      <ToolCard letter="C" tone="warn" title="Shard" solves="Ghi và dung lượng dữ liệu" notSolves="Truy vấn xuyên shard rẻ" price="phức tạp, hot shard, key khó đổi" delay={450} />
    </Grid>
  </Page_>
);

const P20: Page = () => (
  <Page_ eyebrow="Thông báo, mệnh đề, trích dẫn" glow="tl" title={<>Tình huống mở đầu thường là <Em>một thông báo</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Toast icon="alert" tone="bad" title="Bạn chưa đăng nhập" sub="vừa đăng nhập xong, bấm giỏ hàng" delay={150} />
        <Toast icon="check" tone="ok" title="Đơn #901 đã nhận" sub="đang xử lý, báo lại sau" delay={380} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Fact tag="Sự thật" tone="ok" delay={300}>Scale out tăng sức chứa, không tăng tốc một request.</Fact>
        <Fact tag="Cái giá" tone="warn" delay={520}>Dự phòng cỡ lớn chỉ đắt khi số máy ít.</Fact>
      </div>
    </div>
    <div style={{ marginTop: 64 }}>
      <Quote cite="Gunther · Universal Scalability Law" delay={700} size={52}>
        Thông lượng có thể giảm khi thêm tài nguyên.
      </Quote>
    </div>
  </Page_>
);

const P21: Page = () => (
  <Page_ eyebrow="Dự phòng" glow="bl" title={<>Một máy hỏng: <Em>bao nhiêu</Em> sức chứa còn lại?</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 1fr', alignItems: 'center', gap: 20 }}>
      <div>
        <Label style={{ marginBottom: 26 }}>7 máy nhỏ</Label>
        <ServerRow n={7} down={3} delay={200} />
        <Text style={{ marginTop: 26, fontSize: 34 }}>mất 14%</Text>
      </div>
      <Divider vertical length={220} />
      <div>
        <Label style={{ marginBottom: 26 }}>2 máy lớn</Label>
        <ServerRow n={2} down={1} size={150} delay={400} />
        <Text style={{ marginTop: 26, fontSize: 34 }}>mất 50%</Text>
      </div>
    </div>
    <div style={{ marginTop: 70 }}>
      <Divider tone="ok" />
    </div>
    <Reveal delay={800} style={{ marginTop: 40 }}>
      <Lede>Đường kẻ có điểm sáng ở giữa dùng để ngăn phần hoặc ngăn cột.</Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ cảnh vẽ tay */

const PS_big: Page = () => (
  <Page_ fill eyebrow="Scale up hay scale out" glow="bl" title={<>Một máy <Em>khổng lồ</Em>, hay nhiều máy nhỏ giống nhau?</>} titleSize="sm">
    <FitScene name="bigVsMany" />
  </Page_>
);

const PS_phone: Page = () => (
  <Page_ eyebrow="Tình huống" glow="tr" title={<>12:00, thông báo khuyến mãi làm tải <Em>nhảy vọt</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 100, alignItems: 'center' }}>
      <ScenePhone width={560} />
      <div>
        <Stat value={600} unit="đơn/s" label="trong 60 giây" tone="warn" delay={600} />
        <Reveal delay={1200} style={{ marginTop: 56 }}>
          <Lede>Đỉnh ngắn hơn thời gian khởi động một server mới.</Lede>
        </Reveal>
      </div>
    </div>
  </Page_>
);

const PS_funnel: Page = () => (
  <Page_ fill eyebrow="Nút cổ chai" glow="c" title={<>Thông lượng bằng chỗ <Em>hẹp nhất</Em> trên đường đi</>}>
    <FitScene name="funnel" />
  </Page_>
);

const PS_kitchen: Page = () => (
  <Page_ fill eyebrow="Hàng đợi" glow="br" title={<>Phiếu order chất đống, bếp làm theo <Em>nhịp của bếp</Em></>}>
    <FitScene name="kitchen" />
  </Page_>
);

const PS_queue: Page = () => (
  <Page_ fill eyebrow="Hàng đợi" glow="tl" title={<>Người đến <Em>nhanh hơn</Em> quầy phục vụ thì hàng dài ra</>}>
    <FitScene name="queue" />
  </Page_>
);

const PS_shelves: Page = () => (
  <Page_ eyebrow="Dữ liệu" glow="tr" title={<>Mỗi ngăn giữ <Em>một phần</Em> dữ liệu</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 880px', gap: 80, alignItems: 'center' }}>
      <div>
        <Lede>Chia theo khoá, mỗi ngăn tự gánh phần ghi của mình.</Lede>
        <Reveal delay={900} style={{ marginTop: 40, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <Chip tone="accent">4 shard</Chip>
          <Chip tone="warn">hot shard</Chip>
          <Chip raw tone="accent">σ = 5%, κ = 0,0005</Chip>
        </Reveal>
      </div>
      <SceneShelves width={880} />
    </div>
  </Page_>
);

const PS_hourglass: Page = () => (
  <Page_ eyebrow="Thời gian chờ" glow="bl" title={<>Cú sốc ngắn hơn <Em>thời gian khởi động</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '620px 1fr', gap: 110, alignItems: 'center' }}>
      <SceneHourglass width={520} />
      <div>
        <Stat value={2} unit="phút" label="để một server mới sẵn sàng" tone="accent" delay={500} />
        <Reveal delay={1100} style={{ marginTop: 52 }}>
          <Lede>Auto scaling luôn chậm hơn một cú sốc đủ nhanh.</Lede>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ checkpoint, chốt, ghi công */


/* ------------------------------------------------------------------ hình theo thời gian, cột, tuần tự (vòng 3) */

const PT1: Page = () => (
  <Page_ fill eyebrow="Timeline · cột theo thời gian" glow="tr" title={<>Sóng thử lại <Em>thưa dần</Em>, không tan</>}>
    <Timeline
      tmax={36}
      ticks={[1, 3, 7, 15, 20, 31]}
      tfmt={(t) => `${t} s`}
      marks={[{ t: 20, label: 'server dậy' }]}
      lanes={[
        {
          max: 11000,
          yticks: [0, 5000, 10000],
          spans: [{ from: 0, to: 20, label: 'server ngừng', tone: 'bad' }],
          bars: [
            { t: 1, value: 10000, tone: 'dim' },
            { t: 3, value: 10000, tone: 'dim' },
            { t: 7, value: 10000, tone: 'dim' },
            { t: 15, value: 10000, tone: 'dim' },
            { t: 31, value: 10000, tone: 'bad', label: '10.000' },
          ],
          levels: [{ value: 1000, from: 20, label: 'sức chứa', tone: 'warn' }],
        },
      ]}
    />
  </Page_>
);

const PT2: Page = () => (
  <Page_ fill eyebrow="Timeline · đoạn, ngoặc, chấm" glow="c" title={<>Hai cửa sổ đúng luật, <Em>ranh giới</Em> lọt gấp đôi</>}>
    <Timeline
      tmax={120}
      ticks={[0, 30, 60, 90, 120]}
      tfmt={(t) => ['12:00:00', '12:00:30', '12:01:00', '12:01:30', '12:02:00'][t / 30]}
      brackets={[{ from: 57, to: 63, label: '200 request < 2 s', tone: 'bad' }]}
      lanes={[
        { max: 100, bars: [{ t: 57, value: 100, tone: 'warn', w: 40, label: '+100' }, { t: 63, value: 100, tone: 'warn', w: 40, label: '+100' }], axis: false },
        { h: 90, spans: [{ from: 0, to: 60, label: 'cửa sổ 1 · 100' }, { from: 60, to: 120, label: 'cửa sổ 2 · 100' }], axis: false },
        { title: 'chấm: từng request', h: 80, tone: 'ok', dots: [8, 20, 33, 41, 52, 58, 59, 61, 62, 75, 96, 110].map((t, i) => ({ t, tone: i === 5 || i === 7 ? 'bad' : 'ok', stack: i % 2 })) },
      ]}
    />
  </Page_>
);

const PT3: Page = () => (
  <Page_ fill eyebrow="Columns · cột dọc" glow="bl" title={<>Chờ <Em>gấp đôi</Em> mỗi lần, tới trần</>}>
    <Columns
      max={13.5}
      unit="s"
      marks={[{ value: 10, label: 'CAP = 10 s' }]}
      items={[...[0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4].map((v, i) => ({ value: v, label: `LẦN ${i + 1}`, sub: `#${i + 1}` })), { value: 10, label: 'LẦN 8', sub: '#8', tone: 'warn', over: 12.8 }]}
    />
  </Page_>
);

const PT4: Page = () => (
  <Page_ fill eyebrow="Sequence · sơ đồ tuần tự" glow="tl" title={<>Đọc rồi ghi: <Em>hai bên cùng thấy 99</Em></>}>
    <Sequence
      actors={['Instance A', 'Store', 'Instance B']}
      msgs={[
        { from: 0, to: 1, text: 'GET count' },
        { from: 1, to: 0, text: '99', ret: true },
        { from: 2, to: 1, text: 'GET count' },
        { from: 1, to: 2, text: '99', ret: true },
        { from: 0, to: 1, text: 'SET 100', tone: 'warn' },
        { from: 2, to: 1, text: 'SET 100', tone: 'warn' },
      ]}
      note="2 request qua, bộ đếm chỉ +1"
    />
  </Page_>
);

const PT5: Page = () => (
  <Page_ fill eyebrow="StackedBars · số trong đoạn, vạch ngưỡng" glow="br" title={<>Bỏ theo ưu tiên: <Em>giữ đủ</Em> phần quan trọng</>}>
    <StackedBars
      max={1600}
      labelW={420}
      barH={84}
      gap={56}
      labelSize={36}
      showValues
      marks={[{ value: 1000, label: 'sức chứa 1.000' }]}
      rows={[
        { label: 'Nhu cầu', sub: 'tổng 1.500', segments: [{ value: 300, tone: 'ok' }, { value: 500, tone: 'accent' }, { value: 700, tone: 'dim' }], text: '1.500' },
        { label: 'Bỏ ngẫu nhiên', sub: '≈ 66,7% mỗi loại', segments: [{ value: 200, tone: 'ok' }, { value: 333, tone: 'accent' }, { value: 467, tone: 'dim' }], text: 'mất 100', textTone: 'bad' },
        { label: 'Bỏ theo ưu tiên', sub: 'mức thấp trước', segments: [{ value: 300, tone: 'ok' }, { value: 500, tone: 'accent' }, { value: 200, tone: 'dim' }], text: 'mất 0', textTone: 'ok' },
      ]}
    />
  </Page_>
);

const PT6: Page = () => (
  <Page_ fill eyebrow="Diagram · chọn cạnh vào/ra" glow="c" title={<>Vòng ba nút: <Em>mỗi mũi tên một cửa</Em></>}>
    <Diagram
      width={1500}
      height={560}
      nodes={[
        { id: 'a', x: 750, y: 90, w: 380, label: 'Server quá tải', sub: 'trả lỗi / timeout', icon: 'server', tone: 'bad' },
        { id: 'b', x: 1220, y: 450, w: 340, label: 'Client thử lại', icon: 'users', tone: 'warn' },
        { id: 'c', x: 280, y: 450, w: 340, label: 'Tải tăng thêm', icon: 'chart', tone: 'warn' },
      ]}
      edges={[
        { from: 'a', to: 'b', tone: 'bad', fromSide: 'r', toSide: 't' },
        { from: 'b', to: 'c', tone: 'warn', fromSide: 'l', toSide: 'r', delay: -1 },
        { from: 'c', to: 'a', tone: 'bad', fromSide: 't', toSide: 'l', delay: -2 },
      ]}
    />
  </Page_>
);

const PT7: Page = () => (
  <Page_ fill eyebrow="Scaled + LineChart bậc thang" glow="tl" title={<>Mức token: <Em>nạp đều</Em>, tới B thì dừng</>}>
    <Scaled w={1680} h={560}>
      <LineChart
        width={1680}
        height={560}
        xmax={14}
        ymax={5}
        xticks={[0, 2, 4, 6, 8, 10, 12, 14]}
        yticks={[0, 1, 2, 3, 4, 5]}
        xfmt={(v) => `${v} s`}
        xlabel="thời gian"
        series={[{ name: 'token', pts: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [14, 5]], step: true, label: 'token' }]}
      />
    </Scaled>
  </Page_>
);

const PC1: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Tính tay, rồi bấm <Em>→</Em></>}>
    <QA
      q="Tải đỉnh 4.200 req/s, máy nhỏ chịu 500 req/s, cần chịu được một máy hỏng. Cần bao nhiêu máy?"
      a={
        <>
          4.200 ÷ 500 = 8,4 → 9 máy, cộng 1 dự phòng = <b style={{ color: 'var(--k-ok)' }}>10 máy</b>.
        </>
      }
    />
  </Page_>
);

const PC2: Page = () => (
  <Page_ eyebrow="Checkpoint 2 · câu dài" glow="c" align="top" title={<>Chữ <Em>tự co</Em> theo độ dài</>}>
    <Checkpoint
      question="Đợt khuyến mãi mới: 900 đơn/giây trong 40 giây, sau đó về 50 đơn/giây. Có 4 worker, mỗi worker xử lý 100 đơn/giây. Hãy tính backlog đỉnh, thời gian chờ của đơn cuối trong đỉnh, và thời gian xả sau đỉnh."
      answer={
        <>
          Xử lý 4 × 100 = 400/s. Backlog đỉnh = (900 − 400) × 40 = <b>20.000 đơn</b>. Đơn cuối chờ 20.000 ÷ 400 = <b>50 giây</b>. Xả sau đỉnh: 20.000 ÷ (400 − 50) ≈ <b>57 giây</b>.
          Nếu quên trừ 50 đơn/giây đến thêm lúc xả, bạn sẽ ra 50 giây thay vì 57.
        </>
      }
    />
  </Page_>
);

const PP: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" title="Scale out tăng sức chứa, không tăng tốc một request" body="Thêm máy chữa chờ đợi khi quá tải." delay={200} />
    <Point n="02" title="Dự phòng tính bằng N+1, không bằng cảm giác" body="Chạy sát 100% sau khi mất máy là nguy hiểm." delay={420} />
    <Point n="03" title="Đo trước, sửa chỗ nghẽn thật" body="Sửa một nút cổ chai, nút kế tiếp lộ ra." delay={640} />
    <Credits
      items={[
        { title: 'servers-blue-leds.jpg', author: 'NOIRLab / T. Slovinský', license: 'CC BY 4.0' },
        { title: 'card-catalog.jpg', author: 'Carolina Prysyazhnyuk', license: 'CC BY-SA 2.0' },
      ]}
    />
  </Page_>
);

export const meta: SlideMeta = {
  title: 'Kit demo: Quiet technical editorial',
  createdAt: '2026-12-04T05:20:54.456Z',
};

/** Một họ chuyển trang tiết chế cho cả deck (fade-in đè lên trang cũ, nhích 8 px, 260 ms). */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  'Bìa: cảnh hành lang data center vẽ tay, LED nhấp nháy. Chân trang có mã mục HLD 3.1.1 và tên module.',
  'Trang mở chương dùng ảnh thật với tone="light" để ảnh dày chi tiết vẫn nhìn ra chủ thể; chữ được bảo vệ bằng gradient phía trái.',
  'Ba mức độ sáng của cùng một ảnh: light, mid (mặc định), deep (bản cũ).',
  'Ba con số vào lần lượt. Chốt: cao điểm gấp sáu lần sức một máy.',
  'Sơ đồ nằm trong vùng lấp khoảng trống: tự phóng cho vừa phần còn lại của trang.',
  'Nhãn cạnh có viền nền và tự dịch khỏi nút.',
  'Thanh ngang với nhãn tự đo; vạch ngưỡng không tràn.',
  'Đường Amdahl vẽ dần. Chỉ vào 8 server chỉ được 4,7 lần.',
  'Chấm trôi vào hàng đợi nhanh hơn chấm ra. Backlog dâng 300 đơn mỗi giây trong đỉnh.',
  'So sánh hai cách đặt session; hai thẻ cao bằng vùng có sẵn.',
  'Bảng giãn hàng cho vừa trang.',
  'Bảng gọn: cỡ chữ nhỏ cho nhiều hàng.',
  'Đồng hồ ba cỡ: chữ co theo kích thước.',
  'Ba hàng icon.',
  'Ba hiểu lầm kiểu hàng.',
  'Bốn hiểu lầm kiểu thẻ.',
  'Bậc thang đi lên.',
  'Thanh xếp chồng nhiều đoạn.',
  'Ba thẻ công cụ.',
  'Thông báo, mệnh đề, trích dẫn.',
  'Hàng server và đường kẻ.',
  'Một máy khổng lồ cạnh nhiều máy nhỏ.',
  'Điện thoại nhận thông báo khuyến mãi: tải nhảy vọt.',
  'Phễu: chấm chen chúc trước cổ hẹp.',
  'Quầy bếp với phiếu order xếp hàng.',
  'Hàng người xếp hàng thu nhỏ dần về quầy.',
  'Tủ hồ sơ nhiều ngăn; chip giữ nguyên chữ hoa/thường cho ký hiệu σ, κ.',
  'Đồng hồ cát: thời gian chờ chảy qua cổ hẹp.',
  'Timeline với cột theo thời gian, vùng nền, vạch dọc và đường ngưỡng chỉ từ một thời điểm.',
  'Timeline nhiều làn: cột, đoạn (cửa sổ), chấm; ngoặc phía trên.',
  'Columns: cột dọc, vạch cap, cột cuối bị cắt (khung đứt cho giá trị lẽ ra).',
  'Sequence: thông điệp hiện lần lượt từ trên xuống, hộp kết luận ở đáy.',
  'StackedBars ghi số trong đoạn, nhãn có dòng phụ, vạch ngưỡng xuyên hàng.',
  'Diagram với fromSide/toSide: vòng ba nút không còn hai mũi tên chung một điểm.',
  'Scaled phóng một khung soạn tay; LineChart bậc thang và tên trục x đặt giữa.',
  'Cho học viên tính trước khi bấm tiếp để hiện đáp án.',
  'Câu hỏi dài: cỡ chữ tự co.',
  'Ba ý chốt và ghi công ảnh nằm trong luồng, không đè nội dung.',
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P21,
  PS_big, PS_phone, PS_funnel, PS_kitchen, PS_queue, PS_shelves, PS_hourglass, PT1, PT2, PT3, PT4, PT5, PT6, PT7, PC1, PC2, PP,
] satisfies Page[];
