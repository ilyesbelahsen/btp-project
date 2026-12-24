"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api-error";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";
import {
  CreateChantierSchema,
  type CreateChantierFormData,
} from "@/features/chantier/schemas";
import { useCreateChantier } from "@/features/chantier/hooks/useChantiers";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { PlanCapacityNotice } from "@/features/company/components/PlanCapacityNotice";
import { CreateChantierBudgetFields } from "@/features/chantier/components/CreateChantierBudgetFields";
import { CreateChantierBudgetSummary } from "@/features/chantier/components/CreateChantierBudgetSummary";
import { CreateChantierIdentityFields } from "@/features/chantier/components/CreateChantierIdentityFields";
import { ImportedChantierDraftReview } from "@/features/chantier/components/ImportedChantierDraftReview";
import { CreateChantierPlanningFields } from "@/features/chantier/components/CreateChantierPlanningFields";
import type {
  EditableImportedTaskField,
  ImportedTask,
} from "@/features/chantier/imported-task.types";
import {
  createEmptyImportedTask,
  toImportedTask,
  updateImportedTask,
} from "@/features/chantier/imported-task.utils";
import type {
  CreateChantierDto,
  TacheDevisInput,
} from "@/features/chantier/types";

function toDateInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function CreateChantierForm({
  onCreated,
  onCancel,
}: {
  onCreated?: () => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const mutation = useCreateChantier();
  const confirmImport = useConfirmDocumentImport();
  const plan = useCompanyPlan();
  const [importId, setImportId] = useState<string | null>(null);
  const [importDraft, setImportDraft] = useState<DocumentImportDraft | null>(
    null,
  );
  const [importedTasks, setImportedTasks] = useState<ImportedTask[]>([]);
  const [taskError, setTaskError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateChantierFormData>({
    resolver: zodResolver(CreateChantierSchema),
    defaultValues: {
      zoneCategorie: 1,
      retenueGarantieActive: false,
      tauxRetenueGarantie: 0,
    },
  });

  // US-001 : marge visée = prix de vente - (budget total × coefficient)
  // calculés côté API mais prévisualisés ici
  const budgetMainOeuvreSaisi = useWatch({
    control,
    name: "budgetMainOeuvre",
  });
  const budgetMateriauxSaisi = useWatch({
    control,
    name: "budgetMateriaux",
  });
  const coefficientSaisi = useWatch({ control, name: "coefficient" });
  const prixVenteSaisi = useWatch({ control, name: "prixVenteHT" });
  const retenueGarantieActive = useWatch({
    control,
    name: "retenueGarantieActive",
  });
  const tauxRetenueGarantie = useWatch({
    control,
    name: "tauxRetenueGarantie",
  });
  const budgetTotalEstime =
    (Number(budgetMainOeuvreSaisi) || 0) + (Number(budgetMateriauxSaisi) || 0);
  const margeEstimee =
    (Number(prixVenteSaisi) || 0) -
    budgetTotalEstime * (Number(coefficientSaisi) || 0);
  const finishCreation = () => {
    if (onCreated) onCreated();
    else router.push("/dashboard/chantiers");
  };

  const onSubmit = async (data: CreateChantierFormData) => {
    const chantier: CreateChantierDto = {
      ...data,
      budgetMainOeuvre: Number(data.budgetMainOeuvre),
      budgetMateriaux: Number(data.budgetMateriaux),
      coefficient: Number(data.coefficient),
      retenueGarantieActive: data.retenueGarantieActive,
      tauxRetenueGarantie: data.retenueGarantieActive
        ? Number(data.tauxRetenueGarantie)
        : 0,
      zoneCategorie: Number(data.zoneCategorie),
      endDate: data.endDate || undefined,
    };

    if (importId) {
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
        setTaskError("Chaque tâche doit avoir un libellé.");
        return;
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
        setTaskError("Vérifiez les montants des tâches.");
        return;
      }
      setTaskError(null);
      try {
        await confirmImport.mutateAsync({
          importId,
          confirmation: { chantier, taches: tasks },
        });
        setImportId(null);
        finishCreation();
      } catch {
        return;
      }
      return;
    }

    mutation.mutate(chantier, { onSuccess: finishCreation });
  };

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

  const isPending =
    isSubmitting || mutation.isPending || confirmImport.isPending;
  const activeChantierLimit = plan.data?.limits.activeChantiers;
  const canCreateChantier =
    plan.data !== undefined &&
    (activeChantierLimit === null ||
      (typeof activeChantierLimit === "number" &&
        plan.data.usage.activeChantiers < activeChantierLimit));

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-7">
      {plan.isError && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          Impossible de charger votre forfait. La création est temporairement
          indisponible.
        </p>
      )}
      {plan.data && (
        <PlanCapacityNotice plan={plan.data} resource="activeChantiers" />
      )}
      {canCreateChantier ? (
        <DocumentImportPanel
          context="CREATION_CHANTIER"
          allowMultiple
          importId={importId}
          onAnalyzed={applyImportedDocument}
          onAbandoned={() => {
            setImportId(null);
            setImportDraft(null);
            setImportedTasks([]);
          }}
        />
      ) : null}
      {importDraft?.context === "CREATION_CHANTIER" && (
        <ImportedChantierDraftReview
          draft={importDraft}
          tasks={importedTasks}
          taskError={taskError}
          onAddTask={() =>
            setImportedTasks((current) => [
              ...current,
              createEmptyImportedTask(),
            ])
          }
          onRemoveTask={(taskId) =>
            setImportedTasks((current) =>
              current.filter((task) => task.id !== taskId),
            )
          }
          onUpdateTask={updateTaskField}
        />
      )}
      {mutation.isError || confirmImport.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {getApiErrorMessage(
            mutation.error ?? confirmImport.error,
            "Une erreur est survenue. Vérifiez les informations saisies.",
          )}
        </div>
      ) : null}

      <CreateChantierIdentityFields register={register} errors={errors} />

      <section className="space-y-4">
        <div className="border-b border-[#DEDED6] pb-2">
          <h2 className="text-sm font-semibold text-[#252823]">
            Budget prévisionnel
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Répartition des coûts et marge cible.
          </p>
        </div>
        <CreateChantierBudgetFields register={register} errors={errors} />
        <CreateChantierBudgetSummary
          register={register}
          errors={errors}
          budgetTotal={budgetTotalEstime}
          estimatedMargin={margeEstimee}
          guaranteeActive={retenueGarantieActive}
          guaranteeRate={tauxRetenueGarantie}
          sellingPrice={prixVenteSaisi}
        />
      </section>

      <CreateChantierPlanningFields register={register} errors={errors} />

      <div className="flex flex-col-reverse items-stretch justify-end gap-3 border-t border-[#DEDED6] pt-5 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            onCancel ? onCancel() : router.push("/dashboard/chantiers")
          }
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={isPending || !canCreateChantier}>
          {isPending ? (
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
