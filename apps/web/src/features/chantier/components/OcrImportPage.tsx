"use client";

import { PageHeader } from "@/components/shared/PageHeader";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import { useOcrImport } from "@/features/chantier/hooks/useOcrImport";
import { OcrImportedTasksReview } from "@/features/chantier/components/OcrImportedTasksReview";

export function OcrImportPage({ chantierId }: { chantierId: string }) {
  const form = useOcrImport(chantierId);

  if (form.isChantierLoading) {
    return (
      <div className="mx-auto max-w-3xl p-6 text-sm text-[#74766E]">
        Chargement…
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl space-y-5">
        <PageHeader
          eyebrow="Import de devis"
          title={`Ajouter des tâches à ${form.chantierName}`}
          description="Les tâches existantes sont conservées. Seules les lignes confirmées seront ajoutées."
        />
        <DocumentImportPanel
          context="TACHES"
          chantierId={chantierId}
          importId={form.importId}
          onAnalyzed={form.applyImportedDocument}
          onAbandoned={form.abandonImport}
        />
        <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
          <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
            Tâches déjà présentes
          </h2>
          {form.tasksQuery.isLoading && (
            <p className="mt-2 text-sm text-[#74766E]">Chargement…</p>
          )}
          {form.tasksQuery.isError && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              Impossible de charger les tâches existantes.
            </p>
          )}
          {!form.tasksQuery.isLoading && !form.tasksQuery.isError && (
            <p className="mt-2 text-sm text-[#41443D]">
              {form.tasksQuery.data?.length ?? 0} tâche(s) seront conservées.
            </p>
          )}
        </section>
        {form.importId && (
          <OcrImportedTasksReview
            tasks={form.importedTasks}
            taskError={form.taskError}
            isPending={form.confirmImport.isPending}
            hasError={form.confirmImport.isError}
            onAddTask={form.addTask}
            onRemoveTask={form.removeTask}
            onUpdateTask={form.updateTask}
            onConfirm={() => void form.confirmTasks()}
          />
        )}
      </div>
    </div>
  );
}
