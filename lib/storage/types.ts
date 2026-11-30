import type { CalendarItem, Lead, Topic } from "@/lib/types";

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
}
