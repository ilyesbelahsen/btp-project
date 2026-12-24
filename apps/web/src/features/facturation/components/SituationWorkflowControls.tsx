import { Check, FileText, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Situation } from "@/features/facturation/types";

type SituationWorkflowControlsProps = {
  selected: Situation | undefined;
  editable: boolean;
  taskCount: number;
  isReopening: boolean;
  canReopen: boolean;
  canValidate: boolean;
  isConducteur: boolean;
  isFinalized: boolean;
  actionPending: boolean;
  comment: string;
  onCommentChange: (value: string) => void;
  onCancelReopening: () => void;
  onSave: () => void;
  onSubmit: () => void;
  onValidate: () => void;
  onReopen: () => void;
};

export function SituationWorkflowControls({
  selected,
  editable,
  taskCount,
  isReopening,
  canReopen,
  canValidate,
  isConducteur,
  isFinalized,
  actionPending,
  comment,
  onCommentChange,
  onCancelReopening,
  onSave,
  onSubmit,
  onValidate,
  onReopen,
}: SituationWorkflowControlsProps) {
  return (
    <>
      {editable && taskCount > 0 && (
        <>
          <div className="border-t border-[#DEDED6] pt-4">
            <label className="block text-xs font-medium text-[#41443D]">
              Commentaire général (facultatif)
              <Input
                value={comment}
                onChange={(event) => onCommentChange(event.target.value)}
                maxLength={2000}
                placeholder="Ajouter un contexte utile à la validation"
                className="mt-1.5 h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm focus-visible:ring-[#D86E3B]"
              />
            </label>
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-[#DEDED6] pt-4">
            {isReopening && (
              <Button
                type="button"
                variant="ghost"
                className="mr-auto min-h-10 rounded-[4px] text-[#41443D]"
                disabled={actionPending}
                onClick={onCancelReopening}
              >
                Annuler la modification
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
              disabled={actionPending}
              onClick={onSave}
            >
              <FileText aria-hidden="true" />
              {selected?.statut === "A_CORRIGER"
                ? "Enregistrer les corrections"
                : "Enregistrer le brouillon"}
            </Button>
            {isConducteur && (
              <Button
                type="button"
                className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
                disabled={actionPending}
                onClick={onSubmit}
              >
                <Send aria-hidden="true" />
                Enregistrer et soumettre
              </Button>
            )}
            {canValidate && (
              <Button
                type="button"
                className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
                disabled={actionPending}
                onClick={onValidate}
              >
                <Check aria-hidden="true" />
                Enregistrer et valider
              </Button>
            )}
          </div>
        </>
      )}
      {canReopen && !isReopening && !isFinalized && (
        <div className="border-t border-[#DEDED6] pt-4">
          <p className="mb-2 text-xs text-[#74766E]">
            La facture n’a pas encore reçu de règlement. Vous pouvez rouvrir
            cette situation ; elle repassera en brouillon et la facture devra
            être renvoyée.
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
            onClick={onReopen}
          >
            <RotateCcw aria-hidden="true" />
            Rouvrir la situation
          </Button>
        </div>
      )}
    </>
  );
}
