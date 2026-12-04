import type { ReactNode } from 'react';
import { cv, formatVi, useFitBox } from './stage';
import { type Tone, toneColor } from './style';

/*
 * Hình theo trục thời gian / cột dọc / sơ đồ tuần tự. Cả ba là SVG soạn trong khung `width × height` rồi tự phóng
 * cho vừa hộp `<Fit>` (hoặc theo `scale`), nên chữ phóng cùng hình.
 */

const MONO = 'var(--k-mono)';
const DIM = 'rgba(242,239,233,.34)';
const col = (t?: Tone, fallback: Tone = 'accent') => (t === 'dim' ? DIM : toneColor(t ?? fallback));

function useScale(w: number, h: number, scale: number | undefined, max: number) {
  const box = useFitBox();
  return scale ?? (box && box.w && box.h ? Math.max(0.5, Math.min(max, box.w / w, box.h / h)) : 1);
}

/* ------------------------------------------------------------------ Timeline */

/** Đoạn thời gian: cửa sổ, vùng sự cố, khung trượt. */
export type TSpan = {
  from: number;
  to: number;
  label?: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
  /** `fill` (mặc định ở làn chỉ có đoạn): ô màu có viền · `ghost`: ô xám mờ · `dashed`: chỉ viền đứt · `band`: nền nhạt phủ cả làn, nhãn góc trên trái (mặc định ở làn có cột/đường) */
  look?: 'fill' | 'ghost' | 'dashed' | 'band';
};
/** Cột dựng tại thời điểm `t` (đợt request, đỉnh tải). Chiều cao = `value / max` của làn. */
export type TBar = { t: number; value: number; tone?: Tone; label?: ReactNode; w?: number };
/**
 * Chấm tại `t`; `stack` = độ lệch dọc tính bằng bậc 26 px (0, 1, 2… lên trên; nhận cả số âm và số lẻ, vd −1,5…1,5 để khối chấm cân quanh đường);
 * `tick` = vạch dọc thay vì chấm; `cross` = gạch chéo (đã xoá); `from` = chấm bay từ thời điểm này tới `t` khi vào trang (vd toả ra từ một mốc).
 */
export type TDot = { t: number; tone?: Tone; stack?: number; tick?: boolean; cross?: boolean; from?: number };
/** Đường ngang (ngưỡng, sức chứa, cap) trong làn có trục giá trị. `labelAt`: nhãn ở lề phải (`end`, mặc định) hoặc đầu đường. */
export type TLevel = { value: number; label?: ReactNode; tone?: Tone; from?: number; to?: number; labelAt?: 'end' | 'start' };
export type TLane = {
  /** nhãn mono phía trên làn */
  title?: ReactNode;
  tone?: Tone;
  /** nhãn ngắn ở lề trái, giữa làn (vd "req", "ĐẾN") */
  name?: ReactNode;
  /** chiều cao phần thân (px). Mặc định: 300 nếu có cột/đường, 100 nếu chỉ có chấm, 120 nếu chỉ có đoạn */
  h?: number;
  spans?: TSpan[];
  bars?: TBar[];
  dots?: TDot[];
  /** đường giá trị theo thời gian; `step`: bậc thang (giữ giá trị tới điểm kế) */
  line?: { pts: [number, number][]; tone?: Tone; step?: boolean; points?: [number, number][] };
  /** giá trị lớn nhất của trục dọc (cho `bars`, `line`, `levels`) */
  max?: number;
  levels?: TLevel[];
  yticks?: number[];
  yfmt?: (v: number) => string;
  /** chú giải nhỏ ở lề phải */
  legend?: { tone?: Tone; label: ReactNode }[];
  /** vẽ trục thời gian dưới làn (mặc định: chỉ làn cuối) */
  axis?: boolean;
  /** đường dẫn ngang giữa làn chấm (mặc định: có khi làn không vẽ trục) */
  guide?: boolean;
  /** neo hàng chấm: giữa làn (mặc định, `stack` lệch lên/xuống quanh đường) hoặc đáy làn (`stack` 0, 1, 2… chồng lên trên) */
  dotAlign?: 'center' | 'bottom';
  /** giữ chữ hoa/thường của `title` và nhãn dải nền (mặc định viết hoa kiểu nhãn mono) */
  keepCase?: boolean;
  /** mốc riêng cho trục của làn này */
  ticks?: number[];
};
/** Vạch dọc xuyên mọi làn (vd "server dậy", "bây giờ"), nhãn ở trên cùng. */
export type TMark = { t: number; label?: ReactNode; tone?: Tone; dashed?: boolean };
/** Ngoặc phía trên làn đầu, ôm đoạn [from, to] kèm nhãn. */
export type TBracket = { from: number; to: number; label: ReactNode; tone?: Tone };

/**
 * Hình theo trục thời gian gồm nhiều làn xếp dọc, chung một trục x: đoạn (cửa sổ, vùng sự cố), cột (đợt request),
 * chấm (từng request), đường (mức token), đường ngưỡng; vạch dọc `marks` và ngoặc `brackets` xuyên/trên các làn.
 * Toạ độ theo đơn vị thời gian của bài (giây…); `tfmt` định dạng mốc. Trong `<Fit>` tự phóng vừa hộp (tối đa `maxScale`).
 */
export function Timeline({
  tmin = 0,
  tmax,
  ticks,
  tfmt = (v: number) => formatVi(v, v % 1 ? 1 : 0),
  lanes,
  marks = [],
  brackets = [],
  width = 1680,
  gutter = 120,
  right = 200,
  gap = 34,
  scale,
  maxScale = 1.35,
}: {
  tmin?: number;
  tmax: number;
  ticks: number[];
  tfmt?: (v: number) => string;
  lanes: TLane[];
  marks?: TMark[];
  brackets?: TBracket[];
  width?: number;
  /** lề trái (nhãn trục dọc, `name`) */
  gutter?: number;
  /** lề phải (nhãn ngưỡng, chú giải) */
  right?: number;
  gap?: number;
  scale?: number;
  maxScale?: number;
}) {
  const W = width;
  const px = (t: number) => gutter + ((t - tmin) / (tmax - tmin)) * (W - gutter - right);
  const markTop = marks.some((m) => m.label) ? 50 : 0;
  const brTop = brackets.length ? 86 : 0;
  const box = useFitBox();
  const natural = (ln: TLane) => {
    const hasVal = Boolean(ln.bars?.length || ln.line);
    return ln.h ?? (hasVal ? 300 : ln.dots?.length && !ln.spans?.length ? 100 : 120);
  };
  // nhãn cột ở làn đầu cần chỗ giữa đỉnh cột và chân ngoặc
  const barLab = brackets.length && lanes[0]?.bars?.some((b) => b.label) ? 44 : 0;
  const layout = (growVal: number, growOther: number) => {
    let y = markTop + brTop + barLab + (markTop || brTop ? 14 : 0);
    const geo = lanes.map((ln, i) => {
      const hasVal = Boolean(ln.bars?.length || ln.line);
      const titleH = ln.title ? 50 : 0;
      // làn không đặt `h` mới giãn: làn có trục giá trị giãn nhiều, làn chỉ có chấm/đoạn giãn ít hơn
      const h = natural(ln) + (ln.h === undefined ? (hasVal ? growVal : growOther) : 0);
      const axis = ln.axis ?? i === lanes.length - 1;
      const top = y + titleH;
      const g = { top, bot: top + h, h, hasVal, titleY: y, axis };
      y = top + h + (axis ? 64 : 0) + (i < lanes.length - 1 ? gap : 0);
      return g;
    });
    return { geo, H: y + 6 };
  };
  let { geo, H } = layout(0, 0);
  // Trong <Fit>: nếu hình bị bề ngang giới hạn và còn thừa chiều cao, giãn các làn không đặt `h`
  // (làn có trục giá trị tối đa +300 px; làn chấm/đoạn bằng nửa mức đó, tối đa +140 px; nếu không có làn giá trị: tối đa +360 px).
  const nVal = lanes.filter((ln) => (ln.bars?.length || ln.line) && ln.h === undefined).length;
  const nOther = lanes.filter((ln) => !(ln.bars?.length || ln.line) && ln.h === undefined).length;
  if (scale === undefined && box && box.w && box.h && nVal + nOther) {
    // thước đo theo bề ngang: hình nên cao box.h / sW để không phải thu nhỏ theo chiều cao
    const sW = Math.min(maxScale, box.w / W);
    const spare = box.h / sW - H - 8;
    if (spare < -8 && nVal) {
      // quá cao so với hộp: co các làn có trục giá trị (tối thiểu 140 px) trước khi phải thu nhỏ cả hình
      ({ geo, H } = layout(Math.max(140 - 300, spare / nVal), 0));
    } else if (spare > 24) {
      if (nVal) {
        const gv = Math.min(300, spare / (nVal + 0.5 * nOther));
        ({ geo, H } = layout(gv, Math.min(140, gv * 0.5)));
      } else ({ geo, H } = layout(0, Math.min(360, spare / nOther)));
    }
  }
  const sc = useScale(W, H, scale, maxScale);
  const firstTop = geo.length ? geo[0].top : 0;
  const lastBot = geo.length ? geo[geo.length - 1].bot : 0;
  const x0 = gutter;
  const x1 = W - right;

  return (
    <svg width={W * sc} height={H * sc} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', overflow: 'visible', margin: '0 auto' }}>
      {lanes.map((ln, li) => {
        const g = geo[li];
        const max = ln.max ?? 1;
        const vy = (v: number) => g.bot - (v / max) * g.h;
        const lt = ln.tone;
        const spanLook = (s: TSpan) => s.look ?? (g.hasVal ? 'band' : 'fill');
        return (
          <g key={li}>
            {ln.title ? (
              <text x={x0} y={g.titleY + 28} className="k-in" style={cv({ font: `500 26px ${MONO}`, letterSpacing: '.08em', fill: lt ? col(lt) : 'var(--k-muted)', textTransform: ln.keepCase ? 'none' : 'uppercase', '--d': '100ms', '--fy': '0px' })}>
                {ln.title}
              </text>
            ) : null}
            {ln.name ? (
              <text className="k-ax" x={x0 - 26} y={(g.top + g.bot) / 2 + 8} textAnchor="end" style={{ fill: 'var(--k-soft)' }}>
                {ln.name}
              </text>
            ) : null}
            {/* lưới trục dọc */}
            {(ln.yticks ?? []).map((v) => (
              <g key={`y${v}`}>
                <line className="k-grid" x1={x0} x2={x1} y1={vy(v)} y2={vy(v)} />
                <text className="k-ax" x={x0 - 22} y={vy(v) + 8} textAnchor="end">
                  {(ln.yfmt ?? ((n: number) => formatVi(n)))(v)}
                </text>
              </g>
            ))}
            {/* đoạn */}
            {(ln.spans ?? []).map((s, i) => {
              const look = spanLook(s);
              const c = col(s.tone);
              const a = px(s.from) + (look === 'band' ? 0 : 3);
              const b = px(s.to) - (look === 'band' ? 0 : 3);
              const band = look === 'band';
              const top = band ? g.top - 14 : g.top;
              const hh = band ? g.h + 14 : g.h;
              const fill = look === 'fill' ? `color-mix(in oklab, ${c} 20%, transparent)` : look === 'ghost' ? 'rgba(255,255,255,.05)' : band ? c : 'none';
              const stroke = look === 'ghost' ? 'rgba(255,255,255,.16)' : band ? 'none' : c;
              return (
                <g key={`s${i}`} className="k-in" style={cv({ '--d': `${150 + i * 140}ms`, '--fy': '0px' })}>
                  <rect
                    x={a}
                    y={top}
                    width={Math.max(0, b - a)}
                    height={hh}
                    rx={band ? 0 : 14}
                    fill={fill}
                    fillOpacity={band ? 0.08 : 1}
                    stroke={stroke}
                    strokeOpacity={look === 'fill' ? 0.6 : 1}
                    strokeWidth={look === 'dashed' ? 2.5 : 1.5}
                    strokeDasharray={look === 'dashed' ? '10 10' : undefined}
                  />
                  {s.label ? (
                    band ? (
                      <text x={a + 18} y={top + 34} style={{ font: `500 26px ${MONO}`, letterSpacing: '.08em', fill: c, textTransform: ln.keepCase ? 'none' : 'uppercase' }}>
                        {s.label}
                      </text>
                    ) : (
                      <text x={(a + b) / 2} y={(g.top + g.bot) / 2 + (s.sub ? -6 : 10)} textAnchor="middle" style={{ font: `500 ${s.sub ? 32 : 28}px var(--k-body)`, fill: look === 'ghost' || look === 'dashed' ? 'var(--k-muted)' : 'var(--k-text)' }}>
                        {s.label}
                      </text>
                    )
                  ) : null}
                  {s.sub && !band ? (
                    <text x={(a + b) / 2} y={(g.top + g.bot) / 2 + 34} textAnchor="middle" style={{ font: `500 24px ${MONO}`, fill: c }}>
                      {s.sub}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {/* đường ngưỡng */}
            {(ln.levels ?? []).map((lv, i) => {
              const c = col(lv.tone, 'warn');
              const tc = lv.tone === 'dim' ? 'var(--k-muted)' : c;
              const a = px(lv.from ?? tmin);
              const b = px(lv.to ?? tmax);
              const yy = vy(lv.value);
              return (
                <g key={`l${i}`} className="k-in" style={cv({ '--d': `${900 + i * 120}ms`, '--fy': '0px' })}>
                  <line x1={a} x2={b} y1={yy} y2={yy} stroke={c} strokeWidth={3} strokeDasharray="12 10" opacity={0.9} />
                  {lv.label ? (
                    lv.labelAt === 'start' ? (
                      <text x={a + 16} y={yy - 16} style={{ font: `500 26px ${MONO}`, fill: tc }}>
                        {lv.label}
                      </text>
                    ) : (
                      <text x={b + 22} y={yy + 9} style={{ font: `500 26px ${MONO}`, fill: tc }}>
                        {lv.label}
                      </text>
                    )
                  ) : null}
                </g>
              );
            })}
            {/* cột */}
            {(ln.bars ?? []).map((br, i) => {
              const c = col(br.tone);
              const w = br.w ?? 30;
              const top = vy(br.value);
              const glow = br.tone && br.tone !== 'dim' ? { filter: `drop-shadow(0 0 16px ${c}99)` } : undefined;
              return (
                <g key={`b${i}`} className="k-in" style={cv({ '--d': `${300 + i * 240}ms`, '--fy': '28px' })}>
                  <rect x={px(br.t) - w / 2} y={top} width={w} height={Math.max(4, g.bot - top)} rx={Math.min(8, w / 3)} fill={c} style={glow} />
                  {br.label ? (
                    <text x={px(br.t)} y={top - 18} textAnchor="middle" style={{ font: `500 28px ${MONO}`, fill: c }}>
                      {br.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {/* đường giá trị */}
            {ln.line ? (() => {
              const c = col(ln.line.tone);
              const pts = ln.line.step
                ? ln.line.pts.flatMap(([t, v], i, a) => (i < a.length - 1 ? [[t, v], [a[i + 1][0], v]] : [[t, v]]) as [number, number][])
                : ln.line.pts;
              const d = pts.map(([t, v], i) => `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${vy(v).toFixed(1)}`).join(' ');
              return (
                <g>
                  <path className="k-line k-draw" d={d} pathLength={1} stroke={c} style={{ ...cv({ '--d': '250ms' }), filter: `drop-shadow(0 0 10px ${c}88)` }} />
                  {(ln.line.points ?? []).map(([t, v], i) => (
                    <circle key={i} className="k-popin" cx={px(t)} cy={vy(v)} r={10} fill="#07080B" stroke="var(--k-text)" strokeWidth={3} style={cv({ '--d': `${700 + i * 120}ms` })} />
                  ))}
                </g>
              );
            })() : null}
            {/* chấm */}
            {ln.dots?.length && (ln.guide ?? !g.axis) ? <line className="k-grid" x1={x0} x2={x1} y1={ln.dotAlign === 'bottom' ? g.bot - 20 : (g.top + g.bot) / 2} y2={ln.dotAlign === 'bottom' ? g.bot - 20 : (g.top + g.bot) / 2} style={{ stroke: 'rgba(255,255,255,.18)', strokeWidth: 2 }} /> : null}
            {(ln.dots ?? []).map((d, i) => {
              const c = col(d.tone ?? lt);
              const bottom = ln.dotAlign === 'bottom';
              const mid = g.hasVal ? g.bot : bottom ? g.bot - 20 : (g.top + g.bot) / 2;
              const cx = px(d.t);
              const delay = 400 + ((d.t - tmin) / (tmax - tmin)) * 900 + (d.stack ?? 0) * 50;
              if (d.tick) {
                const half = g.h * 0.32;
                return (
                  <g key={`d${i}`} className="k-in" style={cv({ '--d': `${delay}ms`, '--fy': '0px' })}>
                    <line x1={cx} x2={cx} y1={mid - half} y2={mid + half} stroke={d.cross ? 'var(--k-faint)' : c} strokeWidth={6} strokeLinecap="round" opacity={d.cross ? 0.6 : 1} />
                    {d.cross ? <path d={`M${cx - 15} ${mid - half - 44} l30 30 M${cx + 15} ${mid - half - 44} l-30 30`} stroke={toneColor('bad')} strokeWidth={3} strokeLinecap="round" /> : null}
                  </g>
                );
              }
              const cy = (g.hasVal ? g.bot + 34 : mid) - (d.stack ?? 0) * 26 * (g.hasVal ? -1 : 1);
              if (d.from !== undefined) {
                return (
                  <circle
                    key={`d${i}`}
                    className="k-in"
                    cx={cx}
                    cy={cy}
                    r={11}
                    fill={c}
                    stroke="#07080B"
                    strokeWidth={2}
                    style={cv({ '--d': `${1500 + i * 60}ms`, '--fx': `${px(d.from) - cx}px`, '--fy': '0px', filter: `drop-shadow(0 0 6px ${c}99)` })}
                  />
                );
              }
              return (
                <circle
                  key={`d${i}`}
                  className="k-popin"
                  cx={cx}
                  cy={cy}
                  r={11}
                  fill={c}
                  stroke="#07080B"
                  strokeWidth={2}
                  style={cv({ '--d': `${delay}ms`, filter: `drop-shadow(0 0 6px ${c}99)` })}
                />
              );
            })}
            {/* chú giải */}
            {(ln.legend ?? []).map((lg, i) => (
              <g key={`g${i}`}>
                <circle cx={x1 + 34} cy={g.top + 20 + i * 44} r={10} fill={col(lg.tone)} />
                <text x={x1 + 56} y={g.top + 29 + i * 44} style={{ font: '400 26px var(--k-body)', fill: 'var(--k-soft)' }}>
                  {lg.label}
                </text>
              </g>
            ))}
            {/* trục thời gian */}
            {g.axis ? (
              <g>
                <line x1={x0} x2={x1} y1={g.bot} y2={g.bot} stroke="rgba(255,255,255,.22)" strokeWidth={2} />
                {(ln.ticks ?? ticks).map((t) => (
                  <g key={`t${t}`}>
                    <line x1={px(t)} x2={px(t)} y1={g.bot - 8} y2={g.bot + 8} stroke="rgba(255,255,255,.32)" strokeWidth={2} />
                    <text className="k-ax" x={px(t)} y={g.bot + 46} textAnchor="middle">
                      {tfmt(t)}
                    </text>
                  </g>
                ))}
              </g>
            ) : null}
          </g>
        );
      })}
      {/* vạch dọc xuyên các làn */}
      {marks.map((m, i) => {
        const c = col(m.tone, 'ok');
        const cx = px(m.t);
        return (
          <g key={`m${i}`} className="k-in" style={cv({ '--d': `${1150 + i * 120}ms`, '--fy': '0px' })}>
            <line x1={cx} x2={cx} y1={firstTop - 18} y2={lastBot + 10} stroke={c} strokeWidth={m.dashed ? 2.5 : 3} strokeDasharray={m.dashed ? '10 10' : undefined} opacity={0.85} style={{ filter: `drop-shadow(0 0 8px ${c}88)` }} />
            {m.label ? (
              <text x={cx} y={markTop - 14} textAnchor="middle" style={{ font: `500 26px ${MONO}`, letterSpacing: '.06em', fill: c }}>
                {m.label}
              </text>
            ) : null}
          </g>
        );
      })}
      {/* ngoặc phía trên */}
      {brackets.map((b, i) => {
        const c = col(b.tone, 'accent');
        const a = px(b.from);
        const z = px(b.to);
        const yy = markTop + brTop - 10;
        return (
          <g key={`k${i}`} className="k-in" style={cv({ '--d': `${1250 + i * 120}ms`, '--fy': '0px' })}>
            <path d={`M${a} ${yy + 14} L${a} ${yy - 8} L${z} ${yy - 8} L${z} ${yy + 14}`} fill="none" stroke={c} strokeWidth={3} />
            <text x={(a + z) / 2} y={yy - 26} textAnchor="middle" style={{ font: `500 30px ${MONO}`, fill: c }}>
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ Columns */

export type ColItem = {
  /** nhãn dưới cột (mono) */
  label?: ReactNode;
  /** dòng phụ dưới nhãn (vd tổng luỹ kế) */
  sub?: ReactNode;
  value: number;
  tone?: Tone;
  /** chữ trên đỉnh cột (mặc định: số + `unit`) */
  text?: ReactNode;
  /** giá trị "lẽ ra" cao hơn bị cắt (vd trước cap): vẽ khung đứt từ `value` lên `over`, chữ `overText` ở trên */
  over?: number;
  overText?: ReactNode;
};
export type ColMark = { value: number; label?: ReactNode; tone?: Tone };

/** Cột dọc mọc lên, chữ giá trị trên đỉnh, nhãn + dòng phụ dưới chân; `marks` là đường ngang (cap, sức chứa). */
export function Columns({
  items,
  max,
  marks = [],
  unit,
  width = 1600,
  height = 560,
  colW,
  top,
  scale,
  maxScale = 1.35,
}: {
  items: ColItem[];
  max: number;
  marks?: ColMark[];
  unit?: string;
  width?: number;
  height?: number;
  colW?: number;
  /** lề trên dành cho chữ giá trị (mặc định 70; đặt nhỏ cho hình mini không chữ) */
  top?: number;
  scale?: number;
  maxScale?: number;
}) {
  const W = width;
  const H = height;
  const L = 40;
  const R = 40;
  const T = top ?? 70;
  const B = items.some((it) => it.sub) ? 120 : items.some((it) => it.label) ? 70 : 20;
  const sc = useScale(W, H, scale, maxScale);
  const slot = (W - L - R) / Math.max(1, items.length);
  const cw = colW ?? Math.min(120, slot * 0.6);
  const py = (v: number) => T + (1 - v / max) * (H - T - B);
  const base = py(0);
  return (
    <svg width={W * sc} height={H * sc} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', overflow: 'visible', margin: '0 auto' }}>
      <line className="k-grid" x1={L} x2={W - R} y1={base} y2={base} />
      {marks.map((m, i) => {
        const c = col(m.tone, 'warn');
        return (
          <g key={`m${i}`} className="k-in" style={cv({ '--d': `${1300 + i * 150}ms`, '--fy': '0px' })}>
            <line x1={L} x2={W - R} y1={py(m.value)} y2={py(m.value)} stroke={c} strokeWidth={3} strokeDasharray="12 12" opacity={0.85} />
            {m.label ? (
              <text x={L} y={py(m.value) - 18} style={{ font: `500 28px ${MONO}`, letterSpacing: '.08em', fill: c }}>
                {m.label}
              </text>
            ) : null}
          </g>
        );
      })}
      {items.map((it, i) => {
        const cx = L + slot * i + slot / 2;
        const c = col(it.tone);
        const top = py(it.value);
        const d = 250 + i * 160;
        return (
          <g key={i}>
            {it.over !== undefined ? (
              <g className="k-in" style={cv({ '--d': `${d + 900}ms`, '--fy': '0px' })}>
                <rect x={cx - cw / 2} y={py(it.over)} width={cw} height={top - py(it.over)} rx={10} fill="none" stroke={c} strokeWidth={2} strokeDasharray="8 8" opacity={0.7} />
                <text x={cx} y={py(it.over) - 18} textAnchor="middle" style={{ font: `500 28px ${MONO}`, fill: c }}>
                  {it.overText ?? `${formatVi(it.over, it.over % 1 ? 1 : 0)} → ${formatVi(it.value, it.value % 1 ? 1 : 0)}`}
                </text>
              </g>
            ) : null}
            <g className="k-in" style={cv({ '--d': `${d}ms`, '--fy': '28px' })}>
              <rect x={cx - cw / 2} y={top} width={cw} height={Math.max(4, base - top)} rx={10} fill={c} opacity={0.92} style={{ filter: `drop-shadow(0 0 16px ${c}66)` }} />
              {it.over === undefined ? (
                <text x={cx} y={top - 18} textAnchor="middle" style={{ font: `500 30px ${MONO}`, fill: 'var(--k-text)' }}>
                  {it.text ?? `${formatVi(it.value, it.value % 1 ? 1 : 0)}${unit ? ` ${unit}` : ''}`}
                </text>
              ) : null}
            </g>
            {it.label ? (
              <text x={cx} y={base + 46} textAnchor="middle" style={{ font: `500 26px ${MONO}`, letterSpacing: '.06em', fill: 'var(--k-muted)' }}>
                {it.label}
              </text>
            ) : null}
            {it.sub ? (
              <text x={cx} y={base + 90} textAnchor="middle" style={{ font: `400 26px ${MONO}`, fill: 'var(--k-faint)' }}>
                {it.sub}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ Sequence */

export type SeqMsg = {
  from: number;
  to: number;
  text: ReactNode;
  tone?: Tone;
  /** thông điệp trả về: nét đứt, màu mờ */
  ret?: boolean;
};

/**
 * Sơ đồ tuần tự: các bên ở hàng đầu, đường sống đứt nét, thông điệp lần lượt hiện từ trên xuống
 * (vd race đọc-rồi-ghi, `INCR`). `note`: hộp kết luận ở đáy.
 */
export function Sequence({
  actors,
  msgs,
  note,
  noteTone = 'bad',
  width = 1500,
  rowH = 76,
  scale,
  maxScale = 1.3,
}: {
  actors: ReactNode[];
  msgs: SeqMsg[];
  note?: ReactNode;
  noteTone?: Tone;
  width?: number;
  rowH?: number;
  scale?: number;
  maxScale?: number;
}) {
  const W = width;
  const pad = 170;
  const xs = actors.map((_, i) => (actors.length === 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (actors.length - 1)));
  const head = 80;
  const y0 = head + 62;
  const H = y0 + msgs.length * rowH + (note ? 90 : 10);
  const sc = useScale(W, H, scale, maxScale);
  return (
    <svg width={W * sc} height={H * sc} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', overflow: 'visible', margin: '0 auto' }}>
      {actors.map((a, i) => (
        <g key={i} className="k-in" style={cv({ '--d': `${120 + i * 80}ms`, '--fy': '10px' })}>
          <line x1={xs[i]} x2={xs[i]} y1={head} y2={H - (note ? 70 : 0)} stroke="rgba(255,255,255,.16)" strokeWidth={2} strokeDasharray="6 10" />
          <rect x={xs[i] - 140} y={0} width={280} height={head} rx={20} fill="rgba(255,255,255,.045)" stroke="rgba(255,255,255,.18)" />
          <text x={xs[i]} y={head / 2 + 11} textAnchor="middle" style={{ font: '500 32px var(--k-body)', fill: 'var(--k-text)' }}>
            {a}
          </text>
        </g>
      ))}
      {msgs.map((m, i) => {
        const yy = y0 + i * rowH;
        const s = Math.sign(xs[m.to] - xs[m.from]) || 1;
        const x1 = xs[m.from] + s * 10;
        const x2 = xs[m.to] - s * 10;
        const c = toneColor(m.tone ?? (m.ret ? 'dim' : 'accent'));
        return (
          <g key={i} className="k-in" style={cv({ '--d': `${420 + i * 300}ms`, '--fy': '8px' })}>
            <line x1={x1} x2={x2 - s * 16} y1={yy} y2={yy} stroke={c} strokeWidth={3} strokeDasharray={m.ret ? '10 9' : undefined} opacity={0.9} />
            <polygon points={`${x2},${yy} ${x2 - s * 20},${yy - 10} ${x2 - s * 20},${yy + 10}`} fill={c} />
            <text x={(x1 + x2) / 2} y={yy - 16} textAnchor="middle" style={{ font: `500 28px ${MONO}`, fill: m.tone ? c : 'var(--k-soft)', letterSpacing: '.02em' }}>
              {m.text}
            </text>
          </g>
        );
      })}
      {note ? (
        <g className="k-in" style={cv({ '--d': `${420 + msgs.length * 300 + 200}ms`, '--fy': '8px' })}>
          <rect x={xs[0] - 140} y={H - 70} width={xs[xs.length - 1] - xs[0] + 280} height={66} rx={16} fill="rgba(255,255,255,.04)" stroke={toneColor(noteTone)} strokeOpacity={0.6} />
          <text x={(xs[0] + xs[xs.length - 1]) / 2} y={H - 26} textAnchor="middle" style={{ font: '500 30px var(--k-body)', fill: toneColor(noteTone) }}>
            {note}
          </text>
        </g>
      ) : null}
    </svg>
  );
}
