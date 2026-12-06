import "server-only";
import nodemailer from "nodemailer";

// Sends email over SMTP from English Talks' own mailbox.
// Env (Vercel), first choice (any provider, e.g. Aruba for info@englishtalks.it, decided 6 Dec 2026):
//   SMTP_USER (the address), SMTP_PASSWORD, SMTP_HOST (Aruba: smtps.aruba.it), SMTP_PORT (default 465 = SSL).
// Fallback (older setup): GMAIL_USER + GMAIL_APP_PASSWORD (Google "app password").
// Optional NOTIFY_EMAIL: where booking alerts go (default: the sender). Without a config nothing is sent and nothing breaks.

type MailConfig = { user: string; pass: string; host?: string; port: number };

function mailConfig(): MailConfig | null {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD;
  const host = process.env.SMTP_HOST?.trim();
  if (user && pass && host) return { user, pass, host, port: Number(process.env.SMTP_PORT) || 465 };
  const gUser = process.env.GMAIL_USER?.trim();
  const gPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (gUser && gPass) return { user: gUser, pass: gPass, port: 465 };
  return null;
}

export function mailerReady() {
  return mailConfig() !== null;
}

/** Which mailbox sends, for the Studio (never the password). */
export function mailerSender() {
  const c = mailConfig();
  return c ? { address: c.user, via: c.host ?? "Gmail" } : null;
}

export function notifyAddress() {
  return (process.env.NOTIFY_EMAIL || mailConfig()?.user || "").trim();
}

let transport: nodemailer.Transporter | null = null;
function smtp(c: MailConfig) {
  transport ??= c.host
    ? nodemailer.createTransport({ host: c.host, port: c.port, secure: c.port === 465, auth: { user: c.user, pass: c.pass } })
    : nodemailer.createTransport({ service: "gmail", auth: { user: c.user, pass: c.pass } });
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
  const c = mailConfig();
  if (!c) return false;
  try {
    await smtp(c).sendMail({
      from: { name: "English Talks", address: c.user },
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
