// lesson: hld/scale-and-performance/scalability/bottlenecks
// code: HLD 3.1.4
// source: content/10-hld/03-scale-and-performance/01-scalability/04-bottlenecks/content.md
// content-sha: 13e4695a8f0c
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
  Fit,
  FitScene,
  Grid,
  IconCard,
  Ladder,
  Lede,
  LineChart,
  Meter,
  Myth,
  Num,
  Point,
  QA,
  Reveal,
  Row,
  SceneQueue,
  ServerRow,
  Stack,
  Stat,
  Table,
  defineStage,
  kitCoverTransition,
  kitTransition,
} from '../../kit';
import canyon from '@assets/photos/canyon-narrows.jpg';
import underpass from '@assets/photos/single-lane-underpass.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const Page_ = defineStage({ code: 'HLD 3.1.4', module: 'Scalability' });

/* ------------------------------------------------------------------ thành phần riêng của trang */

/** Nhãn hai dòng cho thanh: tên bước + nút cổ chai của bước đó. */
const BarLabel = ({ a, b }: { a: string; b: string }) => (
  <div>
    <div>{a}</div>
    <div style={{ fontSize: 24, color: 'var(--k-muted)', fontFamily: 'var(--k-mono)', letterSpacing: '.04em', marginTop: 4 }}>{b}</div>
  </div>
);

/** Một dòng "nhãn … số" cho trang so sánh dự phòng. */
const Line = ({ a, b, tone }: { a: ReactNode; b: ReactNode; tone: 'ok' | 'bad' }) => (
  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 24, padding: '16px 0', borderBottom: '1px solid var(--k-line)', fontSize: 36, color: 'var(--k-soft)' }}>
    <span>{a}</span>
    <span className="k-num" style={{ color: `var(--k-${tone})`, fontSize: 38, whiteSpace: 'nowrap' }}>
      {b}
    </span>
  </div>
);

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="04"
    kicker="HLD 3.1.4"
    title={
      <>
        Tìm <Em>nút cổ chai</Em>
      </>
    }
    question="Làm sao biết nên thêm tài nguyên vào đâu thì hệ thống mới chịu được nhiều tải hơn, và vì sao thêm mãi vào cùng một chỗ thì cuối cùng gần như vô ích?"
    photo={canyon}
    alt="Hẻm núi thu hẹp"
    tone="mid"
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống" glow="tr" title={<>Gấp đôi số server, đơn hoàn tất <Em>vẫn 800</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 24 }}>
      <Stat value={1500} unit="đơn/s" label="muốn đặt ở đỉnh khuyến mãi" tone="accent" delay={200} labelW={440} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={800} unit="đơn/s" label="hoàn tất, dù đã gấp đôi server" tone="bad" delay={440} labelW={440} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 72 }}>
        <Stat value={20} unit="%" label="CPU của 8 server ứng dụng" delay={680} labelW={440} />
      </div>
    </div>
    <Reveal delay={1000} style={{ marginTop: 56 }}>
      <ServerRow n={8} size={84} />
    </Reveal>
    <Reveal delay={1200} style={{ marginTop: 48 }}>
      <Lede>
        Giả định minh hoạ. Hoá đơn gấp đôi, khách vẫn thấy lỗi, server thì rảnh. <b>Cái gì đang chặn?</b>
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · ba cách ngây thơ */

const P3: Page = () => (
  <Page_ eyebrow="Ba cách ngây thơ" glow="tl" title={<>Mỗi cách hỏng <Em>một kiểu</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={150}>
          <Row icon="server" tone="bad" delay={200} title={<>Thêm server cho tầng <Em>nghi nhất</Em></>} body="Đoán sai thì tiền mất, hệ thống vẫn thế. Chính là chuyện vừa xảy ra." />
          <Row icon="gear" tone="warn" delay={420} title={<>Tối ưu <Em>mọi thứ</Em> một chút</>} body="Tốn công khắp nơi, tầng thật sự chặn vẫn nguyên." />
          <Row icon="plus" tone="accent" delay={640} title={<>Thêm <Em>tới khi hết lỗi</Em></>} body="Mỗi server thêm đóng góp ít hơn server trước; có hệ thống còn chậm đi." />
        </Stack>
      </div>
    </Fit>
    <Reveal delay={1000}>
      <Lede style={{ fontSize: 40 }}>
        Câu hỏi thật: <b>tầng nào đang giới hạn cả hệ thống</b>, và thêm vào đó đáng đến đâu?
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · trực giác */

const P4: Page = () => (
  <Page_ eyebrow="Trực giác" glow="bl" title={<>Bốn đầu bếp, <Em>một máy quẹt thẻ</Em></>}>
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 56, alignItems: 'center', marginTop: 8 }}>
        <Reveal delay={150} from="none">
          <SceneQueue width={1000} />
        </Reveal>
        <div>
          <Reveal delay={600}>
            <Lede style={{ fontSize: 40 }}>Khách ra về nhanh bằng <b>máy quẹt thẻ</b>, không phải bằng bếp. Gấp đôi đầu bếp, hàng chờ vẫn dài như cũ.</Lede>
          </Reveal>
          <Beat>
            <Lede style={{ fontSize: 38, color: 'var(--k-warn)', marginTop: 36 }}>
              Chỗ phép ví dụ sai: quán có một đường đi cố định; hệ thống thật thì nút cổ chai <b style={{ color: 'var(--k-warn)' }}>dời chỗ</b> theo loại tải, nên phải đo lại.
            </Lede>
          </Beat>
        </div>
      </div>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · khái niệm */

const P5: Page = () => (
  <Page_ eyebrow="Khái niệm" glow="c" title={<>Throughput bằng <Em>tầng chật nhất</Em></>}>
    <Fit>
      <FitScene name="funnel" />
    </Fit>
    <Reveal delay={900} style={{ display: 'flex', justifyContent: 'center', gap: 22, marginTop: 8 }}>
      <Chip tone="accent" raw>throughput = min(sức chứa các tầng)</Chip>
      <Chip tone="warn" raw>thêm ở tầng khác: không đổi</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · chuỗi bốn tầng + mức sử dụng */

const P6: Page = () => (
  <Page_ eyebrow="Hình" glow="c" title={<>Cả chuỗi chỉ nhanh bằng <Em>cổng thanh toán</Em></>}>
    <Beats>
      <Fit>
        <Diagram
          width={1680}
          height={340}
          nodes={[
            { id: 'k', x: 120, y: 170, label: 'Khách hàng', sub: '1.500 đơn/s', icon: 'users', size: 'md', w: 220, h: 170 },
            { id: 'lb', x: 470, y: 170, label: 'Load balancer', sub: '50.000 đơn/s', icon: 'balancer', size: 'md', w: 250, h: 170 },
            { id: 'app', x: 820, y: 170, label: 'Ứng dụng', sub: '4 × 500 = 2.000', icon: 'server', size: 'md', w: 250, h: 170 },
            { id: 'db', x: 1170, y: 170, label: 'Database', sub: '1.200 đơn/s', icon: 'database', size: 'md', w: 250, h: 170 },
            { id: 'pay', x: 1515, y: 170, label: 'Cổng thanh toán', sub: '800 đơn/s', icon: 'lock', tone: 'bad', size: 'md', w: 270, h: 170, breathe: true },
          ]}
          edges={[
            { from: 'k', to: 'lb', dur: 2.2 },
            { from: 'lb', to: 'app', dur: 2.6 },
            { from: 'app', to: 'db', dur: 3.2 },
            { from: 'db', to: 'pay', tone: 'bad', label: '800', dur: 4.6 },
          ]}
        />
      </Fit>
      <Beat>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'end', height: 250, marginTop: 4 }}>
          <Meter value={1.6} decimals={1} unit="%" threshold={70} tone="ok" label="Load balancer" size={330} />
          <Meter value={40} unit="%" threshold={70} tone="ok" label="Ứng dụng" size={330} />
          <Meter value={67} unit="%" threshold={70} tone="warn" label="Database" size={330} />
          <Meter value={100} unit="%" threshold={70} tone="bad" label="Cổng thanh toán" size={330} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 22, marginTop: 14 }}>
          <Chip tone="bad" raw>~700 đơn/s chờ hoặc bị từ chối</Chip>
          <Chip tone="ok" raw>nhân đôi ứng dụng: 40% → 20%, throughput vẫn 800</Chip>
        </div>
      </Beat>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · checkpoint 1 */

const P7: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Tính tay, rồi bấm <Em>→</Em></>}>
    <QA
      q="Giữ chuỗi 50.000 / 2.000 / 1.200 / 800 đơn/s. Lần này nhân đôi database lên 2.400. Throughput và mức sử dụng của database là bao nhiêu?"
      a={
        <>
          min(50.000; 2.000; 2.400; 800) = <b style={{ color: 'var(--k-ok)' }}>800 đơn/s</b>; database còn 800 ÷ 2.400 ≈ <b>33%</b>. Thêm sức chứa ở tầng không phải min thì throughput đứng nguyên.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8 · USE */

const P8: Page = () => (
  <Page_ eyebrow="Cách tìm: phương pháp USE" glow="tl" title={<>CPU 40% mà luồng đầy: đó là <Em>nạn nhân</Em></>} titleSize="sm">
    <Fit>
      <Table
        head={['Tầng', 'Mức sử dụng', 'Hàng chờ', 'Lỗi', 'Kết luận']}
        widths={['25%', '17%', '24%', '10%', '24%']}
        hi={4}
        rows={[
          ['Load balancer', <Num>1,6%</Num>, 'không', <Num>0</Num>, 'còn rất thừa'],
          ['Ứng dụng · CPU', <Num>40%</Num>, 'không', <Num>0</Num>, 'CPU dư'],
          ['Ứng dụng · luồng', <Num tone="warn">cao</Num>, 'luồng đứng chờ', 'timeout', 'nạn nhân'],
          ['Database', <Num>67%</Num>, 'không', <Num>0</Num>, 'còn dư'],
          ['Cổng thanh toán', <Num tone="bad">100%</Num>, 'có: ~700 đơn/s', 'có', <b style={{ color: 'var(--k-bad)' }}>nút cổ chai</b>],
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', justifyContent: 'center' }}>
      <Chip tone="warn" raw>nguồn thường là tầng bão hoà sâu nhất (heuristic của khoá học)</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · vòng lặp */

const P9: Page = () => (
  <Page_ eyebrow="Quy trình" glow="br" title={<>Đo, tìm, sửa chỗ rẻ nhất, rồi <Em>đo lại</Em></>}>
    <Fit>
      <Diagram
        width={1680}
        height={520}
        nodes={[
          { id: 'a', x: 230, y: 110, label: 'Đo', sub: 'USE mọi tài nguyên', icon: 'gauge', size: 'md', w: 330, h: 160 },
          { id: 'b', x: 710, y: 110, label: 'Tìm tầng chật nhất', icon: 'alert', tone: 'warn', size: 'md', w: 340, h: 160 },
          { id: 'c', x: 1190, y: 110, label: 'Sửa chỗ rẻ nhất', icon: 'gear', size: 'md', w: 320, h: 160 },
          { id: 'hr', x: 520, y: 420, label: 'Headroom tối đa 70%', sub: '1.500 ÷ 0,7 ≈ 2.143 đơn/s', icon: 'gauge', tone: 'warn', size: 'md', w: 560, h: 170 },
          { id: 'd', x: 1190, y: 420, label: 'Đo lại', icon: 'chart', size: 'md', w: 260, h: 160 },
          { id: 'e', x: 1530, y: 420, label: 'Dừng', sub: 'đủ + có headroom', icon: 'check', tone: 'ok', size: 'md', w: 270, h: 160 },
        ]}
        edges={[
          { from: 'a', to: 'b', dur: 2.4 },
          { from: 'b', to: 'c', dur: 2.8 },
          { from: 'c', to: 'd', dur: 2.6 },
          { from: 'hr', to: 'd', tone: 'warn', dashed: true, plain: true, pulse: false, label: 'mục tiêu' },
          { from: 'd', to: 'b', tone: 'warn', dashed: true, label: 'chưa đủ', dur: 3.6, pulse: false },
          { from: 'd', to: 'e', tone: 'ok', dur: 3 },
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · mở chương (ảnh thật) */

const P10: Page = () => (
  <Page_.Opener
    photo={underpass}
    alt="Gầm cầu một làn có đèn đỏ"
    label="Ví dụ chạy tay"
    tone="mid"
    textSide="bottom"
    title={<>Sửa từng <Em>nút cổ chai</Em></>}
  />
);
P10.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 11 · bớt việc thừa (N+1) */

const P11: Page = () => (
  <Page_ eyebrow="Bớt việc thừa" glow="tr" title={<>Gộp truy vấn: <Em>6</Em> thành <Em>3</Em> mỗi đơn</>}>
    <Fit>
      <Compare
        left={{
          label: 'Trước: N+1 query',
          tone: 'bad',
          children: (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <Chip tone="plain" raw>ghi đơn</Chip>
                <Chip tone="plain" raw>đọc đơn</Chip>
                <Chip tone="warn" raw>món 1</Chip>
                <Chip tone="warn" raw>món 2</Chip>
                <Chip tone="warn" raw>món 3</Chip>
                <Chip tone="warn" raw>món 4</Chip>
              </div>
              <div className="k-serif" style={{ fontSize: 88, lineHeight: 1.1, marginTop: 64 }}>
                7.200 ÷ 6 = <span style={{ color: 'var(--k-bad)' }}>1.200</span>
                <span style={{ fontSize: 30, color: 'var(--k-muted)', marginLeft: 10 }}>đơn/s</span>
              </div>
            </div>
          ),
        }}
        right={{
          label: 'Sau: lấy cả 4 món một lần',
          tone: 'ok',
          children: (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <Chip tone="plain" raw>ghi đơn</Chip>
                <Chip tone="plain" raw>đọc đơn</Chip>
                <Chip tone="ok" raw>lấy cả 4 món</Chip>
              </div>
              <div className="k-serif" style={{ fontSize: 88, lineHeight: 1.1, marginTop: 64 }}>
                7.200 ÷ 3 = <span style={{ color: 'var(--k-ok)' }}>2.400</span>
                <span style={{ fontSize: 30, color: 'var(--k-muted)', marginLeft: 10 }}>đơn/s</span>
              </div>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={900} style={{ marginTop: 20 }}>
      <Lede style={{ fontSize: 34 }}>7.200 truy vấn/s: phần database dành cho luồng đặt đơn (giả định).</Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · nút cổ chai dời chỗ */

const P12: Page = () => (
  <Page_ fill eyebrow="Ví dụ chạy tay" glow="bl" title={<>Nút cổ chai <Em>dời chỗ</Em> sau mỗi lần sửa</>}>
    <Bars
      labelW="auto"
      max={2800}
      unit="đơn/s"
      marks={[
        { value: 1500, label: 'nhu cầu 1.500', tone: 'warn' },
        { value: 2143, label: 'headroom 2.143', tone: 'ok', side: 'bottom' },
      ]}
      items={[
        { label: <BarLabel a="0 · ban đầu" b="nút: cổng thanh toán" />, value: 800, tone: 'bad' },
        { label: <BarLabel a="(sai) nhân đôi ứng dụng 4→8" b="nút: vẫn cổng thanh toán" />, value: 800, tone: 'dim' },
        { label: <BarLabel a="1 · nâng hạn mức TT lên 1.600" b="nút: database" />, value: 1200, tone: 'warn' },
        { label: <BarLabel a="2 · sửa N+1 (6→3 truy vấn/đơn)" b="nút: cổng thanh toán" />, value: 1600, tone: 'warn' },
        { label: <BarLabel a="3 · nâng hạn mức TT lên 2.400" b="nút: ứng dụng" />, value: 2000, tone: 'accent' },
        { label: <BarLabel a="4 · ứng dụng 4→6 server" b="nút: database = cổng TT" />, value: 2400, tone: 'ok' },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 13 · vì sao 6 server */

const P13: Page = () => (
  <Page_ eyebrow="Dự phòng N+1" glow="br" title={<>Vì sao <Em>6 server</Em>, không phải 5?</>}>
    <Fit>
      <Compare
        left={{
          label: '5 server',
          tone: 'bad',
          children: (
            <div>
              <ServerRow n={5} down={4} />
              <div style={{ marginTop: 40 }}>
                <Line a="Lành lặn: 5 × 500" b="2.500 ≥ 2.143" tone="ok" />
                <Line a="Mất một: 4 × 500" b="2.000 < 2.143" tone="bad" />
              </div>
            </div>
          ),
        }}
        right={{
          label: '6 server',
          tone: 'ok',
          children: (
            <div>
              <ServerRow n={6} down={5} />
              <div style={{ marginTop: 40 }}>
                <Line a="Lành lặn: 6 × 500" b="3.000" tone="ok" />
                <Line a="Mất một: 5 × 500" b="2.500 ≥ 2.143" tone="ok" />
              </div>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={900} style={{ marginTop: 20 }}>
      <Lede style={{ fontSize: 36 }}>
        Headroom 70% và dự phòng N+1 là <b>hai lớp</b> bảo vệ cùng một việc. Hướng ban đầu thêm tới 8 server; ở đây chỉ thêm <b>2</b>.
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 14 · checkpoint 2 */

const P14: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Nhu cầu mới: <Em>2.000</Em> đơn/s</>}>
    <QA
      q="Sau bước 4 (ứng dụng 3.000; database 2.400; cổng 2.400), nhu cầu đỉnh 2.000 đơn/s, vẫn chạy tối đa 70%. Sức chứa cần có? Đã đủ chưa, sửa tầng nào? Có thêm server ứng dụng không?"
      a={
        <>
          Cần 2.000 ÷ 0,7 ≈ <b style={{ color: 'var(--k-ok)' }}>2.857</b>. Hiện 2.400 &lt; 2.857: <b>chưa đủ</b>, phải nâng <b>cả</b> database và cổng thanh toán (hoà nhau ở 2.400). <b>Không</b> thêm server ứng dụng: nó đã 3.000.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 15 · thứ bậc */

const P15: Page = () => (
  <Page_ eyebrow="Thứ bậc tối ưu tài nguyên" glow="tl" title={<>Rẻ và bền trước: <Em>bớt việc</Em> rồi mới thêm sức</>} titleSize="sm">
    <Fit>
      <Ladder
        label="Bậc"
        w={400}
        steps={[
          { title: 'Bớt việc', note: 'gộp 4 truy vấn thành 1; gộp ghi nhỏ thành lô', icon: 'minus', tone: 'ok' },
          { title: 'Dùng lại', note: 'cache thực đơn, giá món', icon: 'cache', tone: 'accent' },
          { title: 'Làm rẻ hơn', note: 'thêm index cho truy vấn tìm đơn', icon: 'bolt', tone: 'warn' },
          { title: 'Thêm sức hoặc đệm', note: 'replica, nâng cấu hình, shard; hàng đợi cho đỉnh ngắn', icon: 'expand', tone: 'bad' },
        ]}
      />
    </Fit>
    <Reveal delay={1100} style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
      <Chip tone="accent" raw>rẻ, bền, lợi cho mọi tầng → đắt, tiền lặp lại, có trần</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 16 · checkpoint 3 */

const P16: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Trang 3 giây: <Em>làm gì trước?</Em></>}>
    <QA
      q="Trang 40 quán tải 3 giây: 70% thời gian là 40 truy vấn nhỏ, CPU database 90%. Xếp thứ tự nên làm:"
      extra={
        <Reveal delay={500} style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 30 }}>
          <Chip tone="warn" raw>A · database gấp đôi</Chip>
          <Chip tone="warn" raw>B · thêm 10 replica đọc</Chip>
          <Chip tone="ok" raw>C · gộp 40 truy vấn thành 2</Chip>
          <Chip tone="accent" raw>D · cache kết quả trang</Chip>
        </Reveal>
      }
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>C trước</b> (bớt việc: rút ngắn cả chuỗi chờ). <b>D tiếp</b> nếu vẫn đọc nhiều và chấp nhận dữ liệu hơi cũ. <b>A, B cuối</b>, chỉ khi đo lại vẫn thiếu; trang chỉ đọc thì B hợp hơn khi tải còn lớn dần, A để cầm máu một lần.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 17 · phần tuần tự */

const P17: Page = () => (
  <Page_ fill eyebrow="Ngay cả đúng chỗ" glow="tr" title={<>Thêm server chỉ thêm <Em>người xếp hàng</Em> trước một cửa</>} titleSize="sm">
    <Diagram
      width={1680}
      height={520}
      nodes={[
        { id: 's1', x: 170, y: 70, label: 'Ứng dụng 1', icon: 'server', size: 'md', w: 280, h: 104 },
        { id: 's2', x: 170, y: 200, label: 'Ứng dụng 2', icon: 'server', size: 'md', w: 280, h: 104 },
        { id: 's3', x: 170, y: 330, label: 'Ứng dụng 3', icon: 'server', size: 'md', w: 280, h: 104 },
        { id: 's4', x: 170, y: 460, label: 'Ứng dụng … 64', icon: 'server', size: 'md', w: 280, h: 104 },
        { id: 'lock', x: 850, y: 265, label: 'Khoá một dòng', sub: 'tồn kho món khuyến mãi', icon: 'lock', tone: 'bad', size: 'lg', w: 420, breathe: true },
        { id: 'db', x: 1520, y: 265, label: 'Database', icon: 'database', size: 'md', w: 270 },
      ]}
      edges={[
        { from: 's1', to: 'lock', dur: 2.2, delay: 0 },
        { from: 's2', to: 'lock', dur: 2.2, delay: -0.5 },
        { from: 's3', to: 'lock', dur: 2.2, delay: -1 },
        { from: 's4', to: 'lock', dur: 2.2, delay: -1.5 },
        { from: 'lock', to: 'db', tone: 'bad', label: 'nối đuôi nhau', dur: 5.2 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 18 · Amdahl */

const amdahl = (n: number) => 1 / (0.1 + 0.9 / n);
const AM_PTS: [number, number][] = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64].map((n) => [n, amdahl(n)]);

const P18: Page = () => (
  <Page_ eyebrow="Amdahl" glow="tl" title={<>Server gấp 8, tốc độ chỉ gấp <Em>1,86 lần</Em></>} titleSize="sm">
    <LineChart
      width={1680}
      height={540}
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
        { x: 8, y: amdahl(8), label: '4,71×', tone: 'warn', dy: 46 },
        { x: 64, y: amdahl(64), label: '8,77×', tone: 'ok', dy: -26, dx: -30 },
      ]}
    />
    <Reveal delay={1500} style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 8 }}>
      <Chip tone="accent" raw>10% tuần tự</Chip>
      <Chip tone="warn" raw>trần 1 ÷ 0,10 = 10×</Chip>
      <Chip tone="ok" raw>8 → 64 server: 4,71× → 8,77×</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 19 · USL (đọc thêm) */

const usl = (n: number) => n / (1 + 0.05 * (n - 1) + 0.0005 * n * (n - 1));
const USL_PTS: [number, number][] = [1, 2, 4, 8, 12, 16, 24, 32, 44, 64, 96, 128].map((n) => [n, usl(n)]);

const P19: Page = () => (
  <Page_ eyebrow="Đọc thêm: USL" glow="br" title={<>Có chi phí phối hợp, quá <Em>đỉnh</Em> thì thêm server làm chậm đi</>} titleSize="sm">
    <LineChart
      width={1680}
      height={540}
      xmax={128}
      ymax={12}
      xticks={[1, 16, 32, 44, 64, 96, 128]}
      yticks={[0, 3, 6, 9, 12]}
      yfmt={(v) => `${v}×`}
      xlabel="số node"
      series={[{ name: 'usl', label: 'USL', pts: USL_PTS, tone: 'accent' }]}
      marks={[
        { x: 44, y: usl(44), label: 'đỉnh ~44 node: 10,74×', tone: 'ok', dy: -28 },
        { x: 128, y: usl(128), label: '8,27×', tone: 'bad', dy: 46, dx: -10 },
      ]}
    />
    <Reveal delay={1500} style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 8 }}>
      <Chip tone="accent" raw>σ = 5% · κ = 0,0005 (giả định minh hoạ)</Chip>
      <Chip tone="bad" raw>64 → 128 node: tiền gấp đôi, throughput thấp hơn</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 20 · checkpoint 4 */

const P20: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>20% công việc <Em>tuần tự</Em></>}>
    <QA
      q="(a) Tăng tốc tối đa là bao nhiêu? (b) Với 16 server thì mấy lần? (c) CFO hỏi “vì sao 16 server chưa được 16 lần?”: một câu trả lời?"
      a={
        <>
          (a) 1 ÷ 0,20 = <b style={{ color: 'var(--k-ok)' }}>5×</b>. (b) 1 ÷ (0,20 + 0,80 ÷ 16) = <b style={{ color: 'var(--k-ok)' }}>4×</b>, hiệu suất 25%. (c) “Một phần việc xếp hàng qua một chỗ nên không co lại; hãy làm phần đó nhỏ đi (khoá ngắn hơn, tách dòng nóng, hàng đợi phía trước), đừng chỉ thêm server. Shard không tách được một dòng nóng.”
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 21 · đánh đổi */

const Trade = ({ give, cost }: { give: ReactNode; cost: ReactNode }) => (
  <div style={{ display: 'grid', gap: 18 }}>
    <div>
      <span className="k-label" style={{ color: 'var(--k-ok)' }}>Đổi lại</span>
      <div style={{ marginTop: 6 }}>{give}</div>
    </div>
    <div>
      <span className="k-label" style={{ color: 'var(--k-warn)' }}>Giá phải trả</span>
      <div style={{ marginTop: 6 }}>{cost}</div>
    </div>
  </div>
);

const P21: Page = () => (
  <Page_ fill eyebrow="Đánh đổi" glow="tr" title={<>Làm đúng cũng có <Em>cái giá</Em></>}>
    <Grid cols={3}>
      <IconCard icon="gauge" tone="accent" delay={150} title="Đo và phân tích" body={<Trade give="rẻ hơn mua sai chỗ rồi trả hằng tháng" cost="tốn công; đừng đo khi chưa có triệu chứng" />} />
      <IconCard icon="shield" tone="ok" delay={300} title="Chừa headroom" body={<Trade give="sống qua đỉnh ngắn, server hỏng, dự báo lệch" cost="tốn tiền: bước 2 cổng TT chạy 94%, bước 4 chỉ 50–62,5%" />} />
      <IconCard icon="gear" tone="warn" delay={450} title="Tối ưu mã" body={<Trade give="đạt mục tiêu có headroom" cost="mã phức tạp hơn; dừng khi lần sửa sau đắt hơn giá trị nó mua" />} />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · hỏng thế nào */

const P22: Page = () => (
  <Page_ fill eyebrow="Hỏng thế nào" glow="bl" title={<>Việc tìm nút cổ chai cũng có thể <Em>sai</Em> bốn kiểu</>} titleSize="sm">
    <div style={{ width: '100%' }}>
      <Stack est={160}>
        <Row icon="clock" tone="warn" delay={200} titleSize={52} title={<>Trung bình dài <Em>che đỉnh ngắn</Em></>} body="CPU chạm 100% vài giây mà báo cáo 5 phút chỉ thấy dưới 80%. Xem số liệu theo giây và p99." />
        <Row icon="chip" tone="warn" delay={380} titleSize={52} title={<>Chỉ nhìn <Em>CPU</Em></>} body="USE cho mọi tài nguyên: connection pool, hạn mức dịch vụ ngoài, đĩa, khoá." />
        <Row icon="alert" tone="bad" delay={560} titleSize={52} title={<>Sửa nút cũ làm lộ <Em>tầng sau</Em></>} body="Mở van 800 → 1.200: database lên 100%; có retry còn có thể sập. Nâng từng bước, đo lại." />
        <Row icon="layers" tone="accent" delay={740} titleSize={52} title={<>Đo ở điều kiện <Em>không giống thật</Em></>} body="Load test một loại yêu cầu khác ngày khuyến mãi. Đo đúng tỉ lệ tải thật." />
      </Stack>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 23 · checkpoint 5 */

const P23: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>Báo cáo này sai <Em>ở đâu</Em>?</>}>
    <QA
      q="“Giờ cao điểm CPU trung bình 5 phút: database 55%, ứng dụng 30%; hệ thống chưa chạm giới hạn, timeout là do mạng.” Chỉ ra ít nhất hai chỗ sai và số liệu cần thêm."
      a={
        <>
          (1) Trung bình 5 phút che đỉnh ngắn. (2) Chỉ có CPU: thiếu hàng chờ, lỗi, connection pool, hạn mức dịch vụ ngoài; CPU ứng dụng thấp có thể là dấu hiệu <b>đang chờ</b>. (3) “Do mạng” chưa có bằng chứng. Cần: số liệu theo giây hoặc p99, hàng chờ và lỗi từng tầng, trace một yêu cầu timeout.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 24 · cách chọn */

const P24: Page = () => (
  <Page_ fill eyebrow="Cách chọn: đi theo thứ tự" glow="tl" title={<>Dừng ở dòng <Em>đầu tiên</Em> khớp</>}>
    <Table
      compact
      head={['#', 'Triệu chứng đo được', 'Nghi ngờ', 'Việc làm trước']}
      widths={['5%', '31%', '22%', '42%']}
      rows={[
        [<Num>1</Num>, 'Một tầng ≈ 100%, có hàng chờ hoặc lỗi', 'tầng đó là nút cổ chai', 'giảm tải bằng bậc rẻ nhất, rồi đo lại'],
        [<Num>2</Num>, 'CPU ứng dụng thấp, trễ cao, luồng chờ', 'tầng bị gọi', 'USE tầng bị gọi; đừng thêm server ứng dụng'],
        [<Num>3</Num>, 'Mọi tầng trên ~70%, tăng đều theo tải', 'thiếu sức chứa chung', 'thêm sức ở tầng chật nhất, giữ headroom'],
        [<Num>4</Num>, 'Thêm server mà speedup đứng hoặc giảm', 'phần tuần tự, phối hợp', 'làm chỗ xếp hàng nhỏ đi; shard không tách được dòng nóng'],
        [<Num>5</Num>, 'Không tầng nào bão hoà mà vẫn lỗi', 'đỉnh ngắn, lỗi logic', 'số liệu theo giây, p99, trace từng yêu cầu lỗi'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 25 · hiểu lầm */

const P25: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="br" title={<>Ba điều nghe <Em>có lý</Em> nhưng sai</>}>
    <div style={{ width: '100%' }}>
      <Stack est={170}>
        <Myth delay={200} myth="CPU rảnh nghĩa là còn dư sức" why="vì CPU dễ xem nhất" truth="server có thể rảnh vì đang chờ tầng khác" />
        <Myth delay={420} myth="Thêm server luôn làm nhanh hơn" why="vì bài trước dạy scale out" truth="chỉ tăng sức chứa của tầng đó, không làm một yêu cầu nhanh hơn" />
        <Myth delay={640} myth="Sửa xong nút cổ chai là xong" why="vì triệu chứng biến mất" truth="nút kế tiếp lộ ra và có thể quá tải thật: đo lại" />
      </Stack>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · tổng kết module */

const P26: Page = () => (
  <Page_ fill eyebrow="Tổng kết module" glow="c" title={<>Bốn bài là một bộ: <Em>ba công cụ</Em> và một cách quyết định</>} titleSize="sm">
    <Diagram
      width={1680}
      height={520}
      nodes={[
        { id: 'b1', x: 240, y: 80, label: 'Máy to hay nhiều máy', sub: 'N+1 · Scale Cube', icon: 'expand', size: 'md', w: 440, h: 130 },
        { id: 'b2', x: 240, y: 260, label: 'Thêm bớt server ứng dụng', sub: 'stateless · hàng đợi', icon: 'worker', size: 'md', w: 440, h: 130 },
        { id: 'b3', x: 240, y: 440, label: 'Replica và shard', sub: 'đọc · ghi', icon: 'database', size: 'md', w: 440, h: 130 },
        { id: 'b4', x: 870, y: 260, label: 'Quyết định ở đâu', sub: 'đo → sửa → đo lại', icon: 'gauge', tone: 'accent', size: 'lg', w: 400, breathe: true },
        { id: 'nx', x: 1430, y: 260, label: 'Module kế tiếp', sub: 'LB · Cache · Rate limit · DB', icon: 'layers', size: 'md', w: 460, h: 150 },
      ]}
      edges={[
        { from: 'b1', to: 'b4', dur: 3, delay: 0 },
        { from: 'b2', to: 'b4', dur: 3, delay: -1 },
        { from: 'b3', to: 'b4', dur: 3, delay: -2 },
        { from: 'b4', to: 'nx', tone: 'ok', dur: 3.4 },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 27 · điều cần nhớ + ghi công */

const P27: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" align="top" title={<>Ba điều <Em>mang về</Em></>}>
    <div>
      <Point n="01" delay={200} title="Throughput của chuỗi bằng tầng nhỏ nhất" body="Muốn biết tầng nào, đo mọi tài nguyên (mức sử dụng, hàng chờ, lỗi), không chỉ CPU." />
      <Point n="02" delay={420} title="Đo, tìm, sửa chỗ rẻ nhất, đo lại" body="Bớt việc, dùng lại, làm rẻ hơn, rồi mới thêm sức. Nút cổ chai dời chỗ; chừa headroom." />
      <Point n="03" delay={640} title="Thêm mãi cùng một chỗ có trần" body="Làm chỗ xếp hàng nhỏ đi thay vì thêm node; shard không tách được một dòng nóng." />
    </div>
    <Credits
      items={[
        { title: 'Guam Canyon, Russia', author: 'Vyacheslav Argenberg', license: 'CC BY 4.0' },
        { title: 'Spoorbrug Stoopweg, Rotterdam', author: 'AgainErick', license: 'CC BY-SA 4.0' },
      ]}
    />
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.1.4 · Tìm nút cổ chai: nên mở rộng ở đâu và khi nào thì dừng',
  createdAt: '2026-12-04T06:19:39.599Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Đây là bài cuối của module Scalability. Ba bài trước cho ta công cụ mở rộng; bài này trả lời câu khó hơn: dùng công cụ nào, ở tầng nào, và khi nào thì thêm nữa cũng vô ích. Đọc câu hỏi trên màn hình rồi vào một tình huống cụ thể.`,
  `Giả định ở đỉnh khuyến mãi có 1.500 đơn muốn đặt mỗi giây nhưng chỉ hoàn tất khoảng 800. Đội gấp đôi tầng ứng dụng từ 4 lên 8 server, hoá đơn gấp đôi, hôm sau vẫn 800. Lạ nhất: CPU của 8 server chỉ 20%. Dừng lại hỏi học viên: server rảnh, tiền đã chi, vậy cái gì đang chặn?`,
  `Ba cách ai cũng nghĩ tới đầu tiên. Một: thêm server cho tầng mình nghi nhất, chính là chuyện vừa xảy ra. Hai: tối ưu mọi thứ một chút, tốn công mà tầng thật sự chặn vẫn nguyên. Ba: thêm đến khi hết lỗi, nhưng mỗi server thêm đóng góp ít hơn, thậm chí có hệ thống còn chậm đi. Cả ba bỏ qua câu hỏi cuối trang.`,
  `Một quán ăn giờ trưa: bốn đầu bếp nấu rất nhanh, nhưng chỉ có một máy quẹt thẻ. Số khách ra về bằng tốc độ của máy quẹt thẻ, không phải của bếp; gấp đôi đầu bếp thì hàng trước quầy vẫn dài. Bấm tiếp để nói chỗ phép ví dụ sai: quán có một đường đi cố định, còn hệ thống thật thì nút cổ chai đổi chỗ theo loại tải và thời điểm, nên phải đo lại.`,
  `Khái niệm trung tâm: sức chứa cả hệ thống bằng sức chứa của tầng chật nhất. Hình phễu: dòng chảy dày trước cổ hẹp, thưa sau cổ hẹp. Hệ quả: thêm sức chứa cho tầng không phải nút cổ chai thì throughput không đổi.`,
  `Chuỗi bốn tầng với số giả định, quy về đơn mỗi giây: load balancer 50.000, ứng dụng 4 nhân 500 là 2.000, database 1.200, cổng thanh toán của đối tác 800. Hãy để học viên tự tìm ô nhỏ nhất, chú ý xung ánh sáng chậm dần và nút cuối đỏ. Bấm tiếp để hiện mức sử dụng: 1,6%, 40%, 67% và 100%, và hậu quả: khoảng 700 đơn mỗi giây phải chờ hoặc bị từ chối. Nhắc rằng nhân đôi tầng ứng dụng chỉ đưa nó từ 40% xuống 20%, throughput vẫn 800. Đây là một lát cắt riêng của luồng đặt đơn.`,
  `Cho học viên tự tính trước khi bấm đáp án. Nhân đôi database lên 2.400 thì throughput vẫn là min bằng 800, database chỉ còn 33% mức sử dụng. Nhấn mạnh quy tắc: thêm ở tầng nào không phải min thì throughput đứng nguyên, dù tầng đó nghe có vẻ quan trọng.`,
  `Ngoài đời không ai ghi sẵn sức chứa từng tầng, nên phải đo. Dùng phương pháp USE của Brendan Gregg: với mỗi tài nguyên hỏi ba câu, mức sử dụng, hàng chờ và lỗi. Chỉ vào hàng luồng và connection pool của ứng dụng: CPU chỉ 40% nhưng nhiều luồng đứng chờ, đó là nạn nhân. Cổng thanh toán vừa 100% vừa có hàng chờ và lỗi, đó là nguồn. Quy tắc thô của khoá học: nút cổ chai thường là tầng bão hoà nằm sâu nhất.`,
  `Tìm ra nút cổ chai mới là nửa việc. Sửa xong thì nút kế tiếp lộ ra, nên quy trình là một vòng lặp: đo, tìm, sửa chỗ rẻ nhất, đo lại; chưa đủ thì quay lại tìm. Đủ nghĩa là có headroom, ở đây giả định chạy tối đa 70%: với nhu cầu 1.500 thì sức chứa cần có là 1.500 chia 0,7, khoảng 2.143. Nhắc 70% là giả định minh hoạ.`,
  `Chuyển sang ví dụ chạy tay. Ảnh gầm cầu một làn có đèn đỏ là hình ảnh của nút cổ chai: cả hàng xe phía sau chỉ đi bằng tốc độ của chỗ hẹp đó.`,
  `Bước sửa rẻ nhất thường không phải mua máy mà là bớt việc thừa. Mỗi đơn đang gọi 6 truy vấn: ghi đơn, đọc lại đơn và 4 truy vấn lẻ cho 4 món, kiểu N+1 query. Gộp thành một thì còn 3 truy vấn mỗi đơn, sức chứa database tính theo đơn tăng từ 1.200 lên 2.400. Nhắc: 7.200 truy vấn mỗi giây là phần database dành cho luồng đặt đơn, và N+1 query khác với N+1 dự phòng ở bài 1.`,
  `Các thanh mọc theo từng bước. Ban đầu 800, nút là cổng thanh toán. Nhân đôi ứng dụng vẫn 800, tiền mất. Nâng hạn mức thanh toán lên 1.600 thì hệ thống lên 1.200 và nút dời sang database. Sửa N+1 lên 1.600, nút quay lại cổng thanh toán. Nâng hạn mức lên 2.400 thì 2.000, nút là ứng dụng. Tăng ứng dụng lên 6 server được 2.400, vượt cả mục tiêu 2.143. Chỉ vào hai vạch: nhu cầu 1.500 và headroom 2.143. Nút cổ chai đi: cổng, database, cổng, ứng dụng. Nếu chỉ nhìn tầng ứng dụng thì không bao giờ thấy hai tầng còn lại.`,
  `Vì sao 6 server mà không phải 5? Năm server cho 2.500, đã vượt 2.143 khi mọi thứ lành lặn, nhưng mất một server thì còn 2.000, dưới mục tiêu. Sáu server thì mất một vẫn còn 2.500. Đó là dự phòng N+1 của bài 1; headroom 70% và N+1 là hai lớp bảo vệ cùng một việc. So với hướng ban đầu gấp đôi lên 8 server, ta chỉ thêm 2 server.`,
  `Cho học viên làm: nhu cầu mới 2.000, vẫn muốn tối đa 70%. Sức chứa tối thiểu 2.000 chia 0,7 khoảng 2.857. Hệ thống hiện tại 2.400 nên chưa đủ, database và cổng thanh toán hoà nhau nên phải nâng cả hai. Không thêm server ứng dụng vì nó đã 3.000.`,
  `Thứ bậc sửa từ rẻ và bền nhất tới đắt nhất. Bớt việc: đừng làm việc thừa, như gộp truy vấn; lợi cho mọi tầng, không tốn tiền duy trì. Dùng lại: cache. Làm rẻ hơn: index. Thêm sức hoặc đệm: replica, nâng cấu hình, shard, hàng đợi; chắc ăn nhưng tiền lặp lại và có trần, đệm không phải sức chứa. Nhấn mạnh đây là thứ tự cân nhắc do khoá học tổng hợp, không phải luật: đang sự cố thì thêm sức trước để cầm máu rồi quay lại sửa gốc.`,
  `Cho học viên xếp thứ tự bốn việc. Đáp án: C trước vì bớt việc, 40 truy vấn thành 2, vừa rút ngắn chuỗi chờ của trang vừa làm hàng chờ ở database ngắn đi. D tiếp theo nếu vẫn đọc nhiều và chấp nhận dữ liệu hơi cũ. A và B cuối cùng, chỉ khi đo lại vẫn thiếu. Giữa hai việc đó, trang chỉ đọc thì replica hợp hơn khi tải còn lớn dần, nâng cấu hình hợp để cầm máu một lần.`,
  `Sang vấn đề thứ hai: ngay cả đúng chỗ, thêm mãi vẫn có trần. Đã làm đúng mọi thứ, cuối năm khuyến mãi lớn gấp nhiều lần, đội nghĩ lên 64 server là chịu 8 lần. Nhưng bước trừ tồn kho của một món khuyến mãi buộc mọi đơn khoá cùng một dòng dữ liệu ở database, nên phần đó chạy nối đuôi nhau; xung ánh sáng dồn lại trước cái khoá. Thêm server ứng dụng chỉ thêm người xếp hàng trước cùng một cửa.`,
  `Theo Amdahl, nếu 10% công việc tuần tự thì trần là 10 lần. Từ 8 lên 64 server, speedup đi từ 4,71 lên 8,77, chỉ gấp 1,86 lần dù server gấp 8. Đó là diminishing returns. Đường nét đứt là tăng tốc tuyến tính lý tưởng. Con số 10% là giả định minh hoạ; ngoài đời phải đo bằng load test.`,
  `Đọc thêm, không cần cho checkpoint. Khi các node phải phối hợp, mô hình USL của Gunther cho đường cong có đỉnh rồi đi xuống: ở đây đỉnh quanh 44 node với 10,74 lần, từ 64 lên 128 node thì throughput còn thấp hơn, 8,27 lần. Nói rõ tham số σ 5% và κ 0,0005 chỉ là giả định minh hoạ, khác với 10% ở trang trước; hai trang chỉ so hình dạng, không so số.`,
  `Cho học viên tính. Trần là 1 chia 0,2 bằng 5 lần. Với 16 server là 1 chia 0,25 bằng 4 lần, hiệu suất 25%. Câu trả lời cho CFO: có một phần việc xếp hàng qua một chỗ nên không co lại; hãy dồn tiền làm phần đó nhỏ đi thay vì thêm server, và nhớ shard không tách được một dòng nóng.`,
  `Ba đánh đổi. Đo tốn công nhưng rẻ hơn mua sai chỗ rồi trả tiền hằng tháng, và đừng đo khi tải còn xa giới hạn. Headroom tốn tiền, như ở bước 2 cổng thanh toán chạy 94% so với 50 đến 62,5% ở bước 4, nhưng đổi lại sống qua đỉnh ngắn; chọn theo giá của một lần sập. Tối ưu mã làm mã phức tạp hơn, chỉ làm chỗ đã đo và dừng khi lần sửa kế tiếp đắt hơn giá trị nó mua.`,
  `Chính việc tìm nút cổ chai cũng có thể sai bốn kiểu. Một: trung bình dài che đỉnh ngắn; Gregg kể khách hàng có công cụ báo CPU không quá 80% nhưng thực ra chạm 100% từng vài giây. Hai: chỉ nhìn CPU. Ba: sửa nút cũ làm lộ tầng sau, vì backpressure đã che giới hạn thật của database; mở van thì database lên 100%, có retry còn có thể sập. Bốn: đo ở điều kiện không giống thật.`,
  `Cho học viên chỉ ra chỗ sai của báo cáo. Trung bình 5 phút che đỉnh ngắn. Chỉ có CPU, thiếu hàng chờ, lỗi, connection pool, hạn mức dịch vụ ngoài; CPU ứng dụng thấp có thể là dấu hiệu đang chờ. Kết luận do mạng chưa có bằng chứng. Cần số liệu theo giây hoặc p99, hàng chờ và lỗi từng tầng, trace một yêu cầu timeout.`,
  `Công cụ ra quyết định, năm dòng trên một trang: đi theo thứ tự, dừng ở dòng đầu tiên khớp. Dòng 1: một tầng gần 100% có hàng chờ hoặc lỗi thì đó là nút cổ chai. Dòng 2 đáng nhấn mạnh: CPU ứng dụng thấp mà độ trễ cao thì đừng thêm server ứng dụng, hãy xem tầng bị gọi. Dòng 3: mọi tầng cùng trên khoảng 70% thì thiếu sức chứa chung. Dòng 4: khi thêm server mà speedup đứng hoặc throughput giảm, hãy làm chỗ xếp hàng nhỏ đi; shard không tách được một dòng nóng. Dòng 5: không tầng nào bão hoà mà vẫn lỗi thì nghi đỉnh ngắn hoặc lỗi logic: xem số liệu theo giây, p99 và trace từng yêu cầu lỗi. Phần tuần tự đặt trần speedup (Amdahl); chi phí phối hợp còn có thể làm throughput giảm (USL). Khi gần trần, làm chỗ xếp hàng nhỏ đi thay vì thêm node.`,
  `Ba hiểu lầm, mỗi cái kèm lý do người ta tin. CPU rảnh không có nghĩa còn dư sức, vì server có thể đang chờ tầng khác. Thêm server không luôn nhanh hơn: nó chỉ tăng sức chứa của tầng đó. Và sửa nút cổ chai xong chưa phải xong: nút kế tiếp lộ ra, luôn phải đo lại.`,
  `Tổng kết module. Ba bài đầu là công cụ: bài 1 máy to hay nhiều máy và dự phòng N+1; bài 2 thêm bớt server ứng dụng và hàng đợi làm đệm; bài 3 replica cho đọc, shard cho ghi. Bài 4 là cách quyết định dùng chúng ở đâu: luôn là bước đầu và bước cuối, đo trước, đo lại sau. Các module kế tiếp đi sâu từng công cụ: Load Balancing, Caching, Rate Limiting, Database Scaling.`,
  `Ba điều cần nhớ. Một: throughput của chuỗi bằng tầng nhỏ nhất, muốn biết tầng nào phải đo mọi tài nguyên chứ không chỉ CPU. Hai: đo, tìm, sửa chỗ rẻ nhất, đo lại, và nhớ chừa headroom. Ba: thêm mãi cùng một chỗ có trần, hãy làm chỗ xếp hàng nhỏ đi thay vì thêm node. Cuối trang là ghi công hai ảnh dùng làm bìa và mở chương. Cảm ơn học viên, chuyển sang module tiếp theo.`,
];

export default [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17, P18, P19, P20, P21, P22, P23, P24, P25, P26, P27] satisfies Page[];
