"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ImportedTaskCard } from "@/features/chantier/components/ImportedTaskCard";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";

const sourceNames = new Map<string, string>();

export function OcrImportedTasksReview({
  tasks,
  taskError,
  isPending,
  hasError,
  onAddTask,
  onRemoveTask,
  onUpdateTask,
  onConfirm,
}: {
  tasks: ImportedTask[];
  taskError: string | null;
  isPending: boolean;
  hasError: boolean;
  onAddTask: () => void;
  onRemoveTask: (taskId: string) => void;
  onUpdateTask: (
    taskId: string,
    key: EditableImportedTaskField,
    value: string,
  ) => void;
  onConfirm: () => void;
}) {
  return (
    <section className="space-y-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
      <div>
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          Nouvelles tâches proposées
        </h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Les champs financiers absents restent vides et ne sont pas calculés.
        </p>
      </div>
      {tasks.map((task, index) => (
        <ImportedTaskCard
          key={task.id}
          task={task}
          index={index}
          sourceNames={sourceNames}
          onRemove={onRemoveTask}
          onUpdate={onUpdateTask}
        />
      ))}
      <div className="flex flex-wrap justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
          onClick={onAddTask}
        >
          <Plus className="size-4" />
          Ajouter une ligne
        </Button>
        <Button
          type="button"
          className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={isPending}
          onClick={onConfirm}
        >
          {isPending ? "Ajout en cours…" : "Ajouter les tâches"}
        </Button>
      </div>
      {taskError && (
        <p role="alert" className="text-sm text-destructive">
          {taskError}
        </p>
      )}
      {hasError && (
        <p role="alert" className="text-sm text-destructive">
          L’ajout a échoué. Les tâches existantes n’ont pas été modifiées.
        </p>
      )}
    </section>
  );
}
