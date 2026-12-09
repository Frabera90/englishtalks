// Social autopilot runner. Runs in GitHub Actions (see .github/workflows/social-autopilot.yml), whenever GitHub starts it.
// 1) asks the site what to do; 2) writes the missing posts; 3) renders in a real browser the posts due now and those
// coming in the next hours (same slides and reels as the Studio), converts reels to MP4 with ffmpeg, uploads the files.
// Publishing happens on the site itself, by Vercel Cron at the slot times (app/api/cron/social).
// Every decision (mode, approval, timing) is taken by the site.
// Env: SITE_URL, AUTOMATION_TOKEN; optional NOW (ISO date, for tests), ONLY (one post id).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SITE = (process.env.SITE_URL ?? "").replace(/\/$/, "");
const TOKEN = process.env.AUTOMATION_TOKEN ?? "";
if (!SITE || !TOKEN) { console.log("Pilota automatico non configurato (SITE_URL, AUTOMATION_TOKEN): niente da fare."); process.exit(0); }
const auth = { authorization: `Bearer ${TOKEN}` };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, init = {}) {
  const res = await fetch(`${SITE}${path}`, { ...init, headers: { ...auth, "content-type": "application/json", ...(init.headers ?? {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `${path}: errore ${res.status}`);
  return data;
}

async function upload(id, files) {
  const { files: slots } = await api(`/api/automation/social/${id}/uploads`, { method: "POST", body: JSON.stringify({ files: files.map((f) => f.name) }) });
  for (const s of slots) {
    const f = files.find((x) => x.name === s.name);
    const res = await fetch(s.uploadUrl, { method: "PUT", headers: { "content-type": s.contentType, ...(s.uploadUrl.startsWith(SITE) ? auth : {}) }, body: f.bytes });
    if (!res.ok) throw new Error(`Upload ${s.name}: errore ${res.status} ${await res.text().catch(() => "")}`);
  }
  return Object.fromEntries(slots.map((s) => [s.name, s.publicUrl]));
}

async function render(browser, item) {
  const page = await browser.newPage();
  try {
    await page.goto(`${SITE}/render/social/${item.id}`, { waitUntil: "networkidle", timeout: 90_000 });
    await page.waitForFunction(() => window.__etReady === true, null, { timeout: 60_000 });
    if (item.kind === "images") {
      const { jpegs, pdf } = await page.evaluate(() => window.__etExport());
      const files = jpegs.map((b, i) => ({ name: `slide-${String(i + 1).padStart(2, "0")}.jpg`, bytes: Buffer.from(b, "base64") }));
      files.push({ name: "carousel.pdf", bytes: Buffer.from(pdf, "base64") });
      const urls = await upload(item.id, files);
      return { kind: "images", urls: files.filter((f) => f.name.endsWith(".jpg")).map((f) => urls[f.name]), pdfUrl: urls["carousel.pdf"] };
    }
    const { base64, mime } = await page.evaluate(() => Promise.race([
      window.__etRecord(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("registrazione del reel oltre 4 minuti")), 240_000)),
    ]));
    const dir = mkdtempSync(join(tmpdir(), "reel-"));
    const input = join(dir, mime.includes("mp4") ? "in.mp4" : "in.webm");
    const output = join(dir, "reel.mp4");
    writeFileSync(input, Buffer.from(base64, "base64"));
    // Instagram wants H.264 + AAC, 30 fps, yuv420p, with the index at the start.
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", input, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-vf", "scale=out_range=tv,format=yuv420p", "-color_range", "tv",
      "-r", "30", "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2", "-movflags", "+faststart", output]);
    const urls = await upload(item.id, [{ name: "reel.mp4", bytes: readFileSync(output) }]);
    return { kind: "video", urls: [urls["reel.mp4"]] };
  } finally {
    await page.close();
  }
}

async function main() {
  const q = process.env.NOW ? `?now=${encodeURIComponent(process.env.NOW)}` : "";
  const plan = await api(`/api/automation/social${q}`);
  console.log(`Modo: ${plan.mode} · Instagram ${plan.platforms.instagram ? "collegato" : "non collegato"} · LinkedIn ${plan.platforms.linkedin ? "collegato" : "non collegato"}`);
  let failures = 0;

  for (const w of plan.write) {
    try {
      const r = await api("/api/automation/social/generate", { method: "POST", body: JSON.stringify(w) });
      console.log(`Scritto ${r.id}${r.qc.length ? ` (avvisi: ${r.qc.join("; ")})` : ""}${r.voice ? " con voce" : ""}`);
    } catch (e) {
      failures++;
      console.error(`Non scritto ${w.slotId}: ${e.message}`);
      if (/credit|crediti|balance/i.test(e.message)) break; // no point in trying the others
    }
  }

  const due = plan.due.filter((d) => !process.env.ONLY || d.id === process.env.ONLY);
  if (plan.skipped.length) console.log(`Fermi: ${plan.skipped.length} (${[...new Set(plan.skipped.map((s) => s.reason))].join(", ")})`);
  // Publishing is done by Vercel Cron at the slot times (GitHub's schedule can start hours late):
  // this runner only prepares the files, for posts due now and for those coming in the next hours.
  const toRender = due.filter((d) => d.render);
  if (!toRender.length) { console.log("Nessun file da preparare adesso."); return failures; }

  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const context = await browser.newContext({ extraHTTPHeaders: auth, viewport: { width: 1200, height: 2000 } });
  try {
    for (const item of toRender) {
      try {
        const media = await render(context, item);
        await api(`/api/automation/social/${item.id}/media`, { method: "POST", body: JSON.stringify(media) });
        console.log(`File pronti per ${item.id}${item.ahead ? " (in anticipo)" : ""}: ${media.urls.length} ${media.kind === "video" ? "video" : "immagini"}${media.pdfUrl ? " + PDF" : ""}`);
      } catch (e) {
        failures++;
        console.error(`Errore su ${item.id}: ${e.message}`);
      }
    }
  } finally {
    await browser.close();
  }
  return failures;
}

main().then((f) => process.exit(f ? 1 : 0), (e) => { console.error(e); process.exit(1); });
