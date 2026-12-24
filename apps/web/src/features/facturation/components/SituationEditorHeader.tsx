import type { Situation } from "@/features/facturation/types";
import { formatMonth } from "@/features/facturation/components/situation-formatters";

function statusLabel(status: Situation["statut"] | undefined) {
  if (status === "SOUMISE") return "En attente de validation";
  if (status === "VALIDEE") return "Validée";
  if (status === "A_CORRIGER") return "À corriger";
  if (status === "REFUSEE") return "Refusée";
  if (status === "BROUILLON") return "Brouillon";
  return "À préparer";
}

export function SituationEditorHeader({
  selected,
  period,
}: {
  selected: Situation | undefined;
  period: string;
}) {
  const sectionTitle =
    selected?.statut === "SOUMISE"
      ? "Validation de la situation"
      : "Avancement des tâches";

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DEDED6] px-4 py-4 sm:px-5">
      <div>
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          {sectionTitle}
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#74766E]">
          {selected
            ? `${formatMonth(selected.periode)} · ${statusLabel(selected.statut)}`
            : `${formatMonth(period)} · Renseignez le cumul atteint pour chaque tâche.`}
        </p>
      </div>
      {selected && (
        <span className="rounded-[4px] bg-[#ECEBE5] px-2.5 py-1 text-xs font-semibold text-[#41443D]">
          {statusLabel(selected.statut)}
        </span>
      )}
    </div>
  );
}
