import "server-only";
import type { Lead } from "./types";

// Copies every request from the site into Antonio's Notion CRM ("English Talks – CRM"):
// one card per person in Persone (deduplicated by email), and for bookings of a dated session
// (Open Talk or weekly theme) a card in Sessioni plus a row in Presenze.
// Notion is a copy, never a step of the booking: without NOTION_TOKEN it does nothing, and any
// error is logged ("notion sync failed") without touching the response to the person.

const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";
// Database ids of the CRM (overridable if the CRM is ever rebuilt).
const DB = {
  people: process.env.NOTION_DB_PEOPLE || "42b2f22117e48195b4b0d77e3b23f37d",
  sessions: process.env.NOTION_DB_SESSIONS || "42b2f22117e481ca817ffceff14eafca",
  attendance: process.env.NOTION_DB_ATTENDANCE || "42b2f22117e481b59ac1c45b5b36a1af",
};

export const notionReady = () => Boolean(process.env.NOTION_TOKEN?.trim());

async function call<T = any>(path: string, method: "GET" | "POST" | "PATCH", body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN!.trim()}`, "Notion-Version": VERSION, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Notion ${res.status}: ${json?.message ?? res.statusText}`);
  return json as T;
}

const query = (db: string, filter: unknown) => call<{ results: any[] }>(`/databases/${db}/query`, "POST", { filter, page_size: 5 });
const text = (s: string) => ({ rich_text: [{ text: { content: s.slice(0, 1900) } }] });
const title = (s: string) => ({ title: [{ text: { content: s.slice(0, 200) } }] });
const select = (name: string) => ({ select: { name } });
const day = (iso: string) => ({ date: { start: iso.slice(0, 10) } });

/** The CRM's level options: B1, B2, plus the entry test's A2, B1? and C1+. */
function crmLevel(level?: string) {
  if (!level || level === "Non so") return "Da definire";
  if (level === "C1" || level === "C2" || level === "C1+") return "C1+";
  return ["A2", "B1", "B1?", "B2"].includes(level) ? level : "Da definire";
}

/** Status order: a new request never moves a person backwards in the pipeline. */
const EARLY = new Set(["Nuovo", "Contattato", "Forse", "Non interessato", undefined]);

export interface NotionSession {
  id: string;
  title: string;
  kind?: string;
  /** ISO local date-time of the session, when it has one (Open Talks). */
  date?: string;
}

/** Which bookings get a Sessioni card and a Presenze row: dated Open Talks and weekly themes. */
function sessionType(s?: NotionSession) {
  if (!s) return null;
  if (s.kind === "openTalk") return "Open Talk";
  if (s.id.startsWith("week-")) return "Settimana a tema";
  return null;
}

function nextStep(lead: Lead, s?: NotionSession) {
  if (lead.sessionId === "level-test") return `Risultato test: ${lead.level ?? "?"}. Invitare alla prossima Open Talk`;
  if (s?.kind === "openTalk") return lead.waitlist ? "Lista d'attesa Open Talk: confermare" : "Confermare l'Open Talk su WhatsApp";
  if (s?.id.startsWith("waitlist")) return `Lista d'attesa: ${s.title}`;
  if (s) return `Mandare il link di pagamento: ${s.title}`;
  return "Iscritto alla newsletter";
}

async function upsertPerson(lead: Lead, s?: NotionSession) {
  const found = (await query(DB.people, { property: "Email", email: { equals: lead.email } })).results[0];
  const today = lead.createdAt;
  const props: Record<string, unknown> = {
    "Ultimo contatto": day(today),
    "Prossima azione": text(nextStep(lead, s)),
    "Data prossima azione": day(today),
  };
  if (lead.phone) {
    props["Telefono"] = { phone_number: lead.phone };
    props["Canale preferito"] = select("WhatsApp");
  }
  if (lead.level) props["Livello"] = select(crmLevel(lead.level));
  if (s?.kind === "openTalk") {
    const current = found?.properties?.["Stato"]?.status?.name;
    if (!found || EARLY.has(current)) props["Stato"] = { status: { name: "Open Talk prenotata" } };
  }

  if (found) {
    const ids: string = found.properties?.["ID lead Supabase"]?.rich_text?.map((t: any) => t.plain_text).join("") ?? "";
    if (!ids.split(/[\s,]+/).includes(lead.id)) props["ID lead Supabase"] = text(ids ? `${ids}, ${lead.id}` : lead.id);
    if (lead.name && !found.properties?.["Nome"]?.title?.length) props["Nome"] = title(lead.name);
    await call(`/pages/${found.id}`, "PATCH", { properties: props });
    return found.id as string;
  }
  const source = lead.sessionId === "level-test" ? "Sito – test livello" : s?.kind === "openTalk" ? "Sito – prenotazione Open Talk" : lead.kind === "newsletter" ? "Sito – newsletter" : "Sito – prenotazione";
  const page = await call<{ id: string }>("/pages", "POST", {
    parent: { database_id: DB.people },
    properties: {
      ...props,
      Nome: title(lead.name || lead.email),
      Email: { email: lead.email },
      Fonte: select(source),
      "Primo contatto": day(today),
      "ID lead Supabase": text(lead.id),
      ...(props["Livello"] ? {} : { Livello: select("Da definire") }),
    },
  });
  return page.id;
}

async function upsertSession(s: NotionSession, type: string) {
  const found = (await query(DB.sessions, { property: "Settimana / tema", rich_text: { equals: s.id } })).results[0];
  if (found) return found.id as string;
  const page = await call<{ id: string }>("/pages", "POST", {
    parent: { database_id: DB.sessions },
    properties: {
      Nome: title(s.title),
      "Settimana / tema": text(s.id),
      Tipo: select(type),
      Stato: select("Pianificata"),
      Livello: select("Misto"),
      ...(s.date ? { "Data e ora": { date: { start: `${s.date.slice(0, 16)}:00`, time_zone: "Europe/Rome" } } } : {}),
      ...(type === "Open Talk" && process.env.SITE_URL ? { "Link pagina": { url: `${process.env.SITE_URL.replace(/\/$/, "")}/open-talk/${s.id}` } } : {}),
    },
  });
  return page.id;
}

async function addAttendance(personId: string, sessionId: string, label: string) {
  const existing = await query(DB.attendance, {
    and: [
      { property: "Persona", relation: { contains: personId } },
      { property: "Sessione", relation: { contains: sessionId } },
    ],
  });
  if (existing.results.length) return;
  await call("/pages", "POST", {
    parent: { database_id: DB.attendance },
    properties: {
      Voce: title(label),
      Persona: { relation: [{ id: personId }] },
      Sessione: { relation: [{ id: sessionId }] },
      Stato: select("Iscritto"),
    },
  });
}

/** Copies one request into the CRM. Returns false when Notion is not configured or fails. */
export async function syncLeadToNotion(lead: Lead, session?: NotionSession): Promise<boolean> {
  if (!notionReady()) return false;
  const work = (async () => {
    const personId = await upsertPerson(lead, session);
    const type = sessionType(session);
    if (session && type && !lead.waitlist) {
      const sessionId = await upsertSession(session, type);
      await addAttendance(personId, sessionId, `${lead.name || lead.email} – ${session.title}`);
    }
    return true;
  })();
  try {
    return await Promise.race([work, new Promise<boolean>((_, rej) => setTimeout(() => rej(new Error("timeout after 8 s")), 8000))]);
  } catch (err) {
    console.error(`notion sync failed (${lead.id}):`, err instanceof Error ? err.message : err);
    return false;
  }
}
