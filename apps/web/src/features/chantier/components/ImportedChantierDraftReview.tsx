import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocumentDraftStatus } from "@/features/document-import/components/DocumentDraftIndicator";
import type { DocumentImportDraft } from "@/features/document-import/schemas";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";
import { ImportedTaskCard } from "@/features/chantier/components/ImportedTaskCard";
import { getSourceFileNames } from "@/features/chantier/imported-task.utils";

type ImportedChantierDraft = Extract<
  DocumentImportDraft,
  { context: "CREATION_CHANTIER" }
>;

export function ImportedChantierDraftReview({
  draft,
  tasks,
  taskError,
  onAddTask,
  onRemoveTask,
  onUpdateTask,
}: {
  draft: ImportedChantierDraft;
  tasks: ImportedTask[];
  taskError: string | null;
  onAddTask: () => void;
  onRemoveTask: (taskId: string) => void;
  onUpdateTask: (
    taskId: string,
    key: EditableImportedTaskField,
    value: string,
  ) => void;
}) {
  const sourceNames = new Map(
    (draft.reconciliation?.documents ?? []).map((document) => [
      document.id,
      document.fileName,
    ]),
  );

  return (
    <section className="space-y-3 rounded-lg border border-[#DEDED6] bg-[#ECEBE5] p-4">
      <div>
        <h2 className="text-sm font-semibold text-[#252823]">
          Propositions extraites et synchronisées
        </h2>
        <p className="text-xs text-[#74766E]">
          Vérifiez chaque champ. Les champs absents restent à saisir ; les
          contradictions et doublons possibles demandent votre arbitrage.
        </p>
      </div>
      {draft.reconciliation && (
        <div className="space-y-2 rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-3 text-xs text-[#252823]">
          <p className="font-semibold">
            Documents analysés ({draft.reconciliation.documents.length})
          </p>
          <ul className="list-inside list-disc">
            {draft.reconciliation.documents.map((document, index) => (
              <li key={document.id}>
                Document {index + 1} — {document.fileName}
              </li>
            ))}
          </ul>
          {draft.reconciliation.notes.map((note, index) => (
            <div
              key={`${note.type}-${index}`}
              className="rounded border border-amber-300 bg-amber-50 p-2 text-amber-950"
            >
              <p className="font-semibold">
                {note.type === "CONTRADICTION"
                  ? "Valeurs contradictoires à vérifier"
                  : "Doublon possible à vérifier"}
              </p>
              <p>{note.message}</p>
              <p className="mt-1">
                Sources :{" "}
                {getSourceFileNames(note.sourceDocumentIds, sourceNames)}
              </p>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          [
            ["Nom du chantier", draft.chantier.name],
            ["Adresse", draft.chantier.address],
            ["Client", draft.chantier.client],
            ["Budget main-d’œuvre HT", draft.chantier.budgetMainOeuvre],
            ["Budget matériaux HT", draft.chantier.budgetMateriaux],
            ["Prix de vente HT", draft.chantier.prixVenteHT],
            ["Coefficient", draft.chantier.coefficient],
            ["Catégorie de zone", draft.chantier.zoneCategorie],
            ["Date de début", draft.chantier.startDate],
            ["Date de fin", draft.chantier.endDate],
          ] as const
        ).map(([fieldName, field]) => (
          <div
            key={fieldName}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="text-stone-700">{fieldName}</span>
            <DocumentDraftStatus state={field.state} />
          </div>
        ))}
      </div>
      <div className="space-y-3 border-t border-[#DEDED6] pt-3">
        <h3 className="text-sm font-semibold text-[#252823]">
          Tâches proposées — elles seront ajoutées avec le chantier
        </h3>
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
        <Button type="button" variant="outline" size="sm" onClick={onAddTask}>
          <Plus className="size-4" />
          Ajouter une tâche
        </Button>
      </div>
      {taskError && (
        <p role="alert" className="text-sm text-destructive">
          {taskError}
        </p>
      )}
    </section>
  );
}
