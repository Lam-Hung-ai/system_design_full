/**
 * Kit slide dùng chung — "Quiet technical editorial".
 * Tokens + CSS tiêm một lần (create-or-update, xem slide-authoring/references/webfonts.md).
 *
 * Kỹ thuật hạt nhiễu SVG (feTurbulence) và xung chạy dọc đường (stroke-dashoffset) học từ
 * taste-skill (https://github.com/leonxlnx/taste-skill, MIT License, Copyright (c) 2026 Leonxlnx).
 */

export const K = {
  bg: '#07080B',
  text: '#F2EFE9',
  soft: '#C9C7C4',
  muted: '#9A9CA6',
  /** chữ phụ thông tin (≥ 4.5:1 trên nền); chỉ chữ trang trí mới dùng `ghost` */
  faint: '#80838F',
  ghost: '#4A4D59',
  line: 'rgba(255,255,255,.10)',
  accent: '#8FA8FF',
  ok: '#7FE3B5',
  warn: '#FFC670',
  bad: '#FF7A7A',
} as const;

export type Tone = 'accent' | 'ok' | 'warn' | 'bad' | 'dim' | 'plain';

export const toneColor = (t: Tone = 'plain'): string =>
  ({ accent: K.accent, ok: K.ok, warn: K.warn, bad: K.bad, dim: K.faint, plain: K.text })[t];

export const FONT = {
  display: "'Newsreader', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif",
  body: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
} as const;

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500' +
  '&family=Be+Vietnam+Pro:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap';

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .32 0 0 0 -.11'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export const KIT_CSS = `
.k-stage{position:relative;width:100%;height:100%;overflow:hidden;background:${K.bg};color:${K.text};
  --k-bg:${K.bg};--k-text:${K.text};--k-soft:${K.soft};--k-muted:${K.muted};--k-faint:${K.faint};--k-ghost:${K.ghost};--k-line:${K.line};
  --k-accent:${K.accent};--k-ok:${K.ok};--k-warn:${K.warn};--k-bad:${K.bad};
  --k-display:${FONT.display};--k-body:${FONT.body};--k-mono:${FONT.mono};
  --k-ease:cubic-bezier(.2,.7,.2,1);
  font-family:var(--k-body);font-weight:400;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
  font-variant-numeric:lining-nums;font-feature-settings:'kern','liga','calt';hyphens:manual;
  --g1x:14%;--g1y:6%;--g2x:94%;--g2y:104%}
.k-stage[data-glow="tr"]{--g1x:88%;--g1y:4%;--g2x:6%;--g2y:106%}
.k-stage[data-glow="bl"]{--g1x:10%;--g1y:100%;--g2x:96%;--g2y:0%}
.k-stage[data-glow="br"]{--g1x:92%;--g1y:98%;--g2x:4%;--g2y:-4%}
.k-stage[data-glow="c"]{--g1x:50%;--g1y:44%;--g2x:50%;--g2y:112%}
.k-stage *,.k-stage *::before,.k-stage *::after{box-sizing:border-box}
.k-layer{position:absolute;inset:0}

/* ---------- nền: quầng sáng + lưới chấm + vignette + hạt ---------- */
@property --dx{syntax:'<length>';inherits:true;initial-value:0px}
@property --dy{syntax:'<length>';inherits:true;initial-value:0px}
.k-bg{position:absolute;inset:0;pointer-events:none;
  background:
    radial-gradient(1250px 860px at calc(var(--g1x) + var(--dx)) calc(var(--g1y) + var(--dy)),rgba(143,168,255,.15),transparent 62%),
    radial-gradient(1150px 920px at calc(var(--g2x) - var(--dx)) calc(var(--g2y) - var(--dy)),rgba(104,66,178,.14),transparent 62%),
    ${K.bg}}
.k-bg::before{content:"";position:absolute;inset:0;
  background-image:radial-gradient(circle,rgba(255,255,255,.17) 1px,transparent 1.5px);background-size:44px 44px;background-position:center;
  -webkit-mask-image:radial-gradient(ellipse 70% 70% at 50% 50%,#000 20%,transparent 100%);mask-image:radial-gradient(ellipse 70% 70% at 50% 50%,#000 20%,transparent 100%);opacity:.55}
.k-bg::after{content:"";position:absolute;inset:0;
  background:radial-gradient(ellipse 120% 100% at 50% 45%,transparent 55%,rgba(0,0,0,.55) 100%),${NOISE};opacity:1}

/* ---------- vùng lấp khoảng trống (Fit) ---------- */
.k-fit{position:relative;flex:1 1 0;min-height:0;min-width:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}

/* ---------- khung trang ---------- */
.k-page{position:absolute;inset:0;padding:88px 120px 0;display:flex;flex-direction:column}
.k-eyebrow{display:flex;align-items:center;gap:18px;font:500 26px/1 var(--k-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--k-accent)}
.k-eyebrow::before{content:"";width:44px;height:1px;background:currentColor;opacity:.75}
.k-title{margin:28px 0 0;max-width:1580px;font-family:var(--k-display);font-weight:360;font-size:92px;line-height:1.14;letter-spacing:-.02em;text-wrap:balance}
.k-title[data-size="sm"]{font-size:80px}
.k-em{font-style:italic;color:var(--k-accent);font-weight:340;white-space:nowrap}
.k-body{position:relative;flex:1;min-height:0;margin-top:36px;padding-bottom:132px;display:flex;flex-direction:column;justify-content:center}
.k-body[data-align="top"]{justify-content:flex-start;margin-top:56px}
.k-bleed{position:absolute;inset:0}
.k-foot{position:absolute;left:120px;right:120px;bottom:50px;display:flex;justify-content:space-between;font:500 22px/1 var(--k-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--k-faint);font-variant-numeric:tabular-nums}
.k-foot-code{color:var(--k-soft)}.k-foot-sep{margin:0 .7em;opacity:.55}
.k-prog{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.06)}
.k-prog>i{display:block;height:100%;background:var(--k-accent);opacity:.85;width:var(--p,0%)}

/* ---------- chữ ---------- */
.k-lede{font-size:44px;line-height:1.4;font-weight:300;color:var(--k-soft);max-width:1280px;text-wrap:pretty}
.k-text{font-size:38px;line-height:1.5;font-weight:400;color:var(--k-soft);text-wrap:pretty}
.k-text b,.k-lede b{color:var(--k-text);font-weight:500}
.k-label{font:500 26px/1.2 var(--k-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--k-muted)}
.k-num{font-family:var(--k-mono);font-variant-numeric:tabular-nums lining-nums;letter-spacing:-.01em}
.k-serif{font-family:var(--k-display);font-weight:360;letter-spacing:-.02em}

/* ---------- hộp kính, chip, số lớn ---------- */
.k-glass{position:relative;border-radius:28px;padding:40px 48px;
  background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  box-shadow:0 36px 70px -44px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.07)}
.k-glass::before{content:"";position:absolute;left:36px;right:36px;top:-1px;height:1px;background:linear-gradient(90deg,transparent,var(--tc,rgba(255,255,255,.28)),transparent)}
.k-chip{white-space:nowrap;display:inline-flex;align-items:center;gap:12px;padding:12px 22px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);font:500 24px/1 var(--k-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--k-soft)}
.k-chip[data-raw="1"]{text-transform:none;letter-spacing:.02em;font-size:26px}
.k-chip>i{width:10px;height:10px;border-radius:50%;background:var(--tc,var(--k-accent));box-shadow:0 0 12px var(--tc,var(--k-accent))}
.k-stat{display:flex;flex-direction:column;gap:14px}
.k-stat-v{font-family:var(--k-display);font-weight:300;font-size:176px;line-height:1;letter-spacing:-.035em;font-variant-numeric:lining-nums tabular-nums;color:var(--tc,var(--k-text))}
.k-stat-u{font:500 36px/1 var(--k-mono);letter-spacing:.04em;color:var(--k-muted);margin-left:14px}
.k-stat-l{font-size:36px;line-height:1.3;color:var(--k-muted);font-weight:300;text-wrap:balance}

/* ---------- ảnh: duotone theo tone (light|mid|deep), chữ được bảo vệ bằng gradient phía vùng chữ ---------- */
.k-photo{position:absolute;inset:0;overflow:hidden;background:#0c0e14;--ph-b:1;--ph-c:1.08;--ph-t:.6;--ph-s:1}
.k-photo[data-tone="light"]{--ph-b:1.4;--ph-c:1.02;--ph-t:.26;--ph-s:.7}
.k-photo[data-tone="deep"]{--ph-b:.62;--ph-c:1.12;--ph-t:1;--ph-s:1.2}
.k-photo img{position:absolute;inset:-2%;width:104%;height:104%;max-width:none;object-fit:cover;filter:grayscale(1) contrast(var(--ph-c)) brightness(var(--ph-b))}
.k-photo-tint{position:absolute;inset:0;background:linear-gradient(135deg,rgba(143,168,255,.62),rgba(58,34,120,.78));mix-blend-mode:multiply;opacity:var(--ph-t)}
.k-photo-shade{position:absolute;inset:0;--s:var(--ph-s)}
.k-photo-shade[data-side="left"]{background:linear-gradient(90deg,rgba(7,8,11,calc(.84*var(--s))) 0%,rgba(7,8,11,calc(.5*var(--s))) 30%,rgba(7,8,11,0) 62%),linear-gradient(0deg,rgba(7,8,11,calc(.62*var(--s))) 0%,transparent 34%)}
.k-photo-shade[data-side="right"]{background:linear-gradient(270deg,rgba(7,8,11,calc(.84*var(--s))) 0%,rgba(7,8,11,calc(.5*var(--s))) 30%,rgba(7,8,11,0) 62%),linear-gradient(0deg,rgba(7,8,11,calc(.62*var(--s))) 0%,transparent 34%)}
.k-photo-shade[data-side="bottom"]{background:linear-gradient(0deg,rgba(7,8,11,calc(.9*var(--s))) 0%,rgba(7,8,11,calc(.5*var(--s))) 30%,rgba(7,8,11,0) 58%)}
.k-photo-shade[data-side="all"]{background:linear-gradient(90deg,rgba(7,8,11,calc(.84*var(--s))) 0%,rgba(7,8,11,calc(.5*var(--s))) 46%,rgba(7,8,11,calc(.12*var(--s))) 100%),linear-gradient(0deg,rgba(7,8,11,calc(.92*var(--s))) 0%,transparent 42%)}
.k-photo-edge{position:absolute;inset:0;background:radial-gradient(ellipse 120% 105% at 50% 48%,transparent 62%,rgba(7,8,11,.45) 100%)}
.k-photo-mesh{position:absolute;inset:0;background:radial-gradient(900px 700px at 78% 30%,rgba(143,168,255,.34),transparent 62%),radial-gradient(900px 800px at 20% 100%,rgba(104,66,178,.38),transparent 62%),linear-gradient(135deg,#10131d,#07080b)}

/* ---------- bìa ---------- */
.k-cover{position:absolute;inset:0;padding:96px 120px 100px;display:flex;flex-direction:column;justify-content:space-between}
.k-cover-top{display:flex;justify-content:space-between;align-items:center;font:500 24px/1 var(--k-mono);letter-spacing:.18em;text-transform:uppercase;color:var(--k-soft)}
.k-cover-h{font-family:var(--k-display);font-weight:300;font-size:176px;line-height:1.02;letter-spacing:-.035em;margin:0;max-width:1500px;text-wrap:balance}
.k-cover-q{margin-top:44px;padding-left:34px;border-left:2px solid var(--k-accent);font-size:44px;line-height:1.38;font-weight:300;color:var(--k-soft);max-width:1180px;text-wrap:pretty}

/* ---------- sơ đồ ---------- */
.k-dg{position:relative;margin:0 auto}
.k-dg-svg{position:absolute;inset:0;overflow:visible;pointer-events:none}
.k-edge{fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.5}
.k-edge[data-dash="1"]{stroke-dasharray:3 9}
.k-ah{fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;opacity:.8}
.k-comet{fill:none;stroke-width:5;stroke-linecap:round;stroke-dasharray:11 89;stroke-dashoffset:-44;filter:drop-shadow(0 0 7px currentColor)}
.k-elabel{font:500 24px/1 var(--k-mono);letter-spacing:.06em;fill:var(--k-soft);paint-order:stroke;stroke:rgba(7,8,11,.94);stroke-width:14px;stroke-linejoin:round}
.k-node{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;border-radius:26px;
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.12);
  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 30px 60px -36px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.08);color:var(--k-text)}
.k-node[data-tone]{border-color:color-mix(in oklab,var(--tc) 55%,transparent);box-shadow:0 30px 60px -36px rgba(0,0,0,.95),0 0 46px -14px var(--tc),inset 0 1px 0 rgba(255,255,255,.08)}
.k-node-l{font-size:32px;line-height:1.15;font-weight:500;letter-spacing:-.005em;max-width:calc(100% - 24px);text-wrap:balance}
.k-node-s{font:500 22px/1.2 var(--k-mono);letter-spacing:.06em;color:var(--k-muted);max-width:calc(100% - 28px);overflow-wrap:anywhere;text-wrap:balance}
.k-node[data-size="lg"] .k-node-l{font-size:38px}
.k-node[data-size="sm"] .k-node-l{font-size:28px}

/* ---------- đồ thị ---------- */
.k-ax{font:500 24px/1 var(--k-mono);fill:var(--k-muted)}
.k-grid{stroke:rgba(255,255,255,.08);stroke-width:1}
.k-line{fill:none;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.k-bars{position:relative}
.k-bar-row{position:relative;display:flex;align-items:center}
.k-bar-l{font-size:34px;line-height:1.2;color:var(--k-soft);font-weight:400}
.k-bar-l[data-nowrap="1"]{white-space:nowrap}
.k-bars-g{display:grid;position:relative}
.k-bars-g .k-bar-row{display:contents}
.k-bars-g .k-bar-l{align-self:center}
.k-bars-g .k-bar-t{align-self:center}
.k-bar-t{position:relative;flex:1;height:30px;border-radius:999px;background:rgba(255,255,255,.06)}
.k-bar-f{position:absolute;left:0;top:0;bottom:0;border-radius:999px;transform-origin:left center;background:linear-gradient(90deg,color-mix(in oklab,var(--tc) 30%,transparent),var(--tc));box-shadow:0 0 28px -6px var(--tc)}
.k-bar-v{position:absolute;top:0;bottom:0;display:flex;align-items:center;font:500 34px/1 var(--k-mono);color:var(--k-text);white-space:nowrap;font-variant-numeric:tabular-nums}
.k-bar-v[data-in="1"]{color:#07080B;font-weight:600;text-shadow:0 0 5px var(--tc),0 0 10px var(--tc)}
.k-bar-v[data-in="0"]{text-shadow:0 0 4px #07080B,0 0 9px #07080B,0 0 16px #07080B}
.k-mark{position:absolute;top:-6px;bottom:-6px;width:0;border-left:2px dashed var(--tc)}
.k-mark>span{position:absolute;top:-44px;left:0;transform:translateX(-50%);font:500 24px/1 var(--k-mono);letter-spacing:.06em;color:var(--tc);white-space:nowrap}

/* ---------- hàng đợi ---------- */
.k-q{position:relative;margin:0 auto}
.k-dot{position:absolute;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--tc);box-shadow:0 0 16px var(--tc);transform:translateX(var(--p,0px))}
.k-slot{border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03)}
.k-slot[data-on="1"]{background:color-mix(in oklab,var(--tc) 70%,transparent);border-color:var(--tc);box-shadow:0 0 18px -4px var(--tc)}

/* ---------- so sánh, bảng ---------- */
.k-cmp{display:grid;grid-template-columns:1fr 76px 1fr;gap:0 28px;align-items:stretch}
.k-cmp-sep{position:relative}
.k-cmp-sep>span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:#0d0f16;border:1px solid rgba(255,255,255,.16)}
.k-cmp-h{display:flex;align-items:center;gap:16px;font:500 28px/1.3 var(--k-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--tc)}
.k-cmp-h>i{width:12px;height:12px;border-radius:50%;background:var(--tc);box-shadow:0 0 14px var(--tc)}
.k-tbl{width:100%;border-collapse:collapse;font-size:var(--tbl-fs,36px);line-height:1.3}
.k-tbl th{text-align:left;padding:0 26px 20px;font:500 var(--tbl-th,24px)/1 var(--k-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--k-muted);border-bottom:1px solid rgba(255,255,255,.18)}
.k-tbl td{padding:var(--tbl-py,24px) 26px;border-bottom:1px solid var(--k-line);color:var(--k-soft);vertical-align:middle;font-variant-numeric:tabular-nums lining-nums}
.k-tbl[data-balance="1"] td{text-wrap:balance}
.k-tbl td:first-child{color:var(--k-text);font-weight:500}
.k-tbl tr[data-hi="1"] td{background:linear-gradient(90deg,rgba(143,168,255,.10),rgba(143,168,255,.02));color:var(--k-text)}
.k-tbl tr[data-hi="1"] td:first-child{box-shadow:inset 3px 0 0 var(--k-accent)}

/* ---------- ghi công ---------- */
.k-credits{margin-top:40px;font:400 22px/1.55 var(--k-mono);color:var(--k-faint);max-width:1500px}
.k-credits b{font-weight:500;color:var(--k-muted);margin-right:.8em;letter-spacing:.12em;text-transform:uppercase}

/* ---------- checkpoint ---------- */
.k-ask{font-family:var(--k-display);font-weight:340;font-size:var(--ask-fs,74px);line-height:1.2;letter-spacing:-.015em;max-width:1500px;text-wrap:pretty}
.k-ans{margin-top:var(--ans-mt,56px);max-width:1500px;padding:36px 44px;border-radius:28px;background:linear-gradient(180deg,rgba(127,227,181,.09),rgba(127,227,181,.02));border:1px solid rgba(127,227,181,.28);box-shadow:0 0 60px -30px var(--k-ok)}
.k-ans-h{font:500 26px/1 var(--k-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--k-ok);margin-bottom:18px;display:flex;align-items:center;gap:14px}
.k-ans-h::before{content:"";width:44px;height:1px;background:currentColor}

/* ---------- chuyển động: chỉ khi trang đang được xem ---------- */
@keyframes k-drift{from{--dx:-70px;--dy:-24px}to{--dx:70px;--dy:34px}}
@keyframes k-in{from{opacity:0;transform:translate3d(var(--fx,0px),var(--fy,26px),0)}}
@keyframes k-comet{from{stroke-dashoffset:11}to{stroke-dashoffset:-89}}
@keyframes k-grow{from{transform:scaleX(0)}}
@keyframes k-draw{from{stroke-dashoffset:1}}
@keyframes k-arc{from{stroke-dasharray:0 100}}
@keyframes k-pop{from{opacity:0;transform:scale(.7)}}
@keyframes k-flow{from{transform:translateX(0);opacity:0}8%{opacity:1}92%{opacity:1}to{transform:translateX(var(--len,400px));opacity:0}}
@keyframes k-breathe{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.07)}}
@keyframes k-blink{0%,100%{opacity:.2}45%,55%{opacity:1}}
@keyframes k-sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
@keyframes k-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes k-ripple{from{opacity:.55;transform:scale(.55)}to{opacity:0;transform:scale(1.7)}}
@keyframes k-fallflow{to{stroke-dashoffset:-44}}
@keyframes k-kb{from{transform:scale(1.045)}to{transform:scale(1)}}
.k-stage[data-live="1"] .k-bg{animation:k-drift 52s ease-in-out infinite alternate}
.k-live .k-in{animation:k-in .72s var(--k-ease) var(--d,0ms) backwards}
.k-live .k-comet{animation:k-comet var(--dur,3.2s) linear var(--cd,0s) infinite}
.k-live .k-bar-f{animation:k-grow 1s var(--k-ease) var(--d,0ms) backwards}
.k-live .k-draw{stroke-dasharray:1;animation:k-draw 1.5s cubic-bezier(.3,.6,.2,1) var(--d,0ms) backwards}
.k-live .k-arcv{animation:k-arc 1.3s var(--k-ease) var(--d,300ms) backwards}
.k-live .k-popin{animation:k-pop .5s var(--k-ease) var(--d,0ms) backwards}
.k-live .k-dot{animation:k-flow var(--dur,3s) linear var(--cd,0s) infinite}
.k-live .k-breathe{animation:k-breathe 3.2s ease-in-out var(--cd,0s) infinite}
.k-live .k-photo img{animation:k-kb 14s ease-out backwards}
.k-live .k-led{animation:k-blink var(--dur,2.4s) ease-in-out var(--cd,0s) infinite}
.k-live .k-sway{animation:k-sway 4.2s ease-in-out var(--cd,0s) infinite}
.k-live .k-bob{animation:k-bob 3.4s ease-in-out var(--cd,0s) infinite}
.k-live .k-ripple{animation:k-ripple 4s ease-out var(--cd,0s) infinite}
.k-live .k-fall{animation:k-fallflow 1.1s linear infinite}
.k-sway{transform-box:fill-box;transform-origin:50% 0}
.k-ripple,.k-breathe{transform-box:fill-box;transform-origin:center}
.k-draw{stroke-dasharray:1}
.k-popin{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){.k-live *,.k-stage .k-bg{animation:none!important}}
`;

const STYLE_ID = 'osd-kit-style';
const FONT_ID = 'osd-kit-fonts';

// create-or-update (HMR re-runs the module; never "create if missing").
if (typeof document !== 'undefined') {
  let link = document.getElementById(FONT_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== FONT_HREF) link.href = FONT_HREF;

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== KIT_CSS) style.textContent = KIT_CSS;
}
