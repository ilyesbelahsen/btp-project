"use client";

import { useState } from "react";
import { useChantier, useTachesChantier } from "@/features/chantier/hooks/useChantiers";
import {
  createEmptyImportedTask,
  toImportedTask,
  updateImportedTask,
} from "@/features/chantier/imported-task.utils";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";
import type { TacheDevisInput } from "@/features/chantier/types";

export function useOcrImport(chantierId: string) {
  const chantierQuery = useChantier(chantierId);
  const tasksQuery = useTachesChantier(chantierId);
  const confirmImport = useConfirmDocumentImport();
  const [importId, setImportId] = useState<string | null>(null);
  const [importedTasks, setImportedTasks] = useState<ImportedTask[]>([]);
  const [taskError, setTaskError] = useState<string | null>(null);

  function applyImportedDocument(
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) {
    if (documentImport.draft.context !== "TACHES") return;
    setImportId(documentImport.id);
    setImportedTasks(
      documentImport.draft.taches.map((task) => toImportedTask(task)),
    );
    setTaskError(null);
  }

  function updateTask(
    taskId: string,
    key: EditableImportedTaskField,
    value: string,
  ) {
    setImportedTasks((current) =>
      updateImportedTask(current, taskId, key, value),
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

  function abandonImport() {
    setImportId(null);
    setImportedTasks([]);
  }

  return {
    abandonImport,
    addTask: () =>
      setImportedTasks((current) => [...current, createEmptyImportedTask()]),
    applyImportedDocument,
    chantierName: chantierQuery.isError
      ? chantierId
      : (chantierQuery.data?.name ?? chantierId),
    confirmImport,
    confirmTasks,
    importId,
    importedTasks,
    isChantierLoading: chantierQuery.isLoading,
    removeTask: (taskId: string) =>
      setImportedTasks((current) =>
        current.filter((task) => task.id !== taskId),
      ),
    tasksQuery,
    taskError,
    updateTask,
  };
}
