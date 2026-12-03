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
export const listWeekPacks = () => store.listWeekPacks();
export const getWeekPack = (id: string) => store.getWeekPack(id);
export const saveWeekPack = (p: Parameters<typeof store.saveWeekPack>[0]) => store.saveWeekPack(p);
export const updateWeekPack = (id: string, patch: Parameters<typeof store.updateWeekPack>[1]) => store.updateWeekPack(id, patch);
export const listSocialPosts = (week?: string, limit?: number) => store.listSocialPosts(week, limit);
export const getSocialPost = (id: string) => store.getSocialPost(id);
export const saveSocialPost = (p: Parameters<typeof store.saveSocialPost>[0]) => store.saveSocialPost(p);
export const deleteSocialPost = (id: string) => store.deleteSocialPost(id);
export const updateLead = (id: string, patch: Parameters<typeof store.updateLead>[1]) => store.updateLead(id, patch);
export const listOpenTalks = () => store.listOpenTalks();
export const saveOpenTalk = (t: Parameters<typeof store.saveOpenTalk>[0]) => store.saveOpenTalk(t);
export const deleteOpenTalk = (id: string) => store.deleteOpenTalk(id);
export const listMembers = () => store.listMembers();
export const getMemberByEmail = (email: string) => store.getMemberByEmail(email);
export const getMember = (id: string) => store.getMember(id);
export const saveMember = (m: Parameters<typeof store.saveMember>[0]) => store.saveMember(m);
export const deleteMember = (id: string) => store.deleteMember(id);
