// lesson: hld/scale-and-performance/caching/cache-failure-modes
// code: HLD 3.3.4
// source: content/10-hld/03-scale-and-performance/03-caching/04-cache-failure-modes/content.md
// content-sha: 864b3aca59b2
// Dựng bằng kit dùng chung `slide/kit` (docs/slide-guide.md). Số liệu chép đúng content.md; không thêm tuyên bố mới.
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Beat,
  Beats,
  Bullet,
  Chip,
  Compare,
  Diagram,
  Em,
  Fit,
  Grid,
  IconCard,
  Ladder,
  Lede,
  Point,
  QA,
  Reveal,
  Row,
  SceneHourglass,
  SceneShelves,
  Stack,
  Stat,
  Table,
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

const FOOT = { code: 'HLD 3.3.4', module: 'Caching' };
const QUESTION =
  'Những kiểu sự cố nào do chính cache gây ra hoặc làm lộ ra (key hết hạn đồng loạt, hỏi key không tồn tại, một key quá nóng, cache khởi động rỗng), và mỗi kiểu được chặn bằng cơ chế nào với cái giá gì?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ thành phần riêng của deck */

/** Nhãn hai dòng cho thanh: tên + ghi chú mono nhỏ. */
const BarLabel = ({ a, b }: { a: ReactNode; b?: ReactNode }) => (
  <div>
    <div>{a}</div>
    {b ? <div style={{ fontSize: 24, color: 'var(--k-muted)', fontFamily: 'var(--k-mono)', letterSpacing: '.04em', marginTop: 4 }}>{b}</div> : null}
  </div>
);

/** Hàng chip căn giữa, hiện sau hình. */
const Chips = ({ delay = 1000, children }: { delay?: number; children: ReactNode }) => (
  <Reveal delay={delay} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20, marginTop: 14 }}>
    {children}
  </Reveal>
);

/** Đoạn mono như một lệnh. */
const Code = ({ children }: { children: ReactNode }) => (
  <span className="k-num" style={{ color: 'var(--k-accent)' }}>
    {children}
  </span>
);

/* Bố cục chung cho hai hình stampede / single-flight: cùng vị trí request và database, chỉ khác cột giữa. */
const REQ_Y = [70, 196, 322, 448];
const REQ_LABEL = ['Request 1', 'Request 2', 'Request 3', 'Request 250'];
const REQS: DNode[] = REQ_Y.map((y, i) => ({ id: `r${i}`, x: 190, y, label: REQ_LABEL[i], icon: 'user', size: 'sm', w: 300, h: 100 }));

/* ------------------------------------------------------------------ 1 · bìa */

const P1: Page = () => (
  <Page_.Cover
    index="04"
    kicker="HLD 3.3.4 · Caching"
    title={
      <>
        Khi cache
        <br />
        <Em>gây sự cố</Em>
      </>
    }
    question={QUESTION}
    scene={<SceneHourglass width={520} />}
  />
);
P1.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2 · tình huống: bình thường */

const P2: Page = () => (
  <Page_ eyebrow="Tình huống" glow="tr" title={<>Flash sale 20:00: database chỉ nhận <Em>100</Em> truy vấn/giây</>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 8 }}>
      <Stat value={10000} unit="lượt/giây" label="xem 2.000 sản phẩm sale (giả định)" tone="accent" delay={200} labelW={430} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={99} unit="%" label="hit ratio lúc bình thường" tone="ok" delay={420} labelW={430} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={2000} unit="/giây" label="ngưỡng chịu tải của database (giả định)" tone="warn" delay={640} labelW={430} />
      </div>
    </div>
    <Fit>
      <Diagram
        width={1680}
        height={260}
        maxScale={1.35}
        nodes={[
          { id: 'u', x: 200, y: 130, label: 'Người dùng', sub: '10.000 lượt/giây', icon: 'users', size: 'md', w: 330, h: 150 },
          { id: 'c', x: 840, y: 130, label: 'Redis', sub: 'hit 99%', icon: 'cache', tone: 'accent', size: 'md', w: 300, h: 150, breathe: true },
          { id: 'd', x: 1480, y: 130, label: 'Database', sub: '~100 truy vấn/giây', icon: 'database', tone: 'ok', size: 'md', w: 340, h: 150 },
        ]}
        edges={[
          { from: 'u', to: 'c', dur: 2.2 },
          { from: 'c', to: 'd', tone: 'ok', dashed: true, label: 'miss 1%', dur: 4.2 },
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 3 · tình huống: 20:00:00 */

const P3: Page = () => (
  <Page_ fill eyebrow="Tình huống" glow="bl" title={<>20:00:00, cả 2.000 key <Em>hết hạn cùng lúc</Em></>}>
    <Diagram
      width={1680}
      height={500}
      nodes={[
        { id: 'a', x: 250, y: 100, label: '19:50 · nạp trong ~1 giây', sub: '2.000 key · TTL 10 phút', icon: 'clock', size: 'md', w: 440, h: 150 },
        { id: 'b', x: 840, y: 100, label: '20:00:00 · hết hạn', sub: 'cả 2.000 key cùng lúc', icon: 'timer', tone: 'warn', size: 'md', w: 400, h: 150 },
        { id: 'c', x: 1430, y: 100, label: '10.000 truy vấn/giây', sub: 'gấp 5 lần ngưỡng 2.000', icon: 'database', tone: 'bad', size: 'md', w: 420, h: 150, breathe: true },
        { id: 'd', x: 1430, y: 400, label: 'Database chậm', sub: 'mỗi lần nạp 20 ms → ~1 giây', icon: 'gauge', tone: 'bad', size: 'md', w: 420, h: 150 },
        { id: 'e', x: 840, y: 400, label: 'Timeout, thử lại', sub: 'miss chồng thêm', icon: 'alert', tone: 'bad', size: 'md', w: 400, h: 150 },
        { id: 'f', x: 250, y: 400, label: 'Trang chết', sub: 'đúng lúc sale mở', icon: 'cross', tone: 'bad', size: 'md', w: 440, h: 150 },
      ]}
      edges={[
        { from: 'a', to: 'b', tone: 'warn', dur: 3 },
        { from: 'b', to: 'c', tone: 'bad', dur: 2.4 },
        { from: 'c', to: 'd', tone: 'bad', dur: 2.4 },
        { from: 'd', to: 'e', tone: 'bad', dur: 2.4 },
        { from: 'e', to: 'f', tone: 'bad', dur: 2.4 },
      ]}
    />
    <Reveal delay={1300} style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
      <Chip tone="accent" raw>Redis không hỏng: mọi key hết hạn đúng TTL</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 4 · ba phản xạ đầu tiên */

const P4: Page = () => (
  <Page_ eyebrow="Ba phản xạ đầu tiên" glow="tl" title={<>Mỗi cách hỏng <Em>một kiểu</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={150}>
          <Row icon="clock" tone="warn" delay={200} title={<>Tăng TTL thật dài: <Em>dữ liệu cũ</Em></>} body="TTL 24 giờ: giá, tồn kho sai nằm lại cả ngày; key vẫn hết hạn đồng loạt, chỉ muộn hơn." />
          <Row icon="database" tone="bad" delay={420} title={<>Nâng database lên 5 lần: <Em>chi phí</Em></>} body="Trả tiền cho thứ gần như không dùng." />
          <Row icon="copy" tone="bad" delay={640} title={<>Thử lại ngay khi lỗi: <Em>tự khuếch đại</Em></>} body="Mỗi request thử lại 3 lần thì tải gấp 4 lần (cách đúng: bài retry-discipline)." />
        </Stack>
      </div>
    </Fit>
    <Reveal delay={1000}>
      <Lede style={{ fontSize: 40 }}>
        Câu hỏi thật: <b>làm sao để hit ratio không tụt đột ngột</b>, và khi nó vẫn tụt, <b>làm sao để database không bị đè?</b>
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 5 · trực giác */

const P5: Page = () => (
  <Page_ eyebrow="Trực giác" glow="bl" title={<>Kệ hàng mặt tiền, <Em>kho phía sau</Em></>}>
    <Beats>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 56, alignItems: 'center', marginTop: 8 }}>
        <Reveal delay={150} from="none">
          <SceneShelves width={900} />
        </Reveal>
        <div>
          <Reveal delay={500}>
            <Lede style={{ fontSize: 38 }}>
              Cache là <b>kệ hàng</b>, database là <b>kho</b> chỉ có vài nhân viên. Kệ trống đồng loạt lúc mở cửa: đám đông chen vào kho. Hỏi món không có: nhân viên về tay không. Một món quá hot: một góc kệ bị vây kín.
            </Lede>
          </Reveal>
          <Beat>
            <Lede style={{ fontSize: 36, color: 'var(--k-warn)', marginTop: 32 }}>
              Chỗ phép ví dụ sai: nhân viên tự nói “đợi nhé, một người đi lấy cho cả nhóm”; các server <b style={{ color: 'var(--k-warn)' }}>không tự biết nhau</b>, phải thiết kế cơ chế đó, và nó cũng có thể hỏng.
            </Lede>
          </Beat>
        </div>
      </div>
    </Beats>
  </Page_>
);

/* ------------------------------------------------------------------ 6 · khung chung */

const P6: Page = () => (
  <Page_ fill eyebrow="Khung chung" glow="c" title={<>Năm sự cố, <Em>hai nhóm</Em>: đè database hoặc đè một node</>} titleSize="sm">
    <Diagram
      width={1680}
      height={540}
      nodes={[
        { id: 's', x: 210, y: 70, label: 'Stampede', icon: 'key', size: 'sm', w: 340, h: 100 },
        { id: 'a', x: 210, y: 203, label: 'Avalanche', icon: 'layers', size: 'sm', w: 340, h: 100 },
        { id: 'p', x: 210, y: 336, label: 'Penetration', icon: 'shield', size: 'sm', w: 340, h: 100 },
        { id: 'c', x: 210, y: 470, label: 'Cold start', icon: 'clock', size: 'sm', w: 340, h: 100 },
        { id: 'db', x: 760, y: 270, label: 'Database', sub: '(a) hit ratio tụt nhanh hơn DB kịp chịu', icon: 'database', tone: 'bad', size: 'lg', w: 400, h: 260, breathe: true },
        { id: 'h', x: 1180, y: 270, label: 'Hot key', icon: 'bolt', size: 'sm', w: 260, h: 100 },
        { id: 'n', x: 1520, y: 270, label: 'Một node cache', sub: '(b) hit ratio vẫn cao', icon: 'cache', tone: 'warn', size: 'md', w: 300, h: 200 },
      ]}
      edges={[
        { from: 's', to: 'db', tone: 'bad', dur: 3, delay: 0 },
        { from: 'a', to: 'db', tone: 'bad', dur: 3, delay: -0.7 },
        { from: 'p', to: 'db', tone: 'bad', dur: 3, delay: -1.4 },
        { from: 'c', to: 'db', tone: 'bad', dur: 3, delay: -2.1 },
        { from: 'h', to: 'n', tone: 'warn', dur: 2.2 },
      ]}
    />
    <Reveal delay={1200} style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
      <Chip tone="ok" raw>chặn = giữ hit ratio ổn định, hoặc giữ phần miss không dồn vào database cùng lúc</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 7 · khoảng đệm */

const P7: Page = () => (
  <Page_ eyebrow="Ví dụ: khoảng đệm" glow="tl" title={<>Khoảng đệm chỉ <Em>19 điểm</Em> phần trăm</>}>
    <Fit>
      <Bars
        labelW={360}
        max={10500}
        unit="/giây"
        marks={[{ value: 2000, label: 'ngưỡng 2.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="hit ratio 99%" b="5% ngưỡng" />, value: 100, tone: 'ok' },
          { label: <BarLabel a="hit ratio 80%" b="chạm ngưỡng" />, value: 2000, tone: 'warn' },
          { label: <BarLabel a="hit ratio 0%" b="cache lạnh · 500%" />, value: 10000, tone: 'bad' },
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="accent" raw>truy vấn xuống DB = 10.000 × (1 − hit ratio)</Chip>
      <Chip tone="dim" raw>giả định: 10.000 lượt/giây · DB chịu 2.000/giây</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 8 · stampede */

const P8: Page = () => (
  <Page_ eyebrow="Cache stampede" glow="br" title={<>Stampede: <Em>N miss</Em> thành N truy vấn giống hệt</>} titleSize="sm">
    <Fit>
      <Diagram
        width={1680}
        height={520}
        nodes={[
          ...REQS,
          ...REQ_Y.map((y, i): DNode => ({ id: `m${i}`, x: 800, y, label: 'miss', sub: 'product:42', icon: 'cache', tone: 'warn', size: 'sm', w: 260, h: 90 })),
          { id: 'db', x: 1440, y: 259, label: 'Database', sub: '250 truy vấn nặng giống hệt', icon: 'database', tone: 'bad', size: 'lg', w: 380, h: 480, breathe: true },
        ]}
        edges={[
          ...REQ_Y.map((_, i): DEdge => ({ from: `r${i}`, to: `m${i}`, dur: 2.4, delay: -i * 0.4 })),
          ...REQ_Y.map((_, i): DEdge => ({ from: `m${i}`, to: 'db', tone: 'bad', dur: 2.4, delay: -i * 0.4 })),
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="accent" raw>500 lượt/giây × 0,5 giây = 250 (giả định)</Chip>
      <Chip tone="bad" raw>DB chậm, truy vấn 2 giây: 500 × 2 = 1.000</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 9 · single-flight (cùng bố cục) */

const P9: Page = () => (
  <Page_ eyebrow="Request coalescing (single-flight)" glow="br" title={<>Single-flight: <Em>một người</Em> đi tải, cả nhóm chờ</>} titleSize="sm">
    <Fit>
      <Diagram
        width={1680}
        height={520}
        nodes={[
          ...REQS,
          { id: 'g', x: 800, y: 259, label: 'Bộ gom', sub: 'Request 1 đi tải · các request khác chờ', icon: 'layers', tone: 'accent', size: 'lg', w: 340, h: 480, breathe: true },
          { id: 'db', x: 1440, y: 259, label: 'Database', sub: '1 truy vấn', icon: 'database', tone: 'ok', size: 'lg', w: 380, h: 480 },
        ]}
        edges={[
          { from: 'r0', to: 'g', tone: 'ok', dur: 2.4 },
          ...[1, 2, 3].map((i): DEdge => ({ from: `r${i}`, to: 'g', tone: 'dim', dashed: true, pulse: false })),
          { from: 'g', to: 'db', tone: 'ok', dur: 2.4 },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="ok" raw>kết quả trả cho Request 1 và mọi request đang chờ</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 10 · 250 → 20 → 1 */

const P10: Page = () => (
  <Page_ fill eyebrow="Ví dụ: single-flight" glow="tr" title={<>Gom trong từng server: <Em>250 → 20</Em>, không cần hạ tầng mới</>} titleSize="sm">
    <Bars
      labelW="auto"
      max={280}
      unit="truy vấn"
      items={[
        { label: <BarLabel a="Không gom" b="mỗi request miss một truy vấn" />, value: 250, tone: 'bad' },
        { label: <BarLabel a="Single-flight trong tiến trình" b="20 server · mỗi server một người tải" />, value: 20, tone: 'ok' },
        { label: <BarLabel a="Single-flight toàn hệ thống" b="khoá dùng chung · nếu khoá chạy đúng" />, value: 1, tone: 'accent' },
      ]}
    />
    <Chips delay={1200}>
      <Chip tone="dim" raw>giả định: 250 request miss trong 500 ms, chia đều 20 server</Chip>
      <Chip tone="warn" raw>xuống 1: thêm một chỗ có thể hỏng</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 11 · khoá Redis */

const P11: Page = () => (
  <Page_ eyebrow="Single-flight toàn hệ thống" glow="tl" title={<>Lấy được khoá thì <Em>đọc lại cache</Em> trước khi tải</>} titleSize="sm">
    <Reveal delay={150} style={{ fontSize: 48 }}>
      <Code>SET khoá token NX PX thời_hạn</Code>
    </Reveal>
    <Reveal delay={250} style={{ display: 'flex', gap: 18, marginTop: 16 }}>
      <Chip tone="dim" raw>NX: chỉ tạo nếu chưa có</Chip>
      <Chip tone="dim" raw>PX: tự hết hạn (ms)</Chip>
      <Chip tone="dim" raw>token khớp mới được giải phóng</Chip>
    </Reveal>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={140}>
          <Row icon="key" tone="accent" delay={350} titleSize={50} title={<>1 · Request miss thử lấy khoá; ai lấy được là <Em>người tải</Em></>} />
          <Row icon="cache" tone="ok" delay={550} titleSize={50} title={<>2 · Người tải <Em>đọc lại cache</Em>; vẫn rỗng mới đọc database</>} body="Ghi cache, giải phóng khoá. Thiếu bước này, 249 request lần lượt lấy khoá và vẫn tải tuần tự." />
          <Row icon="timer" tone="warn" delay={750} titleSize={50} title={<>3 · Không lấy được khoá: <Em>chờ ngắn</Em> rồi đọc lại cache</>} body="Hoặc trả tạm giá trị cũ nếu có; đừng chờ vô hạn." />
        </Stack>
      </div>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 12 · lease, serve stale, refresh-ahead */

const P12: Page = () => (
  <Page_ eyebrow="Ngoài đời và hai cách bổ sung" glow="br" title={<>Facebook lease: đỉnh truy vấn <Em>17K → 1,3K</Em>/giây</>} titleSize="sm">
    <Bars
      labelW={420}
      max={18500}
      unit="/giây"
      rowH={100}
      items={[
        { label: <BarLabel a="Trước lease" b="nhóm key hay bị herd" />, value: 17000, tone: 'bad', text: '17K' },
        { label: <BarLabel a="Có lease" b="NSDI '13" />, value: 1300, tone: 'ok', text: '1,3K' },
      ]}
    />
    <div style={{ marginTop: 28 }}>
      <Grid cols={2} gap={32}>
        <IconCard icon="clock" tone="accent" delay={700} title="Serve stale" body="Trả tạm giá trị cũ trong lúc một request làm mới ở nền (RFC 5861, stale-while-revalidate)." />
        <IconCard icon="timer" tone="accent" delay={850} title="Refresh-ahead" body="Nạp lại trước khi hết hạn (bài trước). Làm mới nền cũng phải qua single-flight hoặc khoá." />
      </Grid>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 13 · checkpoint single-flight */

const P13: Page = () => (
  <Page_ eyebrow="Checkpoint · single-flight" glow="c" align="top" title={<>Bật single-flight: <Em>còn bao nhiêu</Em> truy vấn?</>}>
    <QA
      q="Key product:42 có 250 request miss trong 500 ms trên 20 server. Bạn bật single-flight trong tiến trình: bao nhiêu truy vấn xuống database? Muốn còn 1 thì cần thêm gì, giá là gì?"
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>20</b> (mỗi server một người tải). Muốn còn 1 cần <b>khoá dùng chung</b> (khoá Redis có TTL) hoặc lease, và người tải đọc lại cache trước khi tải. Giá: thêm thành phần có thể hỏng (người giữ khoá chết, TTL khoá sai). Dừng ở 20 là hợp lý: giảm hơn 12 lần, đơn giản hơn nhiều.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 14 · avalanche */

const P14: Page = () => (
  <Page_ eyebrow="Cache avalanche" glow="tr" title={<>Avalanche: <Em>nhiều key</Em> mất hiệu lực cùng lúc</>}>
    <Fit>
      <Compare
        icon="layers"
        left={{
          label: 'Stampede',
          tone: 'warn',
          children: (
            <div style={{ display: 'grid', gap: 30 }}>
              <Bullet icon="key" tone="warn">
                <b>Một</b> key bị nhiều request cùng đánh.
              </Bullet>
              <Bullet icon="alert" tone="warn">
                Chặn: single-flight, refresh-ahead, serve stale.
              </Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Avalanche',
          tone: 'bad',
          children: (
            <div style={{ display: 'grid', gap: 30 }}>
              <Bullet icon="layers" tone="bad">
                <b>Nhiều</b> key cùng mất hiệu lực, tổng miss vượt ngưỡng.
              </Bullet>
              <Bullet icon="clock" tone="bad">
                Nguồn 1: cùng TTL, cùng thời điểm nạp (sự cố mở đầu).
              </Bullet>
              <Bullet icon="server" tone="bad">
                Nguồn 2: mất một phần cache (node chết).
              </Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Chips delay={1000}>
      <Chip tone="dim" raw>cả cache rỗng: gọi riêng là cold start</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 15 · jitter */

const P15: Page = () => (
  <Page_ eyebrow="Nguồn 1 · TTL cộng jitter" glow="tl" title={<>Jitter rải 2.000 key từ <Em>1 giây</Em> ra hơn hai phút</>} titleSize="sm">
    <Fit>
      <Bars
        labelW={560}
        max={2200}
        unit="key/giây"
        items={[
          { label: <BarLabel a="TTL cố định 600 s" b="hết hạn rải trong ~1 giây" />, value: 2000, tone: 'bad', text: '2.000' },
          { label: <BarLabel a="TTL 600 s + jitter 0–20%" b="hết hạn rải trong ~121 giây" />, value: 17, tone: 'ok', text: 'trung bình ≈ 17 · đỉnh mô phỏng 25–34' },
        ]}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="accent" raw>≈ N / max(khoảng nạp, khoảng jitter) = 2.000 / 120 ≈ 17 key/giây</Chip>
      <Chip tone="warn" raw>số key, không phải số truy vấn</Chip>
      <Chip tone="dim" raw>giá: tuổi thọ key không đoán trước · cần “cũ tối đa 10 phút” thì TTL 540–600 s</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 16 · hai lớp phòng thủ */

const P16: Page = () => (
  <Page_ eyebrow="Quay lại sự cố mở đầu" glow="br" title={<>Sự cố 20:00 cần <Em>cả hai lớp</Em> phòng thủ</>}>
    <Fit>
      <Bars
        labelW={540}
        max={3000}
        unit="/giây"
        marks={[{ value: 2000, label: 'ngưỡng 2.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="Không có gì" b="DB chậm → vòng xoáy lên 10.000" />, value: 2300, tone: 'bad', text: '2.300' },
          { label: <BarLabel a="Chỉ single-flight" b="2.000 key vẫn cùng hết hạn" />, value: 2100, tone: 'bad', text: '2.100' },
          { label: <BarLabel a="Chỉ jitter 0–20%" b="DB chậm thì stampede lộ ra" />, value: 118, tone: 'warn', text: '≈ 118' },
          { label: <BarLabel a="Cả hai" b="chịu được cả khi DB chậm" />, value: 117, tone: 'ok', text: '≈ 117' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="dim" raw>giả định: nền 100/giây · mỗi key 5 lượt đọc/giây · nạp lại 20 ms</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 17 · mất node */

const P17: Page = () => (
  <Page_ eyebrow="Nguồn 2 · mất một phần cache" glow="bl" title={<>Mất 1 trong 4 node: <Em>2.575</Em>/giây, vượt ngưỡng</>} titleSize="sm">
    <Fit>
      <Bars
        labelW={560}
        max={8000}
        unit="/giây"
        marks={[{ value: 2000, label: 'ngưỡng 2.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="4 node, mất 1" b="1% + 99% × 25% = 25,75% miss" />, value: 2575, tone: 'bad' },
          { label: <BarLabel a="10 node, mất 1" b="1% + 99% × 10%" />, value: 1090, tone: 'ok' },
          { label: <BarLabel a="hash(key) mod số node: 4 → 3" b="~75% key đổi node, thành miss" />, value: 7525, tone: 'bad', text: '≈ 7.525' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="ok" raw>cần cả hai: nhiều node nhỏ và nhân bản</Chip>
      <Chip tone="accent" raw>lớp cuối: load shedding, circuit breaker</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 18 · checkpoint mất 2 node */

const P18: Page = () => (
  <Page_ eyebrow="Checkpoint · khoảng đệm" glow="c" align="top" title={<>10 node, mất <Em>2</Em> cùng lúc</>}>
    <QA
      q="Giả định như ví dụ mất node (hit ratio 99%, 10.000 lượt/giây, database chịu 2.000/giây): cache 10 node mất 2 node cùng lúc. Tải xuống database bao nhiêu, có vượt ngưỡng không, bạn làm gì?"
      a={
        <>
          1% + 99% × 20% = 20,8% → <b style={{ color: 'var(--k-bad)' }}>2.080/giây</b>, <b>vượt</b> ngưỡng (mất 1 node thì 1.090, chưa vượt). Làm: nhân bản key để còn bản dự phòng và đặt giới hạn tải cho database; thêm node chỉ giảm mức hỏng.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 19 · penetration */

const P19: Page = () => (
  <Page_ eyebrow="Cache penetration" glow="tr" title={<>Penetration: hỏi key <Em>không hề tồn tại</Em></>}>
    <Diagram
      width={1680}
      height={250}
      nodes={[
        { id: 'b', x: 230, y: 125, label: 'Bot quét id', sub: 'id ngẫu nhiên', icon: 'globe', tone: 'warn', size: 'md', w: 440, h: 190 },
        { id: 'c', x: 840, y: 125, label: 'Cache: miss', sub: 'không có gì để lưu', icon: 'cache', size: 'md', w: 380, h: 190 },
        { id: 'd', x: 1450, y: 125, label: 'Database', sub: 'trả “không có”', icon: 'database', tone: 'bad', size: 'md', w: 440, h: 190, breathe: true },
      ]}
      edges={[
        { from: 'b', to: 'c', tone: 'warn', dur: 2.2 },
        { from: 'c', to: 'd', tone: 'bad', dur: 2.2 },
      ]}
    />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 56 }}>
      <Stat value={50} unit="triệu" label="id đã cấp (giả định)" delay={500} labelW={440} />
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={10} unit="triệu" label="id hiện còn tồn tại" tone="ok" delay={700} labelW={440} />
      </div>
      <div style={{ borderLeft: '1px solid var(--k-line)', paddingLeft: 64 }}>
        <Stat value={3000} unit="/giây" label="bot hỏi id lạ, gần như đều xuống database: vượt ngưỡng 2.000" tone="bad" delay={900} labelW={440} />
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 20 · ba lớp chặn penetration */

const P20: Page = () => (
  <Page_ eyebrow="Chặn penetration" glow="bl" title={<>Chặn theo đường đi của request, <Em>rẻ trước</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={150}>
          <Row
            icon="shield"
            tone="accent"
            delay={200}
            titleSize={48}
            title={<>1 · Kiểm tra đầu vào, <Em>giới hạn tốc độ</Em> ở rìa</>}
            body="id sai định dạng hoặc ngoài khoảng đã cấp bị loại ngay; giới hạn theo IP/khách. Bot hỏi id trong khoảng thì vượt qua."
          />
          <Row
            icon="layers"
            tone="ok"
            delay={420}
            titleSize={48}
            title={<>2 · Bloom filter: “chắc chắn không có” hay “<Em>có thể có</Em>”</>}
            body="10 triệu id, nhầm 1%: cỡ 12 MB. Giá: ~1% id lạ vẫn lọt (≈ 30/giây); id mới tạo phải thêm ngay. Chỉ đáng khi id thưa."
          />
          <Row
            icon="cache"
            tone="warn"
            delay={640}
            titleSize={48}
            title={<>3 · Negative caching: lưu “không có” với <Em>TTL ngắn</Em></>}
            body="Chỉ có ích khi cùng id lạ bị hỏi lặp lại: bot lặp trong 10.000 id, TTL âm 60 giây → ≈ 167/giây thay vì 3.000."
          />
        </Stack>
      </div>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 21 · ba bẫy của negative caching */

const P21: Page = () => (
  <Page_ eyebrow="Negative caching" glow="br" title={<>Negative cache có <Em>ba bẫy</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={150}>
          <Row icon="copy" tone="bad" delay={200} title={<>id ngẫu nhiên <Em>không lặp</Em>: vô dụng</>} body="3.000 key âm/giây × 60 giây = 180.000 key; cache nhỏ thì đẩy key thật ra ngoài." />
          <Row icon="alert" tone="warn" delay={420} title={<>Lỗi tạm thời bị lưu nhầm thành “<Em>không có</Em>”</>} body="Timeout không phải “không tồn tại”: chỉ lưu “không có” thật." />
          <Row icon="lock" tone="warn" delay={640} title={<>Key âm <Em>che</Em> bản ghi vừa tạo</>} body="Xoá key âm khi tạo bản ghi; thao tác xoá này cũng có thể dính race như bài trước." />
        </Stack>
      </div>
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 22 · checkpoint negative cache */

const P22: Page = () => (
  <Page_ eyebrow="Checkpoint · negative cache" glow="c" align="top" title={<>Sản phẩm 777 <Em>đã có</Em> mà vẫn không thấy</>}>
    <QA
      q="Negative cache TTL 1 giờ cho mọi id “không tìm thấy”. 10:01 có người xem sản phẩm 777 (chưa tồn tại); 10:05 người bán tạo nó. Khách xem 777 lúc 10:30 thấy gì? Sửa thế nào?"
      a={
        <>
          Vẫn “không tìm thấy” đến <b style={{ color: 'var(--k-bad)' }}>11:01</b> vì key âm còn sống. Sửa: TTL âm <b>ngắn</b> (vài chục giây), <b>xoá key âm khi tạo bản ghi</b>, và chỉ lưu “không có” thật (không lưu lỗi tạm thời).
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 23 · hot key */

const P23: Page = () => (
  <Page_ eyebrow="Hot key problem" glow="tr" title={<>Một key nóng: một node <Em>170%</Em>, ba node gần rảnh</>} titleSize="sm">
    <Fit>
      <Bars
        labelW={480}
        max={9200}
        unit="lượt/giây"
        marks={[{ value: 5000, label: 'trần mỗi node 5.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="Node giữ key nóng" b="8.000 + 500 · 170% năng lực" />, value: 8500, tone: 'bad' },
          { label: <BarLabel a="Node 2" b="phần chia đều" />, value: 500, tone: 'dim' },
          { label: <BarLabel a="Node 3" b="phần chia đều" />, value: 500, tone: 'dim' },
          { label: <BarLabel a="Node 4" b="phần chia đều" />, value: 500, tone: 'dim' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="dim" raw>giả định: 4 node · tổng 10.000 lượt/giây · key flash sale 8.000</Chip>
      <Chip tone="warn" raw>thêm node không giúp: key vẫn nằm trên đúng một node</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 24 · L1 */

const P24: Page = () => (
  <Page_ fill eyebrow="Chặn hot key" glow="c" title={<>L1 trong mỗi server: <Em>8.000 → 20</Em> lượt/giây</>}>
    <Diagram
      width={1680}
      height={520}
      nodes={[
        { id: 'u', x: 240, y: 110, label: 'Người dùng', sub: '8.000 lượt/giây vào key nóng', icon: 'users', size: 'md', w: 420, h: 170 },
        { id: 's', x: 840, y: 110, label: '20 server', sub: 'mỗi server 400 lượt/giây', icon: 'server', size: 'md', w: 400, h: 170 },
        { id: 'l', x: 1440, y: 110, label: 'L1 mỗi server, TTL 1 giây', sub: 'chặn 399 trên 400 lượt', icon: 'chip', tone: 'ok', size: 'md', w: 440, h: 170, breathe: true },
        { id: 'n', x: 1440, y: 410, label: 'Node cache giữ key nóng', sub: '20 lượt/giây', icon: 'cache', tone: 'ok', size: 'md', w: 440, h: 170 },
        { id: 'd', x: 840, y: 410, label: 'Database', icon: 'database', size: 'md', w: 320, h: 150 },
      ]}
      edges={[
        { from: 'u', to: 's', dur: 1.8 },
        { from: 's', to: 'l', dur: 1.8 },
        { from: 'l', to: 'n', tone: 'ok', label: 'mỗi server 1 lượt/giây', dur: 3.6 },
        { from: 'n', to: 'd', tone: 'dim', dashed: true, pulse: false, label: 'miss' },
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 25 · hai cách giảm hot key */

const P25: Page = () => (
  <Page_ eyebrow="Hai cách giảm hot key" glow="bl" title={<>Hai cách giảm, <Em>hai cái giá</Em></>}>
    <Fit>
      <Compare
        icon="split"
        left={{
          label: 'L1 cục bộ · TTL 1–2 giây',
          tone: 'accent',
          children: (
            <div style={{ display: 'grid', gap: 26 }}>
              <Bullet icon="check" tone="ok" size={34}>
                20 server × 1 lượt/giây = 20, thay vì 8.000.
              </Bullet>
              <Bullet icon="alert" tone="warn" size={34}>
                Giá: cũ tới 1 giây.
              </Bullet>
              <Bullet icon="alert" tone="warn" size={34}>
                L1 cũng cần single-flight, nếu không mỗi lần L1 hết hạn hàng trăm request cùng hỏi node cache.
              </Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Nhân bản: product:42#0 … #3',
          tone: 'warn',
          children: (
            <div style={{ display: 'grid', gap: 26 }}>
              <Bullet icon="check" tone="ok" size={34}>
                Mỗi bản 2.000/giây; đều 2.500/node nếu 4 bản ở 4 node khác nhau.
              </Bullet>
              <Bullet icon="alert" tone="bad" size={34}>
                Hash tự nhiên: chỉ 4!/4⁴ ≈ 9,4%; ~70% node tệ nhất giữ 2 bản (4.500), ~20% từ 3 bản (từ 6.500).
              </Bullet>
              <Bullet icon="alert" tone="warn" size={34}>
                Giá: khi ghi phải xoá cả 4 bản.
              </Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Chips delay={1100}>
      <Chip tone="accent" raw>đo lượt đọc theo key (redis-cli --hotkeys), chỉ áp cho key nóng</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 26 · warming có kiểm soát */

const P26: Page = () => (
  <Page_ eyebrow="Cache warming" glow="tl" title={<>Làm ấm có kiểm soát: <Em>50–500</Em>/giây, không phải 10.000</>} titleSize="sm">
    <Fit>
      <Bars
        labelW={600}
        max={10500}
        unit="/giây"
        marks={[{ value: 2000, label: 'ngưỡng 2.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel a="Nạp tuần tự, 1 luồng" b="2.000 × 20 ms = 40 s" />, value: 50, tone: 'ok', text: '~50' },
          { label: <BarLabel a="10 luồng" b="4 s" />, value: 500, tone: 'ok', text: '~500' },
          { label: <BarLabel a="Để người dùng làm ấm lúc 20:00" b="database sập trước khi cache ấm" />, value: 10000, tone: 'bad' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="warn" raw>job 19:50 nạp dồn 1 giây, cùng TTL: tự dựng bom hẹn giờ</Chip>
      <Chip tone="ok" raw>warming đúng: kiểm soát tốc độ nạp + TTL có jitter</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 27 · mở dần lưu lượng */

const P27: Page = () => (
  <Page_ eyebrow="Cache rỗng sau failover" glow="br" title={<>Sau failover: <Em>mở dần</Em> lưu lượng</>}>
    <Fit>
      <Ladder
        label="Bước"
        w={500}
        gap={40}
        steps={[
          { title: '10% người dùng', note: 'phần chưa mở: trang tĩnh hoặc bị từ chối bớt', icon: 'user', tone: 'accent' },
          { title: '50% người dùng', note: 'chỉ tăng bước khi hit ratio đủ cao, tải DB còn xa ngưỡng', icon: 'users', tone: 'accent' },
          { title: '100% người dùng', note: 'key ngoài danh sách ấm dần qua miss, có single-flight và giới hạn tải', icon: 'check', tone: 'ok' },
        ]}
      />
    </Fit>
    <Chips delay={1200}>
      <Chip tone="accent" raw>danh sách key: sản phẩm sale, top key theo log</Chip>
      <Chip tone="warn" raw>giá: tốn công, nạp cả key không ai đọc</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 28 · checkpoint warming */

const P28: Page = () => (
  <Page_ eyebrow="Checkpoint · warming" glow="c" align="top" title={<>19:55 failover sang Redis <Em>rỗng</Em></>}>
    <QA
      q="19:55 Redis failover sang instance rỗng, sale mở 20:00, database chịu 2.000/giây. Bạn có 5 phút: làm gì, tránh sai lầm nào?"
      a={
        <>
          Nạp trước 2.000 key sale (10 luồng, khoảng 4 s) với <b>tốc độ giới hạn</b> dưới ngưỡng và <b>TTL có jitter</b>; rồi <b>mở dần lưu lượng</b> (10% → 50% → 100%) theo hit ratio, key ngoài danh sách ấm dần qua miss với single-flight và giới hạn tải. Tránh: nạp không giới hạn tốc độ, TTL cố định (nạp 19:55 với TTL 10 phút thì hết hạn <b style={{ color: 'var(--k-bad)' }}>20:05</b> giữa sale, lại avalanche), danh sách key sai, dồn 100% lưu lượng ngay.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 29 · chẩn đoán */

const P29: Page = () => (
  <Page_ eyebrow="Chẩn đoán và chọn cách chặn" glow="tl" title={<>Đọc <Em>cả năm dòng</Em>: nhiều dòng có thể cùng đúng</>} titleSize="sm">
    <Fit>
    <Table
      compact
      head={['#', 'Quan sát', 'Chẩn đoán', 'Cách chặn chính']}
      widths={['5%', '42%', '17%', '36%']}
      rows={[
        [<span className="k-num">1</span>, 'Cả cache rỗng (deploy, failover); hit ratio từ ~0 tăng dần', <b>Cold start</b>, 'Warming có kiểm soát tốc độ; mở dần lưu lượng'],
        [<span className="k-num">2</span>, 'Hit ratio tụt ở một phần key: nhiều key cùng hết hạn hoặc mất node', <b>Avalanche</b>, 'Jitter TTL; nhiều node + nhân bản; giới hạn tải'],
        [<span className="k-num">3</span>, 'Rất nhiều truy vấn giống hệt trên một key vừa hết hạn hoặc bị xoá', <b>Stampede</b>, 'Single-flight; refresh-ahead; serve stale'],
        [<span className="k-num">4</span>, 'Hit ratio thấp kéo dài; truy vấn id lạ trả 0 dòng', <b>Penetration</b>, 'Kiểm tra đầu vào; Bloom filter; negative cache; rate limiting'],
        [<span className="k-num">5</span>, 'Một node nghẽn, node khác rảnh, hit ratio vẫn cao', <b style={{ color: 'var(--k-warn)' }}>Hot key</b>, 'L1 cho key nóng; nhân bản key'],
      ]}
    />
    </Fit>
    <Chips delay={1300}>
      <Chip tone="bad" raw>dòng 1–4 đè database</Chip>
      <Chip tone="warn" raw>dòng 5 đè một node cache</Chip>
      <Chip tone="accent" raw>sự cố mở đầu = avalanche + stampede</Chip>
    </Chips>
  </Page_>
);

/* ------------------------------------------------------------------ 30 · checkpoint chẩn đoán */

const P30: Page = () => (
  <Page_ eyebrow="Checkpoint · chẩn đoán" glow="c" align="top" title={<>Chọn <Em>một</Em> kiểu đúng nhất</>}>
    <QA
      qSize={38}
      aSize={31}
      q={
        <>
          Stampede / avalanche / penetration / hot key / cold start — nguyên nhân chính:
          <div style={{ display: 'grid', gap: 4, marginTop: 14, fontSize: 30, lineHeight: 1.3, color: 'var(--k-soft)', fontFamily: 'var(--k-body)' }}>
            <div>(a) Cùng truy vấn WHERE id = 42 xuất hiện 300 lần trong một giây ngay sau 20:00:03; key khác bình thường.</div>
            <div>(b) Hit ratio tụt 99% → 60% đúng mỗi 10 phút kể từ lần nạp hàng loạt; TTL 10 phút.</div>
            <div>(c) Hit ratio thấp kéo dài; hàng nghìn truy vấn/giây với id khác nhau mỗi lần trong khoảng đã cấp, đều trả 0 dòng.</div>
            <div>(d) CPU một node Redis 95%, các node khác 20%, hit ratio 99%.</div>
            <div>(e) Vừa failover sang Redis rỗng; ba phút đầu hit ratio 2% rồi tăng dần lên 95%.</div>
          </div>
        </>
      }
      a={
        <>
          (a) <b>Stampede</b>: một key, truy vấn giống hệt. (b) <b>Avalanche</b>: nhiều key, chu kỳ khớp TTL. (c) <b>Penetration</b>: id lạ, kết quả rỗng. (d) <b>Hot key</b>: hit ratio cao nhưng một node nghẽn. (e) <b>Cold start</b>: cả cache rỗng. Dễ nhầm (a) với (b): khác ở <b style={{ color: 'var(--k-warn)' }}>số key</b>.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 31 · đánh đổi */

const P31: Page = () => (
  <Page_ eyebrow="Đánh đổi" glow="tr" title={<>Mọi cơ chế đổi <Em>độ tươi hoặc chi phí</Em> lấy sự ổn định</>} titleSize="sm">
    <Fit>
      <Compare
        icon="split"
        left={{
          label: 'Trả bằng độ tươi',
          tone: 'warn',
          children: (
            <div style={{ display: 'grid', gap: 26 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <Chip tone="warn" raw>serve stale</Chip>
                <Chip tone="warn" raw>L1</Chip>
                <Chip tone="warn" raw>negative cache</Chip>
              </div>
              <Bullet icon="check" tone="ok" size={36}>
                Ảnh bìa chịu cũ 30 giây: L1 và serve stale thoải mái.
              </Bullet>
              <Bullet icon="cross" tone="bad" size={36}>
                Tồn kho lúc thanh toán: đọc thẳng database.
              </Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Trả bằng công và tiền',
          tone: 'accent',
          children: (
            <div style={{ display: 'grid', gap: 26 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <Chip tone="accent" raw>nhân bản</Chip>
                <Chip tone="accent" raw>warming</Chip>
                <Chip tone="accent" raw>khoá phân tán</Chip>
              </div>
              <Bullet icon="alert" tone="warn" size={36}>
                Tốn công dựng, tốn tiền chạy, thêm chỗ có thể hỏng.
              </Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1100} style={{ marginTop: 18 }}>
      <Lede style={{ fontSize: 38 }}>
        Hỏi: <b>dữ liệu này chịu cũ bao lâu, sự cố nào có thể xảy ra?</b>
      </Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 32 · hỏng thế nào */

const P32: Page = () => (
  <Page_ fill eyebrow="Hỏng thì sao" glow="bl" title={<>Mỗi lớp bảo vệ có <Em>cách hỏng</Em> riêng</>} titleSize="sm">
    <Table
      compact
      size={28}
      head={['Cơ chế', 'Cách hỏng', 'Giảm thiểu']}
      widths={['21%', '43%', '36%']}
      rows={[
        ['Jitter, warming', 'Jitter quá lệch: key hết hạn quá sớm; warming nạp sai key hoặc quá nhanh: tự gây tải', 'Jitter trong giới hạn độ cũ; danh sách từ log, giới hạn tốc độ'],
        ['Single-flight, khoá phân tán', 'Người tải chậm, lỗi, chết: cả nhóm chờ; TTL khoá ngắn hơn thời gian tải: hai người cùng tải', 'Giới hạn thời gian chờ, trả giá trị cũ, TTL khoá dài hơn thời gian tải'],
        ['Nhiều node, nhân bản', 'Nhiều node thì xác suất có node chết cao hơn; cả hai bản chết vẫn mất', 'Giới hạn tải cho database'],
        ['Bloom filter, negative cache', 'Bản ghi mới bị từ chối hoặc bị key âm che; lưu nhầm lỗi tạm thời', 'Thêm id ngay, xoá key âm, TTL âm 30–60 giây, chỉ lưu “không có” thật'],
        ['L1 cho key nóng', 'Mỗi server một L1 nên thấy giá trị khác nhau', 'TTL L1 ngắn'],
        ['Cả lớp cache', 'Cache chết hoàn toàn', <b style={{ color: 'var(--k-ok)' }}>Database có giới hạn tải riêng và đường rơi về</b>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 33 · cần nhớ */

const P33: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tl" title={<>Ba điều <Em>mang về</Em></>}>
    <Fit>
      <div style={{ width: '100%' }}>
        <Stack est={170}>
          <Point n="01" delay={200} title="Database dựa vào hit ratio" body="Gần như mọi sự cố là hit ratio tụt nhanh hơn database kịp chịu (hot key: một node bị đè). Biết khoảng đệm của mình." />
          <Point n="02" delay={420} title="Chẩn đoán trước, chặn sau, chặn nhiều lớp" body="Một key → single-flight; nhiều key/mất node → jitter, nhiều node, nhân bản; key không tồn tại → kiểm tra đầu vào, Bloom filter, negative cache; một node nghẽn → L1; cache rỗng → warming." />
          <Point n="03" delay={640} title="Mỗi cơ chế có giá và cách hỏng riêng" body="Không cơ chế nào thay được giới hạn tải riêng cho database." />
        </Stack>
      </div>
    </Fit>
  </Page_>
);

export const meta: SlideMeta = {
  title: '3.3.4 · Khi cache gây sự cố: stampede, penetration, avalanche',
  createdAt: '2026-12-04T07:07:10.000Z',
};

export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  `Bài cuối của module Caching. Ba bài trước dạy cache làm nhanh thế nào; bài này hỏi điều ngược lại: khi chính cache gây ra sự cố, hoặc làm lộ ra một điểm yếu, thì chuyện gì xảy ra. Đọc câu hỏi trên màn hình: bốn tình huống, mỗi tình huống một cơ chế chặn và một cái giá.`,
  `Một tình huống cụ thể, toàn số giả định. Flash sale mở lúc 20 giờ, 10.000 lượt xem mỗi giây đổ vào 2.000 sản phẩm. Hit ratio 99% nên database chỉ nhận khoảng 100 truy vấn mỗi giây, trong khi nó chịu được khoảng 2.000. Ghi nhớ con số 2.000: đó là ngưỡng chịu tải, số truy vấn mỗi giây tối đa trước khi database chậm hẳn.`,
  `Lúc 19 giờ 50, một job nạp trước 2.000 sản phẩm vào Redis trong khoảng một giây, cùng TTL 10 phút. Đúng 20 giờ, cả 2.000 key hết hạn cùng lúc. Cả 10.000 lượt đọc mỗi giây đều miss, 10.000 truy vấn, đã gồm 2.000 lần nạp lại, gấp 5 lần ngưỡng. Database chậm đi, mỗi lần nạp từ 20 mili giây lên cỡ một giây nên miss chồng thêm; request timeout, ứng dụng thử lại; trang chết đúng lúc sale mở. Điểm lạ: Redis không hỏng, mọi thứ chạy đúng thiết kế. Cache dựng để bảo vệ database lại là điểm khởi đầu của sự cố.`,
  `Ba phản xạ đầu tiên. Tăng TTL lên 24 giờ: giá và tồn kho sai nằm lại cả ngày, và các key vẫn hết hạn đồng loạt, chỉ muộn hơn. Nâng database lên 5 lần: trả tiền cho thứ gần như không dùng. Thử lại ngay khi lỗi: mỗi request thử lại 3 lần thì tải gấp 4 lần; cách thử lại đúng nằm ở bài retry-discipline. Cả ba né câu hỏi thật ở cuối trang.`,
  `Phép ví dụ: cache là kệ hàng ở mặt tiền, database là kho phía sau chỉ có vài nhân viên. Kệ trống đồng loạt lúc mở cửa thì cả đám đông chen vào kho; hỏi món không có thì nhân viên về tay không, lần nào cũng vậy; một món quá hot thì một góc kệ bị vây kín. Bấm tiếp để nói chỗ phép ví dụ sai: nhân viên tự biết nói "một người đi lấy cho cả nhóm", còn các server ứng dụng không biết nhau; muốn phối hợp như vậy ta phải thiết kế cơ chế, và cơ chế đó cũng có thể hỏng.`,
  `Khung chung của bài. Database được cấp tài nguyên với giả định ngầm rằng cache đỡ phần lớn lượt đọc. Năm sự cố chia hai nhóm. Nhóm a: hit ratio tụt nhanh hơn database kịp chịu, gồm stampede, avalanche, penetration, cold start; cả bốn đè database. Nhóm b: hot key, cache vẫn trúng nhưng một node cache bị đè. Node cache là một máy hay shard trong cụm cache, mỗi key thuộc đúng một node. Chặn sự cố là giữ hit ratio ổn định, hoặc giữ phần miss không dồn vào database cùng lúc.`,
  `Tính tay. Truy vấn xuống database bằng 10.000 nhân một trừ hit ratio. 99% thì 100 mỗi giây, 5% ngưỡng. 80% thì 2.000, chạm ngưỡng. 0%, tức cache lạnh, rỗng, thì 10.000, 500% ngưỡng. Khoảng đệm từ 99 xuống 80 chỉ 19 điểm phần trăm. Đây là lý do hit ratio tụt vài chục điểm là đủ sập.`,
  `Stampede, hay thundering herd. Khi một key rất nóng hết hạn, mọi request tới lúc key còn rỗng đều miss, và vì chưa ai nạp xong nên tất cả cùng đọc database, cùng truy vấn, cùng kết quả. Số giả định: key product:42 được đọc 500 lần mỗi giây, truy vấn mất 500 mili giây, nên có 250 truy vấn nặng giống hệt cho một key; database chậm, truy vấn 2 giây thì 1.000. Key cũng rỗng ngay sau khi bị xoá lúc ghi: bài cache-patterns đã tính 2.000 lượt mỗi giây nhân 22 mili giây là 44 truy vấn giống nhau sau mỗi lần xoá; cùng cơ chế, cùng cách chặn. Nhớ phân biệt: stampede đè database, hot key đè một node cache.`,
  `Cùng bố cục với trang trước để so sánh. Request coalescing, hay single-flight: khi nhiều request cùng cần nạp một key, chỉ một request đi tải, các request còn lại chờ rồi dùng chung kết quả. Thư viện singleflight của Go mô tả đúng ngữ nghĩa này. Chỉ vào chỗ khác: cột giữa không còn bốn lần miss tự đi tải mà là một bộ gom, và chỉ một đường xuống database.`,
  `Tiếp ví dụ: 250 request miss trong 500 mili giây, giả định chia đều trên 20 server. Không gom: 250 truy vấn. Single-flight trong từng tiến trình: 20, mỗi server một người tải, giảm hơn 12 lần mà không cần hạ tầng mới. Toàn hệ thống bằng khoá dùng chung: 1, nếu khoá hoạt động đúng, nhưng thêm một chỗ có thể hỏng.`,
  `Làm single-flight toàn hệ thống bằng khoá Redis. Lệnh SET với NX: chỉ tạo được nếu khoá chưa có; PX: tự hết hạn sau thời hạn tính bằng mili giây; token là chuỗi ngẫu nhiên của người lấy, chỉ token khớp mới được giải phóng khoá. Ba bước. Một, request miss thử lấy khoá, ai lấy được là người tải. Hai, người tải đọc lại cache trước, vì có thể người khác vừa nạp xong; thiếu bước này thì 249 request lần lượt lấy khoá và vẫn tải tuần tự. Ba, ai không lấy được khoá thì chờ ngắn rồi đọc lại cache, hoặc trả tạm giá trị cũ; đừng chờ vô hạn.`,
  `Ngoài đời: Facebook dùng ý tưởng này dưới tên lease, quyền nạp lại tạm thời cho đúng một client. Theo paper NSDI 2013, đỉnh truy vấn database của nhóm key hay bị herd giảm từ 17 nghìn xuống 1,3 nghìn mỗi giây. Lưu ý trong paper, herd do key bị ghi hoặc xoá dồn dập chứ không do TTL. Hai cách bổ sung đổi chút độ tươi lấy ổn định: serve stale, trả tạm giá trị cũ trong lúc một request làm mới ở nền, theo RFC 5861 stale-while-revalidate; và refresh-ahead của bài trước, nạp lại trước khi hết hạn. Làm mới nền cũng phải qua single-flight hoặc khoá, nếu không mọi request rơi vào cửa sổ làm mới sẽ cùng làm mới.`,
  `Cho học viên tự trả lời trước khi bấm. Đáp án: 20, mỗi server một người tải. Muốn còn 1 cần khoá dùng chung hoặc lease, và người tải phải đọc lại cache. Giá là thêm thành phần có thể hỏng. Dừng ở 20 thường là hợp lý.`,
  `Avalanche, tuyết lở. Stampede là một key bị nhiều request đánh; avalanche là nhiều key mất hiệu lực cùng lúc nên tổng miss vượt ngưỡng. Hai nguồn: cùng TTL nạp cùng lúc, chính là sự cố mở đầu; hoặc một phần cache biến mất vì node chết. Còn cả cache rỗng thì gọi riêng là cold start, ta gặp ở phần warming.`,
  `Cách chặn nguồn 1 đơn giản nhất: TTL cộng jitter, thêm một lượng ngẫu nhiên vào TTL mỗi key. Mô phỏng 2.000 key nạp trong một giây: TTL cố định 600 giây thì cả 2.000 hết hạn trong khoảng một giây; thêm jitter 0 đến 20% thì rải ra khoảng 121 giây, trung bình khoảng 17 key mỗi giây, đỉnh mô phỏng 25 đến 34. Công thức thô: N chia cho khoảng dài hơn giữa khoảng nạp và khoảng jitter. Nhấn mạnh đây là số key, không phải số truy vấn, mỗi key còn kéo theo nhiều request miss. Giá của jitter: tuổi thọ key không đoán trước; nếu "cũ tối đa 10 phút" là yêu cầu cứng thì đặt jitter trong giới hạn, TTL 540 đến 600 giây.`,
  `Quay lại sự cố mở đầu với giả định: nền 100 truy vấn mỗi giây, mỗi key 5 lượt đọc mỗi giây, nạp lại mất 20 mili giây khi database chưa chậm. Không có gì: 2.000 cộng 2.000 nhân 5 nhân 0,02, cộng 100, bằng 2.300, vượt ngưỡng, database chậm và vòng xoáy lên 10.000. Chỉ single-flight: 2.100, vẫn vượt vì 2.000 key vẫn cùng hết hạn. Chỉ jitter: khoảng 118, ổn lúc bình thường, nhưng database chậm thì stampede lộ ra. Cả hai: khoảng 117, dư dả. Hai lớp bổ sung nhau.`,
  `Nguồn 2, mất một phần cache. Giả định 4 node chia đều key, hit ratio 99%. Một node chết và key của nó chưa được nạp lại ở đâu khác: 1% cộng 99% nhân 25%, bằng 25,75% miss, tức 2.575 mỗi giây, vượt ngưỡng dù ba node còn lại vẫn khoẻ. Với 10 node, mất một chỉ còn 1.090. Còn nếu chia key bằng hash mod số node thì khi 4 còn 3, khoảng 75% key đổi node và thành miss, khoảng 7.525 mỗi giây. Cần cả hai: nhiều node nhỏ và nhân bản. Lớp cuối bảo vệ chính database là load shedding, từ chối bớt request khi quá tải, và circuit breaker, ngắt tạm đường gọi đang lỗi; hai thứ này học ở các bài sau.`,
  `Cho học viên tính. 1% cộng 99% nhân 20% là 20,8%, tức 2.080 mỗi giây, vượt ngưỡng; mất một node thì 1.090, chưa vượt. Việc cần làm: nhân bản key để còn bản dự phòng và đặt giới hạn tải cho database. Thêm node chỉ giảm mức hỏng.`,
  `Penetration, xuyên thủng. Stampede và avalanche xoay quanh key có trong database nhưng chưa nằm trong cache. Penetration là request hỏi key không tồn tại ở đâu cả: database trả "không có", không có gì để lưu, nên lần sau lại miss. Giả định: id đã cấp từ 1 đến 50 triệu, chỉ 10 triệu còn tồn tại; một bot quét với id ngẫu nhiên 3.000 request mỗi giây, hầu hết không tồn tại; coi như database nhận khoảng 3.000 truy vấn mỗi giây, vượt ngưỡng, chỉ từ bot.`,
  `Các lớp chặn xếp theo đường đi của request, từ rẻ đến đắt. Một: kiểm tra đầu vào và giới hạn tốc độ ở rìa; id sai định dạng hoặc ngoài khoảng bị loại, nhưng bot hỏi id trong khoảng thì vượt qua. Hai: Bloom filter trước cache, trả lời "chắc chắn không có" hoặc "có thể có", không bao giờ sai theo chiều "không có". 10 triệu id, nhầm 1% cần cỡ 12 MB, khoảng 9,6 bit mỗi id. Giá: khoảng 1% id lạ vẫn lọt, khoảng 30 mỗi giây, và id mới tạo phải thêm ngay; chỉ đáng khi id thưa, id liền mạch thì lớp một đủ. Cách Bloom filter hoạt động học ở bài riêng. Ba: negative caching, lưu cả kết quả "không có" với TTL ngắn; chỉ có ích khi cùng id lạ bị hỏi lặp lại: nếu đứng một mình và bot lặp trong nhóm 10.000 id, TTL âm 60 giây thì còn khoảng 167 mỗi giây thay vì 3.000.`,
  `Ba bẫy của negative caching. Một: id ngẫu nhiên không lặp thì nó vô dụng, 3.000 key âm mỗi giây nhân 60 giây là 180.000 key, và nếu cache nhỏ thì đẩy key thật ra ngoài. Hai: lỗi tạm thời như timeout bị lưu nhầm thành "không có". Ba: key âm che bản ghi vừa tạo, nên phải xoá key âm khi tạo bản ghi; thao tác xoá này cũng có thể dính race như bài trước.`,
  `Cho học viên trả lời. Vẫn "không tìm thấy" đến 11 giờ 01 vì key âm tạo lúc 10 giờ 01 với TTL một giờ vẫn còn sống. Sửa: TTL âm ngắn, vài chục giây; xoá key âm khi tạo bản ghi; và chỉ lưu "không có" thật.`,
  `Hot key thuộc nhóm b: hit ratio vẫn cao nhưng một node cache bị đè, vì mỗi key nằm trên đúng một node. Giả định: 4 node, mỗi node chịu tối đa 5.000 lượt mỗi giây, tổng tải 10.000. Một key flash sale nhận 8.000 lượt mỗi giây; 2.000 còn lại chia đều, mỗi node thêm 500. Node chứa key nóng nhận 8.500, 170% năng lực, ba node kia gần như rảnh. Thêm node không giúp gì.`,
  `Cách thứ nhất: L1, cache cục bộ trong tiến trình của mỗi server, TTL 1 giây. 8.000 lượt mỗi giây chia cho 20 server là 400 mỗi server; L1 chặn 399 trên 400, nên mỗi server chỉ hỏi node cache 1 lần mỗi giây, tổng 20 thay vì 8.000. Đường nét đứt xuống database chỉ dùng khi node cache miss.`,
  `So hai cách. L1 cục bộ, TTL 1 đến 2 giây: còn 20 lượt mỗi giây; giá là cũ tới 1 giây, và L1 cũng cần single-flight, nếu không mỗi lần L1 hết hạn, hàng trăm request trong một server cùng hỏi node cache. Nhân bản key bằng hậu tố: lưu 4 bản, mỗi bản 2.000 lượt mỗi giây, đọc ngẫu nhiên một bản. Chỉ chia đều 2.500 mỗi node nếu 4 bản nằm trên 4 node khác nhau; để hash tự nhiên thì xác suất đó chỉ khoảng 9,4%, khoảng 70% trường hợp node tệ nhất giữ 2 bản, 4.500, sát trần, và khoảng 20% giữ từ 3 bản, từ 6.500, quá tải. Giá: khi ghi phải xoá cả 4 bản. Và phải đo lượt đọc theo key trước, Redis có redis-cli --hotkeys, rồi chỉ áp cho key nóng.`,
  `Cache warming. Cold start là lúc cache bắt đầu chạy khi còn lạnh, sau deploy, khởi động lại hoặc failover sang bản dự phòng rỗng: hit ratio 0%, toàn bộ lượt đọc rơi xuống database. Warming là nạp trước các key nhiều khả năng được đọc trước khi cho cache nhận tải thật. Giả định nạp 2.000 sản phẩm, mỗi lần 20 mili giây: một luồng mất 40 giây, khoảng 50 truy vấn mỗi giây; 10 luồng mất 4 giây, khoảng 500; cả hai dưới ngưỡng. Để người dùng làm ấm lúc 20 giờ thì tải lên tới 10.000. Nhắc lại: job 19 giờ 50 ở sự cố mở đầu có làm ấm, nhưng nạp dồn trong một giây với cùng TTL nên tự dựng bom hẹn giờ. Warming đúng phải kiểm soát tốc độ nạp và đặt TTL có jitter.`,
  `Sau failover, ngoài nạp trước, còn mở dần lưu lượng: định tuyến 10%, rồi 50%, rồi 100% người dùng tới cache mới, chỉ tăng bước khi hit ratio đủ cao và tải database còn xa ngưỡng; phần chưa mở nhận trang tĩnh hoặc bị từ chối bớt. Key ngoài danh sách ấm dần qua miss, được bảo vệ bởi single-flight và giới hạn tải. Danh sách key lấy từ nguồn đáng tin: sản phẩm sale, top key theo log. Giá: tốn công, nạp cả key không ai đọc, danh sách sai thì vô ích.`,
  `Cho học viên lập kế hoạch 5 phút. Nạp trước 2.000 key sale với 10 luồng, khoảng 4 giây, tốc độ giới hạn dưới ngưỡng, TTL có jitter; rồi mở dần lưu lượng theo hit ratio. Sai lầm hay gặp nhất: TTL cố định. Nạp lúc 19 giờ 55 với TTL 10 phút thì hết hạn lúc 20 giờ 05, giữa sale, lại một avalanche.`,
  `Công cụ ra quyết định: đọc cả năm dòng, vì nhiều dòng có thể cùng đúng; sự cố mở đầu là avalanche kèm stampede nên cần cả jitter và single-flight. Dòng 1 cold start: cả cache rỗng, hit ratio tăng dần từ gần 0. Dòng 2 avalanche: tụt ở một phần key theo chu kỳ TTL hoặc mất node. Dòng 3 stampede: rất nhiều truy vấn giống hệt trên một key. Dòng 4 penetration: id lạ trả 0 dòng. Dòng 5 hot key: một node nghẽn, hit ratio vẫn cao. Dòng 1 đến 4 đè database, dòng 5 đè một node cache. Stampede là cái giá thoáng qua lúc key mất hiệu lực; hot key là tải đều đặn lên một node.`,
  `Cho học viên chẩn đoán từng câu trước khi bấm. a: stampede, một key, truy vấn giống hệt. b: avalanche, nhiều key, chu kỳ khớp TTL. c: penetration, id lạ, kết quả rỗng. d: hot key. e: cold start, cả cache rỗng, còn avalanche chỉ mất một phần. Dễ nhầm a với b nhất: khác nhau ở số key.`,
  `Đánh đổi chung: mọi cơ chế đổi độ tươi hoặc chi phí lấy sự ổn định. Serve stale, L1, negative cache làm khách thấy dữ liệu cũ hơn; nhân bản, warming, khoá phân tán tốn công và tiền. Câu cần hỏi: dữ liệu này chịu cũ bao lâu, sự cố nào có thể xảy ra? Ảnh bìa chịu cũ 30 giây thì L1 và serve stale thoải mái; tồn kho lúc thanh toán thì đọc thẳng database.`,
  `Mỗi lớp bảo vệ có cách hỏng riêng; không nghĩ trước thì nó thành sự cố mới. Đi nhanh từng dòng, nhấn hai dòng: single-flight, người tải chết thì cả nhóm chờ, nên phải có giới hạn thời gian chờ và TTL khoá dài hơn thời gian tải; negative cache che bản ghi mới, nên TTL âm 30 đến 60 giây và xoá key âm khi tạo. Dòng cuối là nguyên tắc chung: không cơ chế nào thay được giới hạn tải riêng cho database. Cache giảm xác suất sự cố, giới hạn tải quyết định có sập dây chuyền hay không.`,
  `Ba điều mang về. Một: database dựa vào hit ratio; hãy biết khoảng đệm của mình. Hai: chẩn đoán trước, chặn sau, chặn nhiều lớp. Ba: mỗi cơ chế có giá và cách hỏng riêng, và không cơ chế nào thay được giới hạn tải riêng cho database. Đây là bài cuối của module Caching.`,
];

export default [
  P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17,
  P18, P19, P20, P21, P22, P23, P24, P25, P26, P27, P28, P29, P30, P31, P32, P33,
] satisfies Page[];
