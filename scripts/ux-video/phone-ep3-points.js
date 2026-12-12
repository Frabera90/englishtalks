// Episode 3 v2: one trick per screen, longer holds.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const FPS = 30, OUT = '/tmp/vid4/phone';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const frames = []; let last = null, shot = 0; const ev = [];
  const snap = async () => { const f = `${OUT}/p${String(shot++).padStart(4, '0')}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 92 }); last = f; };
  const hold = (sec) => { for (let i = 0; i < Math.round(sec * FPS); i++) frames.push(last); };
  const live = async (sec, every = 2) => { const n = Math.round(sec * FPS / every); for (let i = 0; i < n; i++) { await snap(); for (let k = 0; k < every; k++) frames.push(last); } };
  const t = () => frames.length / FPS;
  const rect = async (sel, name, pad = 6) => { const r = await p.locator(sel).first().boundingBox(); ev.push({ name, t: t(), x: r.x - pad, y: r.y - pad, w: r.width + 2 * pad, h: r.height + 2 * pad }); };
  const tap = async (sel) => { const r = await p.locator(sel).first().boundingBox(); ev.push({ name: 'tap', tap: true, t: t(), x: r.x + r.width / 2, y: r.y + r.height / 2 }); hold(0.3); await p.locator(sel).first().click(); };
  const scrollTo = async (y, sec) => { const y0 = await p.evaluate(() => scrollY); const n = Math.round(sec * FPS);
    for (let i = 1; i <= n; i++) { const k = i / n, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; await p.evaluate(v => scrollTo(0, v), y0 + (y - y0) * e); await snap(); frames.push(last); } };
  const SEG = 10.5;

  await p.goto('http://localhost:3457/livello', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  await snap(); hold(0.6);
  await tap('text=Inizia il test'); await p.waitForTimeout(300); await snap(); hold(0.2);
  await rect('h2', 'warm', 8); hold(SEG);                                         // 1
  await tap('text=Nelle call e nelle riunioni di lavoro'); await p.waitForTimeout(250); await snap(); hold(0.3);
  for (let i = 0; i < 10; i++) { await tap(`[role=radio] >> nth=${i % 2}`); await p.waitForTimeout(220); await snap(); hold(i < 2 ? 0.3 : 0.12); }
  await rect('div.mb-8.h-2', 'bar', 10); hold(SEG);                                 // 2
  await tap('[role=radio] >> nth=0'); await p.waitForTimeout(200); await snap(); hold(0.15);
  await tap('[role=radio] >> nth=0');
  await live(0.2); await rect('ul[class*="gap-4"]', 'analysis', 20); await live(0.9); hold(SEG - 0.6);   // 3 (freeze on the analysis)
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const el = document.querySelector('span.burst'); if (el) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } const lv = document.querySelector('p.display.text-\\[110px\\]'); if (lv) { lv.style.animation = 'none'; void lv.offsetWidth; lv.style.animation = ''; } });
  await snap(); await rect('p.display.text-\\[110px\\]', 'level', 14); await live(0.9); hold(SEG - 0.9);   // 4
  const py = await p.evaluate(() => { const el = [...document.querySelectorAll('p')].find(x => x.textContent.startsWith('Per te')); return el.getBoundingClientRect().top + scrollY - 300; });
  await scrollTo(py, 0.9); hold(0.2);
  await rect('p:has-text("Per te:")', 'perte', 6); hold(SEG);                       // 5
  const fy = await p.evaluate(() => document.querySelector('#invito input[name=email]').getBoundingClientRect().top + scrollY - 360);
  await scrollTo(fy, 0.9); hold(0.2);
  await tap('input[name=email]');
  for (const ch of 'mario@gmial.com') { await p.keyboard.type(ch); await snap(); frames.push(last); frames.push(last); }
  hold(0.2); await tap('input[name=name]'); await p.waitForTimeout(450); await snap(); hold(0.2);
  await rect('label:has(input[name=email])', 'email', 8); hold(5.5);              // 6
  await tap('text=Intendevi'); await p.waitForTimeout(250); await p.evaluate(v => scrollTo(0, v), fy); await p.waitForTimeout(100); await snap(); hold(9.5);
  fs.writeFileSync('/tmp/vid4/phone.json', JSON.stringify({ fps: FPS, frames, events: ev }));
  console.log('frames', frames.length, 'sec', (frames.length / FPS).toFixed(1)); console.log(JSON.stringify(ev.filter(e => !e.tap).map(e => [e.name, +e.t.toFixed(1)])));
  await b.close();
})();
