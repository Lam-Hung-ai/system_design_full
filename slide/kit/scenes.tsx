import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cv, useFitBox, useLive } from './stage';
import { type Tone, toneColor } from './style';

/**
 * Thư viện cảnh minh hoạ tự vẽ (SVG): đường nét + ánh sáng accent trên nền tối, gradient mềm, chi tiết tối giản.
 * Mỗi cảnh là một component, nhận `tone` và `width` (chiều cao theo tỉ lệ khung), dùng làm hình chính của trang hoặc
 * nền bìa/trang mở chương (xem `SceneBackdrop`). Chuyển động nhẹ (LED nhấp nháy, phiếu đung đưa, hạt chảy…) chỉ chạy khi
 * trang đang được xem; còn lại hiển thị trạng thái tĩnh đẹp.
 */

const LINE = 'rgba(242,239,233,.36)';
const LINE_SOFT = 'rgba(242,239,233,.16)';

type SceneProps = { tone?: Tone; width?: number; style?: CSSProperties };

/** Bộ sinh số giả ngẫu nhiên có hạt giống (cảnh luôn giống nhau mỗi lần dựng). */
const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

function Frame({ vw, vh, width, style, children }: { vw: number; vh: number; width: number; style?: CSSProperties; children: ReactNode }) {
  return (
    <svg width={width} height={(width * vh) / vw} viewBox={`0 0 ${vw} ${vh}`} style={{ display: 'block', overflow: 'visible', ...style }} aria-hidden>
      {children}
    </svg>
  );
}

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

/* ---------------------------------------------------------------- 1. Dãy rack data center */

/** Hành lang data center nhìn phối cảnh một điểm tụ; đèn LED nhấp nháy, ánh sáng cuối hành lang. */
export function SceneRacks({ tone = 'accent', width = 1200, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const VW = 1200;
  const VH = 700;
  const VPx = 600;
  const VPy = 300;
  const W = 420;
  const T = 330;
  const F = 240;
  const s = (z: number) => 1 / (1 + z * 0.55);
  const X = (side: number, z: number) => VPx + side * W * s(z);
  const Y = (y: number, z: number) => VPy + y * s(z);
  const P = (side: number, z0: number, z1: number, u: number, v: number): [number, number] => {
    const z = z0 + u * (z1 - z0);
    return [X(side, z), Y(-T + v * (T + F), z)];
  };
  const r = rng(11);
  const racks = Array.from({ length: 6 }, (_, i) => ({ z0: i * 0.78, z1: i * 0.78 + 0.68 }));
  const zEnd = 4.95;
  const leds: ReactNode[] = [];
  const slots: ReactNode[] = [];
  let k = 0;
  for (const side of [-1, 1]) {
    racks.forEach((rk, i) => {
      const q = [P(side, rk.z0, rk.z1, 0, 0), P(side, rk.z0, rk.z1, 1, 0), P(side, rk.z0, rk.z1, 1, 1), P(side, rk.z0, rk.z1, 0, 1)];
      const depth = s(rk.z0);
      slots.push(
        <polygon key={`f${side}${i}`} points={q.map((p) => p.join(',')).join(' ')} fill={`url(#${id}f)`} stroke={LINE} strokeWidth={1.6 * depth + 0.5} strokeOpacity={0.35 + 0.65 * depth} />,
      );
      for (let sl = 1; sl < 8; sl++) {
        const a = P(side, rk.z0, rk.z1, 0.05, sl / 8);
        const b = P(side, rk.z0, rk.z1, 0.95, sl / 8);
        slots.push(<line key={`s${side}${i}${sl}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE_SOFT} strokeWidth={1.1 * depth + 0.3} />);
        const v0 = P(side, rk.z0, rk.z1, 0.46, (sl - 0.5) / 8);
        const v1 = P(side, rk.z0, rk.z1, 0.9, (sl - 0.5) / 8);
        slots.push(<line key={`v${side}${i}${sl}`} x1={v0[0]} y1={v0[1]} x2={v1[0]} y2={v1[1]} stroke={LINE_SOFT} strokeWidth={3.2 * depth} strokeLinecap="round" strokeDasharray={`${5 * depth + 1} ${7 * depth + 1}`} />);
        for (const u of [0.12, 0.2, 0.28]) {
          const p = P(side, rk.z0, rk.z1, u, (sl - 0.5) / 8);
          const on = r() < 0.55;
          const blink = on && r() < 0.6;
          leds.push(
            <circle
              key={`l${k++}`}
              className={blink ? 'k-led' : undefined}
              cx={p[0]}
              cy={p[1]}
              r={Math.max(1.4, 5.4 * depth)}
              fill={on ? col : LINE}
              opacity={on ? 0.95 : 0.35}
              style={blink ? cv({ '--cd': `${(-r() * 3).toFixed(2)}s`, '--dur': `${(1.6 + r() * 2).toFixed(2)}s` }) : undefined}
            />,
          );
        }
      }
    });
  }
  const ceil = (x: number) => Array.from({ length: 12 }, (_, i) => {
    const z = (i / 11) * zEnd;
    return `${VPx + x * s(z)},${VPy - (T + 34) * s(z)}`;
  }).join(' ');
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="43%" r="38%">
          <stop offset="0" stopColor={col} stopOpacity=".55" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}f`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".085" />
          <stop offset="1" stopColor="#fff" stopOpacity=".02" />
        </linearGradient>
        <linearGradient id={`${id}fl`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".22" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx={VPx} cy={VPy + 30} rx="520" ry="300" fill={`url(#${id}g)`} />
      {/* sàn */}
      <rect x="0" y={Y(F, zEnd)} width={VW} height={VH - Y(F, zEnd)} fill={`url(#${id}fl)`} />
      {[-1.4, -1, -0.6, -0.2, 0.2, 0.6, 1, 1.4].map((f) => (
        <line key={`fl${f}`} x1={VPx + f * W * s(zEnd)} y1={Y(F, zEnd)} x2={VPx + f * W * 1.7} y2={VPy + F * 1.7} stroke={LINE_SOFT} strokeWidth="1.2" />
      ))}
      {[0.3, 1, 1.9, 3].map((z) => (
        <line key={`fz${z}`} x1={X(-1, z) - 200 * s(z)} y1={Y(F, z)} x2={X(1, z) + 200 * s(z)} y2={Y(F, z)} stroke={LINE_SOFT} strokeWidth="1" />
      ))}
      {/* tường cuối hành lang: ánh sáng */}
      <rect x={X(-1, zEnd)} y={Y(-T, zEnd)} width={X(1, zEnd) - X(-1, zEnd)} height={Y(F, zEnd) - Y(-T, zEnd)} fill={col} fillOpacity=".16" stroke={col} strokeOpacity=".7" strokeWidth="1.6" style={{ filter: `drop-shadow(0 0 22px ${col})` }} />
      {/* đèn trần */}
      <polyline points={ceil(-150)} fill="none" stroke={col} strokeWidth="2.2" strokeOpacity=".8" style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
      <polyline points={ceil(150)} fill="none" stroke={col} strokeWidth="2.2" strokeOpacity=".8" style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
      {slots}
      <g style={{ filter: `drop-shadow(0 0 5px ${col})` }}>{leds}</g>
    </Frame>
  );
}

/* ---------------------------------------------------------------- 2. Một máy khổng lồ và nhiều máy nhỏ */

const Tower = ({ x, y, w, h, slots, col, id, glow, dim = 1, seed }: { x: number; y: number; w: number; h: number; slots: number; col: string; id: string; glow?: boolean; dim?: number; seed: number }) => {
  const r = rng(seed);
  const gap = h / (slots + 1);
  return (
    <g opacity={dim}>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.09} fill="#0a0c12" />
      <rect x={x} y={y} width={w} height={h} rx={w * 0.09} fill={`url(#${id}t)`} stroke={LINE} strokeWidth="2" style={glow ? { filter: `drop-shadow(0 0 28px ${col}66)` } : undefined} />
      <rect x={x + w * 0.08} y={y + h * 0.035} width={w * 0.84} height={Math.max(4, h * 0.012)} rx="3" fill={col} opacity=".9" style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
      {Array.from({ length: slots }, (_, i) => {
        const cy = y + gap * (i + 1) + h * 0.02;
        const on = r() < 0.7;
        return (
          <g key={i}>
            <rect x={x + w * 0.1} y={cy - gap * 0.34} width={w * 0.8} height={gap * 0.68} rx={w * 0.03} fill="none" stroke={LINE_SOFT} strokeWidth="1.4" />
            <circle className={on ? 'k-led' : undefined} cx={x + w * 0.2} cy={cy} r={Math.max(2.4, w * 0.026)} fill={on ? col : LINE} opacity={on ? 0.95 : 0.35} style={on ? cv({ '--cd': `${(-r() * 3).toFixed(2)}s`, '--dur': `${(1.8 + r() * 1.8).toFixed(2)}s`, filter: `drop-shadow(0 0 6px ${col})` }) : undefined} />
            <line x1={x + w * 0.34} x2={x + w * 0.8} y1={cy} y2={cy} stroke={LINE_SOFT} strokeWidth={Math.max(2, w * 0.022)} strokeLinecap="round" strokeDasharray={`${w * 0.05} ${w * 0.05}`} />
          </g>
        );
      })}
    </g>
  );
};

/** Một máy to đứng cạnh nhiều máy nhỏ giống nhau (scale up so với scale out). */
export function SceneBigVsMany({ tone = 'accent', width = 1200, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const VW = 1200;
  const VH = 640;
  const ground = 560;
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".11" />
          <stop offset="1" stopColor="#fff" stopOpacity=".025" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".18" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={col} stopOpacity=".34" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="270" cy={ground - 10} rx="330" ry="70" fill={`url(#${id}h)`} />
      <ellipse cx="800" cy={ground - 10} rx="420" ry="70" fill={`url(#${id}h)`} opacity=".7" />
      <rect x="0" y={ground} width={VW} height="80" fill={`url(#${id}r)`} />
      <line x1="0" x2={VW} y1={ground} y2={ground} stroke={LINE} strokeWidth="1.6" />
      <Tower x={110} y={40} w={320} h={ground - 40} slots={11} col={col} id={id} glow seed={5} />
      {/* hàng sau */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Tower key={`b${i}`} x={582 + i * 112} y={ground - 232} w={76} h={214} slots={3} col={col} id={id} dim={0.45} seed={30 + i} />
      ))}
      {/* hàng trước */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Tower key={`f${i}`} x={520 + i * 112} y={ground - 264} w={92} h={264} slots={4} col={col} id={id} seed={60 + i} />
      ))}
    </Frame>
  );
}

/* ---------------------------------------------------------------- 3. Quầy bếp với phiếu order */

/** Giá treo phiếu order phía trên quầy bếp, đèn treo, chuông gọi món; phiếu đung đưa nhẹ. */
export function SceneKitchen({ tone = 'accent', width = 1200, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const warn = toneColor('warn');
  const VW = 1200;
  const VH = 640;
  const r = rng(3);
  const tickets = Array.from({ length: 10 }, (_, i) => ({ x: 150 + i * 92, h: 130 + Math.floor(r() * 90), rot: (r() - 0.5) * 4, lines: 3 + Math.floor(r() * 4), hot: i >= 8 }));
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}c`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".1" />
          <stop offset="1" stopColor="#fff" stopOpacity=".02" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".42" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}p`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset="1" stopColor="#fff" stopOpacity=".05" />
        </linearGradient>
      </defs>
      {/* đèn treo */}
      {[250, 600, 950].map((x, i) => (
        <g key={x}>
          <line x1={x} x2={x} y1="0" y2="64" stroke={LINE} strokeWidth="2" />
          <path d={`M${x - 52} 118 Q${x - 52} 66 ${x} 64 Q${x + 52} 66 ${x + 52} 118 Z`} fill={`url(#${id}p)`} stroke={LINE} strokeWidth="2" />
          <path className="k-breathe" d={`M${x - 52} 118 L${x - 190} 400 L${x + 190} 400 L${x + 52} 118 Z`} fill={`url(#${id}l)`} style={cv({ '--cd': `${-i * 1.1}s`, opacity: 0.5 })} />
          <ellipse cx={x} cy="118" rx="44" ry="7" fill={col} opacity=".9" style={{ filter: `drop-shadow(0 0 12px ${col})` }} />
        </g>
      ))}
      {/* thanh treo phiếu */}
      <line x1="90" x2="1110" y1="206" y2="206" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
      <line x1="90" x2="1110" y1="198" y2="198" stroke={LINE_SOFT} strokeWidth="1.4" />
      {tickets.map((t, i) => (
        <g key={i} transform={`translate(${t.x} 206)`}>
          <g className="k-sway" style={cv({ '--cd': `${-i * 0.45}s` })}>
            <g transform={`rotate(${t.rot.toFixed(2)})`}>
              <rect x="-6" y="-8" width="12" height="22" rx="3" fill={LINE} />
              <rect x="-38" y="6" width="76" height={t.h} rx="6" fill={`url(#${id}p)`} stroke={t.hot ? warn : LINE} strokeWidth={t.hot ? 2.4 : 1.8} style={t.hot ? { filter: `drop-shadow(0 0 14px ${warn}88)` } : undefined} />
              <rect x="-38" y="6" width="76" height="22" rx="6" fill={t.hot ? warn : col} opacity=".55" />
              {Array.from({ length: t.lines }, (_, j) => (
                <line key={j} x1="-26" x2={j % 2 ? 14 : 26} y1={46 + j * 20} y2={46 + j * 20} stroke={LINE} strokeWidth="3.4" strokeLinecap="round" />
              ))}
            </g>
          </g>
        </g>
      ))}
      {/* quầy */}
      <rect x="40" y="470" width="1120" height="26" rx="8" fill={`url(#${id}c)`} stroke={LINE} strokeWidth="2" />
      <rect x="64" y="496" width="1072" height="150" fill={`url(#${id}c)`} stroke={LINE_SOFT} strokeWidth="1.6" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={64 + (i + 1) * 134} x2={64 + (i + 1) * 134} y1="496" y2="646" stroke={LINE_SOFT} strokeWidth="1.2" />
      ))}
      {/* chuông gọi món */}
      <path d="M920 470 Q920 410 968 410 Q1016 410 1016 470 Z" fill={`url(#${id}p)`} stroke={LINE} strokeWidth="2.2" />
      <circle cx="968" cy="402" r="7" fill={LINE} />
      <line x1="910" x2="1026" y1="470" y2="470" stroke={col} strokeWidth="3" style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
      {/* đĩa */}
      {[300, 470, 640].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="466" rx="64" ry="9" fill={`url(#${id}p)`} stroke={LINE} strokeWidth="1.8" />
          <ellipse cx={x} cy="463" rx="40" ry="5" fill="none" stroke={LINE_SOFT} strokeWidth="1.4" />
        </g>
      ))}
    </Frame>
  );
}

/* ---------------------------------------------------------------- 4. Hàng người xếp hàng */

/** Hàng người xếp hàng thu nhỏ dần về phía quầy có ô cửa phát sáng; từng người nhấp nhô nhẹ. */
export function SceneQueue({ tone = 'accent', width = 1200, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const VW = 1200;
  const VH = 560;
  const n = 12;
  const people = Array.from({ length: n }, (_, i) => {
    const sc = 1 - i * 0.052;
    return { x: 120 + i * 78 + i * i * 1.4, y: 470 - i * 14, sc, i };
  });
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".3" />
          <stop offset="1" stopColor="#fff" stopOpacity=".09" />
        </linearGradient>
        <radialGradient id={`${id}w`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor={col} stopOpacity=".8" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={col} stopOpacity="0" />
          <stop offset="1" stopColor={col} stopOpacity=".28" />
        </linearGradient>
      </defs>
      <path d="M40 520 L1160 380 L1160 440 L40 560 Z" fill={`url(#${id}g)`} />
      <line x1="40" y1="520" x2="1160" y2="380" stroke={LINE_SOFT} strokeWidth="1.4" strokeDasharray="4 10" />
      {/* quầy cuối hàng */}
      <rect x="1000" y="190" width="170" height="240" rx="16" fill={`url(#${id}b)`} stroke={LINE} strokeWidth="2" />
      <ellipse cx="1085" cy="300" rx="120" ry="140" fill={`url(#${id}w)`} opacity=".7" />
      <rect x="1030" y="244" width="110" height="82" rx="10" fill={col} fillOpacity=".3" stroke={col} strokeWidth="2" style={{ filter: `drop-shadow(0 0 16px ${col})` }} />
      <line x1="1000" x2="1170" y1="350" y2="350" stroke={LINE} strokeWidth="3" />
      {/* cột chắn */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 70 + i * 160 + i * i * 4;
        const y = 530 - i * 24;
        const sc = 1 - i * 0.06;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <line x1="0" y1="0" x2="0" y2="-92" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
            <circle cx="0" cy="-98" r="8" fill={LINE} />
            <ellipse cx="0" cy="2" rx="22" ry="6" fill={LINE_SOFT} />
          </g>
        );
      })}
      {people.map((p) => (
        <g key={p.i} transform={`translate(${p.x} ${p.y}) scale(${p.sc})`}>
          <ellipse cx="0" cy="6" rx="46" ry="9" fill="#000" opacity=".28" />
          <g className="k-bob" style={cv({ '--cd': `${-p.i * 0.37}s` })}>
            <path d="M-36 0 C-36 -52 -24 -84 0 -84 C24 -84 36 -52 36 0 Z" fill={`url(#${id}b)`} stroke={p.i === 0 ? col : LINE} strokeWidth={p.i === 0 ? 2.8 : 2} style={p.i === 0 ? { filter: `drop-shadow(0 0 14px ${col})` } : undefined} />
            <circle cx="0" cy="-116" r="26" fill={`url(#${id}b)`} stroke={p.i === 0 ? col : LINE} strokeWidth={p.i === 0 ? 2.8 : 2} />
          </g>
        </g>
      ))}
    </Frame>
  );
}

/* ---------------------------------------------------------------- 5. Đồng hồ cát */

/** Đồng hồ cát lớn: cát accent chảy qua cổ hẹp, khung có vát, ánh sáng ở cổ. Khung dọc (760×820). */
export function SceneHourglass({ tone = 'accent', width = 520, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const VW = 760;
  const VH = 820;
  const closed = 'M215 86 C215 300 345 360 380 410 C345 460 215 520 215 730 L545 730 C545 520 415 460 380 410 C415 360 545 300 545 86 Z';
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".78" />
          <stop offset="1" stopColor={col} stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".03" />
          <stop offset="1" stopColor="#fff" stopOpacity=".1" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={col} stopOpacity=".5" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <path d={closed} />
        </clipPath>
      </defs>
      <ellipse cx="380" cy="410" rx="300" ry="300" fill={`url(#${id}h)`} opacity=".55" />
      <path d={closed} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        {/* cát trên (lõm ở giữa) */}
        <path d="M200 232 C280 262 340 270 380 300 C420 270 480 262 560 232 L560 440 L200 440 Z" fill={`url(#${id}s)`} />
        {/* cát dưới (đống) */}
        <path d="M200 740 L200 722 C290 722 342 640 380 566 C418 640 470 722 560 722 L560 740 Z" fill={`url(#${id}s)`} />
        <line x1="380" x2="380" y1="410" y2="566" stroke={col} strokeWidth="4" strokeLinecap="round" strokeDasharray="12 10" className="k-fall" style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
      </g>
      <path d={closed} fill="none" stroke={LINE} strokeWidth="3" />
      <path d="M232 120 C232 300 352 360 380 410" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
      <circle cx="380" cy="410" r="9" fill={col} style={{ filter: `drop-shadow(0 0 16px ${col})` }} />
      {/* khung */}
      <rect x="160" y="54" width="440" height="34" rx="14" fill="rgba(255,255,255,.10)" stroke={LINE} strokeWidth="2.4" />
      <rect x="160" y="730" width="440" height="34" rx="14" fill="rgba(255,255,255,.10)" stroke={LINE} strokeWidth="2.4" />
      {[190, 570].map((x) => (
        <line key={x} x1={x} x2={x} y1="88" y2="730" stroke={LINE_SOFT} strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" />
      ))}
    </Frame>
  );
}

/* ---------------------------------------------------------------- 6. Kệ tủ hồ sơ nhiều ngăn */

/** Tủ hồ sơ nhiều ngăn kéo; vài ngăn sáng lên lần lượt (các bản sao/shard), một ngăn kéo ra. */
export function SceneShelves({ tone = 'accent', width = 1000, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const VW = 1000;
  const VH = 700;
  const cols = 4;
  const rows = 5;
  const dw = 196;
  const dh = 104;
  const gx = 18;
  const gy = 16;
  const x0 = (VW - (cols * dw + (cols - 1) * gx)) / 2;
  const y0 = 56;
  const hot = new Set([1, 6, 9, 14, 17]);
  const open = 10;
  const cells: ReactNode[] = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols;
    const rr = Math.floor(i / cols);
    const isHot = hot.has(i);
    const dx = i === open ? 22 : 0;
    const dy = i === open ? 20 : 0;
    cells.push(
      <g key={i} transform={`translate(${x0 + c * (dw + gx) + dx} ${y0 + rr * (dh + gy) + dy})`}>
        {i === open ? <rect x="6" y="10" width={dw} height={dh} rx="12" fill="#000" opacity=".35" /> : null}
        <rect
          className={isHot ? 'k-breathe' : undefined}
          width={dw}
          height={dh}
          rx="12"
          fill={isHot ? col : `url(#${id}d)`}
          fillOpacity={isHot ? 0.16 : 1}
          stroke={isHot ? col : LINE}
          strokeWidth={isHot ? 2.6 : 1.8}
          style={isHot ? cv({ '--cd': `${-(i % 5) * 0.7}s`, filter: `drop-shadow(0 0 16px ${col}99)` }) : undefined}
        />
        <rect x={dw / 2 - 42} y="20" width="84" height="26" rx="6" fill="none" stroke={isHot ? col : LINE_SOFT} strokeWidth="1.6" />
        <line x1={dw / 2 - 26} x2={dw / 2 + 26} y1="33" y2="33" stroke={isHot ? col : LINE_SOFT} strokeWidth="3" strokeLinecap="round" />
        <line x1={dw / 2 - 34} x2={dw / 2 + 34} y1={dh - 28} y2={dh - 28} stroke={isHot ? col : LINE} strokeWidth="6" strokeLinecap="round" />
      </g>,
    );
  }
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}d`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".11" />
          <stop offset="1" stopColor="#fff" stopOpacity=".03" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor={col} stopOpacity=".26" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={VW / 2} cy="340" rx="470" ry="340" fill={`url(#${id}h)`} />
      <rect x={x0 - 26} y={y0 - 26} width={cols * dw + (cols - 1) * gx + 52} height={rows * dh + (rows - 1) * gy + 52} rx="26" fill="rgba(255,255,255,.035)" stroke={LINE} strokeWidth="2.4" />
      {cells}
      {[x0 + 20, x0 + cols * dw + (cols - 1) * gx - 20].map((x) => (
        <g key={x}>
          <line x1={x} x2={x} y1={y0 + rows * dh + (rows - 1) * gy + 26} y2={VH - 12} stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </Frame>
  );
}

/* ---------------------------------------------------------------- 7. Nút cổ chai (phễu) */

const bez = (t: number, p0: number, p1: number, p2: number, p3: number) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3;

/** Đường ống thu hẹp ở giữa; chấm chen chúc trước cổ hẹp rồi thưa ra phía sau. */
export function SceneFunnel({ tone = 'accent', width = 1200, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const hot = toneColor('bad');
  const live = useLive();
  const VW = 1200;
  const VH = 520;
  const top = 'M60 90 C380 90 470 210 600 210 C730 210 820 90 1140 90';
  const bot = 'M1140 430 C820 430 730 310 600 310 C470 310 380 430 60 430';
  const shape = `${top} L1140 430 ${bot.replace('M1140 430', '')} Z`;
  const lanes = [-110, -55, 0, 55, 110];
  const lanePath = (o: number) => `M60 ${260 + o} C380 ${260 + o} 470 ${260 + o * 0.22} 600 ${260 + o * 0.22} C730 ${260 + o * 0.22} 820 ${260 + o} 1140 ${260 + o}`;
  const dots: { lane: number; k: number }[] = [];
  lanes.forEach((_, li) => {
    for (let j = 0; j < 3; j++) dots.push({ lane: li, k: j });
  });
  const at = (o: number, t: number): [number, number] => {
    // t theo hai nửa cubic: [0,.5] nửa trái, [.5,1] nửa phải
    if (t <= 0.5) {
      const u = t / 0.5;
      return [bez(u, 60, 380, 470, 600), bez(u, 260 + o, 260 + o, 260 + o * 0.22, 260 + o * 0.22)];
    }
    const u = (t - 0.5) / 0.5;
    return [bez(u, 600, 730, 820, 1140), bez(u, 260 + o * 0.22, 260 + o * 0.22, 260 + o, 260 + o)];
  };
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}p`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={col} stopOpacity=".1" />
          <stop offset=".5" stopColor={hot} stopOpacity=".05" />
          <stop offset="1" stopColor={col} stopOpacity=".1" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={hot} stopOpacity=".5" />
          <stop offset="1" stopColor={hot} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={shape} fill={`url(#${id}p)`} />
      <ellipse cx="600" cy="260" rx="170" ry="120" fill={`url(#${id}h)`} />
      <path d={top} fill="none" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" />
      <path d={bot} fill="none" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="600" x2="600" y1="210" y2="310" stroke={hot} strokeWidth="3" strokeDasharray="4 8" style={{ filter: `drop-shadow(0 0 10px ${hot})` }} />
      {[210, 310].map((y) => (
        <circle key={y} cx="600" cy={y} r="8" fill="#07080B" stroke={hot} strokeWidth="3" style={{ filter: `drop-shadow(0 0 10px ${hot})` }} />
      ))}
      <g style={{ filter: `drop-shadow(0 0 7px ${col})` }}>
        {dots.map(({ lane, k }) => {
          const o = lanes[lane];
          const phase = (k + lane * 0.37) / 3;
          if (!live) {
            const [x, y] = at(o, (phase * 0.9 + 0.05) % 1);
            return <circle key={`${lane}-${k}`} cx={x} cy={y} r="9" fill={col} />;
          }
          return (
            <circle key={`${lane}-${k}`} r="9" fill={col}>
              <animateMotion dur="7s" repeatCount="indefinite" begin={`${(-phase * 7).toFixed(2)}s`} path={lanePath(o)} calcMode="linear" keyPoints="0;0.5;0.56;1" keyTimes="0;0.4;0.68;1" />
            </circle>
          );
        })}
      </g>
    </Frame>
  );
}

/* ---------------------------------------------------------------- 8. Điện thoại có thông báo khuyến mãi */

/** Điện thoại với thông báo khuyến mãi trượt vào và vòng sóng lan ra. Khung dọc (700×780). */
export function ScenePhone({ tone = 'accent', width = 500, style }: SceneProps) {
  const id = useUid();
  const col = toneColor(tone);
  const VW = 700;
  const VH = 780;
  return (
    <Frame vw={VW} vh={VH} width={width} style={style}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset="1" stopColor="#fff" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".2" />
          <stop offset="1" stopColor="#0b0d14" stopOpacity="1" />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="30%" r="55%">
          <stop offset="0" stopColor={col} stopOpacity=".4" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="350" cy="260" rx="340" ry="300" fill={`url(#${id}h)`} />
      {[0, 1, 2].map((i) => (
        <circle key={i} className="k-ripple" cx="350" cy="196" r="150" fill="none" stroke={col} strokeWidth="2.4" style={cv({ '--cd': `${-i * 1.3}s` })} />
      ))}
      <rect x="150" y="30" width="400" height="720" rx="64" fill={`url(#${id}b)`} stroke={LINE} strokeWidth="3" />
      <rect x="170" y="52" width="360" height="676" rx="46" fill={`url(#${id}s)`} stroke={LINE_SOFT} strokeWidth="1.6" />
      <rect x="302" y="68" width="96" height="26" rx="13" fill="#05060a" stroke={LINE_SOFT} strokeWidth="1.4" />
      <text x="350" y="170" textAnchor="middle" fill="#F2EFE9" fillOpacity=".85" style={{ font: "300 76px 'Newsreader', serif" }}>12:00</text>
      {/* thông báo chính */}
      <g className="k-in" style={cv({ '--d': '500ms', '--fy': '-40px' })}>
        <rect x="190" y="226" width="320" height="118" rx="24" fill="rgba(255,255,255,.1)" stroke={col} strokeWidth="2.2" style={{ filter: `drop-shadow(0 0 22px ${col}88)` }} />
        <rect x="210" y="248" width="56" height="56" rx="16" fill={col} fillOpacity=".25" stroke={col} strokeWidth="2" />
        <path d="M241 258 L226 282 H240 L236 298 L254 272 H240 Z" fill={col} />
        <line x1="284" x2="470" y1="262" y2="262" stroke="#F2EFE9" strokeOpacity=".85" strokeWidth="7" strokeLinecap="round" />
        <line x1="284" x2="436" y1="288" y2="288" stroke="#F2EFE9" strokeOpacity=".4" strokeWidth="6" strokeLinecap="round" />
        <line x1="284" x2="400" y1="312" y2="312" stroke="#F2EFE9" strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={0.5 - i * 0.14}>
          <rect x="190" y={372 + i * 100} width="320" height="84" rx="20" fill="rgba(255,255,255,.06)" stroke={LINE_SOFT} strokeWidth="1.6" />
          <rect x="208" y={390 + i * 100} width="44" height="44" rx="13" fill="none" stroke={LINE} strokeWidth="1.8" />
          <line x1="270" x2="440" y1={402 + i * 100} y2={402 + i * 100} stroke={LINE} strokeWidth="6" strokeLinecap="round" />
          <line x1="270" x2="400" y1={424 + i * 100} y2={424 + i * 100} stroke={LINE_SOFT} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </Frame>
  );
}

/** Danh sách cảnh để thử nhanh / chọn theo chủ đề. */
export const SCENES = { racks: SceneRacks, bigVsMany: SceneBigVsMany, kitchen: SceneKitchen, queue: SceneQueue, hourglass: SceneHourglass, shelves: SceneShelves, funnel: SceneFunnel, phone: ScenePhone } as const;
export type SceneName = keyof typeof SCENES;

/** Tỉ lệ rộng/cao của khung từng cảnh. */
export const SCENE_ASPECT: Record<SceneName, number> = {
  racks: 1200 / 700,
  bigVsMany: 1200 / 640,
  kitchen: 1200 / 640,
  queue: 1200 / 560,
  hourglass: 760 / 820,
  shelves: 1000 / 700,
  funnel: 1200 / 520,
  phone: 700 / 780,
};

/**
 * Cảnh tự vừa hộp `<Fit>` (bề rộng = min(rộng, cao × tỉ lệ), tối đa `maxW`). Ngoài `<Fit>` dùng bề rộng mặc định của cảnh.
 * Ví dụ: `<Page fill …><FitScene name="kitchen" /></Page>`.
 */
export function FitScene({ name, tone, maxW = 1680 }: { name: SceneName; tone?: Tone; maxW?: number }) {
  const box = useFitBox();
  const C = SCENES[name];
  const width = box && box.w && box.h ? Math.floor(Math.min(box.w, maxW, box.h * SCENE_ASPECT[name])) : undefined;
  return <C tone={tone} {...(width ? { width } : {})} />;
}
