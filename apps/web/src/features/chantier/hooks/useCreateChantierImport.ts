"use client";

import { useState } from "react";
import type { UseFormSetValue } from "react-hook-form";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";
import type { CreateChantierFormData } from "@/features/chantier/schemas";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";
import {
  createEmptyImportedTask,
  prepareImportedTasks,
  toImportedTask,
  updateImportedTask,
} from "@/features/chantier/imported-task.utils";

function toDateInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function useCreateChantierImport(
  setValue: UseFormSetValue<CreateChantierFormData>,
) {
  const confirmImport = useConfirmDocumentImport();
  const [importId, setImportId] = useState<string | null>(null);
  const [importDraft, setImportDraft] = useState<DocumentImportDraft | null>(
    null,
  );
  const [importedTasks, setImportedTasks] = useState<ImportedTask[]>([]);
  const [taskError, setTaskError] = useState<string | null>(null);

  function applyImportedDocument(
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) {
    setImportId(documentImport.id);
    setImportDraft(documentImport.draft);
    if (documentImport.draft.context !== "CREATION_CHANTIER") return;
    const fields = documentImport.draft.chantier;
    setValue("name", fields.name.value ?? "");
    setValue("address", fields.address.value ?? "");
    setValue("client", fields.client.value ?? "");
    if (fields.budgetMainOeuvre.value !== null) {
      setValue("budgetMainOeuvre", fields.budgetMainOeuvre.value);
    }
    if (fields.budgetMateriaux.value !== null) {
      setValue("budgetMateriaux", fields.budgetMateriaux.value);
    }
    if (fields.prixVenteHT.value !== null) {
      setValue("prixVenteHT", fields.prixVenteHT.value);
    }
    if (fields.coefficient.value !== null) {
      setValue("coefficient", fields.coefficient.value);
    }
    if (fields.zoneCategorie.value !== null) {
      setValue("zoneCategorie", fields.zoneCategorie.value);
    }
    if (fields.startDate.value) {
      setValue("startDate", toDateInput(fields.startDate.value));
    }
    setValue("endDate", toDateInput(fields.endDate.value));
    setImportedTasks(
      documentImport.draft.taches.map((task, index) =>
        toImportedTask(
          task,
          documentImport.draft.context === "CREATION_CHANTIER"
            ? documentImport.draft.reconciliation?.taskReviews.find(
                (review) => review.taskIndex === index,
              )
            : undefined,
        ),
      ),
    );
  }

  function updateTaskField(
    taskId: string,
    key: EditableImportedTaskField,
    value: string,
  ) {
    setImportedTasks((current) =>
      updateImportedTask(current, taskId, key, value),
    );
  }

  function prepareTasks() {
    const result = prepareImportedTasks(importedTasks);
    if ("error" in result) {
      setTaskError(result.error);
      return null;
    }
    setTaskError(null);
    return result.tasks;
  }

  function abandonImport() {
    setImportId(null);
    setImportDraft(null);
    setImportedTasks([]);
  }

  return {
    abandonImport,
    applyImportedDocument,
    confirmImport,
    createEmptyTask: () =>
      setImportedTasks((current) => [...current, createEmptyImportedTask()]),
    importDraft,
    importId,
    importedTasks,
    onConfirmed: () => setImportId(null),
    prepareTasks,
    removeTask: (taskId: string) =>
      setImportedTasks((current) =>
        current.filter((task) => task.id !== taskId),
      ),
    taskError,
    updateTaskField,
  };
}
