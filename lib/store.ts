import "server-only";
import { isSupabaseConfigured, supabaseStore } from "./storage/supabase";
import { localStore } from "./storage/local";

// Single entry point for persistence. Supabase when configured, local JSON file otherwise.
const store = isSupabaseConfigured() ? supabaseStore : localStore;

export const storageBackend = isSupabaseConfigured() ? "supabase" : "local";
export const listTopics = () => store.listTopics();
export const getTopic = (id: string) => store.getTopic(id);
export const createTopic = (t: Parameters<typeof store.createTopic>[0]) => store.createTopic(t);
export const updateTopic = (id: string, patch: Parameters<typeof store.updateTopic>[1]) => store.updateTopic(id, patch);
export const deleteTopic = (id: string) => store.deleteTopic(id);
export const listCalendar = () => store.listCalendar();
export const addCalendarItems = (items: Parameters<typeof store.addCalendarItems>[0]) => store.addCalendarItems(items);
export const updateCalendarItem = (id: string, patch: Parameters<typeof store.updateCalendarItem>[1]) => store.updateCalendarItem(id, patch);
export const deleteCalendarItem = (id: string) => store.deleteCalendarItem(id);
export const addLead = (lead: Parameters<typeof store.addLead>[0]) => store.addLead(lead);
export const listLeads = () => store.listLeads();
