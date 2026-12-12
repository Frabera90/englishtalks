// Episode 2: the landing page. Films the phone side and records element positions.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const FPS = 30, OUT = '/tmp/vid2/phone';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const frames = []; let last = null, shot = 0; const ev = [];
  const snap = async () => { const f = `${OUT}/p${String(shot++).padStart(4, '0')}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 92 }); last = f; };
  const hold = (sec) => { for (let i = 0; i < Math.round(sec * FPS); i++) frames.push(last); };
  const t = () => frames.length / FPS;
  const rect = async (sel, name, pad = 6) => { const r = await p.locator(sel).first().boundingBox(); ev.push({ name, t: t(), x: r.x - pad, y: r.y - pad, w: r.width + 2 * pad, h: r.height + 2 * pad }); };
  const scrollTo = async (y, sec) => { const y0 = await p.evaluate(() => scrollY); const n = Math.round(sec * FPS);
    for (let i = 1; i <= n; i++) { const k = i / n, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; await p.evaluate(v => scrollTo(0, v), y0 + (y - y0) * e); await snap(); frames.push(last); } };
  const topOf = async (sel, off) => { const r = await p.locator(sel).first().boundingBox(); const sy = await p.evaluate(() => scrollY); return r.y + sy - off; };

  await p.goto('http://localhost:3457/?da=video', { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 16; i++) { await snap(); frames.push(last); frames.push(last); await p.waitForTimeout(60); }
  await p.waitForLoadState('networkidle'); await snap(); hold(0.2);
  await rect('h1', 'h1', 8); hold(5.8);
  await rect('main a[href="/livello"]:visible >> nth=0', 'cta', 8);
  await rect('header a[href="/livello"]:visible >> nth=0', 'cta2', 8);
  await rect('div.fixed a', 'cta3', 6); hold(5.4);
  await scrollTo(await topOf('h2:has-text("Sound familiar")', 90), 1.3); await p.waitForTimeout(300); await snap(); hold(0.3);
  await rect('section:has(h2:has-text("Sound familiar")) h3 >> nth=0', 'scene', 60); hold(5.6);
  await scrollTo(await topOf('#regole ol', 140), 1.6); await p.waitForTimeout(400); await snap(); hold(0.3);
  await rect('#regole ol', 'rules', 6); hold(5.6);
  await scrollTo(await topOf('#prezzi li:has-text("Offerta fondatori")', 200), 1.6); await p.waitForTimeout(400); await snap(); hold(0.3);
  await rect('#prezzi li:has-text("Offerta fondatori")', 'price', 6); hold(5.6);
  await rect('div.fixed:has-text("La prima sessione è gratis")', 'sticky', 6); hold(9.0);
  fs.writeFileSync('/tmp/vid2/phone.json', JSON.stringify({ fps: FPS, frames, events: ev }));
  console.log('frames', frames.length, 'sec', (frames.length / FPS).toFixed(1)); console.log(JSON.stringify(ev));
  await b.close();
})();
