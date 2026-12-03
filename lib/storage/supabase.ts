import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CalendarItem, Lead, Member, Topic, WeekPack } from "@/lib/types";
import type { SocialPost } from "@/lib/social/types";
import { SAMPLE_WEEKS } from "@/data/weekSample";
import type { Store } from "./types";
import { seed } from "@/data/seed";
import { OPEN_TOPICS, type OpenTalk } from "@/data/sessions";

// Supabase adapter. Tables are created by supabase/migrations/001_init.sql.
// Topics are stored as a JSON document plus a few indexed columns; calendar items as rows.
// Uses the service role key: call it only from the server (route handlers, server components).

const cleanEnv = (v: string | undefined) => (v ?? "").trim().replace(/^["']|["']$/g, "").trim();

/**
 * Accepts the project URL in the forms people actually paste: with or without https://,
 * with a trailing /rest/v1, or the dashboard link (supabase.com/dashboard/project/<ref>).
 */
export function supabaseUrl() {
  let v = cleanEnv(process.env.SUPABASE_URL);
  const dash = /supabase\.com\/dashboard\/project\/([a-z0-9]+)/i.exec(v);
  if (dash) return `https://${dash[1]}.supabase.co`;
  v = v.replace(/^NEXT_PUBLIC_SUPABASE_URL=/, "");
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  v = v.replace(/\/(rest|auth)\/v1.*$/i, "").replace(/\/+$/, "");
  if (/^https:\/\/[a-z0-9]+$/i.test(v)) v = `${v}.supabase.co`; // just the project ref
  return v;
}

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

let client: SupabaseClient | null = null;
export function supabase() {
  client ??= createClient(supabaseUrl(), cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY), {
    auth: { persistSession: false },
  });
  return client;
}

function openTalkRow(t: OpenTalk) {
  return { id: t.id, date: t.date, updated_at: t.updatedAt ?? new Date().toISOString(), doc: t };
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data;
}

type CalendarRow = {
  id: string;
  topic_id: string | null;
  channel: CalendarItem["channel"];
  title: string;
  publish_at: string;
  status: CalendarItem["status"];
  note: string | null;
  external_id: string | null;
};

const toRow = (c: CalendarItem): CalendarRow => ({
  id: c.id,
  topic_id: c.topicId,
  channel: c.channel,
  title: c.title,
  publish_at: c.publishAt,
  status: c.status,
  note: c.note ?? null,
  external_id: c.externalId ?? null,
});
const fromRow = (r: CalendarRow): CalendarItem => ({
  id: r.id,
  topicId: r.topic_id,
  channel: r.channel,
  title: r.title,
  publishAt: new Date(r.publish_at).toISOString(),
  status: r.status,
  note: r.note ?? undefined,
  externalId: r.external_id ?? undefined,
});
const topicRow = (t: Topic) => ({ id: t.id, area: t.area, week: t.week, created_at: t.createdAt, doc: t });

const packRow = (p: WeekPack) => ({ id: p.id, season: p.season, week: p.week, level: p.level, updated_at: p.updatedAt, doc: p });

let packsSeeded: Promise<void> | null = null;
/** Table created by 003_week_packs.sql; starts with the hand-written sample week. */
function ensurePackSeed() {
  packsSeeded ??= (async () => {
    const rows = check(await supabase().from("week_packs").select("id").in("id", SAMPLE_WEEKS.map((w) => w.id))) as { id: string }[];
    const missing = SAMPLE_WEEKS.filter((w) => !rows.some((r) => r.id === w.id));
    if (missing.length) check(await supabase().from("week_packs").insert(missing.map(packRow)));
  })();
  return packsSeeded;
}

let seeded: Promise<void> | null = null;
/** On an empty database, load the sample week once so the Studio isn't blank. */
function ensureSeed() {
  seeded ??= (async () => {
    const { count } = await supabase().from("topics").select("id", { count: "exact", head: true });
    if (count) return;
    check(await supabase().from("topics").insert(seed.topics.map(topicRow)));
    check(await supabase().from("calendar").insert(seed.calendar.map(toRow)));
  })();
  return seeded;
}

export const supabaseStore: Store = {
  async listTopics() {
    await ensureSeed();
    const rows = check(await supabase().from("topics").select("doc").order("created_at", { ascending: false }));
    return (rows as { doc: Topic }[]).map((r) => r.doc);
  },
  async getTopic(id) {
    await ensureSeed();
    const row = check(await supabase().from("topics").select("doc").eq("id", id).maybeSingle());
    return (row as { doc: Topic } | null)?.doc;
  },
  async createTopic(topic) {
    check(await supabase().from("topics").insert(topicRow(topic)));
  },
  async updateTopic(id, patch) {
    // Optimistic concurrency: retry if another request changed the row in between.
    for (let attempt = 0; attempt < 5; attempt++) {
      const row = check(await supabase().from("topics").select("doc, updated_at").eq("id", id).maybeSingle()) as
        | { doc: Topic; updated_at: string }
        | null;
      if (!row) throw new Error(`Topic ${id} not found`);
      const doc = row.doc;
      patch(doc);
      const updated = check(
        await supabase()
          .from("topics")
          .update({ doc, area: doc.area, week: doc.week, updated_at: new Date().toISOString() })
          .eq("id", id)
          .eq("updated_at", row.updated_at)
          .select("id"),
      ) as { id: string }[];
      if (updated.length) return doc;
    }
    throw new Error("Aggiornamento concorrente: riprova.");
  },
  async deleteTopic(id) {
    check(await supabase().from("topics").delete().eq("id", id));
  },
  async listCalendar() {
    await ensureSeed();
    const rows = check(await supabase().from("calendar").select("*").order("publish_at"));
    return (rows as CalendarRow[]).map(fromRow);
  },
  async addCalendarItems(items) {
    check(await supabase().from("calendar").insert(items.map(toRow)));
  },
  async updateCalendarItem(id, patch) {
    const full = toRow({ id, topicId: null, channel: "linkedin", title: "", publishAt: new Date().toISOString(), status: "draft", ...patch });
    const changes: Partial<CalendarRow> = {};
    if (patch.status) changes.status = full.status;
    if (patch.publishAt) changes.publish_at = full.publish_at;
    if (patch.note !== undefined) changes.note = full.note;
    if (patch.externalId !== undefined) changes.external_id = full.external_id;
    const row = check(await supabase().from("calendar").update(changes).eq("id", id).select("*").maybeSingle());
    if (!row) throw new Error(`Calendar item ${id} not found`);
    return fromRow(row as CalendarRow);
  },
  async deleteCalendarItem(id) {
    check(await supabase().from("calendar").delete().eq("id", id));
  },
  async addLead(lead) {
    check(await supabase().from("leads").insert({ id: lead.id, kind: lead.kind, email: lead.email, created_at: lead.createdAt, doc: lead }));
  },
  async listWeekPacks() {
    await ensurePackSeed();
    const rows = check(await supabase().from("week_packs").select("doc").order("id"));
    return (rows as { doc: WeekPack }[]).map((r) => r.doc);
  },
  async getWeekPack(id) {
    await ensurePackSeed();
    const row = check(await supabase().from("week_packs").select("doc").eq("id", id).maybeSingle());
    return (row as { doc: WeekPack } | null)?.doc;
  },
  async saveWeekPack(pack) {
    check(await supabase().from("week_packs").upsert(packRow(pack)));
  },
  async updateWeekPack(id, patch) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const row = check(await supabase().from("week_packs").select("doc, updated_at").eq("id", id).maybeSingle()) as
        | { doc: WeekPack; updated_at: string }
        | null;
      if (!row) throw new Error(`Week ${id} not found`);
      const doc = row.doc;
      patch(doc);
      doc.updatedAt = new Date().toISOString();
      const updated = check(
        await supabase().from("week_packs").update(packRow(doc)).eq("id", id).eq("updated_at", row.updated_at).select("id"),
      ) as { id: string }[];
      if (updated.length) return doc;
    }
    throw new Error("Aggiornamento concorrente: riprova.");
  },
  async updateLead(id, patch) {
    const row = check(await supabase().from("leads").select("doc").eq("id", id).maybeSingle()) as { doc: Lead } | null;
    if (!row) throw new Error(`Request ${id} not found`);
    const lead = row.doc;
    patch(lead);
    check(await supabase().from("leads").update({ doc: lead }).eq("id", id));
    return lead;
  },
  async listOpenTalks() {
    const res = await supabase().from("open_talks").select("doc").order("date");
    if (res.error) {
      // Table not created yet (migration 005): the caller falls back to the dates in the code.
      if (res.error.code === "42P01" || res.error.code === "PGRST205" || /does not exist|schema cache/i.test(res.error.message)) return null;
      throw new Error(`Supabase: ${res.error.message}`);
    }
    const rows = res.data as { doc: OpenTalk }[];
    if (rows.length === 0) {
      // First use: copy the Open Talks written in the code into the table, once.
      const now = new Date().toISOString();
      const initial = OPEN_TOPICS.map((t) => ({ ...t, updatedAt: now }));
      check(await supabase().from("open_talks").upsert(initial.map(openTalkRow)));
      return initial;
    }
    return rows.map((r) => r.doc);
  },
  async listMembers() {
    const res = await supabase().from("members").select("doc");
    if (res.error) {
      if (res.error.code === "42P01" || res.error.code === "PGRST205" || /does not exist|schema cache/i.test(res.error.message)) return null;
      throw new Error(`Supabase: ${res.error.message}`);
    }
    return (res.data as { doc: Member }[]).map((r) => r.doc).sort((a, b) => a.name.localeCompare(b.name));
  },
  async getMemberByEmail(email) {
    const res = await supabase().from("members").select("doc").eq("email", email.toLowerCase()).maybeSingle();
    if (res.error) return undefined;
    return (res.data as { doc: Member } | null)?.doc;
  },
  async getMember(id) {
    const res = await supabase().from("members").select("doc").eq("id", id).maybeSingle();
    if (res.error) return undefined;
    return (res.data as { doc: Member } | null)?.doc;
  },
  async saveMember(m) {
    check(await supabase().from("members").upsert({ id: m.id, email: m.email.toLowerCase(), updated_at: new Date().toISOString(), doc: m }));
  },
  async deleteMember(id) {
    check(await supabase().from("members").delete().eq("id", id));
  },
  async saveOpenTalk(talk) {
    check(await supabase().from("open_talks").upsert(openTalkRow(talk)));
  },
  async deleteOpenTalk(id) {
    check(await supabase().from("open_talks").delete().eq("id", id));
  },
  async listLeads() {
    const rows = check(await supabase().from("leads").select("doc").order("created_at", { ascending: false }));
    return (rows as { doc: Lead }[]).map((r) => r.doc);
  },
  async listSocialPosts(week, limit = 200) {
    let q = supabase().from("social_posts").select("doc").order("updated_at", { ascending: false }).limit(limit);
    if (week) q = q.eq("week", week);
    return (check(await q) as { doc: SocialPost }[]).map((r) => r.doc);
  },
  async getSocialPost(id) {
    const row = check(await supabase().from("social_posts").select("doc").eq("id", id).maybeSingle());
    return (row as { doc: SocialPost } | null)?.doc;
  },
  async saveSocialPost(post) {
    check(await supabase().from("social_posts").upsert({ id: post.id, week: post.week, updated_at: post.updatedAt, doc: post }));
  },
  async deleteSocialPost(id) {
    check(await supabase().from("social_posts").delete().eq("id", id));
  },
};
