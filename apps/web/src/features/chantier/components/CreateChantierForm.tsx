"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";
import { CreateChantierBudgetFields } from "@/features/chantier/components/CreateChantierBudgetFields";
import { CreateChantierBudgetSummary } from "@/features/chantier/components/CreateChantierBudgetSummary";
import { CreateChantierIdentityFields } from "@/features/chantier/components/CreateChantierIdentityFields";
import { CreateChantierPlanningFields } from "@/features/chantier/components/CreateChantierPlanningFields";
import { ImportedChantierDraftReview } from "@/features/chantier/components/ImportedChantierDraftReview";
import { useCreateChantierForm } from "@/features/chantier/hooks/useCreateChantierForm";

export function CreateChantierForm({
  onCreated,
  onCancel,
}: {
  onCreated?: () => void;
  onCancel?: () => void;
}) {
  const form = useCreateChantierForm({ onCreated, onCancel });

  return (
    <form onSubmit={form.formSubmit} noValidate className="space-y-7">
      {form.plan.isError && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          Impossible de charger votre forfait. La création est temporairement
          indisponible.
        </p>
      )}
      {form.plan.data && (
        <PlanCapacityNotice
          plan={form.plan.data}
          resource="activeChantiers"
        />
      )}
      {form.canCreateChantier && (
        <DocumentImportPanel
          context="CREATION_CHANTIER"
          allowMultiple
          importId={form.imported.importId}
          onAnalyzed={form.imported.applyImportedDocument}
          onAbandoned={form.imported.abandonImport}
        />
      )}
      {form.imported.importDraft?.context === "CREATION_CHANTIER" && (
        <ImportedChantierDraftReview
          draft={form.imported.importDraft}
          tasks={form.imported.importedTasks}
          taskError={form.imported.taskError}
          onAddTask={form.imported.createEmptyTask}
          onRemoveTask={form.imported.removeTask}
          onUpdateTask={form.imported.updateTaskField}
        />
      )}
      {(form.mutation.isError || form.imported.confirmImport.isError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {getApiErrorMessage(
            form.mutation.error ?? form.imported.confirmImport.error,
            "Une erreur est survenue. Vérifiez les informations saisies.",
          )}
        </div>
      )}
      <CreateChantierIdentityFields
        register={form.register}
        errors={form.errors}
      />
      <section className="space-y-4">
        <div className="border-b border-[#DEDED6] pb-2">
          <h2 className="text-sm font-semibold text-[#252823]">
            Budget prévisionnel
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Répartition des coûts et marge cible.
          </p>
        </div>
        <CreateChantierBudgetFields
          register={form.register}
          errors={form.errors}
        />
        <CreateChantierBudgetSummary
          register={form.register}
          errors={form.errors}
          budgetTotal={form.estimatedBudget}
          estimatedMargin={form.estimatedMargin}
          guaranteeActive={form.guaranteeActive}
          guaranteeRate={form.guaranteeRate}
          sellingPrice={form.sellingPrice}
        />
      </section>
      <CreateChantierPlanningFields
        register={form.register}
        errors={form.errors}
      />
      <div className="flex flex-col-reverse items-stretch justify-end gap-3 border-t border-[#DEDED6] pt-5 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          onClick={form.cancelCreation}
          disabled={form.isPending}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={form.isPending || !form.canCreateChantier}
        >
          {form.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Création…
            </>
          ) : (
            "Créer le chantier"
          )}
        </Button>
      </div>
    </form>
  );
}
