import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { cv, formatVi, useFitBox } from './stage';
import { type Tone, toneColor } from './style';

/* ------------------------------------------------------------------ Bars */

export type BarItem = { label: ReactNode; value: number; tone?: Tone; text?: ReactNode };
export type BarMark = { value: number; label: ReactNode; tone?: Tone; /** nhãn phía trên (mặc định) hoặc phía dưới, để hai vạch gần nhau không chồng nhãn */ side?: 'top' | 'bottom' };

/**
 * Thanh ngang mọc ra từ trái. `marks`: vạch ngưỡng đứt nét (vd nhu cầu, headroom) kèm nhãn.
 * Giá trị hiển thị mặc định bằng số tiếng Việt (3.000); đổi bằng `text` của từng thanh.
 *  - `labelW`: số px, hoặc `'auto'` = vừa nhãn dài nhất (nhãn không xuống dòng, các thanh vẫn thẳng hàng).
 *  - `nowrap`: nhãn không xuống dòng (mặc định true khi `labelW='auto'`).
 *  - `rowH`: chiều cao mỗi hàng; trong `<Fit>` mặc định tự giãn cho vừa hộp (84–150 px).
 *  - Vạch ngưỡng gần mép được neo nhãn vào trong; giá trị của thanh dài > 80% nằm trong thanh để không tràn.
 */
export function Bars({
  items,
  max,
  marks = [],
  width = 1680,
  labelW = 520,
  rowH,
  unit,
  nowrap,
}: {
  items: BarItem[];
  max: number;
  marks?: BarMark[];
  width?: number;
  labelW?: number | 'auto';
  rowH?: number;
  unit?: string;
  nowrap?: boolean;
}) {
  const box = useFitBox();
  const padTop = marks.length ? 52 : 0;
  const padBot = marks.some((m) => m.side === 'bottom') ? 52 : 0;
  const fitRow = box && box.h ? Math.max(84, Math.min(150, (box.h - padTop - padBot) / Math.max(items.length, 1))) : 116;
  const rh = rowH ?? fitRow;
  const auto = labelW === 'auto';
  const w = box && box.w ? Math.min(width, box.w) : width;
  const anchor = (v: number) => {
    const f = v / max;
    return f > 0.88 ? 'translateX(-100%)' : f < 0.1 ? 'translateX(0)' : 'translateX(-50%)';
  };
  return (
    <div
      className="k-bars k-bars-g"
      style={{
        width: w,
        gridTemplateColumns: `${auto ? 'max-content' : `${labelW}px`} minmax(0,1fr)`,
        gridAutoRows: rh,
        columnGap: auto ? 36 : 0,
        paddingTop: padTop,
        paddingBottom: padBot,
        paddingRight: 8,
      }}
    >
      {marks.length ? (
        <div
          className="k-in"
          style={cv({ gridColumn: 2, gridRow: `1 / span ${items.length}`, position: 'relative', margin: `${-padTop}px 0 ${-padBot}px`, pointerEvents: 'none', '--d': '700ms', '--fy': '0px' })}
        >
          {marks.map((m) => (
            <div key={String(m.label)} className="k-mark" style={cv({ left: `${(m.value / max) * 100}%`, top: padTop - 6, bottom: padBot - 6, '--tc': toneColor(m.tone ?? 'warn') })}>
              <span style={{ transform: anchor(m.value), ...(m.side === 'bottom' ? { top: 'auto', bottom: -44 } : null) }}>{m.label}</span>
            </div>
          ))}
        </div>
      ) : null}
      {items.map((b, i) => {
        const pct = Math.min(100, (b.value / max) * 100);
        const inside = pct > 80;
        return (
          <div key={String(b.label) + i} className="k-bar-row">
            <div
              className="k-bar-l k-in"
              data-nowrap={nowrap ?? auto ? 1 : 0}
              style={cv({ gridColumn: 1, gridRow: i + 1, paddingRight: auto ? 0 : 28, '--d': `${120 + i * 90}ms`, '--fy': '14px' })}
            >
              {b.label}
            </div>
            <div className="k-bar-t k-in" style={cv({ gridColumn: 2, gridRow: i + 1, '--d': `${120 + i * 90}ms`, '--fy': '14px' })}>
              <div className="k-bar-f" style={cv({ width: `${pct}%`, '--tc': toneColor(b.tone ?? 'accent'), '--d': `${220 + i * 110}ms` })} />
              <div
                className="k-bar-v k-in"
                data-in={inside ? 1 : 0}
                style={cv({
                  ...(inside ? { right: `calc(${100 - pct}% + 22px)` } : { left: `calc(${pct}% + 22px)` }),
                  '--tc': toneColor(b.tone ?? 'accent'),
                  '--d': `${620 + i * 110}ms`,
                  '--fy': '0px',
                })}
              >
                {b.text ?? formatVi(b.value)}
                {unit ? <span style={{ color: inside ? 'rgba(7,8,11,.7)' : 'var(--k-muted)', fontSize: 26, marginLeft: 10 }}>{unit}</span> : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ LineChart */

export type Series = { name: string; pts: [number, number][]; tone?: Tone; dashed?: boolean; label?: ReactNode; /** bậc thang: giữ giá trị tới điểm kế rồi nhảy */ step?: boolean };
export type ChartMark = { x: number; y: number; label: ReactNode; tone?: Tone; dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end' };

/** Đường vẽ dần; lưới hairline; `marks` đánh dấu điểm đáng chú ý. Toạ độ dữ liệu → pixel tự động.
 *  `xlabel`: tên trục x, đặt giữa, dưới hàng mốc (không đè mốc). `series[].step`: đường bậc thang. */
export function LineChart({
  series,
  xmin = 0,
  xmax,
  ymin = 0,
  ymax,
  xticks,
  yticks,
  xfmt = (v: number) => String(v),
  yfmt = (v: number) => String(v),
  marks = [],
  width = 1680,
  height = 600,
  xlabel,
}: {
  series: Series[];
  xmin?: number;
  xmax: number;
  ymin?: number;
  ymax: number;
  xticks: number[];
  yticks: number[];
  xfmt?: (v: number) => string;
  yfmt?: (v: number) => string;
  marks?: ChartMark[];
  width?: number;
  height?: number;
  xlabel?: string;
}) {
  const L = 96;
  const R = 150;
  const T = 24;
  const B = xlabel ? 124 : 84;
  const px = (x: number) => L + ((x - xmin) / (xmax - xmin)) * (width - L - R);
  const py = (y: number) => T + (1 - (y - ymin) / (ymax - ymin)) * (height - T - B);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', overflow: 'visible' }}>
      {yticks.map((t) => (
        <g key={`y${t}`}>
          <line className="k-grid" x1={L} x2={width - R} y1={py(t)} y2={py(t)} />
          <text className="k-ax" x={L - 22} y={py(t) + 8} textAnchor="end">
            {yfmt(t)}
          </text>
        </g>
      ))}
      {xticks.map((t) => (
        <text key={`x${t}`} className="k-ax" x={px(t)} y={height - B + 46} textAnchor="middle">
          {xfmt(t)}
        </text>
      ))}
      {xlabel ? (
        <text className="k-ax" x={(L + width - R) / 2} y={height - 10} textAnchor="middle" style={{ fill: 'var(--k-faint)' }}>
          {xlabel}
        </text>
      ) : null}
      {series.map((s, i) => {
        const pts = s.step ? s.pts.flatMap(([x, y], j, a) => (j < a.length - 1 ? [[x, y], [a[j + 1][0], y]] : [[x, y]]) as [number, number][]) : s.pts;
        const d = pts.map(([x, y], j) => `${j ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join(' ');
        const col = toneColor(s.tone ?? 'accent');
        const last = s.pts[s.pts.length - 1];
        return (
          <g key={s.name}>
            <path
              className="k-line k-draw"
              d={d}
              pathLength={1}
              stroke={col}
              strokeDasharray={s.dashed ? '10 12' : undefined}
              style={{ ...cv({ '--d': `${250 + i * 220}ms` }), filter: s.dashed ? undefined : `drop-shadow(0 0 10px ${col}88)`, strokeWidth: s.dashed ? 3 : 5 }}
            />
            <text className="k-in" x={px(last[0]) + 20} y={py(last[1]) + 8} fill={col} style={cv({ font: "500 26px 'JetBrains Mono', monospace", '--d': `${1100 + i * 200}ms`, '--fy': '0px' })}>
              {s.label ?? s.name}
            </text>
          </g>
        );
      })}
      {marks.map((m) => {
        const col = toneColor(m.tone ?? 'plain');
        return (
          <g key={String(m.label)} className="k-popin" style={cv({ '--d': '1300ms' })}>
            <circle cx={px(m.x)} cy={py(m.y)} r={11} fill="#07080B" stroke={col} strokeWidth={3} />
            <text className="k-ax" x={px(m.x) + (m.dx ?? 0)} y={py(m.y) + (m.dy ?? -26)} textAnchor={m.anchor ?? 'middle'} style={{ fill: col, fontSize: 28 }}>
              {m.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ Meter */

/** Đồng hồ nửa vòng cho mức sử dụng; chữ co theo `size`. `threshold`: vạch ngưỡng (vd 70%). Màu theo ngưỡng nếu không chỉ định `tone`. */
export function Meter({
  value,
  max = 100,
  unit = '%',
  threshold,
  tone,
  label,
  size = 640,
  decimals = 0,
}: {
  value: number;
  max?: number;
  unit?: string;
  threshold?: number;
  tone?: Tone;
  label?: ReactNode;
  size?: number;
  decimals?: number;
}) {
  const R = 220;
  const cx = 280;
  const cy = 280;
  const frac = Math.min(1, value / max);
  const t: Tone = tone ?? (threshold !== undefined && value > threshold ? 'bad' : 'ok');
  const col = toneColor(t);
  const arc = `M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}`;
  let tick: ReactNode = null;
  if (threshold !== undefined) {
    const a = Math.PI * (1 - threshold / max);
    const [x1, y1] = [cx + (R - 30) * Math.cos(a), cy - (R - 30) * Math.sin(a)];
    const [x2, y2] = [cx + (R + 24) * Math.cos(a), cy - (R + 24) * Math.sin(a)];
    tick = <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={K_WARN} strokeWidth={4} strokeLinecap="round" />;
  }
  return (
    <div style={{ width: size, position: 'relative' }} className="k-in">
      <svg width={size} height={size * 0.62} viewBox="0 0 560 348" style={{ display: 'block', overflow: 'visible' }}>
        <path d={arc} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={26} strokeLinecap="round" pathLength={100} />
        <path
          className="k-arcv"
          d={arc}
          fill="none"
          stroke={col}
          strokeWidth={26}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${frac * 100} 100`}
          style={{ filter: `drop-shadow(0 0 14px ${col}99)` }}
        />
        {tick}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: size * 0.2, textAlign: 'center' }}>
        <div className="k-serif" style={{ fontSize: Math.round(132 * (size / 640)), lineHeight: 1, fontWeight: 300 }}>
          {formatVi(value, decimals)}
          <span style={{ fontSize: Math.round(52 * (size / 640)), color: 'var(--k-muted)', marginLeft: 6 }}>{unit}</span>
        </div>
        {label ? <div style={{ marginTop: Math.round(16 * (size / 640)), fontSize: Math.max(24, Math.round(32 * (size / 640))), color: 'var(--k-muted)', fontWeight: 300 }}>{label}</div> : null}
      </div>
    </div>
  );
}
const K_WARN = '#FFC670';

/* ------------------------------------------------------------------ QueueFlow */

/**
 * Hàng đợi như một cảnh: nguồn → làn chấm trôi vào → các ô của hàng đợi (đầy theo backlog) → làn chấm ra → worker.
 * `arrival`/`service`: số chấm trên mỗi làn (cảm giác tốc độ); `backlog`/`capacity`: số ô đầy / tổng số ô.
 */
export function QueueFlow({
  arrival = 6,
  service = 3,
  backlog = 11,
  capacity = 16,
  workers = 3,
  backlogTone = 'warn',
  width = 1460,
  height = 400,
  sourceLabel = 'Đơn đến',
  queueLabel = 'Hàng đợi',
  workerLabel = 'Worker',
  scale,
}: {
  arrival?: number;
  service?: number;
  backlog?: number;
  capacity?: number;
  workers?: number;
  backlogTone?: Tone;
  width?: number;
  height?: number;
  sourceLabel?: ReactNode;
  queueLabel?: ReactNode;
  workerLabel?: ReactNode;
  /** phóng cả cảnh; bỏ trống = 1, hoặc tự vừa hộp khi nằm trong `<Fit>` */
  scale?: number;
}) {
  const qbox = useFitBox();
  const sc = scale ?? (qbox && qbox.w && qbox.h ? Math.max(0.6, Math.min(1.6, qbox.w / width, qbox.h / height)) : 1);
  const cy = height / 2;
  const lane1 = { x: 230, len: 250 };
  const qx = 500;
  const qw = 520;
  const lane2 = { x: qx + qw + 30, len: 130 };
  const wx = width - 110;
  const cols = 8;
  const slots = Array.from({ length: capacity }, (_, i) => i);
  const slotW = (qw - 60 - (cols - 1) * 12) / cols;
  const rows = Math.ceil(capacity / cols);
  const slotH = 52;
  const dots = (n: number, x: number, len: number, dur: number, tone: Tone, key: string) =>
    Array.from({ length: n }, (_, i) => (
      <i
        key={`${key}${i}`}
        className="k-dot"
        style={cv({
          left: x,
          top: cy,
          '--len': `${len}px`,
          '--dur': `${dur}s`,
          '--cd': `${-(i / n) * dur}s`,
          '--p': `${(i / n) * len}px`,
          '--tc': toneColor(tone),
        })}
      />
    ));
  return (
    <div style={{ width: width * sc, height: height * sc, margin: '0 auto' }}>
    <div className="k-q" style={{ width, height, transform: sc === 1 ? undefined : `scale(${sc})`, transformOrigin: '0 0', margin: 0 }}>
      {/* nguồn */}
      <div className="k-in" style={cv({ position: 'absolute', left: 0, top: cy - 90, width: 200, textAlign: 'center', '--d': '0ms' })}>
        <div style={{ display: 'inline-grid', placeItems: 'center', width: 132, height: 132, borderRadius: 36, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(255,255,255,.05)' }}>
          <Icon name="users" size={64} />
        </div>
        <div className="k-label" style={{ marginTop: 18 }}>
          {sourceLabel}
        </div>
      </div>
      {/* làn vào */}
      <div style={{ position: 'absolute', left: lane1.x, top: cy - 1, width: lane1.len, height: 2, background: 'linear-gradient(90deg,rgba(143,168,255,.0),rgba(143,168,255,.4),rgba(143,168,255,.1))' }} />
      {dots(arrival, lane1.x, lane1.len, 2.4, 'accent', 'a')}
      {/* hàng đợi */}
      <div className="k-glass k-in" style={cv({ position: 'absolute', left: qx, top: cy - (rows * (slotH + 12) + 120) / 2, width: qw, padding: '28px 30px 30px', '--d': '200ms', '--tc': toneColor(backlogTone) })}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 22 }}>
          <span className="k-label">{queueLabel}</span>
          <span className="k-num" style={{ fontSize: 26, color: toneColor(backlogTone) }}>
            {backlog}/{capacity}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 12 }}>
          {slots.map((i) => (
            <div key={i} className="k-slot k-popin" data-on={i < backlog ? 1 : 0} style={cv({ height: slotH, width: slotW, '--tc': toneColor(backlogTone), '--d': `${350 + i * 28}ms` })} />
          ))}
        </div>
      </div>
      {/* làn ra */}
      <div style={{ position: 'absolute', left: lane2.x, top: cy - 1, width: lane2.len, height: 2, background: 'linear-gradient(90deg,rgba(127,227,181,.35),rgba(127,227,181,.1))' }} />
      {dots(service, lane2.x, lane2.len, 3.2, 'ok', 'b')}
      {/* worker */}
      <div className="k-in" style={cv({ position: 'absolute', left: wx - 110, top: cy - 52 - (workers - 1) * 56, width: 220, '--d': '500ms' })}>
        {Array.from({ length: workers }, (_, i) => (
          <div key={i} style={{ height: 104, marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, borderRadius: 26, border: '1px solid rgba(127,227,181,.4)', background: 'rgba(127,227,181,.06)', boxShadow: `0 0 36px -16px ${toneColor('ok')}` }}>
            <Icon name="worker" size={44} tone="ok" />
            <span className="k-num" style={{ fontSize: 26, color: 'var(--k-soft)' }}>
              {workerLabel} {i + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Compare */

export type Side = { label: string; tone?: Tone; children: ReactNode };

/**
 * Hai cột trước/sau (hoặc A/B) cùng bố cục, ngăn bởi đường mảnh có mũi tên.
 *  - Không còn chiều cao tối thiểu cứng: cao theo nội dung.
 *  - `fill`: cao bằng hộp `<Fit>` (tối đa `maxH`, mặc định 780); phần thân căn giữa theo chiều dọc.
 *  - `height`/`minHeight`: đặt tay (px). Trong `<Fit>` mặc định `fill` bật.
 */
export function Compare({
  left,
  right,
  icon = 'arrow',
  fill,
  height,
  minHeight,
  maxH = 780,
}: {
  left: Side;
  right: Side;
  icon?: IconName;
  fill?: boolean;
  height?: number;
  minHeight?: number;
  maxH?: number;
}) {
  const box = useFitBox();
  const doFill = fill ?? Boolean(box && box.h);
  const h = height ?? (doFill && box && box.h ? Math.min(box.h, maxH) : undefined);
  const side = (s: Side, fallback: Tone, delay: number, fx: number) => (
    <div
      className="k-glass k-in"
      style={{ ...cv({ '--tc': toneColor(s.tone ?? fallback), '--d': `${delay}ms`, '--fx': `${fx}px`, '--fy': '0px' }), padding: '44px 52px', display: 'flex', flexDirection: 'column', height: h, minHeight }}
    >
      <div className="k-cmp-h" style={cv({ '--tc': toneColor(s.tone ?? fallback) })}>
        <i />
        {s.label}
      </div>
      <div style={{ marginTop: 40, flex: h ? 1 : undefined, display: 'flex', flexDirection: 'column', justifyContent: h ? 'center' : undefined }}>{s.children}</div>
    </div>
  );
  return (
    <div className="k-cmp" style={h ? { width: '100%' } : undefined}>
      {side(left, 'bad', 120, -24)}
      <div className="k-cmp-sep">
        <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 76, height: 76, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#0d0f16', border: '1px solid rgba(255,255,255,.16)' }}>
          <Icon name={icon} size={34} />
        </span>
      </div>
      {side(right, 'ok', 300, 24)}
    </div>
  );
}

/* ------------------------------------------------------------------ Table */

/**
 * Bảng thanh lịch: không viền ô, hairline, tiêu đề mono, số tabular. `hi`: chỉ số hàng nhấn.
 *  - `size`: cỡ chữ thân (px, mặc định 36); `compact`: gọn (30 px, hàng sát hơn) cho bảng nhiều hàng/nhiều cột.
 *  - `rowH`: chiều cao tối thiểu mỗi hàng (px). Trong `<Fit>` mặc định tự giãn hàng cho vừa hộp (tối đa 150 px).
 *  - `balance`: cân bằng xuống dòng trong ô (mặc định true).
 */
export function Table({
  head,
  rows,
  hi,
  widths,
  size,
  compact = false,
  rowH,
  balance = true,
}: {
  head: ReactNode[];
  rows: ReactNode[][];
  hi?: number;
  widths?: string[];
  size?: number;
  compact?: boolean;
  rowH?: number;
  balance?: boolean;
}) {
  const box = useFitBox();
  const fs = size ?? (compact ? 30 : 36);
  const py = compact ? 14 : 24;
  const fitH = box && box.h ? Math.max(0, Math.min(150, (box.h - (fs <= 30 ? 60 : 84)) / Math.max(rows.length, 1))) : 0;
  const rh = rowH ?? (fitH || undefined);
  return (
    <table className="k-tbl" data-balance={balance ? 1 : 0} style={cv({ '--tbl-fs': `${fs}px`, '--tbl-th': `${Math.max(20, Math.round(fs * 0.66))}px`, '--tbl-py': `${py}px` })}>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} style={widths ? { width: widths[i] } : undefined}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, ri) => (
          <tr key={ri} className="k-in" data-hi={ri === hi ? 1 : 0} style={cv({ '--d': `${200 + ri * 110}ms`, '--fy': '14px', ...(rh ? { height: rh } : {}) })}>
            {r.map((c, ci) => (
              <td key={ci}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
