import { NextResponse } from "next/server";
import { listLeads } from "@/lib/store";
import { BOOKABLES, openTalkBookable } from "@/data/sessions";
import { getOpenTalks } from "@/lib/openTalks";
import { notionReady, syncLeadToNotion } from "@/lib/notion";
import { errorResponse } from "@/lib/api";

export const maxDuration = 300;

/** Studio only (middleware): copies the requests already in Supabase into the Notion CRM, oldest first.
 *  Safe to run again: people are matched by email, sessions by id, attendance by person + session. */
export async function POST() {
  try {
    if (!notionReady()) return NextResponse.json({ error: "Notion non collegato: manca NOTION_TOKEN su Vercel." }, { status: 400 });
    const { talks } = await getOpenTalks();
    const leads = [...(await listLeads())].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    let ok = 0;
    const failed: string[] = [];
    for (const lead of leads) {
      const talk = talks.find((t) => t.id === lead.sessionId);
      const bookable = talk ? openTalkBookable(talk, 0) : BOOKABLES.find((b) => b.id === lead.sessionId);
      const session = lead.sessionId && lead.sessionId !== "level-test"
        ? { id: lead.sessionId, title: bookable?.title ?? lead.sessionTitle ?? lead.sessionId, kind: bookable?.kind, date: talk?.date }
        : undefined;
      if (await syncLeadToNotion(lead, session)) ok++;
      else failed.push(lead.id);
    }
    return NextResponse.json({ ok, failed, total: leads.length });
  } catch (err) {
    return errorResponse(err);
  }
}
