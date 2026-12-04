// lesson: hld/scale-and-performance/rate-limiting/retry-discipline
// code: HLD 3.4.4
// source: content/10-hld/03-scale-and-performance/04-rate-limiting/04-retry-discipline/content.md
// content-sha: fe0499961715
import type { DesignSystem, Page, SlideMeta } from '@open-slide/core';
import type { ReactNode } from 'react';
import {
  Bars,
  Bullet,
  Chip,
  Columns,
  Compare,
  Diagram,
  Em,
  Fit,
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
  Scaled,
  SceneQueue,
  SceneRacks,
  ScenePhone,
  Stack,
  Stat,
  Table,
  Text,
  Timeline,
  cv,
  defineStage,
  kitCoverTransition,
  kitTransition,
  toneColor,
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

const FOOT = { code: 'HLD 3.4.4', module: 'Rate Limiting & Traffic Management' };
const QUESTION =
  'Khi request bị từ chối hoặc lỗi tạm thời, client nên chờ bao lâu rồi thử lại, và làm sao để hàng nghìn client thử lại không biến thành một đợt tấn công thứ hai lên server vừa gượng dậy?';
const Page_ = defineStage(FOOT);

/* ------------------------------------------------------------------ thành phần riêng của deck (chỉ những thứ kit chưa có) */

/** Nhãn thanh hai dòng: tên + ghi chú mono nhỏ. */
const BarLabel = ({ name, note }: { name: ReactNode; note: ReactNode }) => (
  <div>
    <div>{name}</div>
    <div className="k-num" style={{ marginTop: 4, fontSize: 26, color: 'var(--k-muted)', letterSpacing: '.02em' }}>{note}</div>
  </div>
);

/** Công thức mono lớn. */
const Formula = ({ children, delay = 200 }: { children: ReactNode; delay?: number }) => (
  <Reveal delay={delay}>
    <div className="k-num" style={{ fontSize: 44, color: 'var(--k-text)', letterSpacing: '.01em' }}>{children}</div>
  </Reveal>
);

const B = ({ tone = 'ok', children }: { tone?: Tone; children: ReactNode }) => <b style={{ color: toneColor(tone) }}>{children}</b>;

/* ---- biểu đồ cột: lịch backoff mũ base 0,1 s, cap 10 s (bảng fig-backoff) */

const WAITS = [0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4, 10];
const CUM = ['0,1', '0,3', '0,7', '1,5', '3,1', '6,3', '12,7', '22,7'];

/* ---- thời điểm (giây) chấm full jitter: chỉ minh hoạ, không phải số đo (trang 5 và 12) */

const JIT = [0.7, 2.2, 2.6, 4.9, 6.1, 7.0, 8.8, 9.3, 11.5, 12.9, 14.6, 15.1];

/** Một quy tắc đánh số (trang chính sách retry); `why`: lý do, nhắc lại luận điểm đã có ở trang trước. */
const Rule = ({ n, title, body, why, delay }: { n: string; title: ReactNode; body: ReactNode; why: ReactNode; delay: number }) => (
  <Reveal delay={delay} style={{ height: '100%' }}>
    <div style={{ display: 'grid', gridTemplateColumns: '84px 1fr', alignItems: 'baseline', height: '100%', borderTop: '1px solid var(--k-line)', paddingTop: 18 }}>
      <span className="k-num" style={{ fontSize: 34, color: 'var(--k-accent)' }}>{n}</span>
      <div>
        <div className="k-serif" style={{ fontSize: 46, lineHeight: 1.15 }}>{title}</div>
        <div style={{ fontSize: 29, color: 'var(--k-muted)', marginTop: 6, fontWeight: 300, lineHeight: 1.32, textWrap: 'pretty' }}>{body}</div>
        <div style={{ fontSize: 28, color: 'var(--k-accent)', marginTop: 10, lineHeight: 1.3, textWrap: 'pretty' }}>
          <span style={{ opacity: 0.7, marginRight: 10 }}>vì</span>
          {why}
        </div>
      </div>
    </div>
  </Reveal>
);

const code = (s: string) => <span className="k-num" style={{ color: 'var(--k-text)' }}>{s}</span>;

/* ------------------------------------------------------------------ 1. bìa */

const P01: Page = () => (
  <Page_.Cover
    index="3.4.4"
    kicker="Rate Limiting · Bài 04"
    title={
      <>
        Retry mà không gây <Em>retry storm</Em>
      </>
    }
    question={QUESTION}
    scene={<SceneRacks width={1260} />}
  />
);
P01.transition = kitCoverTransition;

/* ------------------------------------------------------------------ 2. tình huống */

const P02: Page = () => (
  <Page_ fill eyebrow="Tình huống · giả định" glow="tr" title={<>12:00:20 server dậy, và bị dìm <Em>ngay giây đầu</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '560px 1fr', gap: 100, alignItems: 'center', width: '100%' }}>
      <Reveal delay={150} from="none">
        <ScenePhone width={540} />
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>
        <Stat value={10000} unit="request" label="đến trong giây đầu tiên server dậy: 10.000 app cùng “lỗi thì thử lại sau đúng 1 giây”" tone="bad" size={180} delay={450} labelW={860} />
        <div style={{ display: 'flex', gap: 110 }}>
          <Stat value={1000} unit="req/s" label="sức chứa khi hồi phục" tone="ok" size={110} delay={800} labelW={440} />
          <Stat value={20} unit="giây" label="server khởi động lại, ngừng phục vụ" tone="warn" size={110} delay={1000} labelW={440} />
        </div>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 3. bốn cách ngây thơ */

const P03: Page = () => (
  <Page_ fill eyebrow="Vấn đề" glow="bl" title={<>Bốn cách ngây thơ, <Em>bốn kiểu</Em> hỏng</>}>
    <Stack est={130}>
      <Row icon="cross" tone="warn" delay={150} titleSize={46} title={<>Không thử lại → <Em>mong manh</Em></>} body="1% lỗi tạm thời thì 1% người dùng thấy lỗi; một lần thử lại còn khoảng 0,01% (giả định)." />
      <Row icon="bolt" tone="bad" delay={330} titleSize={46} title={<>Thử lại ngay, không giới hạn → <Em>khuếch đại</Em></>} body="Mỗi client biến một request thành hàng chục." />
      <Row icon="clock" tone="bad" delay={510} titleSize={46} title={<>Cố định 1 giây → <Em>đồng bộ</Em></>} body="10.000 request mỗi giây, cùng một khoảnh khắc." />
      <Row icon="timer" tone="warn" delay={690} titleSize={46} title={<>Gấp đôi (1, 2, 4, 8 s…) nhưng ai cũng như ai → <Em>đồng bộ thưa</Em></>} body="Sóng 10.000 request ở giây 1, 3, 7, 15…" />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ 4. khuếch đại */

const P04: Page = () => (
  <Page_ eyebrow="Cách 2 · thử lại ngay" glow="tr" title={<>Thử lại ngay: <Em>200.000</Em> req/s lên server chịu 1.000</>}>
    <Fit>
      <Bars
        labelW="auto"
        max={200000}
        unit="req/s"
        items={[
          { label: <BarLabel name="10.000 client thử lại ngay" note="lỗi sau 50 ms → 20 req/s mỗi client" />, value: 200000, tone: 'bad' },
          { label: <BarLabel name="Sức chứa server" note="sau khi hồi phục" />, value: 1000, tone: 'ok' },
        ]}
      />
    </Fit>
    <Reveal delay={1500} style={{ marginTop: 16 }}>
      <Text style={{ fontSize: 34, color: 'var(--k-muted)' }}>50 ms mỗi lần lỗi là giả định. Lỗi do quá tải thì thử lại ngay chỉ đổ thêm dầu.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 5. câu hỏi thật sự */

/** Minh hoạ nhỏ, không có số: cột gấp đôi (backoff) và chấm rải (jitter). */
const MiniDoubling = () => (
  <svg width={520} height={170} viewBox="0 0 520 170" style={{ display: 'block', overflow: 'visible' }}>
    <line x1={0} x2={520} y1={160} y2={160} stroke="rgba(242,239,233,.2)" strokeWidth={2} />
    {[1, 2, 4, 8, 16].map((v, i) => {
      const h = (v / 16) * 150;
      return <rect key={i} className="k-in" x={20 + i * 100} y={160 - h} width={56} height={Math.max(4, h)} rx={8} fill={toneColor('accent')} opacity={0.85} style={cv({ '--d': `${700 + i * 120}ms`, '--fy': '20px' })} />;
    })}
  </svg>
);
const MiniScatter = () => (
  <svg width={520} height={170} viewBox="0 0 520 170" style={{ display: 'block', overflow: 'visible' }}>
    <line x1={0} x2={520} y1={160} y2={160} stroke="rgba(242,239,233,.2)" strokeWidth={2} />
    {JIT.map((t, i) => (
      <circle key={i} className="k-in" cx={10 + (t / 16) * 500} cy={130 - (i % 4) * 26} r={12} fill={toneColor('ok')} fillOpacity={0.8} style={cv({ '--d': `${900 + i * 60}ms`, '--fx': `${500 - (t / 16) * 500}px`, '--fy': '0px' })} />
    ))}
  </svg>
);

const P05: Page = () => (
  <Page_ fill eyebrow="Câu hỏi thật sự" glow="c" title={<>Chờ <Em>bao lâu</Em>, và làm sao để không ai <Em>trùng giờ</Em>?</>}>
    <Grid cols={2} gap={40} maxH={600}>
      <IconCard
        icon="clock"
        tone="accent"
        delay={200}
        title={<>Chờ bao lâu? → <Em>exponential backoff</Em></>}
        body={
          <>
            Mỗi lần thất bại là bằng chứng server chưa hồi phục: thưa dần các lần thử.
            <div style={{ marginTop: 34 }}><MiniDoubling /></div>
          </>
        }
      />
      <IconCard
        icon="split"
        tone="ok"
        delay={420}
        title={<>Không trùng giờ? → <Em>jitter</Em></>}
        body={
          <>
            Mỗi client tự bốc khoảng chờ ngẫu nhiên để không thử lại cùng một khoảnh khắc.
            <div style={{ marginTop: 34 }}><MiniScatter /></div>
          </>
        }
      />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 6. phép ví dụ */

const P06: Page = () => (
  <Page_ fill eyebrow="Phép ví dụ" glow="br" title={<>Như gọi <Em>tổng đài</Em> đang bận máy</>}>
    <div style={{ display: 'grid', gridTemplateColumns: '900px 1fr', gap: 80, alignItems: 'center', width: '100%' }}>
      <Reveal delay={150} from="none">
        <SceneQueue width={900} />
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 52 }}>
        <Reveal delay={500}>
          <Label style={{ color: 'var(--k-accent)' }}>Giống ở đâu</Label>
          <Text style={{ marginTop: 14, fontSize: 36 }}>Bấm lại ngay thì không bao giờ thông; hẹn nhau “đúng 9:00” thì 9:00 lại nghẽn. Cách tốt: chờ lâu dần, và tự chọn giờ ngẫu nhiên.</Text>
        </Reveal>
        <Reveal delay={800}>
          <Label style={{ color: 'var(--k-warn)' }}>Chỗ sai</Label>
          <Text style={{ marginTop: 14, fontSize: 36 }}>Tín hiệu bận gần như miễn phí; mỗi request thử lại tốn tài nguyên server. Và app tự thử lại, nhiều lượt hơn người bấm.</Text>
        </Reveal>
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 7. lỗi tạm thời vs vĩnh viễn */

const P07: Page = () => (
  <Page_ fill eyebrow="Thuật ngữ" glow="tl" title={<>Chỉ lỗi <Em>tạm thời</Em> mới đáng thử lại</>}>
    <Compare
      maxH={600}
      left={{
        label: 'Lỗi tạm thời',
        tone: 'ok',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <Bullet icon="timer" tone="ok" size={40}>Timeout, ngắt kết nối: có thể tự hết nếu chờ</Bullet>
            <Bullet icon="alert" tone="ok" size={40}>{code('503')} quá tải, {code('429')} bị giới hạn</Bullet>
            <Bullet icon="check" tone="ok" size={40}>Retry: gửi lại cùng request sau khi thất bại</Bullet>
          </div>
        ),
      }}
      right={{
        label: 'Lỗi vĩnh viễn',
        tone: 'bad',
        children: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            <Bullet icon="cross" tone="bad" size={40}>{code('400')} request sai</Bullet>
            <Bullet icon="cross" tone="bad" size={40}>{code('404')} không tồn tại</Bullet>
            <Bullet icon="cross" tone="bad" size={40}>Thử lại vẫn sai y như cũ, chỉ tốn tải và pin</Bullet>
          </div>
        ),
      }}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 8. backoff mũ */

const P08: Page = () => (
  <Page_ eyebrow="Exponential backoff" glow="tl" title={<>Mỗi lần thất bại, chờ <Em>gấp đôi</Em>, tới trần cap</>}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 40, flexWrap: 'wrap' }}>
      <Formula>chờ_i = min(cap, base × 2^(i−1))</Formula>
      <Reveal delay={400}>
        <Chip tone="accent" raw>base 0,1 s · cap 10 s · giả định</Chip>
      </Reveal>
    </div>
    <Fit style={{ marginTop: 20 }}>
      <Columns
        max={13.5}
        unit="s"
        maxScale={1.1}
        marks={[{ value: 10, label: 'CAP = 10 s' }]}
        items={WAITS.map((v, i) =>
          i === WAITS.length - 1
            ? { value: v, label: `LẦN ${i + 1}`, sub: `Σ ${CUM[i]}`, tone: 'warn' as Tone, over: 12.8, overText: '12,8 → 10 s' }
            : { value: v, label: `LẦN ${i + 1}`, sub: `Σ ${CUM[i]}` },
        )}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 9. ví dụ: được gì */

const P09: Page = () => (
  <Page_ fill eyebrow="Ví dụ chạy tay · base 0,1 s, cap 10 s" glow="bl" title={<>Ở cap, tải mỗi client giảm <Em>100 lần</Em></>}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr 1px 1fr', gap: 64, width: '100%', alignItems: 'start' }}>
      <Stat value={100} unit="×" label="từ 10 lần/giây (chờ 0,1 s) xuống 0,1 lần/giây (chờ 10 s)" tone="ok" size={170} delay={250} labelW={460} />
      <div style={{ background: 'var(--k-line)', height: '100%' }} />
      <div>
        <Stat value={8} unit="lần" label="thử lại trong 22,7 s; khoảng cố định 1 s gửi khoảng 22 lần, và không bao giờ giảm" tone="accent" size={170} delay={500} labelW={460} />
      </div>
      <div style={{ background: 'var(--k-line)', height: '100%' }} />
      <div>
        <Stat value={14.6} decimals={1} unit="giờ" label="chờ trước lần thứ 20 nếu không có cap: 0,1 × 2¹⁹ ≈ 52.429 s" tone="bad" size={170} delay={750} labelW={460} />
      </div>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 10. checkpoint 1 */

const P10: Page = () => (
  <Page_ eyebrow="Checkpoint 1" glow="c" align="top" title={<>Tính tay, rồi bấm <Em>→</Em></>}>
    <QA
      q="Một client dùng backoff mũ với base = 0,5 giây và cap = 8 giây. Hãy liệt kê khoảng chờ của 6 lần thử lại đầu tiên và tổng thời gian chờ."
      a={
        <>
          min(8, 0,5 × 2^(i−1)): 0,5 · 1 · 2 · 4 · <B tone="warn">8</B> · <B tone="warn">8</B> giây (lần 5 là 0,5 × 16 = 8 vừa chạm cap; lần 6 là 16 bị chặn ở 8). Tổng = <B>23,5 giây</B>. Lỗi thường gặp: quên cap nên tính lần 6 là 16 giây (tổng 31,5).
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 11. backoff chưa đủ: đồng bộ */

const P11: Page = () => (
  <Page_ eyebrow="Backoff chưa đủ · base 1 s, cap 60 s, giả định" glow="tr" title={<>Không jitter: sóng <Em>thưa</Em> ra, không <Em>tan</Em></>}>
    <Fit>
      <Timeline
        tmax={36}
        ticks={[1, 3, 7, 15, 20, 31]}
        tfmt={(t) => `${t} s`}
        right={60}
        maxScale={1.1}
        marks={[{ t: 20, label: 'server dậy' }]}
        lanes={[
          {
            max: 11000,
            yticks: [0, 5000, 10000],
            spans: [{ from: 0, to: 20, label: 'server ngừng · 0–20 s', tone: 'bad' }],
            bars: [
              ...[1, 3, 7, 15].map((t) => ({ t, value: 10000, tone: 'dim' as Tone })),
              { t: 31, value: 10000, tone: 'bad', label: '10.000 · gấp 10 lần' },
            ],
            levels: [{ value: 1000, from: 20, label: 'sức chứa 1.000/s', tone: 'warn', labelAt: 'start' }],
          },
        ]}
      />
    </Fit>
  </Page_>
);

/* ------------------------------------------------------------------ 12. jitter */

const P12: Page = () => (
  <Page_ eyebrow="Jitter · lần thử lại thứ 5, base 1 s" glow="c" title={<>Full jitter: mỗi client <Em>bốc ngẫu nhiên</Em></>}>
    <Formula>chờ_i = ngẫu_nhiên(0, min(cap, base × 2^(i−1)))</Formula>
    <Fit style={{ marginTop: 36, marginBottom: 24 }}>
      <Timeline
        tmax={16}
        ticks={[0, 4, 8, 12, 16]}
        tfmt={(t) => `${t} s`}
        width={1400}
        gutter={40}
        right={60}
        maxScale={1.3}
        lanes={[
          {
            title: 'Không jitter · mọi client chờ đúng 16 s',
            tone: 'bad',
            h: 120,
            axis: false,
            // 12 client cùng một thời điểm: xếp thành khối 3 × 4 quanh mốc 16 s
            dots: JIT.map((_, i) => ({ t: 16 + ((i % 3) - 1) * 0.14, stack: Math.floor(i / 3) - 1.5 })),
          },
          {
            title: 'Full jitter · mỗi client bốc ngẫu nhiên trong [0, 16 s]',
            tone: 'ok',
            h: 120,
            dots: JIT.map((t, i) => ({ t, stack: ((i % 3) - 1) * 0.5, from: 16 })),
          },
        ]}
      />
    </Fit>
    <Reveal delay={2000} style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
      <Label style={{ fontSize: 24 }}>Biến thể khác (bài viết của AWS)</Label>
      <Chip tone="accent" raw>equal jitter</Chip>
      <Chip tone="accent" raw>decorrelated jitter</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 13. mô phỏng: đỉnh */

const P13: Page = () => (
  <Page_ eyebrow="Mô phỏng · cùng một sự cố, bốn chiến lược" glow="tl" title={<>Chỉ full jitter hạ đỉnh <Em>dưới sức chứa</Em></>}>
    <Fit>
      <Bars
        labelW="auto"
        max={10000}
        unit="req/s"
        marks={[{ value: 1000, label: 'sức chứa 1.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel name="Cố định 1 giây" note="chờ 1 s" />, value: 10000, tone: 'bad' },
          { label: <BarLabel name="Cố định 1 giây ± 50%" note="ngẫu nhiên trong [0,5; 1,5] s" />, value: 9737, tone: 'bad' },
          { label: <BarLabel name="Mũ, không jitter" note="1, 2, 4, …, 60 s" />, value: 10000, tone: 'bad' },
          { label: <BarLabel name="Mũ + full jitter" note="ngẫu nhiên [0, min(60, 2^(i−1))]" />, value: 800, tone: 'ok', text: '≈ 800' },
        ]}
      />
    </Fit>
    <Reveal delay={1600} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12 }}>
      <Chip tone="accent" raw>10.000 client · giả định</Chip>
      <Chip tone="accent" raw>server ngừng 20 s</Chip>
      <Chip tone="accent" raw>dậy: 1.000 req/s</Chip>
      <Chip tone="warn" raw>server không sập thêm</Chip>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 14. mô phỏng: tổng thử, xong lúc */

const P14: Page = () => (
  <Page_ eyebrow="Mô phỏng · tổng lần thử và thời điểm xong" glow="br" title={<>Mũ không jitter ít lần thử hơn, nhưng <Em>chậm nhất</Em></>}>
    <Fit>
      <Table
        hi={3}
        widths={['34%', '22%', '22%', '22%']}
        head={['Chiến lược', 'Thử sau hồi phục', 'Tổng lần thử', 'Mọi client xong']}
        rows={[
          ['Cố định 1 giây', <Num key="a">55.000</Num>, <Num key="b">255.000</Num>, <Num key="c">29 s</Num>],
          ['Cố định 1 giây ± 50%', <Num key="d">53.676</Num>, <Num key="e">250.427</Num>, <Num key="f">30 s</Num>],
          ['Mũ, không jitter', <Num key="g">55.000</Num>, <Num key="h">105.000</Num>, <Num key="i" tone="bad">543 s ≈ 9 phút</Num>],
          ['Mũ + full jitter', <Num key="j" tone="ok">10.000</Num>, <Num key="k">≈ 69.500</Num>, <Num key="l">79 s</Num>],
        ]}
      />
    </Fit>
    <Reveal delay={1300} style={{ marginTop: 12 }}>
      <Text style={{ fontSize: 30, color: 'var(--k-muted)' }}>“Lần thử” đếm mọi request gửi đi, kể cả lần đầu và lúc server đang sập. Mũ không jitter: sóng nguyên khối ở 31, 63, 123, 183, …, 543 s.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 15. khoảng ngẫu nhiên phải rộng */

const P15: Page = () => (
  <Page_ fill eyebrow="Vì sao 800" glow="c" title={<>Ngẫu nhiên chỉ có tác dụng khi khoảng <Em>đủ rộng</Em></>}>
    <Compare
      maxH={640}
      left={{
        label: '± 50% quanh 1 giây',
        tone: 'bad',
        children: (
          <div>
            <Stat value={9737} unit="req/s" label="đỉnh: khoảng ngẫu nhiên chỉ rộng 1 s, 10.000 client vẫn dồn vào cùng một giây" tone="bad" size={130} delay={400} labelW={620} />
          </div>
        ),
      }}
      right={{
        label: 'Full jitter, lúc t = 20',
        tone: 'ok',
        children: (
          <div>
            <Stat value={800} prefix="≈ " unit="req/s" label="khoảng chờ tối đa đã lên 16–32 s: 10.000 client trải ra trên cỡ chục giây" tone="ok" size={130} delay={600} labelW={620} />
          </div>
        ),
      }}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 16. giới hạn của kết luận */

const P16: Page = () => (
  <Page_ fill eyebrow="Cái giá và giới hạn" glow="tr" title={<>Đổi <Em>đuôi</Em> lấy <Em>đỉnh</Em>; con số phụ thuộc cap và thời gian ngừng</>} titleSize="sm">
    <Table
      hi={0}
      widths={['38%', '30%', '32%']}
      head={['Cấu hình', 'Đỉnh sau hồi phục', 'Mọi client xong']}
      rows={[
        ['Full jitter, cap 60 s, ngừng 20 s', <Num key="a" tone="ok">≈ 800, dưới sức chứa</Num>, <Num key="b">79 s</Num>],
        ['Full jitter, cap 10 s', <Num key="c" tone="warn">≈ 1.990</Num>, <Num key="d">36 s</Num>],
        ['Full jitter, server chỉ ngừng 5 s', <Num key="e" tone="bad">≈ 2.640, vượt sức chứa</Num>, <Num key="f">có client bị từ chối, thử lại</Num>],
        ['Cố định 1 giây', <Num key="g" tone="bad">10.000</Num>, <Num key="h">29 s, nếu server chịu nổi</Num>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 17. checkpoint 2 */

const P17: Page = () => (
  <Page_ eyebrow="Checkpoint 2" glow="c" align="top" title={<>Thêm jitter thì <Em>đổi gì</Em>?</>}>
    <QA
      qSize={48}
      aSize={33}
      q="1.000 client cùng thất bại lúc t = 0 và dùng backoff mũ base = 1 giây, không jitter. Các client thử lại ở những giây nào trong 5 lần đầu, và bao nhiêu request đến mỗi lần? Thêm full jitter thay đổi điều gì?"
      a={
        <>
          Mốc tích luỹ <B tone="bad">t = 1, 3, 7, 15, 31 giây</B>, mỗi mốc <B tone="bad">cả 1.000</B> request vì mọi client cùng công thức, cùng điểm xuất phát. Full jitter: mỗi lần bốc độc lập trong [0, 1], [0, 2], [0, 4]…, nên các client lệch pha dần và tải gộp mịn. Ngẫu nhiên phá <B>đồng bộ</B>, backoff chỉ giảm <B>tốc độ</B>; lệch ±50% quanh 1 giây gần như không giúp (đỉnh vẫn khoảng 9.700).
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 18. retry storm: vòng phản hồi */

const P18: Page = () => (
  <Page_ fill eyebrow="Retry storm" glow="bl" title={<>Lỗi sinh retry, retry sinh <Em>thêm lỗi</Em></>}>
    <Scaled w={1500} h={600} max={1.25}>
      <Diagram
        width={1500}
        height={600}
        scale={1}
        nodes={[
          { id: 'a', x: 750, y: 100, w: 420, h: 170, label: 'Server quá tải', sub: 'trả lỗi / timeout', icon: 'server', tone: 'bad', breathe: true },
          { id: 'b', x: 1210, y: 490, w: 360, label: 'Client thử lại', icon: 'users', tone: 'warn' },
          { id: 'c', x: 290, y: 490, w: 360, label: 'Tải tăng thêm', icon: 'chart', tone: 'warn' },
        ]}
        edges={[
          { from: 'a', to: 'b', tone: 'bad', fromSide: 'r', toSide: 't', dur: 2.4 },
          { from: 'b', to: 'c', tone: 'warn', fromSide: 'l', toSide: 'r', dur: 2.4, delay: -0.8 },
          { from: 'c', to: 'a', tone: 'warn', fromSide: 't', toSide: 'l', dur: 2.4, delay: -1.6 },
        ]}
      />
      <Reveal delay={900} style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center' }}>
        <Label style={{ color: 'var(--k-bad)' }}>Vòng phản hồi dương</Label>
      </Reveal>
    </Scaled>
  </Page_>
);

/* ------------------------------------------------------------------ 19. khuếch đại nhiều tầng */

const P19: Page = () => (
  <Page_ eyebrow="Khuếch đại nhiều tầng" glow="tr" title={<>Mỗi tầng thử 3 lần: database nhận <Em>27</Em></>}>
    <Fit>
      <Scaled w={1500} h={500} max={1.15}>
        {/* cột: số lần gọi mỗi tầng nhận, xếp thẳng hàng với nút bên dưới */}
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <Columns
            width={1500}
            height={320}
            scale={1}
            max={27}
            colW={150}
            items={[
              { value: 1, text: '1', tone: 'accent' },
              { value: 3, text: '3', tone: 'warn' },
              { value: 9, text: '9', tone: 'warn' },
              { value: 27, text: '27', tone: 'bad' },
            ]}
          />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 336 }}>
          <Diagram
            width={1500}
            height={164}
            scale={1}
            nodes={[
              { id: 'c', x: 217.5, y: 82, w: 270, h: 160, label: 'Client', sub: 'gửi 1 · thử ≤ 3', icon: 'user' },
              { id: 'g', x: 572.5, y: 82, w: 270, h: 160, label: 'Gateway', sub: 'nhận 3 · thử ≤ 3', icon: 'balancer', tone: 'warn' },
              { id: 's', x: 927.5, y: 82, w: 270, h: 160, label: 'Service', sub: 'nhận 9 · thử ≤ 3', icon: 'server', tone: 'warn' },
              { id: 'd', x: 1282.5, y: 82, w: 270, h: 160, label: 'Database', sub: 'nhận 27', icon: 'database', tone: 'bad', breathe: true },
            ]}
            edges={[
              { from: 'c', to: 'g', label: '×3', dur: 2.4 },
              { from: 'g', to: 's', label: '×3', tone: 'warn', dur: 2.4, delay: -0.6 },
              { from: 's', to: 'd', label: '×3', tone: 'bad', dur: 2.4, delay: -1.2 },
            ]}
          />
        </div>
      </Scaled>
    </Fit>
    <Reveal delay={1400} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', alignItems: 'center', gap: 48, marginTop: 12 }}>
      <Formula delay={1400}>tải xấu nhất = kⁿ = 3³ = 27</Formula>
      <Text style={{ fontSize: 32, color: 'var(--k-muted)', textWrap: 'balance' }}>n = số bên gọi có retry, k = số lần thử mỗi bên; khi đáy chuỗi luôn lỗi.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 20. cách chặn */

const P20: Page = () => (
  <Page_ fill eyebrow="Chặn khuếch đại" glow="c" title={<>Bốn cách <Em>chặn</Em> khuếch đại</>}>
    <Stack est={130}>
      <Row icon="layers" tone="ok" title={<>Retry ở <Em>một tầng</Em></>} body="Thường là tầng sát người dùng hoặc tầng biên; các tầng dưới trả lỗi ngay (fail fast)." delay={150} titleSize={50} />
      <Row icon="timer" tone="accent" title="Giới hạn số lần và tổng thời gian" body="Ví dụ tối đa 3 lần thử, kèm một deadline." delay={330} titleSize={50} />
      <Row icon="gauge" tone="accent" title="Retry budget" body="Chỉ cho retry trong một tỉ lệ nhỏ của lưu lượng bình thường." delay={510} titleSize={50} />
      <Row icon="clock" tone="accent" title={<>Tôn trọng <span className="k-num">Retry-After</span></>} body="Dừng khi nhận tín hiệu rõ ràng “đừng thử”." delay={690} titleSize={50} />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ 21. retry budget */

const P21: Page = () => (
  <Page_ eyebrow="Retry budget" glow="tl" title={<>Budget 10%: tối đa <Em>1.100</Em> req/s, không phải 3.000</>}>
    <Fit>
      <Bars
        labelW="auto"
        max={3200}
        unit="req/s"
        marks={[{ value: 1000, label: 'bình thường 1.000', tone: 'warn' }]}
        items={[
          { label: <BarLabel name="Mỗi request thử 3 lần" note="không budget" />, value: 3000, tone: 'bad' },
          { label: <BarLabel name="Retry budget 10%" note="tối đa 100 retry/s" />, value: 1100, tone: 'ok', text: '≤ 1.100' },
        ]}
      />
    </Fit>
    <Reveal delay={1500} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
      <Chip tone="bad" raw>lỗi: −1 token</Chip>
      <Chip tone="ok" raw>thành công: +0,1 token</Chip>
      <Chip tone="warn" raw>dưới ngưỡng: ngừng retry</Chip>
      <Text style={{ fontSize: 30, color: 'var(--k-muted)', marginLeft: 12 }}>Lỗi kéo dài thì không còn gì nạp token: budget tự thắt lại.</Text>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 22. checkpoint 3 */

const P22: Page = () => (
  <Page_ eyebrow="Checkpoint 3" glow="c" align="top" title={<>Bốn tầng retry, <Em>bao nhiêu</Em> tải?</>}>
    <QA
      q="Chuỗi client → A → B → C → database; cả bốn bên gọi đều retry, mỗi bên thử tối đa 4 lần. Tải gốc 200 request/giây, database luôn lỗi: nó nhận bao nhiêu? Nếu chỉ client retry, A, B, C fail fast? Nếu thêm retry budget 10%?"
      a={
        <>
          4⁴ = 256 lần: 200 × 256 = <B tone="bad">51.200 req/s</B>. Retry một tầng: 200 × 4 = <B tone="warn">800</B>. Thêm budget 10%: tối đa 200 × 1,1 = <B>220</B> (cận trên; lỗi kéo dài còn thấp hơn vì không có thành công để nạp token). Mỗi biện pháp giảm một bậc; budget là biện pháp duy nhất tự thắt lại khi lỗi lan rộng.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 23. thundering herd */

const P23: Page = () => (
  <Page_ eyebrow="Thundering herd · giả định" glow="br" title={<>Lệch 15 phút: đỉnh còn <Em>≈ 11</Em> req/s</>}>
    <Fit>
      <Bars
        labelW="auto"
        max={10000}
        items={[
          { label: <BarLabel name="Đồng loạt 00:00:00" note="10.000 thiết bị, trong ~1 s" />, value: 10000, tone: 'bad', text: '10.000' },
          { label: <BarLabel name="Lệch đều trong 15 phút" note="10.000 / 900 s" />, value: 11, tone: 'ok', text: '≈ 11 req/s' },
        ]}
      />
    </Fit>
    <div style={{ display: 'flex', alignItems: 'center', gap: 80, marginTop: 8 }}>
      <Stat value={900} unit="×" label="đỉnh giảm khoảng 900 lần" tone="ok" size={110} delay={800} labelW={360} />
      <Reveal delay={1500} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <Label style={{ fontSize: 24 }}>Cùng một công cụ</Label>
        <Chip tone="accent" raw>lịch chạy</Chip>
        <Chip tone="accent" raw>TTL cache ngẫu nhiên</Chip>
        <Chip tone="accent" raw>Retry-After + độ lệch theo client</Chip>
      </Reveal>
    </div>
  </Page_>
);

/* ------------------------------------------------------------------ 24. herd vs storm */

const P24: Page = () => (
  <Page_ eyebrow="Herd hay storm" glow="c" title={<>Herd là <Em>một cú bùng nổ</Em>; storm là <Em>một vòng lặp</Em></>}>
    <Fit>
      <Compare
        maxH={540}
        left={{
          label: 'Thundering herd',
          tone: 'warn',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Bullet icon="bolt" tone="warn" size={38}>Nhiều bên hành động cùng một khoảnh khắc vì một sự kiện chung</Bullet>
              <Bullet icon="clock" tone="warn" size={38}>Cache hết hạn đồng loạt, cron 00:00, push, server khởi động lại</Bullet>
            </div>
          ),
        }}
        right={{
          label: 'Retry storm',
          tone: 'bad',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              <Bullet icon="copy" tone="bad" size={38}>Vòng phản hồi kéo dài: lỗi → retry → thêm tải → thêm lỗi</Bullet>
              <Bullet icon="layers" tone="bad" size={38}>Tệ nhất khi retry ở nhiều tầng</Bullet>
            </div>
          ),
        }}
      />
    </Fit>
    <Reveal delay={1200} style={{ marginTop: 24 }}>
      <Lede style={{ fontSize: 40 }}>Herd có thể <b>châm ngòi</b> storm: server quá tải vì herd trả lỗi, và các client bắt đầu thử lại.</Lede>
    </Reveal>
  </Page_>
);

/* ------------------------------------------------------------------ 25. checkpoint 4 */

const P25: Page = () => (
  <Page_ eyebrow="Checkpoint 4" glow="c" align="top" title={<>Herd <Em>hay</Em> storm?</>}>
    <QA
      q="50.000 thiết bị thăm dò server đúng 09:00:00 mỗi sáng, request đến trong khoảng 1 giây; server chịu 2.000 request/giây. (a) Đỉnh tải là bao nhiêu và gấp mấy lần sức chứa? (b) Thêm độ lệch ngẫu nhiên đều trong 10 phút thì còn bao nhiêu? (c) Đây là herd hay storm?"
      a={
        <>
          (a) 50.000 req/s, gấp <B tone="bad">25 lần</B>. (b) 50.000 / 600 ≈ <B>83 req/s</B>, thấp hơn nhiều so với 2.000. (c) <B tone="warn">Herd</B>: một sự kiện chung làm mọi thiết bị hành động cùng lúc. Nó chỉ thành storm nếu server quá tải và các thiết bị bắt đầu thử lại đồng bộ.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 26. chính sách retry */

const P26: Page = () => (
  <Page_ fill eyebrow="Quy tắc retry đúng" glow="tl" title={<>Chính sách retry cho client: <Em>sáu</Em> quy tắc</>}>
    <Grid cols={2} gap={28} maxH={680}>
      <Rule n="01" delay={150} title="Phân loại lỗi trước" body={<>Chỉ timeout, ngắt kết nối, {code('503')}, {code('429')} (cộng {code('408')}). Không retry {code('400')} {code('401')} {code('403')} {code('404')} {code('422')}.</>} why="thử lại lỗi vĩnh viễn vẫn sai y như cũ" />
      <Rule n="02" delay={300} title="Chỉ thao tác idempotent" body="Gọi nhiều lần cho cùng kết quả như một lần, hoặc có idempotency key. Không retry mù POST tạo giao dịch." why="timeout không cho biết đã thành công chưa" />
      <Rule n="03" delay={450} title="Backoff mũ + full jitter" body="Luôn có cap." why="backoff chỉ làm thưa; jitter rộng mới phá đồng bộ" />
      <Rule n="04" delay={600} title={<>Tôn trọng <span className="k-num" style={{ fontSize: 42 }}>Retry-After</span></>} body="Chờ ít nhất bằng giá trị đó, cộng jitter." why="mọi client chờ đúng bằng giá trị đó thì lại đồng bộ" />
      <Rule n="05" delay={750} title="Giới hạn lần và deadline" body="Và dùng retry budget." why="lỗi kéo dài thì budget tự thắt lại" />
      <Rule n="06" delay={900} title="Retry ở một tầng" body="Các tầng dưới fail fast." why={<>tránh kⁿ: ba tầng, mỗi tầng 3 lần là 27</>} />
    </Grid>
  </Page_>
);

/* ------------------------------------------------------------------ 27. bảng quyết định */

const P27: Page = () => (
  <Page_ fill eyebrow="Quyết định" glow="br" title={<>Hỏi <Em>theo thứ tự</Em>, dừng ở câu đầu tiên trả lời Có</>}>
    <Table
      size={34}
      widths={['7%', '50%', '43%']}
      head={['#', 'Câu hỏi', 'Quyết định']}
      rows={[
        [<Num key="1">1</Num>, 'Lỗi do request sai (4xx trừ 408, 429)?', <B key="1b" tone="bad">Không retry</B>],
        [<Num key="2">2</Num>, 'Thao tác không idempotent và không có idempotency key?', <span key="2b"><B tone="warn">Không retry tự động</B> (có thể đã thành công)</span>],
        [<Num key="3">3</Num>, <span key="3q">Server trả <span className="k-num">Retry-After</span>?</span>, 'Chờ ít nhất giá trị đó, cộng jitter; vẫn áp giới hạn lần, deadline, budget'],
        [<Num key="4">4</Num>, 'Còn lại: lỗi tạm thời, thao tác an toàn', <span key="4b"><B>Backoff mũ + full jitter</B>, giới hạn lần, deadline, budget, một tầng</span>],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 28. đánh đổi */

const P28: Page = () => (
  <Page_ fill eyebrow="Đánh đổi" glow="tr" title={<>Mỗi lựa chọn <Em>được gì</Em>, mất gì</>}>
    <Table
      size={32}
      widths={['30%', '35%', '35%']}
      head={['Lựa chọn', 'Được', 'Mất']}
      rows={[
        ['Ít lần thử, backoff ngắn (giao diện tương tác)', 'Người dùng thấy lỗi sớm; server ít tải thêm', 'Một số lỗi tạm thời lẽ ra tự hết'],
        ['Nhiều lần thử, backoff dài (job nền)', 'Bền hơn trước sự cố kéo dài', 'Độ trễ hoàn tất cao'],
        ['Backoff dài, jitter rộng (cap 60 s)', <span key="a">Đỉnh <B>≈ 800</B>, dưới sức chứa</span>, <span key="b">Đuôi: xong lúc <B tone="warn">79 s</B>, so với 29 s nếu server chịu nổi 10×</span>],
        ['Retry budget', 'Bảo vệ server khi lỗi lan rộng', 'Một số request hợp lệ bị bỏ khi budget cạn'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 29. hỏng thì sao */

const FAIL_HEAD = ['Sự cố', 'Chuyện gì xảy ra', 'Giảm thiểu'];
const FAIL_W = ['28%', '38%', '34%'];

const P29: Page = () => (
  <Page_ fill eyebrow="Hỏng thì sao · 1/2" glow="bl" title={<>Retry có thể <Em>che giấu</Em> suy giảm, hoặc làm hai lần</>}>
    <Table
      size={34}
      widths={FAIL_W}
      head={FAIL_HEAD}
      rows={[
        [<b key="1">Retry che giấu suy giảm</b>, 'Thành công vẫn 99,9% nhưng 30% request cần retry: độ trễ và tải tăng ngầm, tới khi sập mới thấy', <span key="1m">Đo <B tone="accent">tỉ lệ retry</B> và số lần thử trung bình; cảnh báo khi vượt ngưỡng</span>],
        [<b key="2">Retry lỗi vĩnh viễn</b>, 'Lãng phí tải và pin; không bao giờ thành công', 'Phân loại lỗi (bảng quyết định)'],
        [<b key="3">Retry thao tác không idempotent</b>, 'Trừ tiền hai lần, tạo hai đơn', 'Idempotency key; không chắc thì không retry'],
      ]}
    />
  </Page_>
);

const P29b: Page = () => (
  <Page_ fill eyebrow="Hỏng thì sao · 2/2" glow="br" title={<>Khi client <Em>không sửa được</Em>, hoặc hết lượt</>}>
    <Table
      size={34}
      widths={FAIL_W}
      head={FAIL_HEAD}
      rows={[
        [<b key="4">Client cũ không backoff, không jitter</b>, 'App di động đã phát hành không sửa từ xa được; chúng thử lại đồng bộ', <span key="4m">Phía server: limiter, load shedding, <span className="k-num">Retry-After</span> có độ lệch ngẫu nhiên; chặn phiên bản cũ nếu cần</span>],
        [<b key="5">Hết lượt retry</b>, 'Người dùng thấy lỗi', 'Thông báo rõ, cho thử lại thủ công, hàng đợi ngoại tuyến cho thao tác quan trọng'],
        [<b key="6">Timeout chồng timeout</b>, 'Tầng trên bỏ cuộc sau 5 s nhưng tầng dưới vẫn retry tới 30 s: làm việc vô ích', 'Truyền deadline xuống các tầng dưới; hết deadline thì dừng'],
      ]}
    />
  </Page_>
);

/* ------------------------------------------------------------------ 30. checkpoint 5 */

const P30: Page = () => (
  <Page_ eyebrow="Checkpoint 5" glow="c" align="top" title={<>Retry <Em>hay không</Em>, chờ thế nào?</>}>
    <QA
      q="(b) và (d) là thao tác đọc, idempotent. (a) 400 Bad Request do thiếu trường bắt buộc; (b) 503 kèm Retry-After: 5; (c) timeout khi POST /payments không có idempotency key; (d) 429 kèm Retry-After: 2."
      a={
        <>
          (a) <B tone="bad">Không retry</B>: request sai, thử lại vẫn sai. (b) <B>Retry</B> sau ít nhất 5 s cộng jitter. (c) <B tone="warn">Không retry tự động</B>: timeout không cho biết đã thành công chưa; có thể trừ tiền hai lần. Chỉ retry nếu có idempotency key hoặc kiểm tra trạng thái trước. (d) <B>Retry</B> sau ít nhất 2 s cộng jitter; mọi client chờ đúng 2 s thì lại đồng bộ.
        </>
      }
    />
  </Page_>
);

/* ------------------------------------------------------------------ 31. hiểu lầm */

const P31: Page = () => (
  <Page_ fill eyebrow="Hiểu lầm" glow="tl" title={<>Bốn điều <Em>nghe có lý</Em> nhưng sai</>}>
    <Stack est={140}>
      <Myth delay={200} myth="Retry luôn làm hệ thống đáng tin hơn." why="vì với lỗi độc lập, 1% xuống 0,01%" truth="Lỗi do quá tải thì retry thêm tải, làm lỗi nhiều hơn." />
      <Myth delay={400} myth="Exponential backoff là đủ." truth="Cùng điểm xuất phát thì vẫn cùng mốc 1, 3, 7, 15 s: đỉnh 10.000/s." />
      <Myth delay={600} myth="Chỉ cần thêm chút ngẫu nhiên." why="vì jitter được nhắc như phép màu" truth="±50% quanh 1 s: đỉnh vẫn 9.737. Khoảng phải đủ rộng." />
      <Myth delay={800} myth="Jitter là ngẫu nhiên nên khó dự đoán, không nên dùng." truth="Ở mức tổng thể, tải mịn thay vì thành sóng: dễ dự đoán hơn." />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ 32. cần nhớ */

const P32: Page = () => (
  <Page_ fill eyebrow="Cần nhớ" glow="tr" title={<>Ba điều <Em>mang về</Em></>}>
    <Stack est={150}>
      <Point n="01" delay={200} title="Backoff làm thưa; jitter rộng mới phá đồng bộ" body="Không jitter, đỉnh vẫn 10.000/s; full jitter còn khoảng 800 với bộ tham số của ví dụ." />
      <Point n="02" delay={420} title="Chặn retry storm: một tầng, giới hạn, budget, Retry-After" body="Tránh kⁿ; herd thì sửa bằng độ lệch ngẫu nhiên ở lịch chạy và TTL." />
      <Point n="03" delay={640} title="Chỉ retry lỗi tạm thời của thao tác idempotent" body="Đo tỉ lệ retry để nó không che giấu suy giảm." />
    </Stack>
  </Page_>
);

/* ------------------------------------------------------------------ meta, ghi chú diễn giả */

export const meta: SlideMeta = {
  title: '3.4.4 · Phía client: retry thế nào để không gây retry storm',
  createdAt: '2026-12-04T07:06:33.000Z',
};

/** Một họ chuyển trang tiết chế cho cả deck. */
export const transition = kitTransition;

export const notes: (string | undefined)[] = [
  // 1 Bìa
  'Ba bài trước mình đứng ở phía server: đếm, đặt limiter, bỏ request khi quá tải. Bài này đổi chỗ đứng sang phía client, nơi nhận 429, 503 hay timeout và phải quyết định thử lại hay bỏ. Câu hỏi: chờ bao lâu, và làm sao để hàng nghìn client thử lại không thành đợt tấn công thứ hai lên server vừa gượng dậy.',
  // 2 Tình huống
  'Một API có 10.000 app di động gọi, con số giả định. 12 giờ đúng, server khởi động lại, ngừng 20 giây, mọi kết nối đứt cùng lúc. Mỗi app lập trình: lỗi thì thử lại sau đúng 1 giây. 12 giờ 0 phút 20 giây server dậy với sức chứa 1.000 request mỗi giây, nhưng giây đầu nó nhận 10.000, gấp 10 lần. Phần bị từ chối thử lại giây sau. Mỗi app đều làm đúng, vậy sai ở đâu?',
  // 3 Bốn cách
  'Bốn cách ai cũng nghĩ tới. Không thử lại: mong manh, lỗi chớp nhoáng thành lỗi người dùng thấy; một lần thử lại là 1% còn khoảng 0,01%, đó là giả định lỗi độc lập. Thử lại ngay không giới hạn: khuếch đại. Cố định 1 giây: đồng bộ. Gấp đôi nhưng ai cũng giống ai: vẫn đồng bộ, chỉ thưa hơn.',
  // 4 Khuếch đại
  'Xem kỹ cách thứ hai. Nếu mỗi lần lỗi trả về sau 50 mili giây, giả định, thì mỗi client gửi 20 request mỗi giây; 10.000 client là 200.000 request mỗi giây lên server chỉ chịu 1.000. Thanh xanh gần như không thấy.',
  // 5 Câu hỏi thật sự
  'Bốn cách hỏng theo bốn kiểu: mong manh, khuếch đại, đồng bộ, đồng bộ thưa. Câu hỏi thật sự có hai vế, và mỗi vế có một công cụ: chờ bao lâu thì exponential backoff, không trùng giờ thì jitter.',
  // 6 Phép ví dụ
  'Hình dung gọi tổng đài chăm sóc khách hàng đang bận. Mọi người bấm lại ngay thì không bao giờ thông; hẹn nhau gọi lại đúng 9 giờ thì 9 giờ lại nghẽn. Cách tốt là chờ lâu dần và tự chọn giờ ngẫu nhiên. Chỗ phép ví dụ sai: tín hiệu bận gần như không tốn gì của tổng đài, còn mỗi request thử lại tốn tài nguyên server, nhận kết nối, xác thực, đọc nội dung. Và app tự thử lại nên số lượt có thể nhiều hơn người thật rất nhiều.',
  // 7 Thuật ngữ
  'Vài thuật ngữ. Lỗi tạm thời là lỗi có khả năng tự hết nếu chờ: timeout, ngắt kết nối, 503, 429. Lỗi vĩnh viễn như 404 hay 400 thì thử lại bao nhiêu lần cũng vậy. Retry đơn giản là gửi lại cùng một request sau khi thất bại.',
  // 8 Backoff
  'Exponential backoff: mỗi lần thất bại là bằng chứng server chưa hồi phục, nên thưa dần các lần thử. Công thức có hai tham số: base là khoảng chờ ban đầu, cap là trần. Với base 0,1 giây và cap 10 giây, khoảng chờ gấp đôi: 0,1, 0,2, 0,4 rồi tới 6,4; lần thứ 8 lẽ ra 12,8 nhưng bị chặn ở 10. Dòng Σ là tổng chờ tích luỹ: sau 8 lần là 22,7 giây.',
  // 9 Ví dụ
  'Được gì? Lúc đầu chờ 0,1 giây, tức nếu cứ thất bại thì thử khoảng 10 lần mỗi giây; tới cap thì 1 lần mỗi 10 giây, 0,1 lần mỗi giây: tải mỗi client giảm khoảng 100 lần. So với khoảng cố định 1 giây: trong 22,7 giây backoff gửi 8 lần thử lại, cố định gửi khoảng 22 lần và tốc độ đó không bao giờ giảm. Cap quan trọng: không có cap, lần thứ 20 phải chờ khoảng 52.429 giây, gần 14,6 giờ, vô nghĩa với người dùng.',
  // 10 Cp1
  'Cho học viên tự tính trước khi bấm. Base 0,5, cap 8: 0,5, 1, 2, 4, rồi 8 vừa chạm cap, và lần sáu là 16 bị chặn ở 8. Tổng 23,5 giây. Bẫy hay gặp là quên cap, ra 31,5.',
  // 11 Sóng đồng bộ
  'Backoff làm mỗi client thưa dần. Nhưng khi server sập, mọi kết nối đứt cùng lúc, và nếu mọi client dùng cùng công thức thì chúng thử lại cùng các mốc. Giả định base 1 giây, cap 60 giây: chờ 1, 2, 4, 8, 16, tức các mốc 1, 3, 7, 15, 31 giây. Bốn sóng đầu đập vào server đang ngừng. Server dậy ở giây 20, sóng kế tiếp ở giây 31 gồm cả 10.000 request trong cùng một giây, vẫn gấp 10 lần sức chứa. Backoff làm sóng thưa ra, không làm chúng tan.',
  // 12 Jitter
  'Jitter là độ ngẫu nhiên thêm vào khoảng chờ để các client lệch pha nhau. Full jitter, biến thể phổ biến nhất, chọn khoảng chờ ngẫu nhiên đều trong cả khoảng của backoff. Ví dụ lần thử lại thứ năm với base 1 giây: không jitter, mọi client chờ đúng 16 giây, dồn vào một điểm; full jitter, mỗi client bốc một số trong 0 tới 16 giây, trải ra. Chấm trên hình chỉ minh hoạ. Bài viết của AWS còn mô tả equal jitter, giữ cố định nửa khoảng chờ để không có lần chờ quá ngắn, và decorrelated jitter, khoảng tối đa phụ thuộc giá trị ngẫu nhiên lần trước; theo bài đó mọi biến thể có jitter đều giảm mạnh số cuộc gọi, full jitter là lựa chọn đơn giản để bắt đầu.',
  // 13 Mô phỏng đỉnh
  'Đây là hình quan trọng nhất của bài. Cùng một sự cố: 10.000 client cùng thất bại lúc 0, server ngừng 20 giây, rồi xử lý tối đa 1.000 request mỗi giây và từ chối phần thừa; client thử lại tới khi thành công; mô hình không cho server sập thêm vì quá tải. Số liệu từ một mô phỏng chạy lại được. Ba chiến lược đầu đỉnh vẫn gần 10.000: cố định 10.000, cố định lệch ±50% 9.737, mũ không jitter 10.000. Chỉ mũ cộng full jitter hạ đỉnh xuống khoảng 800, dưới vạch sức chứa.',
  // 14 Bảng tổng thử
  'Phần còn lại của bảng. Mũ không jitter tổng lần thử ít hơn nhiều, 105.000 so với 255.000, nhưng các sóng nguyên khối ở 31, 63, 123, 183 cho tới 543 giây; mỗi sóng server chỉ phục vụ được 1.000 nên cần 10 sóng, xong sau khoảng 9 phút: vừa gây đỉnh vừa chậm nhất. Full jitter: đúng 10.000 lần thử sau hồi phục, mỗi client một lần, không ai bị từ chối. Cố định 1 giây xong sớm nhất, 29 giây, nhưng chỉ vì mô hình cho server chịu nổi; thực tế tải gấp 10 lần có thể làm server sập lần nữa, như bài overload-protection.',
  // 15 Vì sao 800
  'Vì sao ngẫu nhiên kiểu ±50% không giúp: khoảng ngẫu nhiên chỉ rộng 1 giây nên 10.000 client vẫn dồn vào cùng một giây, đỉnh 9.737. Trực giác cho con số 800: lúc server dậy ở giây 20, mỗi client đang ở giữa một khoảng chờ dài cỡ chục giây, khoảng tối đa đã lên 16 đến 32 giây, nên 10.000 client trải ra trên cỡ chục giây, tức vài trăm tới khoảng một nghìn request mỗi giây, cùng bậc với mô phỏng. Ngẫu nhiên hiệu quả vì nó đi cùng khoảng chờ rộng dần. Với 200 hạt giống ngẫu nhiên, đỉnh nằm trong 745 đến 889.',
  // 16 Giới hạn
  'Kết luận này có giới hạn, phải nói rõ. Full jitter xong lúc 79 giây; 29 giây của khoảng cố định là cận dưới của mọi chiến lược vì server cần 10.000 chia 1.000 là 10 giây để phục vụ hết, nhưng chỉ đạt được nếu server chịu nổi. Phần đuôi 79 giây đến từ cap 60: với cap 10 giây, full jitter xong lúc 36 giây nhưng đỉnh tăng lên khoảng 1.990. Và kết quả phụ thuộc thời gian server ngừng: nếu chỉ ngừng 5 giây, đỉnh khoảng 2.640, vượt sức chứa, một số client bị từ chối rồi thử lại. Đổi đuôi lấy đỉnh.',
  // 17 Cp2
  'Câu này kiểm tra hai ý: backoff không jitter vẫn đồng bộ, và jitter phá đồng bộ. Các mốc 1, 3, 7, 15, 31 với cả 1.000 request mỗi mốc. Điểm mấu chốt: ngẫu nhiên phá đồng bộ, backoff chỉ giảm tốc độ, và khoảng ngẫu nhiên phải đủ rộng.',
  // 18 Retry storm
  'Tới đây ta thấy retry có thể gây hại. Retry storm là vòng phản hồi dương, ba bước: server quá tải trả lỗi hoặc timeout, client thử lại, tải tăng thêm, rồi quay lại server quá tải hơn và trả thêm lỗi. Xung chạy vòng quanh không bao giờ dừng nếu không ai cắt vòng.',
  // 19 Khuếch đại
  'Vòng này nguy hiểm nhất khi retry ở nhiều tầng. Client thử 3 lần; mỗi lần gateway lại thử service 3 lần, thành 9; mỗi lần service lại thử database 3 lần, thành 27. Gọi n là số bên gọi nối tiếp có retry, ở đây client, gateway, service nên n bằng 3, và k là số lần thử tối đa mỗi bên; khi đáy chuỗi luôn lỗi, tải xấu nhất ở đó là k mũ n. Database chịu 27 lần tải bình thường đúng lúc nó yếu nhất.',
  // 20 Chặn
  'Bốn cách chặn khuếch đại. Retry ở một tầng, thường là tầng sát người dùng hoặc biên, các tầng dưới fail fast. Giới hạn số lần và tổng thời gian, tức deadline. Retry budget. Và tôn trọng Retry-After, dừng khi server nói rõ đừng thử.',
  // 21 Retry budget
  'Retry budget: chỉ cho retry trong một tỉ lệ nhỏ của lưu lượng bình thường; Google SRE nêu mức dưới 10% mỗi client và tối đa 3 lần thử mỗi request. Với 1.000 request mỗi giây bình thường, budget 10% cho tối đa 100 retry mỗi giây, tổng không quá 1.100, thay vì tới 3.000 nếu mỗi request thử 3 lần. Cài bằng token: lỗi trừ 1, thành công cộng một phần, ví dụ 0,1; xuống dưới ngưỡng thì ngừng retry, gRPC gọi là retry throttling. Lỗi kéo dài thì không còn thành công để nạp token, nên budget tự thắt lại.',
  // 22 Cp3
  'Cho học viên tính. Bốn bên retry, mỗi bên 4 lần: 4 mũ 4 là 256, nhân 200 là 51.200. Một tầng: 800. Thêm budget: 220, là cận trên. Mỗi biện pháp giảm một bậc.',
  // 23 Herd
  'Thundering herd, đàn trâu lao đến: nhiều bên cùng hành động vào một khoảnh khắc vì cùng một sự kiện chung. Giả định 10.000 thiết bị đồng bộ dữ liệu lúc 0 giờ mỗi đêm, toàn bộ đến trong khoảng 1 giây. Thêm độ lệch ngẫu nhiên đều trong 15 phút, tức 900 giây: 10.000 chia 900 khoảng 11 request mỗi giây, giảm khoảng 900 lần. Cùng công cụ với jitter: đừng để mọi người làm cùng một việc ở cùng một giờ. Áp dụng cả cho TTL cache và Retry-After do server trả.',
  // 24 Herd vs storm
  'Phân biệt hai hiện tượng hay bị nhập làm một. Herd là một lần bùng nổ do đồng bộ: cache hết hạn đồng loạt, cron đúng 0 giờ, thông báo đẩy làm mọi app thức dậy, server vừa khởi động lại. Storm là vòng phản hồi kéo dài. Herd có thể châm ngòi storm.',
  // 25 Cp4
  'Tính: 50.000 request trong một giây, gấp 25 lần. Lệch trong 10 phút là 600 giây: khoảng 83 request mỗi giây. Đây là herd; chỉ thành storm nếu server quá tải và thiết bị thử lại đồng bộ.',
  // 26 Quy tắc
  'Gom lại thành chính sách retry cho client. Một, phân loại lỗi trước. Hai, chỉ retry thao tác idempotent, tức gọi nhiều lần cho cùng kết quả như gọi một lần; đọc dữ liệu là idempotent, còn trừ 100.000 đồng gọi hai lần là trừ hai lần. Nếu không idempotent thì cần idempotency key, mã duy nhất client gửi kèm để server nhận ra request trùng. Ba, backoff mũ cộng full jitter có cap. Bốn, tôn trọng Retry-After. Năm, giới hạn lần, deadline, retry budget. Sáu, retry ở một tầng. Trong bài có một đoạn code mẫu gom đủ các bước này.',
  // 27 Quyết định
  'Bảng quyết định, hỏi theo thứ tự và dừng ở câu đầu tiên trả lời có. Request sai thì không retry. Không idempotent, không có key thì không retry tự động vì có thể đã thành công. Có Retry-After thì chờ ít nhất bằng nó cộng jitter. Còn lại thì backoff mũ cộng full jitter với đủ các giới hạn.',
  // 28 Đánh đổi
  'Không có cấu hình đúng cho mọi chỗ. Giao diện tương tác: ít lần, backoff ngắn, người dùng thấy lỗi sớm. Job nền: nhiều lần, backoff dài, bền hơn nhưng chậm. Backoff dài và jitter rộng đổi đuôi lấy đỉnh: xong lúc 79 giây, nhanh hơn nhiều so với 543 của mũ không jitter nhưng chậm hơn 29 giây của khoảng cố định, vốn chỉ đạt được nếu server chịu nổi gấp 10 lần; cap nhỏ hơn rút ngắn đuôi nhưng đỉnh tăng lại. Retry budget bảo vệ server, đổi lại một số request hợp lệ bị bỏ.',
  // 29 Hỏng thì sao 1/2
  'Retry hỏng theo sáu cách, chia hai trang. Nguy hiểm nhất là cái đầu: tỉ lệ thành công vẫn 99,9% nhưng 30% request cần retry, độ trễ và tải tăng ngầm tới khi sập mới thấy; vì thế phải đo tỉ lệ retry và cảnh báo. Retry lỗi vĩnh viễn thì lãng phí, sửa bằng phân loại lỗi. Retry thao tác không idempotent thì trừ tiền hai lần, sửa bằng idempotency key.',
  // 30 Hỏng thì sao 2/2
  'Ba cách còn lại. Client cũ không backoff không jitter: app đã phát hành không sửa từ xa được, nên phải chống từ phía server bằng limiter, load shedding, Retry-After có độ lệch, và chặn phiên bản cũ nếu cần. Hết lượt retry thì người dùng thấy lỗi: báo rõ và cho thử lại thủ công. Timeout chồng timeout: truyền deadline xuống để tầng dưới dừng khi tầng trên đã bỏ cuộc.',
  // 31 Cp5
  'Bốn tình huống. a: không retry. b: retry sau ít nhất 5 giây cộng jitter, không dùng backoff nhỏ hơn 5. c: không retry tự động vì timeout không cho biết đã thành công chưa. d: retry sau ít nhất 2 giây cộng jitter; nếu mọi client chờ đúng 2 giây thì lại đồng bộ.',
  // 32 Hiểu lầm
  'Bốn hiểu lầm. Với mỗi cái, hỏi học viên vì sao người ta tin rồi mới đọc sự thật. Thêm một cái nữa: thundering herd và retry storm là một; ta vừa thấy chúng khác nhau, herd là bùng nổ, storm là vòng lặp, và herd có thể châm ngòi storm.',
  // 33 Cần nhớ
  'Ba ý mang về. Một, thử lại vừa là công cụ phục hồi vừa là nguồn tải: backoff có cap làm thưa, nhưng cần jitter trên khoảng chờ đủ rộng để phá đồng bộ. Hai, chặn retry storm bằng một tầng, giới hạn, deadline, budget, Retry-After; herd thì lệch ngẫu nhiên lịch chạy và TTL. Ba, chỉ retry lỗi tạm thời của thao tác idempotent, và đo tỉ lệ retry.',
];

export default [
  P01, P02, P03, P04, P05, P06, P07, P08, P09, P10,
  P11, P12, P13, P14, P15, P16, P17, P18, P19, P20,
  P21, P22, P23, P24, P25, P26, P27, P28, P29, P29b,
  P30, P31, P32,
] satisfies Page[];
