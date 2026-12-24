import type { TacheChantier } from "@/features/chantier/types";
import type { Situation } from "@/features/facturation/types";

export function canReopenSituation(
  canValidate: boolean,
  selected: Situation | undefined,
) {
  return (
    canValidate &&
    selected?.statut === "VALIDEE" &&
    Boolean(
      selected.facture &&
      ["ENVOYEE", "PARTIELLEMENT_ENCAISSEE", "EN_RETARD"].includes(
        selected.facture.statut,
      ) &&
      selected.facture.montantEncaisse === 0 &&
      selected.facture.encaissements.length === 0,
    )
  );
}

export function createSituationLines(
  tasks: TacheChantier[],
  progress: Record<string, number>,
  lineComments: Record<string, string>,
) {
  return tasks.map((task) => ({
    tacheId: task.id,
    avancementCumule: progress[task.id] ?? 0,
    commentaire: lineComments[task.id]?.trim() || undefined,
  }));
}

export function canEditSituationStatus(
  selected: Situation | undefined,
  canReopen: boolean,
  isReopening: boolean,
) {
  return (
    !selected ||
    selected.statut === "BROUILLON" ||
    selected.statut === "A_CORRIGER" ||
    (canReopen && isReopening)
  );
}
