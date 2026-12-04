// lesson: intro/what-is-system-design/overview
// code: INTRO 1.1
// source: content/00-intro/01-what-is-system-design/01-overview/content.md
// content-sha: d2c2d50438e8
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bullet,
  Chip,
  Compare,
  Credits,
  Diagram,
  Em,
  Fact,
  Label,
  Lede,
  Myth,
  Num,
  Photo,
  Point,
  QA,
  Quote,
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
  cv,
  toneColor,
  useFitScale,
} from '../../kit';
import kitchen from '@assets/photos/kitchen-flambe.jpg';

export const design: DesignSystem = {
  palette: { bg: '#07080B', text: '#F2EFE9', accent: '#8FA8FF' },
  fonts: {
    display: "'Newsreader', Georgia, serif",
    body: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  typeScale: { hero: 176, body: 38 },
  radius: 28,
};

const Page_ = defineStage({ code: 'INTRO 1.1', module: 'System Design là gì' });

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

/** Tên class / phương thức trong văn bản: mono, màu nhấn. */
const C = ({ children }: { children: ReactNode }) => (
  <span className="k-num" style={{ color: 'var(--k-accent)', fontSize: '0.9em', textTransform: 'none' }}>
    {children}
  </span>
);

/** Hộp class kiểu UML, đặt làm nhãn của một nút `Diagram`: tên (và «interface»), vạch ngăn, thành viên mono canh trái. */
const ClassCard = ({ name, iface, members, w }: { name: string; iface?: boolean; members: string[]; w: number }) => (
  <div style={{ width: w - 44 }}>
    {iface ? <div className="k-num" style={{ fontSize: 20, color: 'var(--k-muted)', letterSpacing: '.06em', marginBottom: 4 }}>«interface»</div> : null}
    <div style={{ fontSize: 31, fontWeight: 500 }}>{name}</div>
    <div style={{ height: 1, background: 'rgba(255,255,255,.16)', margin: '14px 0 12px' }} />
    <div style={{ textAlign: 'left' }}>
      {members.map((m) => (
        <div key={m} className="k-num" style={{ fontSize: 24, lineHeight: 1.55, color: 'var(--k-soft)', whiteSpace: 'nowrap' }}>
          {m}
        </div>
      ))}
    </div>
  </div>
);

/** Một lựa chọn của checkpoint (chữ cái mono + câu). */
const Opt = ({ k, children }: { k: string; children: ReactNode }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', fontSize: 32, lineHeight: 1.35, color: 'var(--k-soft)', textWrap: 'pretty' }}>
    <span className="k-num" style={{ color: 'var(--k-accent)' }}>{k}</span>
    <span>{children}</span>
  </div>
);

/** Ô "thuộc tính" của bảng triệu chứng: tên + định nghĩa ngắn. */
const Prop = ({ name, def }: { name: ReactNode; def?: string }) => (
  <div>
    <div style={{ color: 'var(--k-text)', fontWeight: 500 }}>{name}</div>
    {def ? <div style={{ fontSize: 26, color: 'var(--k-muted)', marginTop: 6, fontWeight: 300 }}>{def}</div> : null}
  </div>
);

/* ------------------------------------------------------------------ 1. bìa */

const P01: Page = () => (
  <Page_.Cover
    index="1.1"
    kicker="Mở đầu · HLD và LLD"
    title={
      <>
        System Design <Em>là gì</Em>?
      </>
    }
    question="Thiết kế hệ thống khác viết code ở chỗ nào, và khi nhận một câu hỏi thiết kế thì làm sao biết nó thuộc HLD (các thành phần phối hợp ra sao) hay LLD (bên trong một thành phần làm ra sao)?"
    scene={<SceneRacks width={1100} />}
  />
);
P01.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2. tình huống */

const P02: Page = () => (
  <Page_ fill eyebrow="Tình huống · app đặt xe" glow="tr" title={<>Hàm nào cũng đúng một mình, nhưng app <Em>hỏng ba kiểu</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '640px 1fr', gap: 70, alignItems: 'center', width: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
        <Stat value={10} unit="người" label="bản thử nghiệm trong công ty: chạy mượt" tone="ok" size={120} delay={200} labelW={520} />
        <Stat value={100000} unit="người" label="mở app cùng lúc ngày ra mắt (giả định)" tone="accent" size={132} delay={450} labelW={520} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <Toast icon="clock" tone="warn" title="App chậm dần" sub="tài xế gửi vị trí liên tục" delay={900} />
        <Toast icon="copy" tone="bad" title="Hai khách cùng “đặt thành công”" sub="cùng một chiếc xe, trong cùng một giây" delay={1200} />
        <Toast icon="server" tone="bad" title="19:00, một máy chủ ngừng" sub="kéo theo mọi khách đang kết nối vào máy đó" delay={1500} />
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 3. ba phản xạ */

const P03: Page = () => (
  <Page_ fill eyebrow="Vấn đề" glow="bl" title={<>Ba phản xạ đầu tiên, mỗi cái <Em>hỏng một kiểu</Em></>}>
    <Stack est={140}>
      <Row icon="bolt" tone="warn" title="Viết code nhanh hơn" body="Nút thắt nằm ở chỗ nhiều thứ phối hợp, không trong một hàm: hàm nhanh gấp đôi không cứu chuyện đặt trùng xe." delay={200} titleSize={52} />
      <Row icon="rack" tone="warn" title="Mua một máy to hơn" body="Máy nào cũng có trần, và vẫn chỉ có một máy: nó chết là cả hệ thống chết, như lúc 19:00." delay={450} titleSize={52} />
      <Row icon="copy" tone="bad" title="Chạy nhiều bản sao giống hệt nhau" body="Chịu tải tốt hơn, nhưng sinh vấn đề mới: hai bản sao có thể cùng giao một xe cho hai khách." delay={700} titleSize={52} />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ 4. cách 3: bản sao tự nhớ */

const P04: Page = () => (
  <Page_ fill eyebrow="Cách 3 · nhiều bản sao" glow="br" title={<>Mỗi bản sao <Em>tự nhớ</Em> xe nào trống, nên một xe về tay hai khách</>} titleSize="sm">
    <Diagram
      width={1500}
      height={500}
      maxScale={1.2}
      nodes={[
        { id: 'a', x: 120, y: 110, label: 'Khách A', icon: 'user', size: 'sm' },
        { id: 'b', x: 120, y: 390, label: 'Khách B', icon: 'user', size: 'sm' },
        { id: 's1', x: 600, y: 110, w: 330, h: 150, label: 'Bản sao 1', sub: 'tự nhớ: xe rảnh', icon: 'server', tone: 'warn' },
        { id: 's2', x: 600, y: 390, w: 330, h: 150, label: 'Bản sao 2', sub: 'tự nhớ: xe rảnh', icon: 'server', tone: 'warn' },
        { id: 'car', x: 1250, y: 250, w: 360, h: 180, label: 'Cùng một chiếc xe', sub: 'giao cho hai khách', icon: 'alert', tone: 'bad', breathe: true },
      ]}
      edges={[
        { from: 'a', to: 's1', dur: 3, label: 'đặt xe' },
        { from: 'b', to: 's2', dur: 3, delay: -1.2, label: 'đặt xe' },
        { from: 's1', to: 'car', tone: 'bad', dur: 3, delay: -0.4, label: 'giao' },
        { from: 's2', to: 'car', tone: 'bad', dur: 3, delay: -1.6, label: 'giao' },
      ]}
    />
    <Reveal delay={1400} style={{ marginTop: 18 }}>
      <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>Không bản nào biết bản kia vừa làm gì.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 5. câu hỏi thật sự */

const P05: Page = () => (
  <Page_ eyebrow="Câu hỏi thật sự" glow="c" title={<>Cả ba cách đều <Em>né</Em> cùng một câu hỏi</>}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 64 }}>
      <Quote size={80} delay={300}>
        Các thành phần phối hợp với nhau thế nào để hệ thống vẫn đúng khi tải tăng, và khi có thứ hỏng?
      </Quote>
      <Reveal delay={900}>
        <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
          <Chip tone="dim">không phải: hàm này đúng không</Chip>
          <Chip tone="accent">mà là: các thành phần phối hợp ra sao</Chip>
        </div>
      </Reveal>
      <Reveal delay={1200}>
        <Lede>Câu hỏi đó cần một mức suy nghĩ riêng, không phải thêm kỹ năng viết code.</Lede>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 6. phép ví dụ nhà hàng */

const P06: Page = () => (
  <Page_ eyebrow="Trực giác" glow="c" bleed>
    <Photo src={kitchen} alt="Bếp nhà hàng giờ cao điểm, ngọn lửa trên chảo" tone="mid" textSide="all" />
    <div style={{ position: 'absolute', left: 120, top: 200, maxWidth: 1500 }}>
      <Reveal delay={150}>
        <Text style={{ fontSize: 44, color: 'var(--k-soft)' }}>Viết code giống nấu một món ăn ngon.</Text>
      </Reveal>
      <Reveal delay={350} distance={30}>
        <div className="k-serif" style={{ fontSize: 120, lineHeight: 1.12, marginTop: 22 }}>
          System Design là <Em>vận hành cả nhà hàng</Em>
        </div>
      </Reveal>
    </div>
    <div style={{ position: 'absolute', left: 120, right: 120, bottom: 150, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
      <Reveal delay={800}>
        <Label style={{ color: 'var(--k-accent)' }}>HLD · sơ đồ mặt bằng</Label>
        <Text style={{ marginTop: 14, fontSize: 36 }}>Bếp, quầy gọi món, kho, đường đi của order.</Text>
      </Reveal>
      <Reveal delay={1050}>
        <Label style={{ color: 'var(--k-accent)' }}>LLD · bên trong từng trạm bếp</Label>
        <Text style={{ marginTop: 14, fontSize: 36 }}>Quy trình và công thức của từng trạm.</Text>
      </Reveal>
    </div>
  </Page_>
);
P06.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 7. chỗ phép ví dụ sai */

const P07: Page = () => (
  <Page_ fill eyebrow="Chỗ phép ví dụ sai" glow="tr" title={<>Nhân bản server thì nhanh, nhân bản <Em>dữ liệu dùng chung</Em> thì khó</>} titleSize="sm">
    <Compare
      left={{
        label: 'Nhà hàng',
        tone: 'warn',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 38 }}>
            <Bullet icon="clock" tone="warn" size={40}>Thuê thêm đầu bếp mất cả tuần</Bullet>
            <Bullet icon="alert" tone="warn" size={40}>Nhân viên nghỉ thì thấy ngay</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Phần mềm',
        tone: 'accent',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 38 }}>
            <Bullet icon="copy" tone="ok" size={40}>Nhân bản một server chỉ mất vài phút, nhưng dữ liệu dùng chung thì khó hơn nhiều</Bullet>
            <Bullet icon="alert" tone="bad" size={40}>Lỗi thường im lặng, khách phàn nàn mới biết</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8. ba triệu chứng */

const P08: Page = () => (
  <Page_ fill eyebrow="Ba triệu chứng" glow="tl" title={<>Ba câu hỏi <Em>không nằm trong hàm nào</Em></>}>
    <Table
      size={34}
      widths={['31%', '37%', '32%']}
      head={['Triệu chứng', 'Câu hỏi thật sự', 'Thuộc tính cần thiết kế']}
      rows={[
        ['App chậm khi nhiều người dùng cùng lúc', 'Tải tăng 10 lần, 100 lần thì sao?', <Prop key="s" name="Scalability" def="vẫn đáp ứng tốt khi tải tăng, không phải viết lại" />],
        ['Một máy chết là cả hệ thống chết', 'Một thành phần hỏng, phần còn lại có chạy tiếp?', <Prop key="r" name="Reliability" def="vẫn làm đúng việc khi một số thành phần hỏng" />],
        ['Hai khách cùng “đặt thành công” một xe', 'Ai là nơi duy nhất quyết định xe đã có chủ?', <Prop key="c" name="Đúng đắn của dữ liệu dùng chung" def="học ở module consistency" />],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 9. định nghĩa */

const P09: Page = () => (
  <Page_ fill eyebrow="Định nghĩa" glow="c" title={<>System Design là thiết kế <Em>sự phối hợp</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', gap: 72, alignItems: 'center', width: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
        <Quote size={50} delay={200}>
          Nghĩ về cách nhiều thành phần phối hợp với nhau để hệ thống đáp ứng yêu cầu, chạy ổn định và mở rộng được.
        </Quote>
        <Reveal delay={600}>
          <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>
            <b style={{ color: 'var(--k-soft)', fontWeight: 500 }}>Thành phần (component):</b> một service, một database, một hàng đợi, một bộ nhớ đệm… Cách chúng nói chuyện với nhau cũng là thiết kế.
          </Text>
        </Reveal>
      </div>
      <div style={{ alignSelf: 'stretch', background: 'var(--k-line)' }} />
      <div>
        <Reveal delay={800}>
          <Label>Với app đặt xe, đó là</Label>
        </Reveal>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 28 }}>
          <Bullet icon="users" tone="accent" size={36} delay={950}>Xử lý 100.000 người đồng thời thế nào?</Bullet>
          <Bullet icon="globe" tone="accent" size={36} delay={1100}>Cập nhật vị trí tài xế theo thời gian thực ra sao?</Bullet>
          <Bullet icon="lock" tone="accent" size={36} delay={1250}>Tránh hai khách đặt cùng một xe thế nào?</Bullet>
          <Bullet icon="server" tone="accent" size={36} delay={1400}>Một server chết, hệ thống có chạy tiếp không?</Bullet>
          <Bullet icon="chart" tone="accent" size={36} delay={1550}>Tối ưu chi phí vận hành thế nào?</Bullet>
        </div>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 10. ví dụ: con số */

/** Một dòng phép tính mono (các bước của ví dụ chạy tay). */
const Calc = ({ children }: { children: ReactNode }) => (
  <div className="k-num" style={{ fontSize: 30, color: 'var(--k-muted)', letterSpacing: '.02em', marginTop: 18 }}>
    {children}
  </div>
);

const P10: Page = () => (
  <Page_ fill eyebrow="Ví dụ chạy tay · giả định" glow="tl" title={<>Con số sinh ra <Em>quyết định thiết kế</Em></>}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 60 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', gap: 72 }}>
        <div>
          <Stat value={4000} unit="cập nhật/giây" label="vị trí tài xế gửi về" tone="accent" size={150} delay={250} labelW={720} />
          <Reveal delay={600}>
            <Calc>20.000 tài xế online ÷ 5 giây/lần = 4.000</Calc>
          </Reveal>
        </div>
        <div style={{ background: 'var(--k-line)' }} />
        <div>
          <Stat value={345600000} unit="/ngày" label="bản ghi nếu lưu hết mọi cập nhật (khoảng 346 triệu)" tone="warn" size={104} delay={550} labelW={720} />
          <Reveal delay={900}>
            <Calc>4.000 × 86.400 giây/ngày = 345.600.000</Calc>
          </Reveal>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        <Fact tag="Câu hỏi thiết kế 1" delay={1300} size={42}>Một máy có chịu nổi 4.000 lần ghi mỗi giây không?</Fact>
        <Fact tag="Câu hỏi thiết kế 2" delay={1500} size={42}>Cần lưu lịch sử vị trí, hay chỉ vị trí mới nhất?</Fact>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 11. checkpoint 1 */

const P11: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Câu nào <Em>không</Em> sửa được trong một hàm?</>}>
    <QA
      q="Bốn câu hỏi về app đặt xe. Những câu nào không thể giải chỉ bằng cách sửa bên trong một hàm duy nhất?"
      qSize={46}
      extra={
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px 64px' }}>
          <Opt k="a">Hàm tính giá cước trả sai khi quãng đường bằng 0 km.</Opt>
          <Opt k="b">Nhận 4.000 cập nhật vị trí mỗi giây mà không chậm, khi một máy không đủ sức?</Opt>
          <Opt k="c">Máy chủ chết thì khách còn đặt được xe không?</Opt>
          <Opt k="d">Hai khách ở hai máy chủ khác nhau cùng đặt một xe: chọn đúng một người bằng cách nào?</Opt>
        </div>
      }
      aSize={32}
      a={
        <>
          <b style={{ color: 'var(--k-ok)' }}>b, c và d.</b> (a) nằm gọn trong một hàm, sửa hàm là xong. (b), (c), (d) nói về sự phối hợp giữa nhiều máy hoặc nhiều người dùng đồng thời. Riêng (d): mỗi máy chỉ thấy trạng thái của mình, nên cần một nơi quyết định chung.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 12. HLD */

const P12: Page = () => (
  <Page_ fill eyebrow="High-Level Design · HLD" glow="c" title={<>HLD nhìn <Em>từ xa</Em>: hộp là service, mũi tên là giao tiếp</>} titleSize="sm">
    <Diagram
      width={1640}
      height={540}
      maxScale={1.15}
      nodes={[
        { id: 'r', x: 120, y: 150, label: 'App khách', icon: 'users', size: 'sm' },
        { id: 'd', x: 120, y: 410, label: 'App tài xế', icon: 'phone', size: 'sm' },
        { id: 'gw', x: 500, y: 280, w: 270, h: 170, label: 'Cổng vào', sub: 'nhận mọi yêu cầu', icon: 'globe', tone: 'accent', breathe: true },
        { id: 'bk', x: 930, y: 150, w: 260, label: 'Dịch vụ đặt xe', icon: 'server', size: 'sm' },
        { id: 'loc', x: 930, y: 410, w: 260, label: 'Dịch vụ vị trí', icon: 'server', size: 'sm' },
        { id: 'db', x: 1460, y: 70, w: 270, h: 118, label: 'DB đặt xe', icon: 'database', size: 'sm' },
        { id: 'nt', x: 1460, y: 240, w: 270, h: 118, label: 'Dịch vụ thông báo', icon: 'bolt', size: 'sm' },
        { id: 'fast', x: 1460, y: 440, w: 270, h: 140, label: 'Kho vị trí', sub: 'truy cập nhanh', icon: 'cache', size: 'sm' },
      ]}
      edges={[
        { from: 'r', to: 'gw', dur: 3.2 },
        { from: 'd', to: 'gw', dur: 3.2, delay: -1.1 },
        { from: 'gw', to: 'bk', dur: 3.2, delay: -0.5 },
        { from: 'gw', to: 'loc', dur: 3.2, delay: -1.6 },
        { from: 'bk', to: 'db', dur: 3.2, delay: -0.8 },
        { from: 'bk', to: 'nt', dur: 3.2, delay: -2.0 },
        { from: 'loc', to: 'fast', dur: 3.2, delay: -1.3 },
      ]}
    />
    <Reveal delay={1500} style={{ marginTop: 18 }}>
      <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>Chỉ thấy ai nói chuyện với ai; không có class hay hàm bên trong các hộp.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 13. LLD */

const P13: Page = () => (
  <Page_ eyebrow="Low-Level Design · LLD" glow="br" title={<>LLD <Em>phóng to</Em> vào Dịch vụ đặt xe</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1155px 1fr', gap: 56, alignItems: 'center' }}>
      <Diagram
        width={1100}
        height={580}
        scale={1.05}
        nodes={[
          { id: 'bs', x: 300, y: 110, w: 580, h: 150, label: <ClassCard name="BookingService" members={['+book(riderId, driverId) Booking']} w={580} />, tone: 'accent' },
          { id: 'bk', x: 900, y: 110, w: 320, h: 220, label: <ClassCard name="Booking" members={['-status', '+confirm()', '+cancel()']} w={320} /> },
          { id: 'dr', x: 900, y: 450, w: 320, h: 220, label: <ClassCard name="Driver" members={['-status', '+reserve() bool', '+release()']} w={320} /> },
          { id: 'rp', x: 300, y: 450, w: 420, h: 230, label: <ClassCard name="DriverRepository" iface members={['+findById(id) Driver', '+save(driver)']} w={420} /> },
        ]}
        edges={[
          { from: 'bs', to: 'rp', dur: 3.2, label: 'dùng' },
          { from: 'bs', to: 'bk', dur: 3.2, delay: -1, dashed: true, label: 'tạo' },
          { from: 'bk', to: 'dr', dur: 3.2, delay: -2, label: 'giữ chỗ khi confirm' },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        <Reveal delay={900}>
          <Label>Interface</Label>
          <Text style={{ marginTop: 10, fontSize: 32 }}>Mô tả “cần làm được gì”, không nói làm bằng cách nào: bên dưới có thể là bất kỳ kho dữ liệu nào.</Text>
        </Reveal>
        <Reveal delay={1150}>
          <Label>Driver</Label>
          <Text style={{ marginTop: 10, fontSize: 32 }}>Một xe cùng tài xế đang nhận chuyến.</Text>
        </Reveal>
        <Reveal delay={1400}>
          <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>Mỗi class một trách nhiệm rõ. Đây là chỗ của OOP, SOLID, Design Patterns.</Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 14–15. so sánh HLD / LLD */

const hld = <Chip tone="accent">HLD</Chip>;
const lld = <Chip tone="ok">LLD</Chip>;

const P14: Page = () => (
  <Page_ fill eyebrow="So sánh · 1/2" glow="tr" title={<>Khác nhau trước hết ở <Em>đơn vị thiết kế</Em></>}>
    <div style={{ width: '100%' }}>
      <Table
        size={34}
        widths={['22%', '39%', '39%']}
        head={['Tiêu chí', hld, lld]}
        hi={1}
        rowH={104}
        rows={[
          ['Phạm vi', 'Toàn hệ thống', 'Bên trong một ứng dụng/service'],
          ['Đơn vị thiết kế', 'Service, server, database', 'Class, object, interface, method'],
          ['Câu hỏi chính', 'Gồm những thành phần nào, giao tiếp ra sao?', 'Bên trong từng thành phần thiết kế và lập trình thế nào?'],
          ['Mục tiêu', 'Scalability, reliability', 'Maintainability, extensibility'],
        ]}
      />
      <Reveal delay={1100} style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 30, color: 'var(--k-muted)' }}>
          <b style={{ color: 'var(--k-soft)', fontWeight: 500 }}>Maintainability:</b> code dễ hiểu, dễ sửa. <b style={{ color: 'var(--k-soft)', fontWeight: 500 }}>Extensibility:</b> dễ thêm tính năng mà không viết lại phần cũ.
        </Text>
      </Reveal>
    </div>
  </Page_>
);

const P15: Page = () => (
  <Page_ fill eyebrow="So sánh · 2/2" glow="bl" title={<>…và ở <Em>cách kiểm thử</Em>, sơ đồ, kết quả</>}>
    <div style={{ width: '100%' }}>
      <Table
        size={34}
        widths={['22%', '39%', '39%']}
        head={['Tiêu chí', hld, lld]}
        hi={2}
        rowH={104}
        rows={[
          ['Kiến thức nền', 'Hệ phân tán, dữ liệu, mạng', 'OOP, SOLID, Design Patterns'],
          ['Sơ đồ thường dùng', 'Sơ đồ kiến trúc, luồng dữ liệu', 'Class, sequence, state diagram'],
          ['Cách kiểm thử', 'Load test, chaos test (cố ý làm hỏng một thành phần)', 'Unit test, integration test'],
          ['Kết quả', 'Kiến trúc tổng thể của hệ thống', 'Bản thiết kế chi tiết để lập trình'],
        ]}
      />
      <Reveal delay={1100} style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 30, color: 'var(--k-muted)' }}>Ranh giới không phải đường kẻ cứng: xử lý đồng thời, xử lý lỗi xuất hiện ở cả hai mức.</Text>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 16. cùng yêu cầu, mức HLD */

const P16: Page = () => (
  <Page_ fill eyebrow="Không giao một xe cho hai khách · HLD" glow="c" title={<>Ở mức HLD: <Em>một nơi duy nhất</Em> quyết định xe đã có chủ</>} titleSize="sm">
    <Diagram
      width={1640}
      height={500}
      maxScale={1.15}
      nodes={[
        { id: 'a', x: 110, y: 110, label: 'Khách A', icon: 'user', size: 'sm' },
        { id: 'b', x: 110, y: 390, label: 'Khách B', icon: 'user', size: 'sm' },
        { id: 's1', x: 480, y: 110, w: 240, label: 'Dịch vụ đặt xe', sub: 'bản sao 1', icon: 'server', size: 'sm' },
        { id: 's2', x: 480, y: 390, w: 240, label: 'Dịch vụ đặt xe', sub: 'bản sao 2', icon: 'server', size: 'sm' },
        { id: 'kv', x: 960, y: 250, w: 400, h: 200, label: 'Một kho trạng thái xe', sub: 'giữ chỗ nếu còn trống · nguyên tử', icon: 'database', tone: 'accent', breathe: true },
        { id: 'ok', x: 1450, y: 110, w: 300, h: 118, label: 'Một lệnh thành công', icon: 'check', tone: 'ok', size: 'sm' },
        { id: 'no', x: 1450, y: 390, w: 300, h: 118, label: 'Lệnh kia thất bại', icon: 'cross', tone: 'bad', size: 'sm' },
      ]}
      edges={[
        { from: 'a', to: 's1', dur: 3 },
        { from: 'b', to: 's2', dur: 3, delay: -1.2 },
        { from: 's1', to: 'kv', dur: 3, delay: -0.4 },
        { from: 's2', to: 'kv', dur: 3, delay: -1.6 },
        { from: 'kv', to: 'ok', tone: 'ok', dur: 3, delay: -0.8 },
        { from: 'kv', to: 'no', tone: 'bad', dashed: true, pulse: false },
      ]}
    />
    <Reveal delay={1500} style={{ marginTop: 14 }}>
      <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>Nguyên tử: xảy ra trọn vẹn hoặc không xảy ra, không bị xen giữa. Không để mỗi bản sao tự nhớ.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 17. cùng yêu cầu, mức LLD */

/** Cạnh quay về vẽ tay: cung vòng phía trên hàng trạng thái (Diagram chỉ nối thẳng/cong nhẹ, cạnh này sẽ đè lên các nút). */
const ReturnArc = ({ x1, x2, y, top, label }: { x1: number; x2: number; y: number; top: number; label: string }) => {
  const midY = (2 * y + 6 * top) / 8;
  return (
    <svg className="k-dg-svg" width={1640} height={560} viewBox="0 0 1640 560" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <g className="k-in" style={cv({ '--d': '900ms', '--fy': '0px', color: toneColor('ok') })}>
        <path className="k-edge" d={`M${x1} ${y} C${x1} ${top}, ${x2} ${top}, ${x2} ${y}`} stroke={toneColor('ok')} data-dash={1} />
        <path className="k-ah" d="M-15 -9 L0 0 L-15 9" stroke={toneColor('ok')} transform={`translate(${x2} ${y}) rotate(90)`} />
        <text className="k-elabel" x={(x1 + x2) / 2} y={midY + 8} textAnchor="middle">
          {label}
        </text>
      </g>
    </svg>
  );
};

const P17: Page = () => (
  <Page_ fill eyebrow="Không giao một xe cho hai khách · LLD" glow="br" title={<>Ở mức LLD: <C>reserve()</C> chỉ thành công khi xe <Em>RẢNH</Em></>} titleSize="sm">
    <Scaled w={1640} h={560} max={1.15}>
      <Diagram
        width={1640}
        height={560}
        scale={1}
        nodes={[
          { id: 'free', x: 180, y: 215, w: 280, h: 130, label: 'RẢNH', icon: 'check', tone: 'ok' },
          { id: 'held', x: 820, y: 215, w: 280, h: 130, label: 'ĐÃ GIỮ', icon: 'lock', tone: 'accent', breathe: true },
          { id: 'run', x: 1460, y: 215, w: 280, h: 130, label: 'ĐANG CHẠY', icon: 'globe' },
          { id: 'fail', x: 820, y: 475, w: 360, h: 130, label: 'trả false', sub: 'báo thất bại', icon: 'cross', tone: 'bad' },
          { id: 'bk', x: 1460, y: 475, w: 360, h: 150, label: 'Booking xử lý', sub: 'thử xe khác · báo khách', icon: 'gear', tone: 'warn' },
        ]}
        edges={[
          { from: 'free', to: 'held', dur: 3, label: 'reserve() ok' },
          { from: 'held', to: 'run', dur: 3, delay: -1.2, label: 'khách lên xe' },
          { from: 'held', to: 'fail', tone: 'bad', dashed: true, dur: 3, delay: -0.6, label: 'reserve() lần 2' },
          { from: 'fail', to: 'bk', tone: 'warn', dur: 3, delay: -1.8 },
        ]}
      />
      <ReturnArc x1={1460} x2={180} y={138} top={14} label="release() · huỷ hoặc kết thúc" />
    </Scaled>
    <Reveal delay={1500} style={{ marginTop: 14 }}>
      <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>Trạng thái của một <C>Driver</C> trong Dịch vụ đặt xe: chỉ đi tiếp khi đúng trạng thái.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 18. hai độ cao bổ sung nhau */

const P18: Page = () => (
  <Page_ fill eyebrow="Cùng một yêu cầu, hai độ cao" glow="tl" title={<>Hai lời giải <Em>bổ sung</Em>, không thay nhau</>}>
    <div style={{ width: '100%' }}>
      <Table
        size={34}
        widths={['24%', '38%', '38%']}
        head={['', hld, lld]}
        rowH={120}
        rows={[
          ['Đơn vị thiết kế', 'Service, kho dữ liệu', 'Class, phương thức, trạng thái'],
          ['Cách kiểm thử', 'Hai app gửi lệnh cùng lúc: chỉ một thành công', <span key="t">Gọi <C>reserve()</C> lần hai trên cùng một <C>Driver</C>: phải thất bại</span>],
          ['Hỏng thì lộ ra', 'Hai bản sao server cùng giao một xe', 'Quên kiểm tra trạng thái, hoặc hai luồng cùng thấy xe RẢNH'],
        ]}
      />
      <Reveal delay={1100} style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 30, color: 'var(--k-muted)' }}>Cài đặt cụ thể (khoá, giao dịch, kiểm soát đồng thời) học ở các module cơ sở dữ liệu và concurrency.</Text>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 19. quyết định */

const P19: Page = () => (
  <Page_ fill eyebrow="Xếp câu hỏi vào đúng mức" glow="tr" title={<>Hỏi theo thứ tự: <Em>đơn vị</Em> đang bàn là gì?</>}>
    <Table
      size={32}
      widths={['7%', '57%', '36%']}
      rowH={90}
      head={['#', 'Câu hỏi', 'Nếu có']}
      rows={[
        [<Num key="1">1</Num>, 'Đơn vị đang bàn là service, server, database, hàng đợi, bộ nhớ đệm?', hld],
        [<Num key="2">2</Num>, 'Đơn vị đang bàn là class, interface, phương thức, pattern?', lld],
        [<Num key="3">3</Num>, '“Bao nhiêu người cùng lúc”, “máy chết thì sao”, “dữ liệu nằm ở đâu”?', hld],
        [<Num key="4">4</Num>, '“Ai chịu trách nhiệm gì trong code”, “thêm loại mới mà không sửa code cũ”?', lld],
        [<Num key="5">5</Num>, 'Thuộc cả hai, như “không giao trùng xe”?', <span key="5b">Tách đôi: <b>ai quyết định</b> (HLD), rồi <b>bằng cách nào trong code</b> (LLD)</span>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 20. checkpoint 2 */

const P20: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>HLD hay LLD? <Em>Đơn vị</Em> nào?</>}>
    <QA
      q="Xếp mỗi câu vào HLD hay LLD, và nói đơn vị thiết kế bạn dựa vào."
      qSize={56}
      extra={
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px 64px' }}>
          <Opt k="1">Nên chia app đặt xe thành những service nào?</Opt>
          <Opt k="2">
            Class <C>Driver</C> nên có những phương thức nào?
          </Opt>
          <Opt k="3">Vị trí tài xế lưu trong database thường hay trong kho truy cập nhanh?</Opt>
          <Opt k="4">Thêm loại phương tiện “xe máy điện” mà không sửa code đặt xe hiện có?</Opt>
        </div>
      }
      aSize={34}
      a={
        <>
          (1) <b style={{ color: 'var(--k-accent)' }}>HLD</b>, service. (2) <b style={{ color: 'var(--k-ok)' }}>LLD</b>, class và phương thức. (3) <b style={{ color: 'var(--k-accent)' }}>HLD</b>, kho dữ liệu: ta chọn thành phần nào giữ dữ liệu, chưa bàn class nào; đừng xếp vào LLD chỉ vì có chữ “lưu”. (4) <b style={{ color: 'var(--k-ok)' }}>LLD</b>, class/interface: câu hỏi về extensibility.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 21. checkpoint 3 */

const P21: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>LLD <Em>hoàn hảo</Em> có cứu được HLD sai?</>}>
    <QA
      qSize={54}
      q={
        <>
          HLD cho mỗi bản sao server tự nhớ xe nào đang rảnh trong bộ nhớ của mình, nhưng <C>Driver.reserve()</C> được cài hoàn hảo (kiểm tra trạng thái đúng). Hệ thống có còn giao trùng xe không?
        </>
      }
      a={
        <>
          <b style={{ color: 'var(--k-bad)' }}>Có.</b> <C>reserve()</C> chỉ bảo vệ trạng thái của đối tượng <C>Driver</C> trong một bản sao. Hai bản sao, hai đối tượng riêng: cả hai thấy xe RẢNH, cả hai giữ chỗ thành công. Lời giải đúng ở mức LLD không thay được mức HLD (phải có một nơi quyết định), và ngược lại.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 22. đánh đổi: khó / dễ đảo ngược */

const P22: Page = () => (
  <Page_ fill eyebrow="Đánh đổi · trade-off" glow="tl" title={<>Nghĩ kỹ thứ <Em>khó đảo ngược</Em></>}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 36 }}>
      <Reveal delay={150}>
        <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>Đầu tư thiết kế sớm đổi lấy ít bất ngờ về sau, nhưng tốn thời gian và có thể thiết kế cho một tương lai không đến.</Text>
      </Reveal>
      <Compare
        maxH={470}
        left={{
          label: 'Khó đảo ngược',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <div className="k-serif" style={{ fontSize: 48, lineHeight: 1.15 }}>Mô hình dữ liệu, ranh giới giữa các service</div>
              <Bullet icon="alert" tone="warn" size={36}>Nghĩ kỹ từ đầu: sửa về sau tốn rất nhiều</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Dễ đảo ngược',
          tone: 'ok',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <div className="k-serif" style={{ fontSize: 48, lineHeight: 1.15 }}>Chọn thư viện, thêm bộ nhớ đệm khi đo thấy cần</div>
              <Bullet icon="check" tone="ok" size={36}>Chọn bản đơn giản trước, đo, rồi thêm</Bullet>
            </div>
          ),
        }}
      />
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 23. đánh đổi: khi nào không cần */

const P23: Page = () => (
  <Page_ fill eyebrow="Thiết kế bao nhiêu là đủ" glow="br" title={<>Nhiều khi một máy chủ cộng một database <Em>là thiết kế đúng</Em></>} titleSize="sm">
    <div style={{ display: 'grid', gridTemplateColumns: '836px 1fr', gap: 70, alignItems: 'center', width: '100%' }}>
      <Diagram
        width={760}
        height={500}
        scale={1.1}
        nodes={[
          { id: 'u', x: 110, y: 170, label: 'Người dùng', icon: 'users', size: 'sm' },
          { id: 's', x: 400, y: 170, label: 'Một máy chủ', icon: 'server', tone: 'ok', size: 'sm', breathe: true },
          { id: 'db', x: 660, y: 170, w: 190, label: 'Database', icon: 'database', tone: 'ok', size: 'sm' },
          { id: 'bk', x: 660, y: 410, w: 190, h: 110, label: 'Sao lưu', icon: 'copy', size: 'sm' },
        ]}
        edges={[
          { from: 'u', to: 's', dur: 3 },
          { from: 's', to: 'db', tone: 'ok', dur: 3, delay: -1.2 },
          { from: 'db', to: 'bk', dashed: true, pulse: false },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
        <div>
          <Reveal delay={600}>
            <Label style={{ color: 'var(--k-ok)' }}>Không cần thiết kế quy mô lớn khi</Label>
          </Reveal>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 20 }}>
            <Bullet icon="users" tone="ok" size={34} delay={750}>Công cụ nội bộ vài chục người dùng</Bullet>
            <Bullet icon="file" tone="ok" size={34} delay={900}>Bản thử nghiệm để kiểm chứng ý tưởng</Bullet>
            <Bullet icon="gauge" tone="ok" size={34} delay={1050}>Tải thực tế nhỏ hơn rất xa giới hạn một máy</Bullet>
          </div>
        </div>
        <div>
          <Reveal delay={1300}>
            <Label style={{ color: 'var(--k-warn)' }}>Chỉ phức tạp hơn khi yêu cầu đòi</Label>
          </Reveal>
          <Reveal delay={1450} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 20 }}>
            <Chip tone="warn">tải lớn</Chip>
            <Chip tone="warn">dữ liệu lớn</Chip>
            <Chip tone="warn">cần chịu lỗi</Chip>
            <Chip tone="warn">nhiều đội cùng sửa</Chip>
          </Reveal>
        </div>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 24. hỏng thì sao */

const P24: Page = () => (
  <Page_ fill eyebrow="Hỏng thì sao" glow="bl" title={<>Hai kiểu hỏng, <Em>ngược chiều</Em> nhau</>}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 32 }}>
      <Compare
        maxH={560}
        icon="alert"
        left={{
          label: 'Bỏ qua thiết kế',
          tone: 'bad',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Bullet icon="alert" tone="bad" size={36}>Chạy tốt lúc nhỏ, rồi sập hoặc sai dữ liệu đúng lúc đông người nhất</Bullet>
              <Bullet icon="alert" tone="bad" size={36}>Sửa lúc đó đắt: dữ liệu và người dùng thật đã ở trong hệ thống</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Thiết kế quá tay',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Bullet icon="layers" tone="warn" size={36}>Mỗi thành phần thêm: thêm chỗ hỏng, chi phí, người vận hành, chỗ để người mới đọc lạc</Bullet>
              <Bullet icon="users" tone="warn" size={36}>Đội 5 người, 6 service và một cụm hàng đợi cho 80 người dùng nội bộ: thời gian dồn vào hạ tầng</Bullet>
            </div>
          ),
        }}
      />
      <Reveal delay={1100}>
        <Text style={{ fontSize: 34 }}>
          <b style={{ color: 'var(--k-ok)', fontWeight: 500 }}>Giảm thiểu cả hai:</b> bắt đầu từ yêu cầu và con số thật; chỉ thêm thành phần khi có áp lực cụ thể.
        </Text>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 25. checkpoint 4 */

const P25: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Sáu microservice cho <Em>80 người</Em>?</>}>
    <QA
      qSize={48}
      q="Đội 5 người làm công cụ đặt phòng họp nội bộ cho 80 nhân viên. Trưởng nhóm đề xuất chia thành 6 microservice và thêm hàng đợi tin nhắn “để sau này scale”. Nêu hai hậu quả, và một câu hỏi bạn sẽ hỏi trước khi quyết định."
      a={
        <>
          Hậu quả: (1) thêm thứ có thể hỏng và phải vận hành, đội 5 người mất thời gian cho hạ tầng thay vì tính năng; (2) giao tiếp giữa nhiều service sinh thêm lỗi phối hợp mà một ứng dụng đơn lẻ không có. Câu hỏi: <b style={{ color: 'var(--k-ok)' }}>tải thực tế dự kiến bao nhiêu, và có yêu cầu nào mà một máy cộng một database không đáp ứng được?</b> “Sau này scale” không phải yêu cầu.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 26. bản đồ khoá học */

const P26: Page = () => (
  <Page_ fill eyebrow="Khoá học đặt từng thứ ở đâu" glow="tr" title={<>HLD, LLD cũng là <Em>hai trục</Em> của khoá học</>}>
    <div style={{ width: '100%' }}>
      <Table
        size={38}
        widths={['10%', '30%', '36%', '24%']}
        rowH={160}
        head={['Mức', 'Học khái niệm', 'Luyện bằng bài toán', 'Phỏng vấn']}
        rows={[
          [hld, 'Track High-Level Design', 'Bài toán thực hành HLD (vd rút gọn link, hệ thống thông báo)', 'Phỏng vấn HLD'],
          [lld, 'Track Low-Level Design', 'Bài toán thực hành LLD (vd đặt chỗ, máy trạng thái)', 'Phỏng vấn LLD'],
        ]}
      />
      <Reveal delay={900} style={{ marginTop: 34 }}>
        <Text style={{ fontSize: 32, color: 'var(--k-muted)' }}>Track là một mảng lớn gồm nhiều module; mỗi module gồm vài bài.</Text>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 27. hiểu lầm */

const P27: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="tl" title={<>Ba điều <Em>nghe có lý</Em> nhưng sai</>}>
    <Stack est={150}>
      <Myth delay={200} myth="System Design là vẽ sơ đồ có Kafka, Kubernetes, microservices." why="vì hình mẫu phổ biến là sơ đồ nhiều hộp" truth="Sơ đồ là kết quả; việc chính là suy ra vì sao mỗi hộp có mặt." />
      <Myth delay={400} myth="HLD quan trọng, LLD chỉ là viết code." why="vì LLD trông gần code" truth="Một nửa lời giải “không giao trùng xe” nằm ở cách thiết kế class." />
      <Myth delay={600} myth="Có một kiến trúc đúng duy nhất." why="vì sách thường trình bày một lời giải" truth="Mỗi lời giải là một bộ đánh đổi cho một bộ yêu cầu." />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ 28. cần nhớ + ghi công */

const P28: Page = () => (
  <Page_ eyebrow="Cần nhớ" glow="tr" title={<>Ba điều <Em>mang về</Em></>}>
    <Point n="01" delay={200} title="System Design là thiết kế sự phối hợp giữa các thành phần" body="Để hệ thống vẫn đúng, vẫn chạy, vẫn đổi được khi tải tăng hoặc có thứ hỏng." />
    <Point n="02" delay={420} title="HLD vẽ thành phần và đường giao tiếp; LLD thiết kế bên trong" body="Cùng một yêu cầu thường có lời giải ở cả hai mức, và mức này không thay được mức kia." />
    <Point n="03" delay={640} title="Thiết kế vừa đủ, theo yêu cầu và con số thật" body="Thiết kế quá tay cũng là một kiểu hỏng." />
    <Credits items={[{ title: 'Trực giác: Flambéing pork in the kitchen of a restaurant in Canada', author: 'Marc-Lautenbacher', license: 'CC BY-SA 4.0' }]} />
  </Page_>
);

/* ------------------------------------------------------------------ meta, ghi chú diễn giả */

export const meta: SlideMeta = {
  title: '1.1 · System Design là gì? HLD và LLD',
  createdAt: '2026-12-04T07:07:25.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1 Bìa
  'Bài mở đầu cả khoá. Câu hỏi trung tâm: thiết kế hệ thống khác viết code ở chỗ nào, và khi nhận một câu hỏi thiết kế thì làm sao biết nó thuộc HLD, tức các thành phần phối hợp ra sao, hay LLD, tức bên trong một thành phần làm ra sao. Cuối bài các bạn sẽ có một cách hỏi để tự xếp.',
  // 2 Tình huống
  'Một lập trình viên làm app đặt xe. Bản thử nghiệm chạy mượt với 10 người trong công ty, hàm nào cũng có test. Ngày ra mắt, khoảng 100.000 người mở app cùng lúc, con số giả định. Cùng một buổi tối ba chuyện xảy ra: app chậm dần vì tài xế gửi vị trí liên tục; hai khách bấm đặt cùng một chiếc xe trong cùng một giây và cả hai nhận đặt thành công; 19 giờ một máy chủ ngừng, kéo theo mọi khách đang nối vào máy đó. Hỏi lớp: không hàm nào sai khi chạy một mình. Vậy cái gì sai?',
  // 3 Ba phản xạ
  'Ba phản xạ đầu tiên của hầu hết lập trình viên. Một, viết code nhanh hơn: nhưng nút thắt là bao nhiêu yêu cầu đổ vào cùng lúc, dữ liệu nằm ở đâu, không nằm trong hàm. Hai, mua máy to hơn: đỡ được chuyện chậm một phần, nhưng máy nào cũng có trần và vẫn chỉ có một máy. Ba, chạy nhiều bản sao: chịu tải tốt hơn, nhưng sinh vấn đề mới mà trang sau cho thấy.',
  // 4 Cách 3
  'Nhìn kỹ cách thứ ba. Mỗi bản sao tự nhớ xe nào còn trống trong bộ nhớ của nó. Khách A vào bản sao 1, khách B vào bản sao 2, cả hai bản đều thấy xe rảnh, và cả hai giao cùng một chiếc xe. Không bản nào biết bản kia vừa làm gì. Nhớ hình này, cuối bài ta quay lại.',
  // 5 Câu hỏi thật
  'Cả ba cách đều né cùng một câu hỏi: các thành phần phối hợp với nhau thế nào để hệ thống vẫn đúng khi tải tăng và khi có thứ hỏng. Câu hỏi đổi từ hàm này đúng không sang các thành phần phối hợp ra sao. Đó là một mức suy nghĩ riêng, không phải thêm kỹ năng viết code.',
  // 6 Phép ví dụ
  'Một hình dung: viết code giống nấu một món ăn ngon, bạn lo công thức, độ chín, gia vị. Thiết kế hệ thống giống vận hành cả nhà hàng: bếp ở đâu, quầy gọi món nối với bếp thế nào, kho ở đâu, order đi qua những khâu nào, và chuyện gì xảy ra khi một đầu bếp nghỉ đột xuất giữa giờ cao điểm. Hai mức nhìn nhà hàng đó chính là HLD, sơ đồ mặt bằng, và LLD, quy trình và công thức bên trong từng trạm bếp.',
  // 7 Chỗ sai
  'Phép ví dụ nào cũng có chỗ sai. Thuê thêm đầu bếp mất cả tuần, còn nhân bản một server chỉ mất vài phút; nhưng nhân bản dữ liệu dùng chung thì khó hơn nhiều, đó chính là chuyện hai khách đặt trùng xe. Và nhân viên nghỉ thì thấy ngay, còn lỗi trong hệ thống thường im lặng, đến khi khách phàn nàn mới biết.',
  // 8 Ba triệu chứng
  'Quay lại buổi tối ra mắt: mỗi triệu chứng chỉ ra một câu hỏi mà nhìn vào một hàm sẽ không bao giờ thấy. Chậm khi đông: tải tăng 10 lần, 100 lần thì sao, đó là scalability, vẫn đáp ứng tốt khi tải tăng mà không phải viết lại từ đầu. Một máy chết là chết cả: đó là reliability, tiếp tục làm đúng việc kể cả khi vài thành phần hỏng. Đặt trùng xe: ai là nơi duy nhất quyết định một xe đã có chủ; đó là tính đúng đắn của dữ liệu dùng chung, học kỹ ở module consistency.',
  // 9 Định nghĩa
  'Giờ mới định nghĩa. System Design là nghĩ về cách nhiều thành phần phối hợp với nhau để hệ thống đáp ứng yêu cầu, chạy ổn định và mở rộng được. Coding giải một bài toán cụ thể; System Design quyết định các mảnh ghép nằm ở đâu, nói chuyện thế nào, và chuyện gì xảy ra khi một mảnh hỏng. Thành phần là bất cứ phần nào có vai trò riêng: service, database, hàng đợi, bộ nhớ đệm. Với app đặt xe, đó là năm câu hỏi bên phải.',
  // 10 Ví dụ số
  'Con số làm cho câu hỏi cụ thể. Giả định minh hoạ: 20.000 tài xế online, mỗi người gửi vị trí 5 giây một lần. 20.000 chia 5 là 4.000 cập nhật mỗi giây. Nếu lưu hết: 4.000 nhân 86.400 giây một ngày là 345,6 triệu bản ghi mỗi ngày, khoảng 346 triệu. Chưa cần biết 4.000 là nhiều hay ít, bài sau sẽ dạy ước tính. Điều cần thấy: không hàm nào chứa hai con số này, nhưng chúng buộc ta hỏi: một máy có chịu nổi 4.000 lần ghi mỗi giây không, và có cần lưu lịch sử hay chỉ vị trí mới nhất. Câu trả lời đổi hẳn cách chọn nơi lưu; học kỹ ở module ước tính dung lượng.',
  // 11 Cp1
  'Cho học viên chọn trước khi bấm. Đáp án b, c, d. Câu a là lỗi gọn trong một hàm. Ba câu còn lại nói về phối hợp giữa nhiều máy hoặc nhiều người dùng đồng thời: lời giải nằm ở chỗ đặt dữ liệu, chia tải, chia việc giữa các thành phần. Riêng d: mỗi máy chỉ thấy trạng thái của riêng mình nên không hàm nào trên một máy tự quyết được ai thắng; ta sẽ thấy lời giải ở phần cùng một yêu cầu, hai độ cao.',
  // 12 HLD
  'Để quyết định những chuyện đó, ta cần một tấm bản đồ chỉ có thành phần và đường giao tiếp. Đó là High-Level Design. Đọc từ trái sang phải: hai app đi vào qua cổng vào, nơi mọi yêu cầu đi qua trước khi tới đúng dịch vụ. Cổng chuyển yêu cầu đặt xe tới dịch vụ đặt xe, yêu cầu vị trí tới dịch vụ vị trí. Mỗi dịch vụ giữ dữ liệu ở kho riêng; vị trí đổi liên tục nên nằm ở kho truy cập nhanh, ưu tiên tốc độ đọc ghi. Đặt xe thành công thì báo cho dịch vụ thông báo. Lưu ý: không phải hệ thống nào cũng cần đủ các hộp này.',
  // 13 LLD
  'Giờ chọn đúng một hộp, dịch vụ đặt xe, và phóng to. Câu hỏi đổi hẳn: trong hộp này ai chịu trách nhiệm gì, code tổ chức thế nào để dễ sửa, dễ thêm, dễ kiểm thử. BookingService nhận lệnh đặt xe, lấy tài xế qua DriverRepository, rồi tạo một Booking; khi Booking.confirm được gọi, Booking yêu cầu Driver giữ chỗ bằng reserve. DriverRepository là interface: mô tả cần làm gì, không nói làm bằng cách nào. Trong bài này Driver đại diện cho một xe cùng tài xế đang nhận chuyến.',
  // 14 So sánh 1/2
  'Gom hai hình lại thành bảng. Khác biệt then chốt là đơn vị thiết kế: HLD bàn service, server, database; LLD bàn class, object, interface, method. Mục tiêu cũng khác: HLD lo scalability, reliability; LLD lo maintainability, tức code dễ hiểu dễ sửa, và extensibility, tức dễ thêm tính năng mà không viết lại phần cũ.',
  // 15 So sánh 2/2
  'Nửa sau của bảng: kiến thức nền, sơ đồ, cách kiểm thử và kết quả. Hàng kiểm thử đáng nhớ: HLD kiểm bằng load test và chaos test, tức cố ý làm hỏng một thành phần; LLD kiểm bằng unit test và integration test. Nhưng ranh giới không phải đường kẻ cứng: xử lý đồng thời hay xử lý lỗi xuất hiện ở cả hai mức, ở hai độ chi tiết. Trang sau cho thấy điều đó.',
  // 16 HLD giải
  'Lấy đúng yêu cầu đã làm hỏng buổi ra mắt: không giao một chiếc xe cho hai khách. Giải lần một ở mức HLD. Câu hỏi: ai là nơi duy nhất quyết định một xe đã có chủ. Lời giải: mọi lệnh đặt đi qua dịch vụ đặt xe, và trạng thái xe nằm ở một kho dữ liệu có thao tác giữ chỗ nếu còn trống mang tính nguyên tử, tức xảy ra trọn vẹn hoặc không xảy ra, không bị xen giữa. So với trang cách 3: không để mỗi bản sao tự nhớ nữa.',
  // 17 LLD giải
  'Giải lần hai ở mức LLD, bên trong dịch vụ đặt xe. Driver có ba trạng thái. Từ rảnh sang đã giữ khi reserve thành công; từ đã giữ sang đang chạy khi khách lên xe; và release trả xe về rảnh khi chuyến bị huỷ hoặc kết thúc, là cung phía trên. reserve chỉ thành công khi đang rảnh; gọi lần hai khi đã giữ thì trả false, tức báo thất bại. Booking xử lý trường hợp thất bại đó: thử xe khác hoặc báo khách.',
  // 18 Bổ sung
  'Đặt cạnh nhau: đơn vị thiết kế, cách kiểm thử, và hỏng thì lộ ra thế nào ở mỗi mức. Ý chốt: hai lời giải bổ sung nhau chứ không thay nhau. HLD để mỗi bản sao tự nhớ thì reserve hoàn hảo vẫn không cứu được; HLD đúng mà reserve quên kiểm tra trạng thái thì vẫn giao trùng. Cài đặt cụ thể như khoá, giao dịch, kiểm soát đồng thời học ở các module cơ sở dữ liệu và concurrency.',
  // 19 Quyết định
  'Công cụ xếp câu hỏi: hỏi theo thứ tự. Đơn vị đang bàn là service, server, database, hàng đợi, bộ nhớ đệm thì HLD; class, interface, phương thức, pattern thì LLD. Câu hỏi kiểu bao nhiêu người cùng lúc, máy chết thì sao, dữ liệu ở đâu thì HLD; ai chịu trách nhiệm gì trong code, thêm loại mới mà không sửa code cũ thì LLD. Thuộc cả hai thì tách: ai quyết định là HLD, quyết định bằng cách nào trong code là LLD.',
  // 20 Cp2
  'Bốn câu, mỗi câu nói rõ đơn vị. Một: HLD, service. Hai: LLD, class và phương thức. Ba: HLD, kho dữ liệu; bẫy hay gặp là xếp vào LLD vì có chữ lưu, nhưng ta đang chọn thành phần nào giữ dữ liệu. Bốn: LLD, class và interface, câu hỏi về extensibility.',
  // 21 Cp3
  'Câu này kiểm tra ý hai mức không thay nhau. Đáp án: có, vẫn giao trùng. reserve chỉ bảo vệ đối tượng Driver trong một bản sao; hai bản sao có hai đối tượng riêng, cả hai đều thấy rảnh và cả hai giữ chỗ thành công. Chính là hình ở trang cách 3.',
  // 22 Đánh đổi
  'Đến đây dễ kết luận thiết kế càng nhiều càng tốt. Không phải vậy. Trade-off, tức đánh đổi: chọn một lợi ích là chấp nhận mất một thứ khác. Đầu tư thiết kế sớm đổi lấy ít bất ngờ về sau, nhưng tốn thời gian và có thể thiết kế cho một tương lai không bao giờ đến. Quyết định khó đảo ngược như mô hình dữ liệu, ranh giới service thì nghĩ kỹ ngay; quyết định dễ đảo ngược như chọn thư viện, thêm bộ nhớ đệm thì làm bản đơn giản trước, đo, rồi thêm.',
  // 23 Khi nào không cần
  'Không cần thiết kế quy mô lớn khi: công cụ nội bộ vài chục người, bản thử nghiệm để kiểm chứng ý tưởng, hoặc tải thực tế nhỏ hơn rất xa giới hạn của một máy. Khi đó một máy chủ cộng một database, kèm sao lưu, thường là thiết kế đúng. Chỉ nên phức tạp hơn khi yêu cầu thật sự đòi: tải lớn, dữ liệu lớn, cần chịu lỗi, nhiều đội cùng sửa một hệ thống.',
  // 24 Hỏng thì sao
  'Hai kiểu hỏng ngược chiều. Bỏ qua thiết kế: chạy tốt lúc nhỏ rồi sập hoặc sai dữ liệu đúng lúc đông nhất, như buổi ra mắt; sửa lúc đó đắt vì dữ liệu và người dùng thật đã ở trong hệ thống. Thiết kế quá tay: mỗi thành phần thêm là thêm chỗ hỏng, chi phí, người vận hành, và chỗ để người mới đọc lạc; đội năm người vận hành sáu service và một cụm hàng đợi cho 80 người dùng nội bộ sẽ dành phần lớn thời gian cho hạ tầng. Giảm thiểu cả hai: bắt đầu từ yêu cầu và con số thật, bài sau sẽ học.',
  // 25 Cp4
  'Giải thích nhanh: microservice là dịch vụ nhỏ chạy riêng, nói chuyện với nhau qua mạng; hàng đợi tin nhắn là thành phần chuyển tin giữa các dịch vụ. Cho học viên nêu hai hậu quả rồi bấm. Ý then chốt: sau này scale không phải yêu cầu; nếu cần, có thể tách service về sau khi đã có số đo.',
  // 26 Bản đồ
  'Hai mức nhìn HLD và LLD cũng là hai trục của khoá học. Khoá chia thành các track, mỗi track gồm nhiều module, mỗi module vài bài. Mỗi trục có một track lý thuyết và một track bài toán thực hành; cuối cùng là phỏng vấn, trình diễn cả hai mức.',
  // 27 Hiểu lầm
  'Ba hiểu lầm; với mỗi cái hỏi lớp vì sao người ta tin. Sơ đồ nhiều hộp: nhớ ví dụ đặt phòng họp, một hộp là đủ và đó là thiết kế tốt. LLD chỉ là viết code: một nửa lời giải không giao trùng xe nằm ở thiết kế class; LLD quyết định code có dễ sửa, dễ thêm, dễ kiểm thử không. Kiến trúc đúng duy nhất: đổi yêu cầu như tải, ngân sách, độ chính xác thì lời giải tốt cũng đổi.',
  // 28 Cần nhớ
  'Ba ý mang về. Một: System Design là thiết kế sự phối hợp giữa các thành phần, những chuyện nằm ngoài mọi hàm đơn lẻ. Hai: HLD vẽ thành phần và đường giao tiếp, LLD thiết kế bên trong từng thành phần; mức này không thay được mức kia. Ba: thiết kế vừa đủ, theo yêu cầu và con số thật. Bài sau: quy trình từng bước để thiết kế. Cuối trang là ghi công ảnh bếp.',
];

export default [
  P01, P02, P03, P04, P05, P06, P07, P08, P09, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28,
] satisfies Page[];
