const { chromium } = require('playwright'); const fs = require('fs');
const d = JSON.parse(fs.readFileSync('/tmp/vid4/phone.json')); const only = process.argv.slice(2).map(Number);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.addInitScript(ev => { window.EV = ev; }, d.events);
  await p.goto('file:///tmp/vid4/stage.html'); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(len => window.setPhoneLen(len), d.frames.length / d.fps);
  const { TOTAL, INTRO } = await p.evaluate(() => ({ TOTAL: window.TOTAL, INTRO: window.INTRO }));
  const n = Math.round(TOTAL * d.fps);
  const list = only.length ? only.map(s => Math.round(s * d.fps)) : [...Array(n).keys()];
  let cur = null;
  for (const i of list) { const T = i / d.fps; const pi = Math.max(0, Math.min(d.frames.length - 1, Math.round((T - INTRO) * d.fps)));
    const f = d.frames[pi];
    if (f !== cur) { await p.evaluate(src => new Promise(r => { const im = document.getElementById('shot'); im.onload = r; im.src = src; }), 'file://' + f); cur = f; }
    await p.evaluate(T => frame(T), T);
    await p.screenshot({ path: only.length ? `/tmp/vid4/test-${T.toFixed(1)}.jpg` : `/tmp/vid4/frames/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  console.log('total', TOTAL.toFixed(1), 'frames', list.length); await b.close(); })();
