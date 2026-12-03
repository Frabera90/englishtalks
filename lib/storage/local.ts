import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { CalendarItem, Database, Lead, Member, Topic, WeekPack } from "@/lib/types";
import { SAMPLE_WEEKS } from "@/data/weekSample";
import type { Store } from "./types";
import { seed } from "@/data/seed";
import { OPEN_TOPICS } from "@/data/sessions";

// Local storage: a single JSON file (data/db.json), created from the seed on first run.
// Zero setup for local development. In production use the Supabase adapter.

const DB_PATH = path.join(process.cwd(), "data", "db.json");

let queue: Promise<unknown> = Promise.resolve();

let seeding: Promise<void> | null = null;

async function read(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return JSON.parse(raw) as Database;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    // First run: create the file from the seed exactly once, even under concurrent reads.
    seeding ??= write(structuredClone(seed));
    await seeding;
    return read();
  }
}

async function write(db: Database) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, DB_PATH);
}

/** Serialise read-modify-write cycles so concurrent requests don't clobber each other. */
function mutate<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await read();
    const result = await fn(db);
    await write(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

async function listTopics(): Promise<Topic[]> {
  const db = await read();
  return [...db.topics].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function getTopic(id: string): Promise<Topic | undefined> {
  const db = await read();
  return db.topics.find((t) => t.id === id);
}

function createTopic(topic: Topic) {
  return mutate((db) => {
    db.topics.push(topic);
    return topic;
  });
}

function updateTopic(id: string, patch: (t: Topic) => void) {
  return mutate((db) => {
    const t = db.topics.find((x) => x.id === id);
    if (!t) throw new Error(`Topic ${id} not found`);
    patch(t);
    return t;
  });
}

function deleteTopic(id: string) {
  return mutate((db) => {
    db.topics = db.topics.filter((t) => t.id !== id);
    db.calendar = db.calendar.filter((c) => c.topicId !== id);
  });
}

async function listCalendar(): Promise<CalendarItem[]> {
  const db = await read();
  return [...db.calendar].sort((a, b) => a.publishAt.localeCompare(b.publishAt));
}

function addCalendarItems(items: CalendarItem[]) {
  return mutate((db) => {
    db.calendar.push(...items);
    return items;
  });
}

function updateCalendarItem(id: string, patch: Partial<CalendarItem>) {
  return mutate((db) => {
    const item = db.calendar.find((c) => c.id === id);
    if (!item) throw new Error(`Calendar item ${id} not found`);
    Object.assign(item, patch);
    return item;
  });
}

function deleteCalendarItem(id: string) {
  return mutate((db) => {
    db.calendar = db.calendar.filter((c) => c.id !== id);
  });
}

export const localStore: Store = {
  listTopics,
  getTopic,
  createTopic: async (t) => { await createTopic(t); },
  updateTopic,
  deleteTopic,
  listCalendar,
  addCalendarItems: async (items) => { await addCalendarItems(items); },
  updateCalendarItem,
  deleteCalendarItem,
  addLead: async (lead: Lead) => {
    await mutate((db) => {
      (db.leads ||= []).push(lead);
    });
  },
  listLeads: async () => [...((await read()).leads ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  updateLead: (id, patch) =>
    mutate((db) => {
      const lead = (db.leads ?? []).find((l) => l.id === id);
      if (!lead) throw new Error(`Request ${id} not found`);
      patch(lead);
      return lead;
    }),
  listOpenTalks: async () => (await read()).openTalks ?? structuredClone(OPEN_TOPICS),
  saveOpenTalk: async (talk) => {
    await mutate((db) => {
      const list = (db.openTalks ??= structuredClone(OPEN_TOPICS));
      const i = list.findIndex((t) => t.id === talk.id);
      if (i >= 0) list[i] = talk;
      else list.push(talk);
    });
  },
  deleteOpenTalk: async (id) => {
    await mutate((db) => {
      db.openTalks = (db.openTalks ?? structuredClone(OPEN_TOPICS)).filter((t) => t.id !== id);
    });
  },
  listMembers: async () => [...((await read()).members ?? [])].sort((a, b) => a.name.localeCompare(b.name)),
  getMemberByEmail: async (email) => ((await read()).members ?? []).find((m) => m.email === email.toLowerCase()),
  getMember: async (id) => ((await read()).members ?? []).find((m) => m.id === id),
  saveMember: async (m: Member) => {
    await mutate((db) => {
      const list = (db.members ??= []);
      const i = list.findIndex((x) => x.id === m.id);
      if (i >= 0) list[i] = m;
      else list.push(m);
    });
  },
  deleteMember: async (id) => {
    await mutate((db) => { db.members = (db.members ?? []).filter((m) => m.id !== id); });
  },
  listWeekPacks: async () => packsOf(await read()),
  getWeekPack: async (id) => packsOf(await read()).find((p) => p.id === id),
  saveWeekPack: async (pack) => {
    await mutate((db) => {
      const list = (db.weekPacks = packsOf(db));
      const i = list.findIndex((p) => p.id === pack.id);
      if (i >= 0) list[i] = pack;
      else list.push(pack);
    });
  },
  updateWeekPack: (id, patch) =>
    mutate((db) => {
      const list = (db.weekPacks = packsOf(db));
      const pack = list.find((p) => p.id === id);
      if (!pack) throw new Error(`Week ${id} not found`);
      patch(pack);
      pack.updatedAt = new Date().toISOString();
      return pack;
    }),
  listSocialPosts: async (week, limit = 200) => {
    const all = [...((await read()).socialPosts ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return (week ? all.filter((p) => p.week === week) : all).slice(0, limit);
  },
  getSocialPost: async (id) => ((await read()).socialPosts ?? []).find((p) => p.id === id),
  saveSocialPost: async (post) => {
    await mutate((db) => {
      const list = (db.socialPosts ||= []);
      const i = list.findIndex((p) => p.id === post.id);
      if (i >= 0) list[i] = post;
      else list.push(post);
    });
  },
  deleteSocialPost: async (id) => {
    await mutate((db) => {
      db.socialPosts = (db.socialPosts ?? []).filter((p) => p.id !== id);
    });
  },
};

/** Older db.json files predate the programme: start them with the sample week. */
function packsOf(db: Database): WeekPack[] {
  const list = db.weekPacks ?? [];
  for (const sample of SAMPLE_WEEKS) if (!list.some((p) => p.id === sample.id)) list.push(structuredClone(sample));
  return list;
}
