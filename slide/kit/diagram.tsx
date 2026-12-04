import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { cv, textLen, useFitBox } from './stage';
import { type Tone, toneColor } from './style';

/**
 * Sơ đồ nút–đường nối có xung ánh sáng chạy dọc cạnh (ý tưởng từ taste-skill diagram.js, MIT).
 * Toạ độ là pixel trong khung `width × height` (tâm nút = x, y). Xung chỉ chạy khi trang đang được xem.
 */
export type DNode = {
  id: string;
  x: number;
  y: number;
  label?: ReactNode;
  sub?: ReactNode;
  icon?: IconName;
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
  w?: number;
  h?: number;
  /** nhịp thở nhẹ (vòng lặp) — dùng cho lõi của sơ đồ, tối đa một nút mỗi trang */
  breathe?: boolean;
};

export type DEdge = {
  from: string;
  to: string;
  tone?: Tone;
  /** xung chạy dọc cạnh (mặc định true) */
  pulse?: boolean;
  /** chu kỳ xung, giây */
  dur?: number;
  /** trễ pha của xung, giây */
  delay?: number;
  label?: ReactNode;
  dashed?: boolean;
  /** không vẽ mũi tên */
  plain?: boolean;
  /** hệ số độ cong (0 = thẳng; mặc định 1) */
  curve?: number;
  /** cạnh của nút nguồn/đích mà đường đi ra/vào (`l` trái, `r` phải, `t` trên, `b` dưới). Bỏ trống: tự chọn theo hướng.
   *  Dùng khi hai đường chung một điểm (vd vòng ba nút A → B → C → A). */
  fromSide?: DSide;
  toSide?: DSide;
};

export type DSide = 'l' | 'r' | 't' | 'b';

const SIZE = { sm: [200, 128], md: [268, 156], lg: [348, 196] } as const;

type Pt = [number, number];
type Geo = { d: string; ex: number; ey: number; ang: number; mx: number; my: number; P: [Pt, Pt, Pt, Pt] };

/** Điểm trên đường Bézier bậc ba tại t. */
const bez = (P: [Pt, Pt, Pt, Pt], t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
    u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1],
  ];
};

const NORMAL: Record<DSide, Pt> = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };

function port(n: DNode, side: DSide): Pt {
  const [w, h] = [n.w ?? SIZE[n.size ?? 'md'][0], n.h ?? SIZE[n.size ?? 'md'][1]];
  const GAP = 12;
  if (side === 'l') return [n.x - w / 2 - GAP, n.y];
  if (side === 'r') return [n.x + w / 2 + GAP, n.y];
  if (side === 't') return [n.x, n.y - h / 2 - GAP];
  return [n.x, n.y + h / 2 + GAP];
}

/** Cạnh mặc định mà `geometry` tự chọn (để chỉ cần ghi đè một đầu). */
function autoSides(a: DNode, b: DNode): [DSide, DSide] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ['r', 'l'] : ['l', 'r'];
  return dy >= 0 ? ['b', 't'] : ['t', 'b'];
}

function geometrySides(a: DNode, b: DNode, curve: number, fs: DSide, ts: DSide): Geo {
  const [x1, y1] = port(a, fs);
  const [x2, y2] = port(b, ts);
  const k = Math.max(40, Math.hypot(x2 - x1, y2 - y1) * 0.5) * curve;
  const [n1x, n1y] = NORMAL[fs];
  const [n2x, n2y] = NORMAL[ts];
  const c1x = x1 + n1x * k;
  const c1y = y1 + n1y * k;
  const c2x = x2 + n2x * k;
  const c2y = y2 + n2y * k;
  const mx = (x1 + 3 * c1x + 3 * c2x + x2) / 8;
  const my = (y1 + 3 * c1y + 3 * c2y + y2) / 8;
  const ang = (Math.atan2(y2 - c2y, x2 - c2x) * 180) / Math.PI;
  return { d: `M${x1} ${y1} C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}`, ex: x2, ey: y2, ang, mx, my, P: [[x1, y1], [c1x, c1y], [c2x, c2y], [x2, y2]] };
}

function geometry(a: DNode, b: DNode, curve: number, fs?: DSide, ts?: DSide): Geo {
  if (fs || ts) {
    const [da, db] = autoSides(a, b);
    return geometrySides(a, b, curve, fs ?? da, ts ?? db);
  }
  const [aw, ah] = [a.w ?? SIZE[a.size ?? 'md'][0], a.h ?? SIZE[a.size ?? 'md'][1]];
  const [bw, bh] = [b.w ?? SIZE[b.size ?? 'md'][0], b.h ?? SIZE[b.size ?? 'md'][1]];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const GAP = 12;
  let x1: number;
  let y1: number;
  let x2: number;
  let y2: number;
  let c1x: number;
  let c1y: number;
  let c2x: number;
  let c2y: number;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const s = Math.sign(dx) || 1;
    x1 = a.x + s * (aw / 2 + GAP);
    y1 = a.y;
    x2 = b.x - s * (bw / 2 + GAP);
    y2 = b.y;
    const k = Math.abs(x2 - x1) * 0.5 * curve;
    c1x = x1 + s * k;
    c1y = y1;
    c2x = x2 - s * k;
    c2y = y2;
  } else {
    const s = Math.sign(dy) || 1;
    x1 = a.x;
    y1 = a.y + s * (ah / 2 + GAP);
    x2 = b.x;
    y2 = b.y - s * (bh / 2 + GAP);
    const k = Math.abs(y2 - y1) * 0.5 * curve;
    c1x = x1;
    c1y = y1 + s * k;
    c2x = x2;
    c2y = y2 - s * k;
  }
  const mx = (x1 + 3 * c1x + 3 * c2x + x2) / 8;
  const my = (y1 + 3 * c1y + 3 * c2y + y2) / 8;
  const ang = (Math.atan2(y2 - c2y, x2 - c2x) * 180) / Math.PI;
  return { d: `M${x1} ${y1} C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}`, ex: x2, ey: y2, ang, mx, my, P: [[x1, y1], [c1x, c1y], [c2x, c2y], [x2, y2]] };
}

const nodeRect = (n: DNode) => {
  const [w, h] = [n.w ?? SIZE[n.size ?? 'md'][0], n.h ?? SIZE[n.size ?? 'md'][1]];
  return { x0: n.x - w / 2 - 10, x1: n.x + w / 2 + 10, y0: n.y - h / 2 - 10, y1: n.y + h / 2 + 10 };
};

/** Vị trí nhãn cạnh: gần giữa đường nhất mà không đè lên nút nào. */
function labelPos(g: Geo, label: ReactNode, nodes: DNode[]): Pt {
  const w = Math.max(60, textLen(label) * 15 + 28);
  const h = 34;
  const rects = nodes.map(nodeRect);
  for (const t of [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68, 0.26, 0.74]) {
    const [x, y] = bez(g.P, t);
    const cy = y - 20;
    const hit = rects.some((r) => x + w / 2 > r.x0 && x - w / 2 < r.x1 && cy + h / 2 > r.y0 && cy - h / 2 < r.y1);
    if (!hit) return [x, cy];
  }
  return [g.mx, g.my - 20];
}

export function Diagram({
  width = 1680,
  height = 560,
  scale,
  maxScale = 1.7,
  nodes,
  edges,
}: {
  width?: number;
  height?: number;
  /** phóng cả sơ đồ (soạn toạ độ trong khung gọn rồi phóng to cho vừa canvas). Bỏ trống: 1, hoặc tự vừa hộp khi nằm trong `<Fit>` */
  scale?: number;
  /** trần hệ số phóng khi tự vừa `<Fit>` */
  maxScale?: number;
  nodes: DNode[];
  edges: DEdge[];
}) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const box = useFitBox();
  const sc = scale ?? (box && box.w && box.h ? Math.max(0.5, Math.min(maxScale, box.w / width, box.h / height)) : 1);
  return (
    <div className="k-dg" style={{ width: width * sc, height: height * sc }}>
     <div style={{ position: 'relative', width, height, transform: sc === 1 ? undefined : `scale(${sc})`, transformOrigin: '0 0' }}>
      <svg className="k-dg-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {edges.map((e, i) => {
          const a = byId[e.from];
          const b = byId[e.to];
          if (!a || !b) return null;
          const g = geometry(a, b, e.curve ?? 1, e.fromSide, e.toSide);
          const lp = e.label ? labelPos(g, e.label, nodes) : ([0, 0] as Pt);
          const col = toneColor(e.tone ?? 'accent');
          const delay = 350 + i * 70;
          return (
            <g key={`${e.from}-${e.to}-${i}`} className="k-in" style={cv({ '--d': `${delay}ms`, '--fy': '0px', color: col })}>
              <path className="k-edge" d={g.d} stroke={col} data-dash={e.dashed ? 1 : 0} />
              {e.plain ? null : (
                <path className="k-ah" d="M-15 -9 L0 0 L-15 9" stroke={col} transform={`translate(${g.ex} ${g.ey}) rotate(${g.ang})`} />
              )}
              {e.pulse === false ? null : (
                <path
                  className="k-comet"
                  d={g.d}
                  pathLength={100}
                  stroke={col}
                  style={cv({ '--dur': `${e.dur ?? 3.2}s`, '--cd': `${(e.delay ?? 0) - 0}s` })}
                />
              )}
              {e.label ? (
                <text className="k-elabel" x={lp[0]} y={lp[1] + 8} textAnchor="middle">
                  {e.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      {nodes.map((n, i) => {
        const [w, h] = [n.w ?? SIZE[n.size ?? 'md'][0], n.h ?? SIZE[n.size ?? 'md'][1]];
        const tone = n.tone;
        return (
          <div
            key={n.id}
            className="k-node k-in"
            data-size={n.size ?? 'md'}
            data-tone={tone ?? undefined}
            style={cv({
              left: n.x - w / 2,
              top: n.y - h / 2,
              width: w,
              height: h,
              '--d': `${i * 70}ms`,
              '--fy': '18px',
              ...(tone ? { '--tc': toneColor(tone) } : {}),
            })}
          >
            {n.breathe ? (
              <i
                className="k-breathe"
                style={{ position: 'absolute', inset: -34, borderRadius: 52, zIndex: -1, pointerEvents: 'none', background: `radial-gradient(closest-side, ${toneColor(tone ?? 'accent')}40, transparent)` }}
              />
            ) : null}
            {n.icon && !(h < 92 && n.sub) ? (
              <Icon name={n.icon} size={Math.max(26, Math.min(n.size === 'lg' ? 56 : n.size === 'sm' ? 38 : 46, Math.round(h * 0.34)))} tone={tone ?? 'plain'} glow={!!tone} />
            ) : null}
            {n.label ? <div className="k-node-l">{n.label}</div> : null}
            {n.sub ? <div className="k-node-s">{n.sub}</div> : null}
          </div>
        );
      })}
     </div>
    </div>
  );
}

/**
 * Ví dụ chuẩn: người dùng → load balancer → N server → database, xung chạy dọc các cạnh.
 * `servers` 1–5; `tone` của server (vd 'bad' cho server quá tải).
 */
export function LoadBalancerDiagram({
  servers = 3,
  serverSub,
  serverTone,
  dbLabel = 'Database',
  dbSub,
  width = 1400,
  height = 540,
  scale,
}: {
  servers?: number;
  serverSub?: ReactNode;
  serverTone?: Tone;
  dbLabel?: ReactNode;
  dbSub?: ReactNode;
  width?: number;
  height?: number;
  scale?: number;
}) {
  const box = useFitBox();
  const n = Math.max(1, Math.min(5, servers));
  const cy = height / 2;
  const gap = n > 3 ? 112 : 150;
  const ys = Array.from({ length: n }, (_, i) => cy + (i - (n - 1) / 2) * gap);
  const sw = 236;
  const sh = n > 3 ? 100 : 124;
  const nodes: DNode[] = [
    { id: 'u', x: 120, y: cy, label: 'Người dùng', icon: 'users', size: 'sm' },
    { id: 'lb', x: 440, y: cy, label: 'Load balancer', icon: 'balancer', tone: 'accent', size: 'md', breathe: true },
    ...ys.map<DNode>((y, i) => ({
      id: `s${i}`,
      x: 840,
      y,
      w: sw,
      h: sh,
      label: `Server ${String.fromCharCode(65 + i)}`,
      sub: serverSub,
      icon: 'server',
      tone: serverTone,
      size: 'sm',
    })),
    { id: 'db', x: width - 150, y: cy, label: dbLabel, sub: dbSub, icon: 'database', size: 'md', tone: 'ok' },
  ];
  const edges: DEdge[] = [
    { from: 'u', to: 'lb', dur: 2.6 },
    ...ys.map<DEdge>((_, i) => ({ from: 'lb', to: `s${i}`, dur: 3, delay: -i * 0.55 })),
    ...ys.map<DEdge>((_, i) => ({ from: `s${i}`, to: 'db', tone: 'ok', dur: 3.4, delay: -i * 0.7 })),
  ];
  return <Diagram width={width} height={height} scale={scale ?? (box && box.w ? undefined : 1.2)} nodes={nodes} edges={edges} />;
}
