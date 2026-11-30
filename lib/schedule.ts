import type { CalendarItem, Channel, Topic } from "./types";

// Weekly slots (Europe/Rome). Index 0 = first topic of the week, etc.
// dayOffset counts from the Wednesday that opens the publishing week.
const SLOTS: Record<Exclude<Channel, "newsletter">, { dayOffset: number; time: string }[]> = {
  linkedin: [
    { dayOffset: 0, time: "08:30" },
    { dayOffset: 1, time: "08:30" },
    { dayOffset: 6, time: "08:30" },
  ],
  instagram_carousel: [
    { dayOffset: 0, time: "12:30" },
    { dayOffset: 2, time: "12:30" },
    { dayOffset: 4, time: "12:30" },
  ],
  instagram_reel: [
    { dayOffset: 1, time: "18:30" },
    { dayOffset: 3, time: "18:30" },
    { dayOffset: 5, time: "18:30" },
  ],
};

/** Next Wednesday at least 48h from now, as a YYYY-MM-DD date. */
export function nextPublishingWednesday(now = new Date()) {
  const earliest = now.getTime() + 48 * 3600 * 1000;
  const d = new Date(earliest);
  d.setUTCDate(d.getUTCDate() + ((3 - d.getUTCDay() + 7) % 7));
  let date = d.toISOString().slice(0, 10);
  // The first slot of the week is Wednesday 08:30: if that's inside the 48h window, use next week.
  if (new Date(romeToIso(date, "08:30")).getTime() < earliest) date = addDays(date, 7);
  return date;
}

/** Converts a Rome wall-clock date+time to an ISO UTC string (handles CET/CEST). */
export function romeToIso(date: string, time: string) {
  const naive = new Date(`${date}T${time}:00Z`);
  const romeStr = naive.toLocaleString("en-US", { timeZone: "Europe/Rome", hour12: false });
  const asRome = new Date(romeStr + " UTC");
  const offset = asRome.getTime() - naive.getTime();
  return new Date(naive.getTime() - offset).toISOString();
}

function addDays(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Calendar items for one topic, using the slot of the given index (0–2). */
export function itemsForTopic(topic: Topic, slotIndex: number, wednesday: string): CalendarItem[] {
  const i = Math.min(slotIndex, 2);
  return (Object.keys(SLOTS) as (keyof typeof SLOTS)[]).map((channel) => {
    const slot = SLOTS[channel][i];
    return {
      id: `c-${topic.id}-${channel}-${Date.now().toString(36)}`,
      topicId: topic.id,
      channel,
      title: topic.title,
      publishAt: romeToIso(addDays(wednesday, slot.dayOffset), slot.time),
      status: "scheduled" as const,
    };
  });
}

export function isoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
