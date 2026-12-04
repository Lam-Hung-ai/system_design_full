#!/usr/bin/env node
// Chụp các trang của một deck open-slide để xem bằng mắt (bố cục, chữ tràn, hình).
//
// Dùng:   node tools/shoot-slide.mjs <slideId> [từ-trang] [đến-trang] [--at=0,400,1200,2500]
//         hoặc   node tools/shoot-slide.mjs <slideId> 8,11,12 [--at=…]   (danh sách trang)
//         --at: kiểm tra CHUYỂN ĐỘNG — mở trang ở chế độ đang xem (route /embed), DỪNG mọi animation rồi tua tới từng mốc
//               (ms tính từ lúc vào trang) trước khi chụp → mNN-tXXXX.png; kết quả không phụ thuộc máy nhanh hay chậm.
//               In số vòng lặp vô hạn của mỗi trang (hướng dẫn: ≤ 2 loại, chưa tính quầng sáng nền k-drift).
// Kết quả: $SHOOT_OUT/<slideId>/pNN.png và sheet-pAA-BB.png (lưới 2 cột, mỗi sheet 6 trang, tên theo dải trang nên các lần
//          chụp theo từng khoảng không ghi đè nhau). Mặc định SHOOT_OUT=/tmp/slide-shots
// Lỗi tạm (trang không sẵn sàng, ERR_INSUFFICIENT_RESOURCES khi máy bận): tự thử lại tới 3 lần với tab mới.
// Cần:    dev server đang chạy (cd slide && pnpm dev; đổi địa chỉ bằng OSD_URL), Chromium của Playwright trong ~/.cache/ms-playwright
//         và gói playwright-core, vd:  npm i --prefix /tmp/shoot playwright-core  &&  NODE_PATH=/tmp/shoot/node_modules node tools/shoot-slide.mjs <id>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const [id, fromArg, toArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const atFlag = flags.find((f) => f.startsWith('--at='));
const AT = atFlag ? atFlag.slice(5).split(',').map(Number).sort((a, b) => a - b) : null;
const base = process.env.OSD_URL || 'http://localhost:5173';
const exe = fs.readdirSync(path.join(process.env.HOME, '.cache/ms-playwright')).filter(d => d.startsWith('chromium-')).sort().pop();
const executablePath = path.join(process.env.HOME, '.cache/ms-playwright', exe, 'chrome-linux64/chrome');
if (!id) { console.error('Thiếu <slideId>'); process.exit(2); }
const out = path.join(process.env.SHOOT_OUT || '/tmp/slide-shots', id);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const errs = [];
const TRANSIENT = /ERR_INSUFFICIENT_RESOURCES|net::ERR_|Failed to fetch dynamically imported module/;
let page = null;
let pageErrs = [];
async function freshPage() {
  if (page) await page.close().catch(() => {});
  page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  pageErrs = [];
  page.on('pageerror', e => pageErrs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/script tag/.test(m.text())) pageErrs.push('console: ' + m.text().slice(0, 200)); });
}
const pad = (n) => String(n).padStart(2, '0');
// Trang: `từ đến` (khoảng) hoặc một danh sách `8,11,12` ở đối số thứ hai.
const LIST = fromArg && fromArg.includes(',') ? fromArg.split(',').map(Number).filter(Boolean) : null;
const from = LIST ? Math.min(...LIST) : Number(fromArg || 1), to = LIST ? Math.max(...LIST) : Number(toArg || 200);
const wanted = (p) => !LIST || LIST.includes(p);
const shots = [];

/** Mở một trang, thử lại tới 3 lần nếu lỗi tạm. Trả về 'ok' | 'end' | 'fail'. */
async function open(p, mode) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    await freshPage();
    try {
      if (mode === 'embed') {
        await page.goto(`${base}/s/${id}/embed?p=${p}`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.k-live', { timeout: 15000 });
        return 'ok';
      }
      await page.goto(`${base}/s/${id}/preview?p=${p}`);
      await page.waitForSelector('[data-osd-preview="ready"], [data-osd-preview="error"]', { timeout: 15000 });
      const state = await page.getAttribute('[data-osd-preview]', 'data-osd-preview');
      if (state === 'error') {
        const msg = await page.evaluate(() => { const e = document.querySelector('[data-osd-preview-error]'); return e ? (e.textContent || e.getAttribute('data-osd-preview-error')) : ''; });
        if (/out of range|hết trang/i.test(msg || '')) return 'end';
        if (attempt === 3 || !pageErrs.some((e) => TRANSIENT.test(e))) { console.log(`p${p}: LỖI ${(msg || '').trim().slice(0, 200)}`); errs.push(...pageErrs); return 'fail'; }
      } else {
        // lỗi tạm của tài nguyên phụ vẫn để lại ảnh đúng; chỉ ghi lỗi thật
        errs.push(...pageErrs.filter((e) => !TRANSIENT.test(e)));
        return 'ok';
      }
    } catch (e) {
      if (attempt === 3) { console.log(`p${p}: không sẵn sàng sau 3 lần (${String(e.message || e).split('\n')[0].slice(0, 120)})`); errs.push(...pageErrs); return 'fail'; }
    }
    await new Promise((r) => setTimeout(r, 800 * attempt));
  }
  return 'fail';
}

if (AT) {
  for (let p = from; p <= to; p++) {
    if (!wanted(p)) continue;
    const r = await open(p, 'embed');
    if (r !== 'ok') { if (r === 'fail') console.log(`p${p}: không có .k-live (trang không dùng kit hoặc không mở được)`); continue; }
    // Dừng mọi animation ngay khi trang vừa vào, rồi tua tới từng mốc: ảnh đúng khung hình lúc ms đó.
    await page.evaluate(() => { for (const a of document.getAnimations()) a.pause(); });
    const info = await page.evaluate(() => {
      const all = document.getAnimations();
      const inf = all.filter((a) => a.effect && a.effect.getComputedTiming().iterations === Infinity);
      const names = [...new Set(inf.map((a) => a.animationName || a.constructor.name))];
      const counted = names.filter((n) => n !== 'k-drift');
      return { loops: inf.length, kinds: names, counted: counted.length, entrance: all.length - inf.length };
    });
    const warn = info.counted > 2 ? '  ⚠ quá 2 loại' : '';
    for (const ms of AT) {
      await page.evaluate((t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t; } }, ms);
      const f = path.join(out, `m${pad(p)}-t${String(ms).padStart(4, '0')}.png`);
      await page.screenshot({ path: f, animations: 'allow' });
      shots.push(f);
    }
    console.log(`p${p}: vòng lặp vô hạn=${info.loops} loại=[${info.kinds.join(', ')}] (tính: ${info.counted})${warn}; hiệu ứng vào trang=${info.entrance}`);
  }
} else {
  for (let p = from; p <= to; p++) {
    if (!wanted(p)) continue;
    let done = false;
    for (let attempt = 1; attempt <= 2 && !done; attempt++) {
      const r = await open(p, 'preview');
      if (r === 'end') { if (p === from) console.log(`p${p}: ngoài số trang của deck`); p = to + 1; break; }
      if (r === 'fail') break;
      const f = path.join(out, `p${pad(p)}.png`);
      try { await page.screenshot({ path: f }); shots.push(f); done = true; }
      catch (e) { if (attempt === 2) console.log(`p${p}: chụp lỗi (${String(e.message || e).split('\n')[0].slice(0, 120)})`); }
    }
  }
}

// contact sheets, đặt tên theo dải trang
const per = 6;
const num = (f) => Number((path.basename(f).match(/^[pm](\d+)/) || [])[1]);
for (let i = 0; i < shots.length; i += per) {
  const chunk = shots.slice(i, i + per);
  const tag = AT ? `m${pad(num(chunk[0]))}-${pad(num(chunk[chunk.length - 1]))}-${i / per + 1}` : `p${pad(num(chunk[0]))}-${pad(num(chunk[chunk.length - 1]))}`;
  const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(2,900px);gap:12px;padding:12px;width:1836px">` +
    chunk.map(f => `<div style="color:#fff;font:20px monospace">${path.basename(f)}<img src="file://${f}" style="width:900px;display:block;border:1px solid #555"></div>`).join('') + `</body>`;
  const h = path.join(out, `sheet-${tag}.html`); fs.writeFileSync(h, html);
  const sp = await browser.newPage({ viewport: { width: 1860, height: 600 } });
  await sp.goto('file://' + h); await sp.waitForTimeout(400);
  await sp.screenshot({ path: path.join(out, `sheet-${tag}.png`), fullPage: true }); await sp.close();
  fs.unlinkSync(h);
}
console.log(`${shots.length} ảnh → ${out}`);
if (errs.length) console.log('LỖI:\n' + [...new Set(errs)].join('\n'));
await browser.close();
