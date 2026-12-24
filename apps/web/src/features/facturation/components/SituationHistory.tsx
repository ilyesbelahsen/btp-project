import type { Situation } from "@/features/facturation/types";
import { SituationHistoryItem } from "@/features/facturation/components/SituationHistoryItem";

export function SituationHistory({
  situations,
}: {
  situations: Situation[];
}) {
  if (situations.length === 0) return null;

  return (
    <section aria-labelledby="situation-history-title">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2
            id="situation-history-title"
            className="text-base font-medium tracking-[-0.025em] text-[#252823]"
          >
            Historique
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Chaque période conserve son cumul enregistré ; la retenue de
            garantie est suivie séparément.
          </p>
        </div>
        <span className="shrink-0 font-mono text-[10px] text-[#74766E]">
          {situations.length} période{situations.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="space-y-2">
        {situations.map((situation) => (
          <SituationHistoryItem key={situation.id} situation={situation} />
        ))}
      </div>
    </section>
  );
}
