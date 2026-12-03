import type { CalendarItem, Lead, Member, Topic, WeekPack } from "@/lib/types";
import type { OpenTalk } from "@/data/sessions";
import type { SocialPost } from "@/lib/social/types";

/** Everything the app needs from persistence. Two adapters: local JSON file and Supabase. */
export interface Store {
  listTopics(): Promise<Topic[]>;
  getTopic(id: string): Promise<Topic | undefined>;
  createTopic(topic: Topic): Promise<void>;
  updateTopic(id: string, patch: (t: Topic) => void): Promise<Topic>;
  deleteTopic(id: string): Promise<void>;
  listCalendar(): Promise<CalendarItem[]>;
  addCalendarItems(items: CalendarItem[]): Promise<void>;
  updateCalendarItem(id: string, patch: Partial<CalendarItem>): Promise<CalendarItem>;
  deleteCalendarItem(id: string): Promise<void>;
  addLead(lead: Lead): Promise<void>;
  listLeads(): Promise<Lead[]>;
  updateLead(id: string, patch: (l: Lead) => void): Promise<Lead>;
  /** null when the open_talks table does not exist yet (migration 005 not run). */
  listOpenTalks(): Promise<OpenTalk[] | null>;
  saveOpenTalk(talk: OpenTalk): Promise<void>;
  deleteOpenTalk(id: string): Promise<void>;
  listWeekPacks(): Promise<WeekPack[]>;
  getWeekPack(id: string): Promise<WeekPack | undefined>;
  saveWeekPack(pack: WeekPack): Promise<void>;
  updateWeekPack(id: string, patch: (p: WeekPack) => void): Promise<WeekPack>;
  /** Posts of one ISO week, or the most recent ones when week is omitted (used as the engine's memory). */
  listSocialPosts(week?: string, limit?: number): Promise<SocialPost[]>;
  getSocialPost(id: string): Promise<SocialPost | undefined>;
  saveSocialPost(post: SocialPost): Promise<void>;
  deleteSocialPost(id: string): Promise<void>;
  /** null when the members table does not exist yet (migration 006 not run). */
  listMembers(): Promise<Member[] | null>;
  getMemberByEmail(email: string): Promise<Member | undefined>;
  getMember(id: string): Promise<Member | undefined>;
  saveMember(member: Member): Promise<void>;
  deleteMember(id: string): Promise<void>;
}
