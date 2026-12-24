import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Situation } from "@/features/facturation/types";
import { getFacturationErrorMessage } from "@/features/facturation/components/situation-formatters";

type SituationReviewActionsProps = {
  selected: Situation | undefined;
  canValidate: boolean;
  canEditRole: boolean;
  isFinalized: boolean;
  actionPending: boolean;
  isAskingCorrection: boolean;
  correctionReason: string;
  workflowError: string | null;
  mutationError: unknown;
  onValidate: () => void;
  onAskCorrection: () => void;
  onCorrectionReasonChange: (value: string) => void;
  onRequestCorrection: (event: React.FormEvent<HTMLFormElement>) => void;
  onCancelCorrection: () => void;
};

export function SituationReviewActions({
  selected,
  canValidate,
  canEditRole,
  isFinalized,
  actionPending,
  isAskingCorrection,
  correctionReason,
  workflowError,
  mutationError,
  onValidate,
  onAskCorrection,
  onCorrectionReasonChange,
  onRequestCorrection,
  onCancelCorrection,
}: SituationReviewActionsProps) {
  return (
    <>
      {selected?.statut === "SOUMISE" && canValidate && !isFinalized && (
        <div className="border-t border-[#DEDED6] pt-4">
          <p className="text-sm text-[#41443D]">
            Vérifiez l’avancement avant de valider. La validation génère la
            facture de la période.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
              disabled={actionPending}
              onClick={onValidate}
            >
              <Check aria-hidden="true" />
              Valider et générer la facture
            </Button>
            {!isAskingCorrection && (
              <Button
                type="button"
                variant="outline"
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
                disabled={actionPending}
                onClick={onAskCorrection}
              >
                Demander une correction
              </Button>
            )}
          </div>
          {isAskingCorrection && (
            <form
              onSubmit={onRequestCorrection}
              className="mt-3 flex flex-wrap gap-2"
            >
              <Input
                value={correctionReason}
                onChange={(event) =>
                  onCorrectionReasonChange(event.target.value)
                }
                maxLength={2000}
                required
                placeholder="Expliquez les modifications attendues"
                aria-label="Motif de correction"
                className="h-10 min-w-60 flex-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
              />
              <Button
                type="submit"
                variant="outline"
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
                disabled={actionPending || !correctionReason.trim()}
              >
                Envoyer la demande
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="min-h-10 rounded-[4px]"
                onClick={onCancelCorrection}
              >
                Annuler
              </Button>
            </form>
          )}
        </div>
      )}
      {selected?.statut === "SOUMISE" && !canValidate && (
        <p className="border-t border-[#DEDED6] pt-4 text-sm text-[#74766E]">
          Situation transmise. Elle sera traitée par le patron.
        </p>
      )}
      {!selected && !canEditRole && (
        <p className="text-sm text-[#74766E]">
          La préparation d’une situation est réservée au patron et au
          conducteur.
        </p>
      )}
      {selected &&
        ["BROUILLON", "A_CORRIGER"].includes(selected.statut) &&
        !canEditRole && (
          <p className="border-t border-[#DEDED6] pt-4 text-sm text-[#74766E]">
            La mise à jour de l’avancement est réservée au patron ou au
            conducteur du chantier.
          </p>
        )}
      {selected?.statut === "REFUSEE" && (
        <p className="border-t border-[#DEDED6] pt-4 text-sm text-red-800">
          Cette situation a été refusée et ne peut plus être modifiée.
        </p>
      )}
      {(workflowError || mutationError) && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {workflowError ?? getFacturationErrorMessage(mutationError)}
        </p>
      )}
    </>
  );
}
