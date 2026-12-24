"use client";

import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateDepenseAssignmentFields } from "@/features/depense/components/CreateDepenseAssignmentFields";
import { CreateDepenseDetailsFields } from "@/features/depense/components/CreateDepenseDetailsFields";
import { CreateDepenseDocumentImport } from "@/features/depense/components/CreateDepenseDocumentImport";
import { useCreateDepenseForm } from "@/features/depense/hooks/useCreateDepenseForm";
import { getApiErrorMessage } from "@/lib/api-error";

export function CreateDepenseForm({ chantierId }: { chantierId: string }) {
  const form = useCreateDepenseForm(chantierId);

  return (
    <form
      onSubmit={form.handleSubmit}
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        <PlusCircle className="h-4 w-4 text-[#D86E3B]" />
        <span className="text-sm font-medium text-[#252823]">
          Nouvelle dépense
        </span>
      </div>
      <CreateDepenseDocumentImport
        chantierId={chantierId}
        importId={form.importId}
        importDraft={form.importDraft}
        onAnalyzed={form.applyImportedDocument}
        onAbandoned={form.abandonImport}
      />
      {form.noTask && (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
          Ce chantier n&apos;a aucune tâche. Ajoutez d&apos;abord une tâche pour
          pouvoir y rattacher une dépense.
        </p>
      )}
      {form.fournisseursError && (
        <p className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          Impossible de charger les {form.contactPluralLabel}.
        </p>
      )}
      {(form.mutation.isError || form.confirmImport.isError) && (
        <p className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {getApiErrorMessage(
            form.mutation.error ?? form.confirmImport.error,
            "Impossible d’enregistrer la dépense.",
          )}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <CreateDepenseAssignmentFields
          register={form.register}
          setValue={form.setValue}
          errors={form.errors}
          taches={form.taches}
          noTask={form.noTask}
          fournisseurs={form.fournisseurs}
          fournisseursLoading={form.fournisseursLoading}
          fournisseursError={form.fournisseursError}
          noFournisseur={form.noFournisseur}
          contactLabel={form.contactLabel}
          contactPluralLabel={form.contactPluralLabel}
        />
        <CreateDepenseDetailsFields
          register={form.register}
          errors={form.errors}
        />
      </div>
      <div className="mt-4 flex justify-end">
        <Button
          type="submit"
          size="sm"
          className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={
            form.mutation.isPending ||
            form.confirmImport.isPending ||
            form.noTask ||
            form.fournisseursLoading ||
            form.fournisseursError ||
            form.noFournisseur
          }
        >
          {form.mutation.isPending || form.confirmImport.isPending
            ? "Ajout en cours…"
            : "Ajouter la dépense"}
        </Button>
      </div>
    </form>
  );
}
