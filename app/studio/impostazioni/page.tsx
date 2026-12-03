import { integrationStatus } from "@/lib/integrations";
import { PageHeader } from "@/components/ui";
import { RepairAudio } from "@/components/studio/RepairAudio";
import { BulkLessons } from "@/components/studio/BulkLessons";
import { listWeekPacks } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const list = integrationStatus();
  const packs = (await listWeekPacks().catch(() => [])).filter((p) => !p.isSample).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  const items = packs.map((p) => ({ id: p.id, label: `Settimana ${p.week} · ${p.level}`, hasGlossary: Boolean(p.glossary), simplified: Boolean(p.simplifiedAt), hasAudio: Boolean(p.episode.audioUrl) }));
  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Configurazione" title="Impostazioni" />
      <p className="mb-8 max-w-2xl text-[14px] text-muted">
        Le chiavi si inseriscono nel file <code className="rounded bg-paper-2 px-1.5 py-0.5">.env.local</code> (in locale) o nelle variabili d'ambiente dell'hosting. Non vengono mai mostrate qui.
      </p>
      <BulkLessons items={items} />
      <RepairAudio />
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((i) => (
          <li key={i.key} className="rounded-2xl border border-line bg-card p-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="display text-2xl">{i.name}</p>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${i.connected ? "bg-ok-soft text-ok" : "bg-paper-2 text-muted"}`}>
                {i.connected ? "Collegato" : "Non collegato"}
              </span>
            </div>
            <p className="text-[13px] font-semibold">{i.role}</p>
            <p className="mt-1 text-[13px] text-muted">{i.detail}</p>
            <p className="mt-4 text-[12px] text-muted">{i.envVars.join(" · ")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
