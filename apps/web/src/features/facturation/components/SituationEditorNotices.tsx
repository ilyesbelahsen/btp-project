import { AlertCircle } from "lucide-react";
import type { Situation } from "@/features/facturation/types";

export function SituationEditorNotices({
  selected,
  isFinalized,
  avancementMax,
  rulesAvailable,
}: {
  selected: Situation | undefined;
  isFinalized: boolean;
  avancementMax: number;
  rulesAvailable: boolean;
}) {
  return (
    <>
      {selected?.motifCorrection && (
        <div className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          <p>
            <strong className="font-semibold">Correction demandée :</strong>{" "}
            {selected.motifCorrection}
          </p>
        </div>
      )}
      {isFinalized && (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          La situation conserve son cumul de{" "}
          {avancementMax.toLocaleString("fr-FR")} % dans l’historique, car il
          reflète les montants facturés. Le suivi de retenue est distinct et
          passe à 100 % après le règlement complet. Les situations ne peuvent
          plus être modifiées.
        </p>
      )}
      {!rulesAvailable && (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Les règles du chantier ne sont pas disponibles. Réessayez avant de
          modifier ou transmettre cette situation.
        </p>
      )}
    </>
  );
}
