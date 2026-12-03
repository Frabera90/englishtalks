import "server-only";
import nodemailer from "nodemailer";

// Sends email from English Talks' Gmail (SMTP with a Google "app password").
// Env (Vercel): GMAIL_USER (the address), GMAIL_APP_PASSWORD (16 letters from Google), optional NOTIFY_EMAIL
// (where booking alerts go; default GMAIL_USER). Without them nothing is sent and nothing breaks.

export function mailerReady() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

export function notifyAddress() {
  return (process.env.NOTIFY_EMAIL || process.env.GMAIL_USER || "").trim();
}

let transport: nodemailer.Transporter | null = null;
function smtp() {
  transport ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER!.trim(), pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s+/g, "") },
  });
  return transport;
}

export type Mail = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  attachments?: { filename: string; content: string; contentType: string }[];
};

/** Sends one email. Returns false (and logs) instead of throwing: a booking never fails because of email. */
export async function sendMail(m: Mail): Promise<boolean> {
  if (!mailerReady()) return false;
  try {
    await smtp().sendMail({
      from: { name: "English Talks", address: process.env.GMAIL_USER!.trim() },
      to: m.to,
      replyTo: m.replyTo,
      subject: m.subject,
      text: m.text,
      html: toHtml(m.text),
      attachments: m.attachments,
    });
    return true;
  } catch (err) {
    console.error("sendMail failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

/** Plain text → simple HTML: paragraphs, line breaks, clickable links. */
function toHtml(text: string) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const linked = (s: string) => esc(s).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" style="color:#183c36;font-weight:700">$1</a>');
  const body = text.split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${linked(p).replace(/\n/g, "<br>")}</p>`).join("");
  return `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;color:#183c36;max-width:560px">${body}</div>`;
}

/** An .ics invitation for a 60-minute session that starts at a local Italian time ("2026-12-17T19:00"). */
export function icsInvite(o: { uid: string; startLocal: string; minutes?: number; title: string; description: string; url?: string }) {
  const start = romeToUtc(o.startLocal);
  const end = new Date(start.getTime() + (o.minutes ?? 60) * 60000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//English Talks//IT", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${o.uid}@englishtalks`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(o.title)}`, `DESCRIPTION:${esc(o.description)}`, ...(o.url ? [`URL:${o.url}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

/** "2026-12-17T19:00" in Europe/Rome → the real instant (handles summer time). */
export function romeToUtc(local: string) {
  const [d, t = "00:00"] = local.split("T");
  const [y, mo, da] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date(guess)).reduce<Record<string, string>>((a, p) => ((a[p.type] = p.value), a), {});
  const asRome = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (asRome - guess));
}

/** The public address of the site, for links in emails. */
export function siteUrl(req?: Request) {
  const env = process.env.SITE_URL?.trim();
  if (env) return env.replace(/\/$/, "");
  if (req) {
    const u = new URL(req.url);
    return `${u.protocol}//${u.host}`;
  }
  return "https://englishtalks-zeta.vercel.app";
}
