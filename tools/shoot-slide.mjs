#!/usr/bin/env node
// Chụp các trang của một deck open-slide để xem bằng mắt (bố cục, chữ tràn, hình).
//
// Dùng:   node tools/shoot-slide.mjs <slideId> [từ-trang] [đến-trang] [--at=0,400,1200,2500]
//         --at: kiểm tra CHUYỂN ĐỘNG — mở trang ở chế độ đang xem (route /embed) và chụp tại các mốc ms sau khi vào trang
//               (mNN-tXXXX.png); in số vòng lặp vô hạn của mỗi trang (hướng dẫn: ≤ 2 loại).
// Kết quả: $SHOOT_OUT/<slideId>/pNN.png và sheet-K.png (lưới 2x3, mỗi sheet 6 trang). Mặc định SHOOT_OUT=/tmp/slide-shots
// Cần:    dev server đang chạy (cd slide && pnpm dev; đổi địa chỉ bằng OSD_URL), Chromium của Playwright trong ~/.cache/ms-playwright
//         và gói playwright-core, vd:  npm i --prefix /tmp/shoot playwright-core  &&  NODE_PATH=/tmp/shoot/node_modules node tools/shoot-slide.mjs <id>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const [id, fromArg, toArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const atFlag = flags.find((f) => f.startsWith('--at='));
const AT = atFlag ? atFlag.slice(5).split(',').map(Number) : null;
const base = process.env.OSD_URL || 'http://localhost:5173';
const exe = fs.readdirSync(path.join(process.env.HOME, '.cache/ms-playwright')).filter(d => d.startsWith('chromium-')).sort().pop();
const executablePath = path.join(process.env.HOME, '.cache/ms-playwright', exe, 'chrome-linux64/chrome');
if (!id) { console.error('Thiếu <slideId>'); process.exit(2); }
const out = path.join(process.env.SHOOT_OUT || '/tmp/slide-shots', id);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/script tag/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
const from = Number(fromArg || 1), to = Number(toArg || 200);
const shots = [];
if (AT) {
  for (let p = from; p <= to; p++) {
    await page.goto(`${base}/s/${id}/embed?p=${p}`, { waitUntil: 'domcontentloaded' });
    try { await page.waitForSelector('.k-live', { timeout: 8000 }); } catch { console.log(`p${p}: không có .k-live (trang không dùng kit hoặc không active)`); }
    const t0 = Date.now();
    for (const ms of AT) {
      const wait = t0 + ms - Date.now();
      if (wait > 0) await page.waitForTimeout(wait);
      const f = path.join(out, `m${String(p).padStart(2, '0')}-t${String(ms).padStart(4, '0')}.png`);
      await page.screenshot({ path: f });
      shots.push(f);
    }
    const info = await page.evaluate(() => {
      const inf = document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations === Infinity);
      const names = [...new Set(inf.map((a) => a.animationName || a.constructor.name))];
      const fin = document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity && a.playState === 'running').length;
      return { loops: inf.length, kinds: names, runningFinite: fin };
    });
    console.log(`p${p}: vòng lặp vô hạn=${info.loops} loại=[${info.kinds.join(', ')}] còn đang chạy (hữu hạn)=${info.runningFinite}`);
  }
} else
for (let p = from; p <= to; p++) {
  await page.goto(`${base}/s/${id}/preview?p=${p}`);
  try { await page.waitForSelector('[data-osd-preview="ready"], [data-osd-preview="error"]', { timeout: 15000 }); } catch { console.log(`p${p}: không sẵn sàng`); break; }
  const state = await page.getAttribute('[data-osd-preview]', 'data-osd-preview');
  if (state === 'error') {
    const msg = await page.evaluate(() => { const e = document.querySelector('[data-osd-preview-error]'); return e ? (e.textContent || e.getAttribute('data-osd-preview-error')) : ''; });
    console.log(p > from ? `p${p}: hết trang (${(msg||'').trim().slice(0,120)})` : `p${p}: LỖI ${(msg||'').trim().slice(0,200)}`); break;
  }
  const f = path.join(out, `p${String(p).padStart(2, '0')}.png`);
  await page.screenshot({ path: f });
  shots.push(f);
}
// contact sheets
const per = 6;
for (let i = 0; i < shots.length; i += per) {
  const chunk = shots.slice(i, i + per);
  const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(2,900px);gap:12px;padding:12px;width:1836px">` +
    chunk.map(f => `<div style="color:#fff;font:20px monospace">${path.basename(f)}<img src="file://${f}" style="width:900px;display:block;border:1px solid #555"></div>`).join('') + `</body>`;
  const h = path.join(out, `sheet-${i / per + 1}.html`); fs.writeFileSync(h, html);
  const sp = await browser.newPage({ viewport: { width: 1860, height: 600 } });
  await sp.goto('file://' + h); await sp.waitForTimeout(400);
  await sp.screenshot({ path: path.join(out, `sheet-${i / per + 1}.png`), fullPage: true }); await sp.close();
}
console.log(`${shots.length} trang → ${out}`);
if (errs.length) console.log('LỖI:\n' + [...new Set(errs)].join('\n'));
await browser.close();
