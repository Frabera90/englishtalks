import type { QcReport } from "@/lib/types";
import { Empty } from "./BriefView";
import { formatRome } from "@/components/ui";

const SEV: Record<QcReport["issues"][number]["severity"], [string, string]> = {
  blocker: ["Bloccante", "bg-bad-soft text-bad"],
  fix: ["Da sistemare", "bg-warn-soft text-warn"],
  note: ["Nota", "bg-paper-2 text-muted"],
};

export function QcView({ qc, stale }: { qc?: QcReport; stale: boolean }) {
  if (!qc) return <Empty text="Il controllo qualità non è ancora stato eseguito. Verifica ogni fatto rispetto alle fonti, la lunghezza delle citazioni, la lingua e i format." />;
  return (
    <div className="max-w-3xl">
      <div className={`mb-8 rounded-2xl p-6 ${qc.passed ? "bg-ok-soft" : "bg-bad-soft"}`}>
        <p className={`display text-3xl ${qc.passed ? "text-ok" : "text-bad"}`}>{qc.passed ? "Superato" : "Non superato"}</p>
        <p className="mt-1 text-[13px] text-ink-2">
          Eseguito {formatRome(qc.checkedAt)}{stale && " · i contenuti sono cambiati dopo: va ripetuto"}
        </p>
      </div>
      {qc.issues.length === 0 ? (
        <p className="text-muted">Nessun problema trovato.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {qc.issues.map((i, n) => (
            <li key={n} className="flex gap-4 py-4">
              <span className={`h-fit shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${SEV[i.severity][1]}`}>{SEV[i.severity][0]}</span>
              <div>
                <p className="text-[12px] font-semibold text-muted">{i.where}</p>
                <p className="text-[14px]">{i.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
