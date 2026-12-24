"use client";

import { useState } from "react";
import { AlertCircle, Check, FileText, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth.store";
import {
  useCreateSituation,
  useSituationAction,
  useUpdateSituation,
} from "@/features/facturation/hooks/useSituations";
import { SituationBillingPanel } from "@/features/facturation/components/SituationBillingPanel";
import {
  formatEuro,
  getFacturationErrorMessage,
  formatMonth,
} from "@/features/facturation/components/situation-formatters";
import type { Situation } from "@/features/facturation/types";
import type { TacheChantier } from "@/features/chantier/types";

function statusLabel(status: Situation["statut"] | undefined) {
  if (status === "SOUMISE") return "En attente de validation";
  if (status === "VALIDEE") return "Validée";
  if (status === "A_CORRIGER") return "À corriger";
  if (status === "REFUSEE") return "Refusée";
  if (status === "BROUILLON") return "Brouillon";
  return "À préparer";
}

function initialProgress(
  selected: Situation | undefined,
  previous: Situation | undefined,
  tasks: TacheChantier[],
) {
  const progress: Record<string, number> = {};
  for (const task of tasks) progress[task.id] = 0;
  for (const line of (selected ?? previous)?.lignes ?? []) {
    progress[line.tacheId] = line.avancementCumule;
  }
  return progress;
}

export function SituationEditor({
  chantierId,
  period,
  selected,
  previous,
  tasks,
  avancementMax,
  rulesAvailable,
  isFinalized,
}: {
  chantierId: string;
  period: string;
  selected: Situation | undefined;
  previous: Situation | undefined;
  tasks: TacheChantier[];
  avancementMax: number;
  rulesAvailable: boolean;
  isFinalized: boolean;
}) {
  const [progress, setProgress] = useState(() =>
    initialProgress(selected, previous, tasks),
  );
  const [lineComments, setLineComments] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (selected?.lignes ?? []).map((line) => [
        line.tacheId,
        line.commentaire ?? "",
      ]),
    ),
  );
  const [comment, setComment] = useState(selected?.commentaire ?? "");
  const [isReopening, setIsReopening] = useState(false);
  const [isAskingCorrection, setIsAskingCorrection] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);
  const canValidate = ["ADMIN", "PATRON"].includes(user?.role ?? "");
  const canEditRole = ["ADMIN", "PATRON", "CONDUCTEUR"].includes(
    user?.role ?? "",
  );
  const createSituation = useCreateSituation(chantierId);
  const updateSituation = useUpdateSituation(chantierId);
  const situationAction = useSituationAction(chantierId);
  const canReopen =
    canValidate &&
    selected?.statut === "VALIDEE" &&
    Boolean(
      selected.facture &&
      ["ENVOYEE", "PARTIELLEMENT_ENCAISSEE", "EN_RETARD"].includes(
        selected.facture.statut,
      ) &&
      selected.facture.montantEncaisse === 0 &&
      selected.facture.encaissements.length === 0,
    );
  const editableStatus =
    !selected ||
    selected.statut === "BROUILLON" ||
    selected.statut === "A_CORRIGER" ||
    (canReopen && isReopening);
  const editable =
    rulesAvailable && !isFinalized && canEditRole && editableStatus;
  const actionPending =
    createSituation.isPending ||
    updateSituation.isPending ||
    situationAction.isPending;
  const mutationError = createSituation.isError
    ? createSituation.error
    : updateSituation.isError
      ? updateSituation.error
      : situationAction.isError
        ? situationAction.error
        : null;

  function createLines() {
    return tasks.map((task) => ({
      tacheId: task.id,
      avancementCumule: progress[task.id] ?? 0,
      commentaire: lineComments[task.id]?.trim() || undefined,
    }));
  }

  async function saveSituation() {
    const dto = { lignes: createLines(), commentaire: comment };
    return selected
      ? updateSituation.mutateAsync({ situationId: selected.id, dto })
      : createSituation.mutateAsync({ periode: period, ...dto });
  }

  async function runWorkflow(action: "save" | "submit" | "validate") {
    setWorkflowError(null);
    let saved = false;
    try {
      const situation = await saveSituation();
      saved = true;
      if (action === "submit") {
        await situationAction.mutateAsync({
          action: "submit",
          situationId: situation.id,
        });
      }
      if (action === "validate") {
        await situationAction.mutateAsync({
          action: "validate",
          situationId: situation.id,
        });
      }
      setIsReopening(false);
    } catch (error) {
      const message = getFacturationErrorMessage(error);
      setWorkflowError(
        action !== "save" && saved
          ? `Avancement enregistré, mais l’action a échoué : ${message}`
          : message,
      );
    }
  }

  function validateSubmittedSituation() {
    if (!selected) return;
    setWorkflowError(null);
    situationAction.mutate({
      action: "validate",
      situationId: selected.id,
    });
  }

  function requestCorrection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !correctionReason.trim()) return;
    setWorkflowError(null);
    situationAction.mutate(
      {
        action: "correction",
        situationId: selected.id,
        motif: correctionReason.trim(),
      },
      {
        onSuccess: () => {
          setIsAskingCorrection(false);
          setCorrectionReason("");
        },
      },
    );
  }

  const sectionTitle =
    selected?.statut === "SOUMISE"
      ? "Validation de la situation"
      : "Avancement des tâches";

  return (
    <section className="overflow-hidden rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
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

      <div className="space-y-4 p-4 sm:p-5">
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

        {tasks.length === 0 ? (
          <p className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Aucune tâche n’est configurée. Ajoutez les tâches du devis avant de
            préparer une situation.
          </p>
        ) : (
          <>
            {previous && (
              <p className="text-xs text-[#74766E]">
                Les cumuls validés de {formatMonth(previous.periode)} sont
                repris comme point de départ. Seules les évolutions de la
                période seront facturées.
              </p>
            )}
            {!selected && !previous && (
              <p className="text-xs text-[#74766E]">
                Première situation du chantier : le cumul précédent est de 0 %.
              </p>
            )}
            <div className="space-y-2">
              {tasks.map((task) => {
                const currentLine = selected?.lignes.find(
                  (line) => line.tacheId === task.id,
                );
                const previousLine = previous?.lignes.find(
                  (line) => line.tacheId === task.id,
                );
                return (
                  <div
                    key={task.id}
                    className="grid gap-3 rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-3 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-[#252823]">
                        {task.libelle}
                      </h3>
                      <p className="mt-1 text-xs text-[#74766E]">
                        Devis :{" "}
                        {task.prixVenduHT === null
                          ? "non renseigné"
                          : `${formatEuro(task.prixVenduHT)} HT`}
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        Cumul précédent :{" "}
                        {(previousLine?.avancementCumule ?? 0).toLocaleString(
                          "fr-FR",
                        )}{" "}
                        %
                      </p>
                      {(editable || currentLine?.commentaire) &&
                        (editable ? (
                          <Input
                            value={lineComments[task.id] ?? ""}
                            onChange={(event) =>
                              setLineComments({
                                ...lineComments,
                                [task.id]: event.target.value,
                              })
                            }
                            maxLength={1000}
                            placeholder="Commentaire (facultatif)"
                            aria-label={`Commentaire pour ${task.libelle}`}
                            className="mt-2 h-9 rounded-[4px] border-[#DEDED6] bg-[#F6F5F1] text-xs focus-visible:ring-[#D86E3B]"
                          />
                        ) : (
                          <p className="mt-2 text-xs text-[#74766E]">
                            {currentLine?.commentaire}
                          </p>
                        ))}
                    </div>
                    <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#41443D] sm:block">
                      Cumul atteint
                      <span className="flex items-center gap-2 sm:mt-1.5">
                        <Input
                          type="number"
                          min={previousLine?.avancementCumule ?? 0}
                          max={avancementMax}
                          step="0.01"
                          disabled={!editable}
                          value={progress[task.id] ?? 0}
                          onChange={(event) =>
                            setProgress({
                              ...progress,
                              [task.id]: Number(event.target.value),
                            })
                          }
                          aria-label={`Cumul atteint pour ${task.libelle}`}
                          className="h-10 w-24 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-right tabular-nums focus-visible:ring-[#D86E3B]"
                        />
                        <span className="text-[#74766E]">%</span>
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-[#74766E]">
              Cumul maximum autorisé : {avancementMax.toLocaleString("fr-FR")}{" "}
              %.
              {editable && avancementMax < 100 && (
                <>
                  {" "}
                  Tâche terminée ? Indiquez{" "}
                  {avancementMax.toLocaleString("fr-FR")} %. Le chantier sera
                  affiché à 100 % dans le suivi de retenue après le règlement
                  complet de la facture de retour de garantie. L’historique des
                  situations conservera le cumul validé.
                </>
              )}
            </p>
          </>
        )}

        {editable && tasks.length > 0 && (
          <div className="border-t border-[#DEDED6] pt-4">
            <label className="block text-xs font-medium text-[#41443D]">
              Commentaire général (facultatif)
              <Input
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                maxLength={2000}
                placeholder="Ajouter un contexte utile à la validation"
                className="mt-1.5 h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-sm focus-visible:ring-[#D86E3B]"
              />
            </label>
          </div>
        )}

        {editable && tasks.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-[#DEDED6] pt-4">
            {isReopening && (
              <Button
                type="button"
                variant="ghost"
                className="mr-auto min-h-10 rounded-[4px] text-[#41443D]"
                disabled={actionPending}
                onClick={() => setIsReopening(false)}
              >
                Annuler la modification
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
              disabled={actionPending}
              onClick={() => runWorkflow("save")}
            >
              <FileText aria-hidden="true" />
              {selected?.statut === "A_CORRIGER"
                ? "Enregistrer les corrections"
                : "Enregistrer le brouillon"}
            </Button>
            {user?.role === "CONDUCTEUR" && (
              <Button
                type="button"
                className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
                disabled={actionPending}
                onClick={() => runWorkflow("submit")}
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
                onClick={() => runWorkflow("validate")}
              >
                <Check aria-hidden="true" />
                Enregistrer et valider
              </Button>
            )}
          </div>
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
              onClick={() => setIsReopening(true)}
            >
              <RotateCcw aria-hidden="true" />
              Rouvrir la situation
            </Button>
          </div>
        )}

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
                onClick={validateSubmittedSituation}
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
                  onClick={() => setIsAskingCorrection(true)}
                >
                  Demander une correction
                </Button>
              )}
            </div>
            {isAskingCorrection && (
              <form
                onSubmit={requestCorrection}
                className="mt-3 flex flex-wrap gap-2"
              >
                <Input
                  value={correctionReason}
                  onChange={(event) => setCorrectionReason(event.target.value)}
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
                  onClick={() => setIsAskingCorrection(false)}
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
      </div>

      {selected?.statut === "VALIDEE" && (
        <div className="border-t border-[#DEDED6] p-4 sm:p-5">
          <SituationBillingPanel
            key={`${selected.facture?.id ?? "sans-facture"}-${selected.facture?.montantEncaisse ?? 0}-${selected.facture?.statut ?? ""}`}
            chantierId={chantierId}
            period={period}
            facture={selected.facture}
            situationId={selected.id}
            montantFacturableHT={selected.montantFacturableHT}
          />
        </div>
      )}
    </section>
  );
}
