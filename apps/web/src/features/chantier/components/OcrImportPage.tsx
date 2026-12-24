"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/PageHeader";
import { DocumentDraftStatus } from "@/features/document-import/components/DocumentDraftIndicator";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";
import {
  useChantier,
  useTachesChantier,
} from "@/features/chantier/hooks/useChantiers";
import type { TacheDevisInput } from "@/features/chantier/types";

type ImportedTask = {
  id: string;
  libelle: string;
  prixVenduHT: string;
  budgetMainOeuvre: string;
  budgetMateriaux: string;
  states: {
    libelle: "TROUVE" | "AMBIGU" | "ABSENT";
    prixVenduHT: "TROUVE" | "AMBIGU" | "ABSENT";
    budgetMainOeuvre: "TROUVE" | "AMBIGU" | "ABSENT";
    budgetMateriaux: "TROUVE" | "AMBIGU" | "ABSENT";
  };
};
type EditableTaskField =
  | "libelle"
  | "prixVenduHT"
  | "budgetMainOeuvre"
  | "budgetMateriaux";

function toImportedTask(
  task: Extract<DocumentImportDraft, { context: "TACHES" }>["taches"][number],
): ImportedTask {
  return {
    id: crypto.randomUUID(),
    libelle: task.libelle.value ?? "",
    prixVenduHT: task.prixVenduHT.value?.toString() ?? "",
    budgetMainOeuvre: task.budgetMainOeuvre.value?.toString() ?? "",
    budgetMateriaux: task.budgetMateriaux.value?.toString() ?? "",
    states: {
      libelle: task.libelle.state,
      prixVenduHT: task.prixVenduHT.state,
      budgetMainOeuvre: task.budgetMainOeuvre.state,
      budgetMateriaux: task.budgetMateriaux.state,
    },
  };
}

export function OcrImportPage({ chantierId }: { chantierId: string }) {
  const { data: chantier, isLoading, isError } = useChantier(chantierId);
  const {
    data: existingTasks,
    isLoading: isTasksLoading,
    isError: isTasksError,
  } = useTachesChantier(chantierId);
  const confirmImport = useConfirmDocumentImport();
  const [importId, setImportId] = useState<string | null>(null);
  const [importedTasks, setImportedTasks] = useState<ImportedTask[]>([]);
  const [taskError, setTaskError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl p-6 text-sm text-[#74766E]">
        Chargement…
      </div>
    );
  }

  const chantierName = isError ? chantierId : (chantier?.name ?? chantierId);

  function applyImportedDocument(
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) {
    if (documentImport.draft.context !== "TACHES") return;
    setImportId(documentImport.id);
    setImportedTasks(documentImport.draft.taches.map(toImportedTask));
    setTaskError(null);
  }

  function changeTask(taskId: string, key: EditableTaskField, value: string) {
    setImportedTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              [key]: value,
              states: {
                ...task.states,
                [key]: value.trim() ? "TROUVE" : "ABSENT",
              },
            }
          : task,
      ),
    );
  }

  async function confirmTasks() {
    if (!importId) return;
    const tasks = importedTasks.map<TacheDevisInput>((task) => ({
      libelle: task.libelle.trim(),
      prixVenduHT: task.prixVenduHT ? Number(task.prixVenduHT) : null,
      budgetMainOeuvre: task.budgetMainOeuvre
        ? Number(task.budgetMainOeuvre)
        : null,
      budgetMateriaux: task.budgetMateriaux
        ? Number(task.budgetMateriaux)
        : null,
    }));
    if (tasks.length === 0 || tasks.some((task) => !task.libelle)) {
      setTaskError("Ajoutez au moins une tâche avec un libellé.");
      return;
    }
    if (
      importedTasks.some((task) =>
        [task.prixVenduHT, task.budgetMainOeuvre, task.budgetMateriaux].some(
          (amount) =>
            amount !== "" &&
            (!Number.isFinite(Number(amount)) || Number(amount) < 0),
        ),
      )
    ) {
      setTaskError("Vérifiez les montants saisis.");
      return;
    }

    setTaskError(null);
    try {
      await confirmImport.mutateAsync({
        importId,
        confirmation: { taches: tasks },
      });
      setImportId(null);
      setImportedTasks([]);
    } catch {
      return;
    }
  }

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl space-y-5">
        <PageHeader
          eyebrow="Import de devis"
          title={`Ajouter des tâches à ${chantierName}`}
          description="Les tâches existantes sont conservées. Seules les lignes confirmées seront ajoutées."
        />

        <DocumentImportPanel
          context="TACHES"
          chantierId={chantierId}
          importId={importId}
          onAnalyzed={applyImportedDocument}
          onAbandoned={() => {
            setImportId(null);
            setImportedTasks([]);
          }}
        />

        <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
          <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
            Tâches déjà présentes
          </h2>
          {isTasksLoading && (
            <p className="mt-2 text-sm text-[#74766E]">Chargement…</p>
          )}
          {isTasksError && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              Impossible de charger les tâches existantes.
            </p>
          )}
          {!isTasksLoading && !isTasksError && (
            <p className="mt-2 text-sm text-[#41443D]">
              {existingTasks?.length ?? 0} tâche(s) seront conservées.
            </p>
          )}
        </section>

        {importId && (
          <section className="space-y-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
            <div>
              <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
                Nouvelles tâches proposées
              </h2>
              <p className="mt-1 text-xs text-[#74766E]">
                Les champs financiers absents restent vides et ne sont pas
                calculés.
              </p>
            </div>
            {importedTasks.map((task, index) => (
              <div
                key={task.id}
                className="space-y-3 rounded-md border border-[#DEDED6] bg-[#F6F5F1] p-3"
              >
                <div className="flex items-center justify-between">
                  <Label htmlFor={`ocr-task-${task.id}`}>
                    Tâche {index + 1}
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="rounded-[4px] text-[#74766E] hover:bg-red-50 hover:text-red-700"
                    aria-label={`Retirer la tâche ${index + 1}`}
                    onClick={() =>
                      setImportedTasks((current) =>
                        current.filter((entry) => entry.id !== task.id),
                      )
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor={`ocr-task-${task.id}`}>Libellé</Label>
                    <Input
                      id={`ocr-task-${task.id}`}
                      value={task.libelle}
                      className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
                      onChange={(event) =>
                        changeTask(task.id, "libelle", event.target.value)
                      }
                    />
                    <DocumentDraftStatus state={task.states.libelle} />
                  </div>
                  {(
                    [
                      ["prixVenduHT", "Prix vendu HT (€)"],
                      ["budgetMainOeuvre", "Budget main-d’œuvre HT (€)"],
                      ["budgetMateriaux", "Budget matériaux HT (€)"],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className="space-y-1">
                      <Label htmlFor={`${key}-${task.id}`}>{label}</Label>
                      <Input
                        id={`${key}-${task.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={task[key]}
                        className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
                        onChange={(event) =>
                          changeTask(task.id, key, event.target.value)
                        }
                      />
                      <DocumentDraftStatus state={task.states[key]} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
                onClick={() =>
                  setImportedTasks((current) => [
                    ...current,
                    {
                      id: crypto.randomUUID(),
                      libelle: "",
                      prixVenduHT: "",
                      budgetMainOeuvre: "",
                      budgetMateriaux: "",
                      states: {
                        libelle: "ABSENT",
                        prixVenduHT: "ABSENT",
                        budgetMainOeuvre: "ABSENT",
                        budgetMateriaux: "ABSENT",
                      },
                    },
                  ])
                }
              >
                <Plus className="size-4" />
                Ajouter une ligne
              </Button>
              <Button
                type="button"
                className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
                disabled={confirmImport.isPending}
                onClick={() => void confirmTasks()}
              >
                {confirmImport.isPending
                  ? "Ajout en cours…"
                  : "Ajouter les tâches"}
              </Button>
            </div>
            {taskError && (
              <p role="alert" className="text-sm text-destructive">
                {taskError}
              </p>
            )}
            {confirmImport.isError && (
              <p role="alert" className="text-sm text-destructive">
                L’ajout a échoué. Les tâches existantes n’ont pas été modifiées.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
