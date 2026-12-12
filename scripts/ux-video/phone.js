// Films the phone side of episode 1: per-frame JPEGs (only when the screen changes) + annotation rects.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const FPS = 30, OUT = '/tmp/vid/phone';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto('http://localhost:3457/livello?da=video', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const frames = []; let last = null, shot = 0;
  const snap = async () => { const f = `${OUT}/p${String(shot++).padStart(4,'0')}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 92 }); last = f; };
  const hold = (sec) => { for (let i = 0; i < Math.round(sec * FPS); i++) frames.push(last); };
  const t = () => frames.length / FPS;
  const ev = [];
  const rect = async (sel, name, pad = 6) => { const r = await p.locator(sel).first().boundingBox(); ev.push({ name, t: t(), x: r.x - pad, y: r.y - pad, w: r.width + 2 * pad, h: r.height + 2 * pad }); };
  const scrollTo = async (y, sec) => { const y0 = await p.evaluate(() => scrollY); const n = Math.round(sec * FPS);
    for (let i = 1; i <= n; i++) { const k = i / n, e = k < .5 ? 2*k*k : 1 - Math.pow(-2*k+2,2)/2; await p.evaluate(v => scrollTo(0, v), y0 + (y - y0) * e); await snap(); frames.push(last); } };
  const tap = async (sel, name) => { const r = await p.locator(sel).first().boundingBox(); ev.push({ name, tap: true, t: t(), x: r.x + r.width / 2, y: r.y + r.height / 2 }); hold(0.35); await p.locator(sel).first().click(); await p.waitForTimeout(350); await snap(); };

  await snap(); hold(1.0);
  await rect('ol[aria-label="Come si prenota"]', 'steps'); hold(6.5);
  const dlY = await p.evaluate(() => { const d = document.querySelector('dl'); return d.getBoundingClientRect().top + scrollY - 420; });
  await scrollTo(dlY, 1.0); hold(0.4);
  await rect('dl', 'faq'); hold(6.5);
  await tap('text=Inizia il test', 'start'); hold(1.2);
  ev.push({ name: 'questions', t: t() });
  for (let i = 0; i < 12; i++) {
    const opts = await p.$$('[role=radio]'); if (!opts.length) break;
    const pick = `[role=radio] >> nth=${i % 3 === 0 ? 1 : 0}`;
    await tap(pick, 'answer'); hold(i < 3 ? 0.55 : 0.25);
  }
  await p.waitForTimeout(500); await snap(); hold(0.6);
  await rect('p.display.text-\\[110px\\]', 'level', 10); hold(7.5);
  const formY = await p.evaluate(() => { const f = document.querySelector('#invito fieldset'); return f.getBoundingClientRect().top + scrollY - 380; });
  await scrollTo(formY, 1.2); hold(0.5);
  await rect('#invito fieldset', 'evening'); hold(1.4);
  await tap('label:has-text("Giovedì")', 'evening-tap'); hold(6.0);
  fs.writeFileSync('/tmp/vid/phone.json', JSON.stringify({ fps: FPS, frames, events: ev, viewport: { w: 390, h: 844 } }));
  console.log('frames', frames.length, 'sec', (frames.length / FPS).toFixed(1), 'shots', shot); console.log(JSON.stringify(ev.filter(e => !e.tap || e.name !== 'answer')));
  await b.close();
})();
