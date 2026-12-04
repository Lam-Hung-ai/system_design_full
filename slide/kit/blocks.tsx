import { Children, createContext, useContext } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { Glass, Label, Reveal, cv, formatVi, useFitBox } from './stage';
import { type Tone, toneColor } from './style';

/**
 * Khối giao diện dùng lại nhiều lần (rút ra từ bốn deck đầu): hàng icon, điểm chốt, hiểu lầm, bậc thang, thẻ công cụ,
 * thanh xếp chồng... Tất cả nhận `delay` (ms) để vào trang theo tầng và chỉ chuyển động khi trang đang được xem.
 */

/* ------------------------------------------------------------------ Stack, Grid (lấp khoảng trống) */

const StackCtx = createContext<number | null>(null);
const useStackPad = () => useContext(StackCtx) ?? 26;

/**
 * Danh sách dọc (`Row`, `Point`, `Myth`...): trong `<Fit>` (hoặc `<Stage fill>`) tự nới khoảng đệm trên/dưới mỗi hàng
 * để cả danh sách lấp phần còn lại của trang (tối đa `maxPad` px mỗi phía). Ngoài `<Fit>` giữ khoảng đệm mặc định 26 px.
 * `est` là chiều cao ước lượng của nội dung một hàng (mặc định 130 px).
 */
export function Stack({ children, est = 130, maxPad = 64 }: { children?: ReactNode; est?: number; maxPad?: number }) {
  const box = useFitBox();
  const n = Math.max(1, Children.count(children));
  const pad = box && box.h ? Math.max(26, Math.min(maxPad, Math.round((box.h / n - est) / 2))) : null;
  return (
    <StackCtx.Provider value={pad}>
      <div style={{ width: '100%' }}>{children}</div>
    </StackCtx.Provider>
  );
}

/**
 * Lưới `cols` cột; trong `<Fit>` cao bằng hộp có sẵn (tối đa `maxH`) và các hàng chia đều chiều cao, nên thẻ bên trong
 * (`Myth variant="card"`, `ToolCard`, `IconCard`, `Fact`) tự giãn cho cân đối. Ngoài `<Fit>`: lưới bình thường.
 */
export function Grid({ cols = 2, gap = 32, maxH = 760, children }: { cols?: number; gap?: number; maxH?: number; children?: ReactNode }) {
  const box = useFitBox();
  const h = box && box.h ? Math.min(box.h, maxH) : undefined;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, width: '100%', height: h, gridAutoRows: h ? '1fr' : undefined }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ Bullet */

/** Một dòng ưu/nhược: icon + câu ngắn. `icon` thường là 'check' | 'cross' | 'alert'. */
export const Bullet = ({
  icon,
  tone,
  children,
  size = 38,
  delay,
}: {
  icon: IconName;
  tone: Tone;
  children: ReactNode;
  size?: number;
  delay?: number;
}) => {
  const row = (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: Math.round(size * 0.62), fontSize: size, lineHeight: 1.3, color: 'var(--k-soft)', textWrap: 'pretty' }}>
      <span style={{ paddingTop: Math.round(size * 0.1) }}>
        <Icon name={icon} size={Math.round(size * 1.05)} tone={tone} />
      </span>
      <span>{children}</span>
    </div>
  );
  return delay === undefined ? row : <Reveal delay={delay}>{row}</Reveal>;
};

/* ------------------------------------------------------------------ Row */

/**
 * Một hàng: vòng icon + tiêu đề serif + ghi chú mờ + đường kẻ mảnh. Dùng cho danh sách 3–4 ý (cách ngây thơ, cái giá, bốn cách…).
 * `titleSize` mặc định 56; hàng nên dùng ≤ 4 mỗi trang.
 */
export const Row = ({
  icon,
  tone = 'accent',
  title,
  body,
  delay = 0,
  titleSize = 56,
}: {
  icon: IconName;
  tone?: Tone;
  title: ReactNode;
  body?: ReactNode;
  delay?: number;
  titleSize?: number;
}) => {
  const pad = useStackPad();
  return (
  <Reveal delay={delay}>
    <div style={{ display: 'grid', gridTemplateColumns: '104px 1fr', gap: 40, alignItems: 'center', padding: `${pad}px 0`, borderBottom: '1px solid var(--k-line)' }}>
      <div style={{ width: 92, height: 92, borderRadius: '50%', display: 'grid', placeItems: 'center', border: `1px solid ${toneColor(tone)}66`, background: `${toneColor(tone)}14` }}>
        <Icon name={icon} size={42} tone={tone} glow />
      </div>
      <div>
        <div className="k-serif" style={{ fontSize: titleSize, lineHeight: 1.15, textWrap: 'balance' }}>
          {title}
        </div>
        {body ? <div style={{ fontSize: 34, color: 'var(--k-muted)', fontWeight: 300, marginTop: 8, lineHeight: 1.35, textWrap: 'pretty' }}>{body}</div> : null}
      </div>
    </div>
  </Reveal>
  );
};

/** Một ý chốt đánh số (trang cuối, "Ba điều mang về"). */
export const Point = ({ n, title, body, delay = 0 }: { n: string; title: ReactNode; body?: ReactNode; delay?: number }) => {
  const pad = useStackPad();
  return (
  <Reveal delay={delay}>
    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', alignItems: 'baseline', padding: `${pad}px 0`, borderBottom: '1px solid var(--k-line)' }}>
      <span className="k-num" style={{ fontSize: 36, color: 'var(--k-accent)' }}>
        {n}
      </span>
      <div>
        <div className="k-serif" style={{ fontSize: 56, lineHeight: 1.15, textWrap: 'balance' }}>
          {title}
        </div>
        {body ? <div style={{ fontSize: 32, color: 'var(--k-muted)', marginTop: 8, fontWeight: 300, lineHeight: 1.35, textWrap: 'pretty' }}>{body}</div> : null}
      </div>
    </div>
  </Reveal>
  );
};

/* ------------------------------------------------------------------ Myth, Quote, Fact */

/**
 * Hiểu lầm: ý sai (mờ, gạch ngang) → sự thật; `why` = vì sao ai cũng tin (chữ nhỏ mono).
 *  - `variant="row"` (mặc định): ý sai | mũi tên | sự thật, cùng một hàng.
 *  - `variant="stack"`: dấu ✗ + ý sai, sự thật ngay bên dưới.
 *  - `variant="card"`: thẻ kính, ý sai trong ngoặc kép, sự thật bên dưới (hợp lưới 2×2).
 */
export const Myth = ({
  myth,
  truth,
  why,
  delay = 0,
  variant = 'row',
}: {
  myth: ReactNode;
  truth: ReactNode;
  why?: ReactNode;
  delay?: number;
  variant?: 'row' | 'stack' | 'card';
}) => {
  const pad = useStackPad();
  const struck: CSSProperties = { color: 'var(--k-muted)', textDecoration: 'line-through', textDecorationColor: 'rgba(255,122,122,.65)', textDecorationThickness: 3 };
  if (variant === 'card') {
    return (
      <Glass tone="bad" delay={delay} style={{ padding: '30px 38px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="k-serif" style={{ fontSize: 40, lineHeight: 1.2, ...struck }}>
          “{myth}”
        </div>
        {why ? <div className="k-label" style={{ marginTop: 12, fontSize: 22, color: 'var(--k-faint)' }}>{why}</div> : null}
        <div style={{ fontSize: 32, lineHeight: 1.4, color: 'var(--k-soft)', marginTop: 16, textWrap: 'pretty' }}>{truth}</div>
      </Glass>
    );
  }
  if (variant === 'stack') {
    return (
      <Reveal delay={delay}>
        <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', alignItems: 'start', padding: `${pad}px 0`, borderBottom: '1px solid var(--k-line)' }}>
          <Icon name="cross" size={40} tone="bad" />
          <div>
            <div className="k-serif" style={{ fontSize: 48, lineHeight: 1.2, ...struck }}>{myth}</div>
            {why ? <div className="k-label" style={{ marginTop: 8, fontSize: 22, color: 'var(--k-faint)' }}>{why}</div> : null}
            <div style={{ fontSize: 32, lineHeight: 1.4, color: 'var(--k-soft)', marginTop: 8, fontWeight: 300 }}>{truth}</div>
          </div>
        </div>
      </Reveal>
    );
  }
  return (
    <Reveal delay={delay}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 56px 1fr', gap: 24, alignItems: 'center', padding: `${pad}px 0`, borderBottom: '1px solid var(--k-line)' }}>
        <div>
          <div className="k-serif" style={{ fontSize: 46, lineHeight: 1.15, ...struck }}>{myth}</div>
          {why ? <div className="k-label" style={{ marginTop: 10, fontSize: 22, color: 'var(--k-faint)' }}>{why}</div> : null}
        </div>
        <Icon name="arrow" size={44} tone="dim" />
        <div className="k-serif" style={{ fontSize: 46, lineHeight: 1.18, color: 'var(--k-text)' }}>
          <span style={{ color: 'var(--k-ok)' }}>✓ </span>
          {truth}
        </div>
      </div>
    </Reveal>
  );
};

/** Câu trích lớn (serif nghiêng) có vạch accent bên trái và nguồn. Dùng cho một ý then chốt hoặc lời một nhân vật. */
export const Quote = ({ children, cite, tone = 'accent', size = 64, delay = 0 }: { children: ReactNode; cite?: ReactNode; tone?: Tone; size?: number; delay?: number }) => (
  <Reveal delay={delay}>
    <div style={{ borderLeft: `3px solid ${toneColor(tone)}`, paddingLeft: 44, maxWidth: 1400 }}>
      <div className="k-serif" style={{ fontSize: size, lineHeight: 1.2, fontStyle: 'italic', textWrap: 'balance' }}>
        {children}
      </div>
      {cite ? <div className="k-label" style={{ marginTop: 22 }}>{cite}</div> : null}
    </div>
  </Reveal>
);

/** Một mệnh đề có nhãn (vd 'Sự thật', 'Cái giá'): thẻ kính, nhãn mono màu theo `tone`, câu serif. */
export const Fact = ({ tag, tone = 'accent', delay = 0, children, size = 42 }: { tag: string; tone?: Tone; delay?: number; children: ReactNode; size?: number }) => (
  <Glass tone={tone} delay={delay} style={{ padding: '30px 38px' }}>
    <Label style={{ color: toneColor(tone), fontSize: 24 }}>{tag}</Label>
    <div className="k-serif" style={{ fontSize: size, lineHeight: 1.2, marginTop: 14, textWrap: 'pretty' }}>
      {children}
    </div>
  </Glass>
);

/** Thẻ kính có icon lớn, tiêu đề serif, mô tả (một cách ngây thơ, một rủi ro…). Ba thẻ cạnh nhau là bố cục tốt. */
export const IconCard = ({
  icon,
  tone = 'accent',
  title,
  body,
  delay = 0,
  minHeight,
}: {
  icon: IconName;
  tone?: Tone;
  title: ReactNode;
  body?: ReactNode;
  delay?: number;
  minHeight?: number;
}) => (
  <Reveal delay={delay} style={{ height: '100%' }}>
    <Glass tone={tone} style={{ padding: '36px 40px', minHeight, height: '100%' }}>
      <Icon name={icon} size={64} tone={tone} glow />
      <div className="k-serif" style={{ fontSize: 52, lineHeight: 1.12, margin: '26px 0 14px', textWrap: 'balance' }}>
        {title}
      </div>
      {body ? <div style={{ fontSize: 33, lineHeight: 1.45, color: 'var(--k-muted)', fontWeight: 300, textWrap: 'pretty' }}>{body}</div> : null}
    </Glass>
  </Reveal>
);

/** Hộp thông báo trượt vào từ trái (tình huống mở đầu: "Bạn chưa đăng nhập", "Đơn #901 đã nhận"…). */
export const Toast = ({ icon, tone = 'accent', title, sub, delay = 0 }: { icon: IconName; tone?: Tone; title: ReactNode; sub?: ReactNode; delay?: number }) => (
  <Reveal delay={delay} from="left">
    <Glass tone={tone} style={{ padding: '32px 40px', display: 'flex', alignItems: 'center', gap: 30 }}>
      <Icon name={icon} size={60} tone={tone} glow />
      <div>
        <div className="k-serif" style={{ fontSize: 54, lineHeight: 1.1 }}>{title}</div>
        {sub ? <div style={{ fontSize: 30, color: 'var(--k-muted)', marginTop: 8, fontWeight: 300 }}>{sub}</div> : null}
      </div>
    </Glass>
  </Reveal>
);

/* ------------------------------------------------------------------ Divider */

/** Đường kẻ mảnh mờ dần hai đầu, có điểm sáng ở giữa. `vertical` cho đường dọc ngăn cột (cần chiều cao: `length`). */
export const Divider = ({ vertical = false, length, tone = 'accent', style }: { vertical?: boolean; length?: number | string; tone?: Tone; style?: CSSProperties }) => {
  const c = toneColor(tone);
  return (
    <div
      aria-hidden
      style={{
        position: 'relative',
        flex: 'none',
        width: vertical ? 1 : (length ?? '100%'),
        height: vertical ? (length ?? '100%') : 1,
        background: `linear-gradient(${vertical ? '180deg' : '90deg'},transparent,rgba(255,255,255,.32) 22%,rgba(255,255,255,.32) 78%,transparent)`,
        ...style,
      }}
    >
      <i style={{ position: 'absolute', left: '50%', top: '50%', width: 9, height: 9, margin: '-4.5px 0 0 -4.5px', borderRadius: '50%', background: c, boxShadow: `0 0 16px ${c}` }} />
    </div>
  );
};

/* ------------------------------------------------------------------ ServerRow */

/** Hàng server để so sánh dự phòng. `down`: chỉ số (hoặc mảng chỉ số) server hỏng: gạch chéo, đỏ, mờ. */
export const ServerRow = ({ n, down, size = 92, delay }: { n: number; down?: number | number[]; size?: number; delay?: number }) => {
  const d = new Set(down === undefined ? [] : Array.isArray(down) ? down : [down]);
  const row = (
    <div style={{ display: 'flex', gap: Math.round(size * 0.24) }}>
      {Array.from({ length: n }, (_, i) => {
        const dead = d.has(i);
        return (
          <div
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: Math.round(size * 0.24),
              display: 'grid',
              placeItems: 'center',
              border: `1px solid ${dead ? 'rgba(255,122,122,.5)' : 'rgba(255,255,255,.16)'}`,
              background: dead ? 'rgba(255,122,122,.08)' : 'rgba(255,255,255,.04)',
              opacity: dead ? 0.7 : 1,
            }}
          >
            <Icon name={dead ? 'cross' : 'server'} size={Math.round(size * 0.48)} tone={dead ? 'bad' : 'plain'} />
          </div>
        );
      })}
    </div>
  );
  return delay === undefined ? row : <Reveal delay={delay}>{row}</Reveal>;
};

/* ------------------------------------------------------------------ Rung, Ladder */

/** Một bậc thang: thẻ kính cao `h` px, nhãn 'Bước n', tiêu đề, ghi chú. Nên dùng qua `Ladder`. */
export const Rung = ({
  n,
  title,
  note,
  icon,
  h,
  tone = 'accent',
  delay = 0,
  w = 384,
  label = 'Bước',
}: {
  n: string;
  title: ReactNode;
  note?: ReactNode;
  icon?: IconName;
  h: number;
  tone?: Tone;
  delay?: number;
  w?: number;
  label?: string;
}) => (
  <Reveal delay={delay} style={{ alignSelf: 'flex-end' }}>
    <div className="k-glass" style={cv({ '--tc': toneColor(tone), width: w, height: h, padding: '26px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' })}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="k-label" style={{ color: toneColor(tone) }}>{label} {n}</div>
        {icon ? <Icon name={icon} size={44} tone={tone} glow /> : null}
      </div>
      <div>
        <div className="k-serif" style={{ fontSize: 50, lineHeight: 1.1, textWrap: 'balance' }}>{title}</div>
        {note ? <div style={{ fontSize: 30, color: 'var(--k-muted)', marginTop: 14, lineHeight: 1.35 }}>{note}</div> : null}
      </div>
    </div>
  </Reveal>
);

/** Bậc thang đi lên: cột cao dần = tốn kém/có trần hơn. `steps` đã theo thứ tự; chiều cao nội suy từ `minH` đến `maxH`. */
export function Ladder({
  steps,
  minH = 230,
  maxH = 520,
  w = 384,
  label = 'Bước',
  gap = 24,
}: {
  steps: { title: ReactNode; note?: ReactNode; icon?: IconName; tone?: Tone; n?: string }[];
  minH?: number;
  maxH?: number;
  w?: number;
  label?: string;
  gap?: number;
}) {
  const k = steps.length;
  const box = useFitBox();
  const top = box && box.h ? Math.min(Math.max(box.h - 24, minH + 140), 680) : maxH;
  const bottom = box && box.h ? Math.round(top * 0.42) : minH;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap, minHeight: top }}>
      {steps.map((s, i) => (
        <Rung
          key={i}
          n={s.n ?? String(i + 1)}
          title={s.title}
          note={s.note}
          icon={s.icon}
          tone={s.tone ?? 'accent'}
          h={Math.round(bottom + ((top - bottom) * i) / Math.max(k - 1, 1))}
          delay={200 + i * 160}
          w={w}
          label={label}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ StackedBars */

export type Segment = { value: number; tone?: Tone; /** chữ ghi trong đoạn (vd số); xem thêm `showValues` */ label?: ReactNode };
export type StackRow = { label: ReactNode; /** dòng phụ mono dưới nhãn */ sub?: ReactNode; segments: Segment[]; text?: ReactNode; textTone?: Tone };
export type StackMark = { value: number; label?: ReactNode; tone?: Tone };

/**
 * Thanh xếp chồng nhiều đoạn (vd tải ghi lặp + phần còn lại cho đọc ở mỗi node). Chiều dài đoạn = `value / max` của bề rộng thanh.
 * Mỗi hàng: nhãn (+ `sub`) | thanh | giá trị. Đoạn mọc lần lượt từ trái.
 *  - `segment.label` hoặc `showValues`: ghi chữ/số trong đoạn (chữ tối trên nền màu; đoạn quá hẹp thì bỏ chữ).
 *  - `marks`: vạch ngưỡng đứt nét xuyên các hàng (vd sức chứa), nhãn ở trên hàng đầu.
 *  - `labelSize`: cỡ chữ nhãn hàng (30).
 */
export function StackedBars({
  rows,
  max,
  labelW = 190,
  barW,
  barH = 58,
  gap = 26,
  delay = 0,
  textW = 190,
  showValues = false,
  marks = [],
  labelSize = 30,
}: {
  rows: StackRow[];
  max: number;
  labelW?: number;
  /** bề rộng thanh (px); bỏ trống = giãn theo chỗ còn lại của cột */
  barW?: number;
  /** chỗ dành cho chữ giá trị bên phải thanh (px) */
  textW?: number;
  barH?: number;
  gap?: number;
  delay?: number;
  showValues?: boolean;
  marks?: StackMark[];
  labelSize?: number;
}) {
  const hasText = rows.some((r) => r.text);
  const segFs = Math.max(24, Math.min(34, Math.round(barH * 0.42)));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap, width: '100%', paddingTop: marks.some((m) => m.label) ? 44 : 0 }}>
      {rows.map((r, ri) => {
        let acc = 0;
        return (
          <div key={ri} className="k-in" style={cv({ display: 'flex', alignItems: 'center', '--d': `${delay + ri * 150}ms`, '--fy': '12px' })}>
            <div style={{ width: labelW, flex: 'none', paddingRight: r.sub ? 24 : 0 }}>
              <div style={{ fontSize: labelSize, color: 'var(--k-soft)', lineHeight: 1.2, whiteSpace: r.sub ? undefined : 'nowrap' }}>{r.label}</div>
              {r.sub ? <div style={{ font: '500 24px/1.2 var(--k-mono)', letterSpacing: '.04em', color: 'var(--k-muted)', marginTop: 6 }}>{r.sub}</div> : null}
            </div>
            <div style={{ position: 'relative', flex: barW ? 'none' : 1, width: barW, height: barH }}>
              <div className="k-bar-t" style={{ position: 'absolute', inset: 0, height: barH, overflow: 'hidden' }}>
                {r.segments.map((sg, si) => {
                  const left = (acc / max) * 100;
                  const w = (sg.value / max) * 100;
                  acc += sg.value;
                  const txt = sg.label ?? (showValues ? formatVi(sg.value) : null);
                  return (
                    <div key={si}>
                      <div
                        className="k-bar-f"
                        style={cv({ left: `${left}%`, width: `${w}%`, borderRadius: 0, ...(txt !== null ? { borderRight: '2px solid #07080B' } : {}), '--tc': toneColor(sg.tone ?? 'accent'), '--d': `${delay + ri * 150 + 120 + si * 140}ms` })}
                      />
                      {txt !== null && w >= 6 ? (
                        <div
                          className="k-in k-num"
                          style={cv({ position: 'absolute', left: `${left}%`, width: `${w}%`, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: segFs, fontWeight: 600, color: '#07080B', whiteSpace: 'nowrap', overflow: 'hidden', '--d': `${delay + ri * 150 + 650 + si * 140}ms`, '--fy': '0px' })}
                        >
                          {txt}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              {marks.map((m, mi) => (
                <div
                  key={mi}
                  className="k-in"
                  style={cv({ position: 'absolute', left: `${(m.value / max) * 100}%`, top: -gap / 2, bottom: -gap / 2, borderLeft: `2px dashed ${toneColor(m.tone ?? 'warn')}`, pointerEvents: 'none', '--d': `${delay + 700}ms`, '--fy': '0px' })}
                >
                  {ri === 0 && m.label ? (
                    <span style={{ position: 'absolute', top: -40, left: 0, transform: (m.value / max) > 0.85 ? 'translateX(-100%)' : 'translateX(-50%)', font: '500 24px/1 var(--k-mono)', letterSpacing: '.06em', color: toneColor(m.tone ?? 'warn'), whiteSpace: 'nowrap' }}>
                      {m.label}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
            {hasText ? (
              <div className="k-num k-in" style={cv({ marginLeft: 24, minWidth: textW, fontSize: 30, whiteSpace: 'nowrap', color: toneColor(r.textTone ?? 'plain'), '--d': `${delay + ri * 150 + 200 + r.segments.length * 140 + 500}ms`, '--fy': '0px' })}>
                {r.text}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ ToolCard */

/** Thẻ công cụ/lựa chọn: chữ cái lớn (A/B/C), tên, giải quyết gì, không giải quyết gì, giá phải trả. Ba thẻ cạnh nhau. */
export const ToolCard = ({
  letter,
  title,
  solves,
  notSolves,
  price,
  tone = 'accent',
  delay = 0,
  minHeight,
}: {
  letter: string;
  title: ReactNode;
  solves: ReactNode;
  notSolves?: ReactNode;
  price?: ReactNode;
  tone?: Tone;
  delay?: number;
  minHeight?: number;
}) => (
  <Glass tone={tone} delay={delay} style={{ padding: '36px 40px', minHeight, display: 'flex', flexDirection: 'column' }}>
    <div className="k-serif" style={{ fontSize: 132, lineHeight: 0.9, color: toneColor(tone), fontWeight: 300 }}>
      {letter}
    </div>
    <div className="k-serif" style={{ fontSize: 48, lineHeight: 1.12, marginTop: 18, textWrap: 'balance' }}>
      {title}
    </div>
    <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Bullet icon="check" tone="ok" size={34}>
        {solves}
      </Bullet>
      {notSolves ? (
        <Bullet icon="cross" tone="bad" size={34}>
          {notSolves}
        </Bullet>
      ) : null}
    </div>
    {price ? (
      <div className="k-label" style={{ marginTop: 'auto', paddingTop: 26, fontSize: 22 }}>
        Giá: {price}
      </div>
    ) : null}
  </Glass>
);
