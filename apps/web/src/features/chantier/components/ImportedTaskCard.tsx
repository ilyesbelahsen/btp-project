import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DocumentDraftStatus } from "@/features/document-import/components/DocumentDraftIndicator";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";
import { getSourceFileNames } from "@/features/chantier/imported-task.utils";
import { formControlClassName } from "@/lib/form-styles";

export function ImportedTaskCard({
  task,
  index,
  sourceNames,
  onRemove,
  onUpdate,
}: {
  task: ImportedTask;
  index: number;
  sourceNames: Map<string, string>;
  onRemove: (taskId: string) => void;
  onUpdate: (
    taskId: string,
    key: EditableImportedTaskField,
    value: string,
  ) => void;
}) {
  return (
    <div className="space-y-3 rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-3">
      {task.review && (
        <div
          className={
            task.review.status === "DOUBLON_POTENTIEL"
              ? "rounded bg-amber-50 px-2 py-1 text-xs text-amber-900"
              : "rounded bg-[#ECEBE5] px-2 py-1 text-xs text-[#74766E]"
          }
        >
          <p className="font-medium">
            {task.review.status === "FUSIONNE"
              ? "Tâche fusionnée depuis plusieurs documents"
              : task.review.status === "DOUBLON_POTENTIEL"
                ? "Doublon possible — vérifiez avant de conserver"
                : "Tâche unique"}
          </p>
          <p>
            Sources :{" "}
            {getSourceFileNames(task.review.sourceDocumentIds, sourceNames)}
          </p>
          {task.review.note && <p>{task.review.note}</p>}
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Tâche {index + 1}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Retirer la tâche ${index + 1}`}
          onClick={() => onRemove(task.id)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`imported-task-${task.id}`}>Libellé</Label>
          <Input
            id={`imported-task-${task.id}`}
            className={formControlClassName}
            value={task.libelle}
            onChange={(event) =>
              onUpdate(task.id, "libelle", event.target.value)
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
              className={formControlClassName}
              value={task[key]}
              onChange={(event) =>
                onUpdate(task.id, key, event.target.value)
              }
            />
            <DocumentDraftStatus state={task.states[key]} />
          </div>
        ))}
      </div>
    </div>
  );
}
