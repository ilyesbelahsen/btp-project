import type { DocumentImportDraft } from "@/features/document-import/schemas";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";
import type { TacheDevisInput } from "@/features/chantier/types";

type ImportedTaskDraft =
  | Extract<DocumentImportDraft, { context: "CREATION_CHANTIER" }>["taches"][number]
  | Extract<DocumentImportDraft, { context: "TACHES" }>["taches"][number];

export function toImportedTask(
  task: ImportedTaskDraft,
  review?: ImportedTask["review"],
): ImportedTask {
  return {
    id: crypto.randomUUID(),
    libelle: task.libelle.value ?? "",
    prixVenduHT: task.prixVenduHT.value?.toString() ?? "",
    budgetMainOeuvre: task.budgetMainOeuvre.value?.toString() ?? "",
    budgetMateriaux: task.budgetMateriaux.value?.toString() ?? "",
    ...(review && { review }),
    states: {
      libelle: task.libelle.state,
      prixVenduHT: task.prixVenduHT.state,
      budgetMainOeuvre: task.budgetMainOeuvre.state,
      budgetMateriaux: task.budgetMateriaux.state,
    },
  };
}

export function createEmptyImportedTask(): ImportedTask {
  return {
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
  };
}

export function getSourceFileNames(
  sourceIds: string[],
  sourceNames: Map<string, string>,
): string {
  return sourceIds.map((id) => sourceNames.get(id) ?? id).join(", ");
}

export function updateImportedTask(
  tasks: ImportedTask[],
  taskId: string,
  key: EditableImportedTaskField,
  value: string,
): ImportedTask[] {
  return tasks.map((task) =>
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
  );
}

export function prepareImportedTasks(
  importedTasks: ImportedTask[],
): { tasks: TacheDevisInput[] } | { error: string } {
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
  if (tasks.some((task) => !task.libelle)) {
    return { error: "Chaque tâche doit avoir un libellé." };
  }
  if (
    importedTasks.some((task) =>
      [
        [task.prixVenduHT, true],
        [task.budgetMainOeuvre, false],
        [task.budgetMateriaux, false],
      ].some(([amount, mustBePositive]) => {
        if (typeof amount !== "string" || amount === "") return false;
        const parsed = Number(amount);
        return (
          !Number.isFinite(parsed) ||
          parsed < 0 ||
          (mustBePositive === true && parsed === 0)
        );
      }),
    )
  ) {
    return { error: "Vérifiez les montants des tâches." };
  }
  return { tasks };
}
