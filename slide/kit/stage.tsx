import { Step, Steps, useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import { Children, createContext, isValidElement, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import './style';
import { type Tone, toneColor } from './style';

/** CSS custom property helper (React style không nhận biến tuỳ ý). */
export const cv = (o: Record<string, string | number>) => o as CSSProperties;

const LiveCtx = createContext(false);
/** true chỉ với bản trang khán giả đang xem; thumbnail, preview, in ấn → false (trạng thái cuối, tĩnh). */
export const useLive = () => useContext(LiveCtx);

type Glow = 'tl' | 'tr' | 'bl' | 'br' | 'c';

/** Độ dài chữ của một ReactNode (để tự co cỡ chữ theo độ dài). */
export function textLen(node: ReactNode): number {
  if (node === null || node === undefined || typeof node === 'boolean') return 0;
  if (typeof node === 'string' || typeof node === 'number') return String(node).length;
  if (Array.isArray(node)) return node.reduce<number>((n, c) => n + textLen(c as ReactNode), 0);
  if (isValidElement(node)) {
    let n = 0;
    Children.forEach((node.props as { children?: ReactNode }).children, (c) => {
      n += textLen(c);
    });
    return n;
  }
  return 0;
}

/* ------------------------------------------------------------------ Fit */

type Box = { w: number; h: number };
const FitCtx = createContext<Box | null>(null);
/** Hộp có sẵn (px trong canvas 1920×1080) của vùng `<Fit>` gần nhất, hoặc null nếu không nằm trong `<Fit>`. */
export const useFitBox = () => useContext(FitCtx);

/**
 * Vùng "lấp khoảng trống": chiếm phần chiều cao còn lại của trang và báo kích thước hộp cho các thành phần hình lớn bên trong
 * (`Diagram`, `QueueFlow`, `Bars`, `Table`, `Compare`...). Trong `<Fit>` chúng tự co/phóng/giãn hàng cho vừa khít (có trần hợp lý);
 * ngoài `<Fit>` mọi thứ giữ đúng kích thước cũ. Đo bằng ResizeObserver trong layout effect nên ổn định khi chụp/in.
 * Có thể đặt thêm phần tử khác (chip, ghi chú) trước/sau: `<Fit>` nhận phần còn lại.
 */
export function Fit({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      setBox((p) => (p && p.w === next.w && p.h === next.h ? p : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="k-fit" style={style}>
      <FitCtx.Provider value={box}>{children}</FitCtx.Provider>
    </div>
  );
}

/** Hệ số phóng/thu để một khung `w × h` vừa hộp `<Fit>`, kẹp trong [min, max]; 1 nếu không nằm trong `<Fit>`. */
export function useFitScale(w: number, h: number, max = 1.6, min = 0.5): number {
  const box = useFitBox();
  if (!box || !box.w || !box.h) return 1;
  return Math.max(min, Math.min(max, box.w / w, box.h / h));
}

/**
 * Phóng cả một khung soạn tay `w × h` (SVG, sơ đồ đặt toạ độ px, nhóm thẻ) cho vừa hộp `<Fit>`, giữ tỉ lệ;
 * ngoài `<Fit>` giữ nguyên cỡ. Thành phần kit bên trong nên đặt `scale={1}` để không tự phóng lần nữa.
 */
export function Scaled({ w, h, max = 1.35, min = 0.6, children }: { w: number; h: number; max?: number; min?: number; children?: ReactNode }) {
  const s = useFitScale(w, h, max, min);
  return (
    <div style={{ width: w * s, height: h * s, margin: '0 auto' }}>
      <div style={{ position: 'relative', width: w, height: h, transform: s === 1 ? undefined : `scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Stage */

type FooterProps = {
  /** nhãn cũ dạng một chuỗi (vd 'SCALABILITY · BÀI 01'); dùng khi không có `code`/`module` */
  section?: string;
  /** mã mục trong khoá, vd 'HLD 3.1.1' (track · area · module · bài) */
  code?: string;
  /** tên module, vd 'Scalability' */
  module?: string;
};

function Footer({ section, code, module }: FooterProps) {
  const { current, total } = useSlidePageNumber();
  const hasNew = Boolean(code || module);
  return (
    <>
      <div className="k-foot">
        <span>
          {hasNew ? (
            <>
              {code ? <span className="k-foot-code">{code}</span> : null}
              {code && module ? <span className="k-foot-sep">·</span> : null}
              {module}
            </>
          ) : (
            section
          )}
        </span>
        <span>
          {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
      <div className="k-prog">
        <i style={cv({ '--p': `${(current / Math.max(total, 1)) * 100}%` })} />
      </div>
    </>
  );
}

export type StageProps = FooterProps & {
  eyebrow?: string;
  title?: ReactNode;
  titleSize?: 'md' | 'sm';
  glow?: Glow;
  bleed?: boolean;
  /** căn nội dung theo chiều dọc: giữa (mặc định) hoặc sát tiêu đề (checkpoint, trang có nội dung đổi chiều cao) */
  align?: 'center' | 'top';
  /** bọc nội dung trong `<Fit>`: hình lớn (Diagram, Bars, Table, Compare...) tự lấp phần còn lại của trang */
  fill?: boolean;
  children?: ReactNode;
};

/**
 * Khung một trang: nền (quầng sáng trôi rất chậm, lưới chấm, hạt), eyebrow + tiêu đề, vùng nội dung, chân trang.
 * `bleed`: nội dung phủ kín trang (sơ đồ full-bleed), tiêu đề nằm đè lên.
 * Animation chỉ chạy khi trang đang được xem; mỗi lần trang trở thành active, lớp nội dung được dựng lại để chạy lại từ đầu.
 */
export function Stage({ section, code, module, eyebrow, title, titleSize, glow = 'tl', bleed = false, align = 'center', fill = false, children }: StageProps) {
  const live = useIsActivePage();
  return (
    <div className="k-stage" data-glow={glow} data-live={live ? 1 : 0}>
      <div className="k-bg" />
      <LiveCtx.Provider value={live}>
        <div key={live ? 'on' : 'off'} className={`k-layer ${live ? 'k-live' : 'k-still'}`}>
          {bleed ? <div className="k-bleed">{children}</div> : null}
          <div className="k-page" style={bleed ? { pointerEvents: 'none' } : undefined}>
            {eyebrow ? (
              <div className="k-eyebrow k-in" style={cv({ '--d': '0ms', '--fy': '14px' })}>
                {eyebrow}
              </div>
            ) : null}
            {title ? (
              <h2 className="k-title k-in" data-size={titleSize} style={cv({ '--d': '90ms' })}>
                {title}
              </h2>
            ) : null}
            {bleed ? null : (
              <div className="k-body" data-align={align}>
                {fill ? <Fit>{children}</Fit> : children}
              </div>
            )}
          </div>
          <Footer section={section} code={code} module={module} />
        </div>
      </LiveCtx.Provider>
    </div>
  );
}

type Bound = ((props: Omit<StageProps, keyof FooterProps>) => ReactNode) & {
  /** Trang mở chương đã gắn sẵn chân trang */
  Opener: (props: Omit<OpenerProps, keyof FooterProps>) => ReactNode;
  /** Bìa đã gắn sẵn nhãn */
  Cover: (props: Omit<CoverProps, keyof FooterProps>) => ReactNode;
};

/**
 * Gắn sẵn chân trang cho cả deck.
 *  - `defineStage({ code: 'HLD 3.1.1', module: 'Scalability' })` (khuyên dùng): chân trang `HLD 3.1.1 · SCALABILITY` bên trái, `NN / TT` bên phải.
 *  - `defineStage('SCALABILITY · BÀI 01')` (cách cũ) vẫn chạy.
 * Trả về component trang; kèm `Page_.Opener` và `Page_.Cover` dùng cùng nhãn.
 */
export const defineStage = (spec: string | FooterProps): Bound => {
  const f: FooterProps = typeof spec === 'string' ? { section: spec } : spec;
  const Bound = ((props: Omit<StageProps, keyof FooterProps>) => <Stage {...f} {...props} />) as Bound;
  Bound.Opener = (props) => <Opener {...f} {...props} />;
  Bound.Cover = (props) => <Cover {...f} {...props} />;
  return Bound;
};

/* ------------------------------------------------------------------ Cover */

export type CoverProps = FooterProps & {
  kicker?: string;
  title: ReactNode;
  question?: ReactNode;
  photo?: string;
  alt?: string;
  /** cảnh vẽ (xem scenes.tsx) làm nền khi không có ảnh, hoặc phủ lên ảnh */
  scene?: ReactNode;
  index?: string;
  /** độ sáng của ảnh: `light` | `mid` (mặc định) | `deep` */
  tone?: PhotoTone;
  /** phía có chữ để bảo vệ bằng gradient (mặc định `left`) */
  textSide?: PhotoSide;
};

export function Cover({ section, code, module, kicker, title, question, photo, alt = '', scene, index, tone, textSide }: CoverProps) {
  const live = useIsActivePage();
  const label = code || module ? [code, module].filter(Boolean).join('  ·  ') : section;
  return (
    <div className="k-stage" data-glow="br" data-live={live ? 1 : 0}>
      <div className="k-bg" />
      <LiveCtx.Provider value={live}>
        <div key={live ? 'on' : 'off'} className={`k-layer ${live ? 'k-live' : 'k-still'}`}>
          <Photo src={photo} alt={alt} tone={tone} textSide={textSide} />
          {scene ? <SceneBackdrop>{scene}</SceneBackdrop> : null}
          <div className="k-cover">
            <div className="k-cover-top k-in" style={cv({ '--d': '0ms', '--fy': '10px' })}>
              <span>{label}</span>
              <span>{index ?? ''}</span>
            </div>
            <div>
              {kicker ? (
                <div className="k-eyebrow k-in" style={cv({ '--d': '120ms', '--fy': '14px', marginBottom: 34 })}>
                  {kicker}
                </div>
              ) : null}
              <h1 className="k-cover-h k-in" style={cv({ '--d': '220ms', '--fy': '34px' })}>
                {title}
              </h1>
              {question ? (
                <div className="k-cover-q k-in" style={cv({ '--d': '520ms' })}>
                  {question}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </LiveCtx.Provider>
    </div>
  );
}

/* ------------------------------------------------------------------ Opener */

export type OpenerProps = FooterProps & {
  /** ảnh nền (import từ `@assets/photos/...`) */
  photo?: string;
  alt?: string;
  /** cảnh vẽ đặt bên phải (khi không có ảnh hoặc muốn thêm minh hoạ) */
  scene?: ReactNode;
  /** nhãn nhỏ phía trên tiêu đề, vd 'Chương 2 · Auto scaling' */
  label: string;
  title: ReactNode;
  tone?: PhotoTone;
  textSide?: PhotoSide;
  glow?: Glow;
  eyebrow?: string;
};

/**
 * Trang mở chương: ảnh (hoặc cảnh vẽ) phủ kín, nhãn + tiêu đề serif lớn đặt ở 1/3 dưới bên trái.
 * Mặc định ảnh `tone="mid"` để vẫn nhìn ra chủ thể; chữ được bảo vệ bằng gradient phía trái.
 */
export function Opener({ section, code, module, photo, alt = '', scene, label, title, tone = 'mid', textSide = 'left', glow = 'c', eyebrow = 'Mở chương' }: OpenerProps) {
  return (
    <Stage section={section} code={code} module={module} eyebrow={eyebrow} glow={glow} bleed>
      <Photo src={photo} alt={alt} tone={tone} textSide={textSide} />
      {scene ? (
        <Reveal delay={400} from="none" style={{ position: 'absolute', right: 130, top: 150, bottom: 150, display: 'grid', placeItems: 'center' }}>
          {scene}
        </Reveal>
      ) : null}
      <div style={{ position: 'absolute', left: 120, bottom: 190, maxWidth: 1240 }}>
        <div className="k-label k-in" style={cv({ '--d': '100ms' })}>
          {label}
        </div>
        <div className="k-serif k-in" style={cv({ fontSize: 144, lineHeight: 1.06, marginTop: 24, textWrap: 'balance', '--d': '260ms', '--fy': '34px' })}>
          {title}
        </div>
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------------ Backdrop */

/** Đặt một cảnh vẽ (hoặc bất kỳ hình) làm nền bìa/trang mở chương: nằm một bên, mờ dần về phía chữ. */
export function SceneBackdrop({ children, side = 'right', width = 1180 }: { children: ReactNode; side?: 'right' | 'left'; width?: number }) {
  const m = side === 'right' ? 'linear-gradient(90deg,transparent 0%,#000 34%)' : 'linear-gradient(270deg,transparent 0%,#000 34%)';
  return (
    <div style={{ position: 'absolute', top: 0, bottom: 0, [side]: -150, width, display: 'grid', placeItems: 'center', WebkitMaskImage: m, maskImage: m, pointerEvents: 'none' }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ Photo */

export type PhotoTone = 'light' | 'mid' | 'deep';
export type PhotoSide = 'left' | 'right' | 'bottom' | 'all' | 'none';

/**
 * Ảnh phủ kín, grade duotone (xám → tím/periwinkle). Không có ảnh thì dùng lưới màu.
 *  - `tone`: `light` (giữ nhiều chi tiết, hợp ảnh tối/dày), `mid` (mặc định), `deep` (tối như bản cũ).
 *  - `textSide`: phía đặt chữ; chỉ phía đó có gradient bảo vệ (thay vì phủ tối cả ảnh). `none` = không gradient.
 *  - `shade={false}`: tương đương `textSide="none"` (giữ cho deck cũ).
 *  - `position`: object-position khi cắt (vd '30% 50%').
 */
export function Photo({
  src,
  alt = '',
  shade = true,
  tone = 'mid',
  textSide = 'left',
  position,
}: {
  src?: string;
  alt?: string;
  shade?: boolean;
  tone?: PhotoTone;
  textSide?: PhotoSide;
  position?: string;
}) {
  const side = shade ? textSide : 'none';
  if (!src) {
    return (
      <div className="k-photo" data-tone={tone} aria-hidden>
        <div className="k-photo-mesh" />
        {side !== 'none' ? <div className="k-photo-shade" data-side={side} /> : null}
      </div>
    );
  }
  return (
    <div className="k-photo" data-tone={tone}>
      <img src={src} alt={alt} style={position ? { objectPosition: position } : undefined} />
      <div className="k-photo-tint" />
      {side !== 'none' ? <div className="k-photo-shade" data-side={side} /> : null}
      <div className="k-photo-edge" />
    </div>
  );
}

/* ------------------------------------------------------------------ Motion, text */

/** Vào trang theo tầng. `from`: hướng đi vào. Mọi thứ chỉ chuyển động khi trang active. */
export function Reveal({
  delay = 0,
  from = 'up',
  distance = 26,
  style,
  children,
}: {
  delay?: number;
  from?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const fx = from === 'left' ? -distance : from === 'right' ? distance : 0;
  const fy = from === 'up' ? distance : from === 'down' ? -distance : 0;
  return (
    <div className="k-in" style={{ ...cv({ '--d': `${delay}ms`, '--fx': `${fx}px`, '--fy': `${fy}px` }), ...style }}>
      {children}
    </div>
  );
}

/** Từ then chốt: serif nghiêng + màu nhấn (dùng trong tiêu đề). */
export const Em = ({ children }: { children: ReactNode }) => <em className="k-em">{children}</em>;
/** Số/giá trị: chữ mono, số cùng độ rộng. */
export const Num = ({ children, tone }: { children: ReactNode; tone?: Tone }) => (
  <span className="k-num" style={tone ? { color: toneColor(tone) } : undefined}>
    {children}
  </span>
);
export const Lede = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <p className="k-lede" style={{ margin: 0, ...style }}>
    {children}
  </p>
);
export const Text = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <p className="k-text" style={{ margin: 0, ...style }}>
    {children}
  </p>
);
export const Label = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div className="k-label" style={style}>
    {children}
  </div>
);

export const Glass = ({
  tone,
  children,
  style,
  delay,
}: {
  tone?: Tone;
  children?: ReactNode;
  style?: CSSProperties;
  delay?: number;
}) => (
  <div
    className={`k-glass${delay !== undefined ? ' k-in' : ''}`}
    style={{ ...(tone ? cv({ '--tc': toneColor(tone) }) : {}), ...(delay !== undefined ? cv({ '--d': `${delay}ms` }) : {}), ...style }}
  >
    {children}
  </div>
);

/**
 * Nhãn viên thuốc. Mặc định chữ hoa (kiểu nhãn mono). `raw`/`keepCase`: giữ nguyên chữ hoa/thường
 * (dùng khi có ký hiệu như σ, κ, đơn vị `req/s`, tên riêng).
 */
export const Chip = ({ children, tone = 'accent', raw = false, keepCase = false }: { children: ReactNode; tone?: Tone; raw?: boolean; keepCase?: boolean }) => (
  <span className="k-chip" data-raw={raw || keepCase ? 1 : 0} style={cv({ '--tc': toneColor(tone) })}>
    <i />
    {children}
  </span>
);

/* ------------------------------------------------------------------ CountUp, Stat */

export function formatVi(n: number, decimals = 0): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [i, d] = fixed.split('.');
  const grouped = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (n < 0 ? '-' : '') + grouped + (d ? `,${d}` : '');
}

/** Đếm số lên giá trị cuối (~0,9s). Khi không active (thumbnail/preview/in) hiện luôn giá trị cuối. */
export function CountUp({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  dur = 900,
  delay = 300,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  dur?: number;
  delay?: number;
}) {
  const live = useLive();
  const [v, setV] = useState(live ? 0 : value);
  useEffect(() => {
    if (!live) {
      setV(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      setV(value * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setV(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live, value, dur, delay]);
  return (
    <span data-final={value} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {prefix}
      {formatVi(v, decimals)}
      {suffix}
    </span>
  );
}

/** Số lớn serif + đơn vị mono + nhãn. `labelW`: độ rộng tối đa của nhãn (px) để xuống dòng đẹp. */
export function Stat({
  value,
  unit,
  label,
  tone = 'plain',
  decimals = 0,
  prefix,
  delay = 0,
  size,
  labelW,
}: {
  value: number;
  unit?: string;
  label?: ReactNode;
  tone?: Tone;
  decimals?: number;
  prefix?: string;
  delay?: number;
  size?: number;
  labelW?: number;
}) {
  return (
    <div className="k-stat k-in" style={cv({ '--d': `${delay}ms`, '--tc': toneColor(tone) })}>
      <div style={{ display: 'flex', alignItems: 'baseline' }}>
        <span className="k-stat-v" style={size ? { fontSize: size } : undefined}>
          <CountUp value={value} decimals={decimals} prefix={prefix} delay={delay + 250} />
        </span>
        {unit ? <span className="k-stat-u">{unit}</span> : null}
      </div>
      {label ? (
        <div className="k-stat-l" style={labelW ? { maxWidth: labelW } : undefined}>
          {label}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ Checkpoint */

/** Cỡ chữ câu hỏi/đáp án tự co theo độ dài chữ (mặc định). */
const askSize = (n: number) => (n <= 90 ? 74 : n <= 150 ? 66 : n <= 230 ? 58 : 50);
const ansSize = (n: number) => (n <= 120 ? 44 : n <= 220 ? 40 : n <= 340 ? 36 : 32);

/**
 * Checkpoint: câu hỏi hiện ngay, đáp án hiện khi bấm → (framework `<Step>`); nhảy vào trang từ overview vẫn thấy đủ.
 * Dùng với `<Stage align="top">`.
 *  - `qSize`/`aSize`: cỡ chữ (px). Mặc định tự co theo độ dài: câu hỏi 74 → 50 px, đáp án 44 → 32 px.
 *  - `extra`: phần tử đặt giữa câu hỏi và đáp án (bảng số liệu, hình nhỏ), hiện ngay.
 */
export function Checkpoint({
  question,
  answer,
  extra,
  qSize,
  aSize,
}: {
  question: ReactNode;
  answer: ReactNode;
  extra?: ReactNode;
  qSize?: number;
  aSize?: number;
}) {
  const q = qSize ?? askSize(textLen(question));
  const a = aSize ?? ansSize(textLen(answer));
  return (
    <Steps>
      <div className="k-ask k-in" style={cv({ '--d': '200ms', '--ask-fs': `${q}px` })}>
        {question}
      </div>
      {extra ? (
        <div className="k-in" style={cv({ '--d': '420ms', marginTop: 36 })}>
          {extra}
        </div>
      ) : null}
      <Step>
        <div className="k-ans" style={cv({ '--ans-mt': extra ? '36px' : q > 62 ? '56px' : '44px' })}>
          <div className="k-ans-h">Đáp án</div>
          <div className="k-text" style={{ color: 'var(--k-text)', fontSize: a, lineHeight: 1.45 }}>
            {answer}
          </div>
        </div>
      </Step>
    </Steps>
  );
}

/** Tên gọn cho trang checkpoint: `<QA q=… a=… />` (cùng API với `Checkpoint`). */
export function QA({ q, a, extra, qSize, aSize }: { q: ReactNode; a: ReactNode; extra?: ReactNode; qSize?: number; aSize?: number }) {
  return <Checkpoint question={q} answer={a} extra={extra} qSize={qSize} aSize={aSize} />;
}
export const Beats = Steps;
export const Beat = Step;

/* ------------------------------------------------------------------ Credits */

export type Credit = { title: string; author?: string; license?: string; url?: string };
/**
 * Danh sách ghi công ảnh (trang cuối của deck, chữ nhỏ). Nằm trong luồng của trang, ngay sau nội dung
 * nên không bao giờ đè lên nội dung; chân trang luôn còn chỗ riêng bên dưới.
 */
export function Credits({ items, label = 'Ảnh' }: { items: Credit[]; label?: string }) {
  return (
    <div className="k-credits">
      {items.map((c, i) => (
        <div key={c.title}>
          {i === 0 ? <b>{label}</b> : <b style={{ visibility: 'hidden' }}>{label}</b>}
          {c.title}
          {c.author ? ` — ${c.author}` : ''}
          {c.license ? ` (${c.license})` : ''}
          {c.url ? ` · ${c.url}` : ''}
        </div>
      ))}
    </div>
  );
}
