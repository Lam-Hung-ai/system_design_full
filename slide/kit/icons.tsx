import type { ReactNode } from 'react';
import { type Tone, toneColor } from './style';

/** Bộ icon đường nét thống nhất (lưới 24, nét 1.75, đầu tròn). Tự vẽ, không phải logo thương hiệu. */
const P: Record<string, ReactNode> = {
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.8 20c0-3.7 3.2-6.1 7.2-6.1s7.2 2.4 7.2 6.1" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M2.8 19.5c0-3.3 2.8-5.4 6.2-5.4s6.2 2.1 6.2 5.4" />
      <path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.6 14.4c2.2.6 3.8 2.3 3.8 5.1" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2.6" />
      <path d="M10.8 18.6h2.4" />
    </>
  ),
  server: (
    <>
      <rect x="3.5" y="4" width="17" height="6.6" rx="2.2" />
      <rect x="3.5" y="13.4" width="17" height="6.6" rx="2.2" />
      <path d="M7.4 7.3h.01M7.4 16.7h.01M11 7.3h5.6M11 16.7h5.6" />
    </>
  ),
  rack: (
    <>
      <rect x="4.5" y="2.8" width="15" height="18.4" rx="2.2" />
      <path d="M4.5 9h15M4.5 15h15M8 5.9h.01M8 12h.01M8 18.1h.01M12 5.9h4.5M12 12h4.5M12 18.1h4.5" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7.6" ry="3" />
      <path d="M4.4 6v12c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3V6M4.4 12c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3" />
    </>
  ),
  queue: (
    <>
      <rect x="2.6" y="7.5" width="4.6" height="9" rx="1.3" />
      <rect x="9.7" y="7.5" width="4.6" height="9" rx="1.3" />
      <rect x="16.8" y="7.5" width="4.6" height="9" rx="1.3" opacity=".45" />
    </>
  ),
  balancer: (
    <>
      <circle cx="5" cy="12" r="2.2" />
      <path d="M7.2 12h2.3c3 0 3-6 6.5-6M9.5 12H16M9.5 12c3 0 3 6 6.5 6" />
      <circle cx="18.6" cy="6" r="1.6" />
      <circle cx="18.6" cy="12" r="1.6" />
      <circle cx="18.6" cy="18" r="1.6" />
    </>
  ),
  cloud: <path d="M7 18.2a4.6 4.6 0 0 1-.7-9.1A6 6 0 0 1 17.8 9.6a4.3 4.3 0 0 1-.6 8.6H7z" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.4" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.8v2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.2l3.2 2" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4.3l2.6 1.6M9.5 2.8h5M12 2.8v3.2" />
    </>
  ),
  bolt: <path d="M13.2 2.6 5.2 13.4h6l-1 8 8-10.8h-6l1-8z" />,
  chart: (
    <>
      <path d="M3.5 3.5v17h17" />
      <path d="M8 16v-4.5M12.5 16V8M17 16v-7" />
    </>
  ),
  gauge: (
    <>
      <path d="M4 17a8.5 8.5 0 1 1 16 0" />
      <path d="m12 14 4-5" />
      <circle cx="12" cy="14.4" r="1.2" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="3.6" />
      <path d="M10.6 12.4 20 3M16.4 6.6l2.6 2.6M13.8 9.2l2 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.6 6v5.6c0 4.6 3 8.2 7.4 9.4 4.4-1.2 7.4-4.8 7.4-9.4V6L12 3z" />
      <path d="m9 12 2.2 2.2L15.6 10" />
    </>
  ),
  cache: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12.8 5.8 8.2 12.6h3.7l-.7 5.6 4.6-6.8h-3.7l.7-5.6z" />
    </>
  ),
  chip: (
    <>
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="2.2" />
      <rect x="9.4" y="9.4" width="5.2" height="5.2" rx="1" />
      <path d="M9.5 3v3.2M14.5 3v3.2M9.5 17.8V21M14.5 17.8V21M3 9.5h3.2M3 14.5h3.2M17.8 9.5H21M17.8 14.5H21" />
    </>
  ),
  worker: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 14.6a1.6 1.6 0 0 0 .3 1.7l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.7-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.7.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.7 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.7.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.7-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.7v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" />
    </>
  ),
  file: (
    <>
      <path d="M6.5 3h7.6l4.4 4.4V21h-12z" />
      <path d="M14 3v4.6h4.5M9.5 13h5.5M9.5 16.5h5.5" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2.4" />
      <path d="M15.5 8.5V5.9a2.4 2.4 0 0 0-2.4-2.4H5.9a2.4 2.4 0 0 0-2.4 2.4v7.2a2.4 2.4 0 0 0 2.4 2.4h2.6" />
    </>
  ),
  split: (
    <>
      <path d="M12 3.5v5.2M12 8.7 5.6 14v6.5M12 8.7l6.4 5.3v6.5" />
      <circle cx="12" cy="3.5" r="1.2" />
    </>
  ),
  layers: <path d="m12 3 9 5-9 5-9-5 9-5zM3 12.6l9 5 9-5M3 16.6l9 5 9-5" />,
  expand: <path d="M14 3.8h6.2V10M10 20.2H3.8V14M20 4 13.4 10.6M4 20l6.6-6.6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m5 12.6 4.6 4.6L19 7.4" />,
  cross: <path d="m6 6 12 12M18 6 6 18" />,
  alert: (
    <>
      <path d="M12 3.6 2.9 19.6h18.2L12 3.6z" />
      <path d="M12 10v4.6M12 17.4h.01" />
    </>
  ),
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9S14.6 18.4 12 21c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" />
    </>
  ),
};

export type IconName = keyof typeof P;
export const ICON_NAMES = Object.keys(P) as IconName[];

export function Icon({
  name,
  size = 44,
  tone = 'plain',
  stroke = 1.75,
  glow = false,
}: {
  name: IconName;
  size?: number;
  tone?: Tone;
  stroke?: number;
  glow?: boolean;
}) {
  const c = toneColor(tone);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={c}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ flexShrink: 0, filter: glow ? `drop-shadow(0 0 8px ${c})` : undefined }}
    >
      {P[name]}
    </svg>
  );
}
