const { chromium } = require('playwright'); const fs = require('fs');
const d = JSON.parse(fs.readFileSync('/tmp/vid/phone.json')); const only = process.argv.slice(2).map(Number);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.addInitScript(ev => { window.EV = ev; }, d.events);
  await p.goto('file:///tmp/vid/stage.html'); await p.evaluate(() => document.fonts.ready);
  const list = only.length ? only.map(s => Math.round(s * d.fps)) : d.frames.map((_, i) => i);
  let cur = null;
  for (const i of list) { const f = d.frames[Math.min(i, d.frames.length - 1)];
    if (f !== cur) { await p.evaluate(src => new Promise(r => { const im = document.getElementById('shot'); im.onload = r; im.src = src; }), 'file://' + f); cur = f; }
    await p.evaluate(t => render(t), i / d.fps);
    await p.screenshot({ path: only.length ? `/tmp/vid/test-${(i / d.fps).toFixed(1)}.jpg` : `/tmp/vid/frames/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await b.close(); })();
