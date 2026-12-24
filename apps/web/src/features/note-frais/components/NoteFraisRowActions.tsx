"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNoteFraisRowActions } from "@/features/note-frais/hooks/useNoteFraisRowActions";
import type { NoteFrais } from "@/features/note-frais/types";

export function NoteFraisRowActions({
  noteFrais,
  canValidate,
  readOnly,
}: {
  noteFrais: NoteFrais;
  canValidate: boolean;
  readOnly: boolean;
}) {
  const actions = useNoteFraisRowActions(noteFrais.id);

  if (readOnly || !canValidate) return null;

  return (
    <>
      {noteFrais.statut === "EN_ATTENTE" && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DEDED6] pt-3">
          <Button
            size="sm"
            className="rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={actions.control.isPending}
            onClick={actions.accept}
          >
            Valider
          </Button>
          {!actions.showRejection && (
            <Button
              size="sm"
              variant="outline"
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
              disabled={actions.control.isPending}
              onClick={() => actions.setShowRejection(true)}
            >
              Rejeter
            </Button>
          )}
          {actions.showRejection && (
            <form
              onSubmit={actions.reject}
              className="flex min-w-0 flex-1 flex-wrap gap-2"
            >
              <Input
                value={actions.motifRejet}
                onChange={(event) => actions.setMotifRejet(event.target.value)}
                maxLength={500}
                minLength={3}
                required
                placeholder="Motif du rejet (obligatoire)"
                aria-label="Motif du rejet"
                className="min-w-48 flex-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
              />
              <Button
                type="submit"
                size="sm"
                variant="destructive"
                disabled={
                  actions.control.isPending || actions.motifRejet.trim().length < 3
                }
              >
                Confirmer le rejet
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => actions.setShowRejection(false)}
              >
                Annuler
              </Button>
            </form>
          )}
        </div>
      )}
      {noteFrais.statut === "ACCEPTEE" && (
        <form
          onSubmit={actions.markReimbursed}
          className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Date du remboursement *
            <Input
              type="date"
              value={actions.dateRemboursement}
              onChange={(event) =>
                actions.setDateRemboursement(event.target.value)
              }
              required
              aria-label="Date du remboursement"
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            className="rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={
              actions.reimbursement.isPending || !actions.dateRemboursement
            }
          >
            {actions.reimbursement.isPending
              ? "Enregistrement…"
              : "Marquer remboursée"}
          </Button>
        </form>
      )}
      {(actions.control.isError || actions.reimbursement.isError) && (
        <p role="alert" className="mt-3 text-xs text-red-700">
          L&apos;action n&apos;a pas abouti. Vérifiez vos droits et réessayez.
        </p>
      )}
    </>
  );
}
