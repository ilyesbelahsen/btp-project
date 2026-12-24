"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import { DocumentDraftStatus } from "@/features/document-import/components/DocumentDraftIndicator";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentDraftField,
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
import type {
  CreateChantierDto,
  TacheDevisInput,
} from "@/features/chantier/types";

type ImportedTask = {
  id: string;
  libelle: string;
  prixVenduHT: string;
  budgetMainOeuvre: string;
  budgetMateriaux: string;
  review?: {
    sourceDocumentIds: string[];
    status: "UNIQUE" | "FUSIONNE" | "DOUBLON_POTENTIEL";
    note: string | null;
  };
  states: {
    libelle: DocumentDraftField<string>["state"];
    prixVenduHT: DocumentDraftField<number>["state"];
    budgetMainOeuvre: DocumentDraftField<number>["state"];
    budgetMateriaux: DocumentDraftField<number>["state"];
  };
};

function getApiErrorMessage(error: unknown) {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return "Une erreur est survenue. Vérifiez les informations saisies.";
  }
  const response = error.response;
  if (
    typeof response !== "object" ||
    response === null ||
    !("data" in response)
  ) {
    return "Une erreur est survenue. Vérifiez les informations saisies.";
  }
  const body = response.data;
  const message =
    typeof body === "object" && body !== null && "message" in body
      ? body.message
      : undefined;
  return Array.isArray(message)
    ? message.join(", ")
    : typeof message === "string"
      ? message
      : "Une erreur est survenue. Vérifiez les informations saisies.";
}

function toDateInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function toImportedTask(
  task: Extract<DocumentImportDraft, { context: "TACHES" }>["taches"][number],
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

function getSourceFileNames(
  sourceIds: string[],
  sourceNames: Map<string, string>,
) {
  return sourceIds.map((id) => sourceNames.get(id) ?? id).join(", ");
}

type EditableTaskField =
  | "libelle"
  | "prixVenduHT"
  | "budgetMainOeuvre"
  | "budgetMateriaux";

const formControlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]";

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
    watch,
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
  const budgetMainOeuvreSaisi = watch("budgetMainOeuvre");
  const budgetMateriauxSaisi = watch("budgetMateriaux");
  const coefficientSaisi = watch("coefficient");
  const prixVenteSaisi = watch("prixVenteHT");
  const retenueGarantieActive = watch("retenueGarantieActive");
  const tauxRetenueGarantie = watch("tauxRetenueGarantie");
  const budgetTotalEstime =
    (Number(budgetMainOeuvreSaisi) || 0) + (Number(budgetMateriauxSaisi) || 0);
  const margeEstimee =
    (Number(prixVenteSaisi) || 0) -
    budgetTotalEstime * (Number(coefficientSaisi) || 0);
  const reconciliation =
    importDraft?.context === "CREATION_CHANTIER"
      ? importDraft.reconciliation
      : undefined;
  const sourceNames = new Map(
    (reconciliation?.documents ?? []).map((document) => [
      document.id,
      document.fileName,
    ]),
  );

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
    key: EditableTaskField,
    value: string,
  ) {
    setImportedTasks((current) =>
      current.map((task) =>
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
      ),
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
          {reconciliation && (
            <div className="space-y-2 rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-3 text-xs text-[#252823]">
              <p className="font-semibold">
                Documents analysés ({reconciliation.documents.length})
              </p>
              <ul className="list-inside list-disc">
                {reconciliation.documents.map((document, index) => (
                  <li key={document.id}>
                    Document {index + 1} — {document.fileName}
                  </li>
                ))}
              </ul>
              {reconciliation.notes.map((note, index) => (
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
                ["Nom du chantier", importDraft.chantier.name],
                ["Adresse", importDraft.chantier.address],
                ["Client", importDraft.chantier.client],
                [
                  "Budget main-d’œuvre HT",
                  importDraft.chantier.budgetMainOeuvre,
                ],
                ["Budget matériaux HT", importDraft.chantier.budgetMateriaux],
                ["Prix de vente HT", importDraft.chantier.prixVenteHT],
                ["Coefficient", importDraft.chantier.coefficient],
                ["Catégorie de zone", importDraft.chantier.zoneCategorie],
                ["Date de début", importDraft.chantier.startDate],
                ["Date de fin", importDraft.chantier.endDate],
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
            {importedTasks.map((task, index) => (
              <div
                key={task.id}
                className="space-y-3 rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-3"
              >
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
                      {getSourceFileNames(
                        task.review.sourceDocumentIds,
                        sourceNames,
                      )}
                    </p>
                    {task.review.note && <p>{task.review.note}</p>}
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`imported-task-${task.id}`}>
                    Tâche {index + 1}
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Retirer la tâche ${index + 1}`}
                    onClick={() =>
                      setImportedTasks((current) =>
                        current.filter((entry) => entry.id !== task.id),
                      )
                    }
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
                        updateTaskField(task.id, "libelle", event.target.value)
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
                          updateTaskField(task.id, key, event.target.value)
                        }
                      />
                      <DocumentDraftStatus state={task.states[key]} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setImportedTasks((current) => [
                  ...current,
                  {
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
                  },
                ])
              }
            >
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
      )}
      {mutation.isError || confirmImport.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {getApiErrorMessage(mutation.error ?? confirmImport.error)}
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="border-b border-[#DEDED6] pb-2">
          <h2 className="text-sm font-semibold text-[#252823]">
            Identification du chantier
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Les informations principales du projet.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nom du chantier *</Label>
            <Input
              id="name"
              className={formControlClassName}
              placeholder="Résidence Les Cèdres"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="client">Client *</Label>
            <Input
              id="client"
              className={formControlClassName}
              placeholder="Nom du client"
              aria-invalid={!!errors.client}
              {...register("client")}
            />
            {errors.client ? (
              <p className="text-xs text-destructive">
                {errors.client.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="border-b border-[#DEDED6] pb-2">
          <h2 className="text-sm font-semibold text-[#252823]">
            Budget prévisionnel
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Répartition des coûts et marge cible.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="address">Adresse *</Label>
          <Input
            id="address"
            className={formControlClassName}
            placeholder="12 rue des Cèdres, 75001 Paris"
            aria-invalid={!!errors.address}
            {...register("address")}
          />
          {errors.address ? (
            <p className="text-xs text-destructive">{errors.address.message}</p>
          ) : null}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="budgetMainOeuvre">
              Budget main d&apos;œuvre HT (€) *
            </Label>
            <Input
              id="budgetMainOeuvre"
              className={formControlClassName}
              type="number"
              min={0}
              step={100}
              placeholder="210000"
              aria-invalid={!!errors.budgetMainOeuvre}
              {...register("budgetMainOeuvre", { valueAsNumber: true })}
            />
            <p className="text-xs text-[#74766E]">Interne + sous-traitance</p>
            {errors.budgetMainOeuvre ? (
              <p className="text-xs text-destructive">
                {errors.budgetMainOeuvre.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budgetMateriaux">Budget matériaux HT (€) *</Label>
            <Input
              id="budgetMateriaux"
              className={formControlClassName}
              type="number"
              min={0}
              step={100}
              placeholder="180000"
              aria-invalid={!!errors.budgetMateriaux}
              {...register("budgetMateriaux", { valueAsNumber: true })}
            />
            {errors.budgetMateriaux ? (
              <p className="text-xs text-destructive">
                {errors.budgetMateriaux.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prixVenteHT">Prix de vente HT (€) *</Label>
          <Input
            id="prixVenteHT"
            className={formControlClassName}
            type="number"
            min={0}
            step={100}
            placeholder="528000"
            aria-invalid={!!errors.prixVenteHT}
            {...register("prixVenteHT", { valueAsNumber: true })}
          />
          {errors.prixVenteHT ? (
            <p className="text-xs text-destructive">
              {errors.prixVenteHT.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="coefficient">Coefficient de calcul *</Label>
          <Input
            id="coefficient"
            className={formControlClassName}
            type="number"
            min={0.01}
            step="0.01"
            placeholder="1.20"
            aria-invalid={!!errors.coefficient}
            {...register("coefficient", { valueAsNumber: true })}
          />
          <p className="text-xs text-[#74766E]">
            Appliqué au budget total pour calculer la marge visée.
          </p>
          {errors.coefficient ? (
            <p className="text-xs text-destructive">
              {errors.coefficient.message}
            </p>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-md border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3">
            <p className="text-sm font-medium text-[#74766E]">
              Budget total (calculé)
            </p>
            <span className="text-sm font-bold tabular-nums text-[#252823]">
              {new Intl.NumberFormat("fr-FR", {
                style: "currency",
                currency: "EUR",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }).format(budgetTotalEstime)}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[#E8C2AF] bg-[#F4E6DE] px-4 py-3">
            <p className="text-sm font-medium text-[#252823]">
              Marge visée (calculée)
            </p>
            <span className="text-sm font-bold tabular-nums text-[#252823]">
              {new Intl.NumberFormat("fr-FR", {
                style: "currency",
                currency: "EUR",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }).format(margeEstimee)}
            </span>
          </div>
        </div>

        <div className="space-y-3 rounded-md border border-[#DEDED6] p-4">
          <label className="flex items-start gap-3 text-sm font-medium text-[#252823]">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-[#D86E3B]"
              {...register("retenueGarantieActive")}
            />
            Appliquer une retenue de garantie
          </label>
          {retenueGarantieActive && (
            <div className="space-y-1.5">
              <Label htmlFor="tauxRetenueGarantie">
                Pourcentage du prix de vente HT *
              </Label>
              <Input
                id="tauxRetenueGarantie"
                className={formControlClassName}
                type="number"
                min="0.01"
                max="99.99"
                step="0.01"
                aria-invalid={!!errors.tauxRetenueGarantie}
                {...register("tauxRetenueGarantie", {
                  setValueAs: (value: string) =>
                    value === "" ? 0 : Number(value),
                })}
              />
              <p className="text-xs text-[#74766E]">
                Le plafond des tâches sera de{" "}
                {(100 - (Number(tauxRetenueGarantie) || 0)).toLocaleString(
                  "fr-FR",
                )}
                %. La retenue estimée est de{" "}
                {new Intl.NumberFormat("fr-FR", {
                  style: "currency",
                  currency: "EUR",
                }).format(
                  ((Number(prixVenteSaisi) || 0) *
                    (Number(tauxRetenueGarantie) || 0)) /
                    100,
                )}{" "}
                HT.
              </p>
              {errors.tauxRetenueGarantie && (
                <p className="text-xs text-destructive">
                  {errors.tauxRetenueGarantie.message}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="border-b border-[#DEDED6] pb-2">
          <h2 className="text-sm font-semibold text-[#252823]">
            Planification
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Zone et calendrier prévisionnel.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="zoneCategorie">Catégorie de zone *</Label>
          <Select
            id="zoneCategorie"
            className={formControlClassName}
            aria-invalid={!!errors.zoneCategorie}
            {...register("zoneCategorie", { valueAsNumber: true })}
          >
            <option value={1}>Zone 1</option>
            <option value={2}>Zone 2</option>
            <option value={3}>Zone 3</option>
            <option value={4}>Zone 4</option>
          </Select>
          {errors.zoneCategorie ? (
            <p className="text-xs text-destructive">
              {errors.zoneCategorie.message}
            </p>
          ) : null}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="startDate">Date de début *</Label>
            <Input
              id="startDate"
              className={formControlClassName}
              type="date"
              aria-invalid={!!errors.startDate}
              {...register("startDate")}
            />
            {errors.startDate ? (
              <p className="text-xs text-destructive">
                {errors.startDate.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="endDate">Date de fin prévisionnelle</Label>
            <Input
              id="endDate"
              className={formControlClassName}
              type="date"
              aria-invalid={!!errors.endDate}
              {...register("endDate")}
            />
            {errors.endDate ? (
              <p className="text-xs text-destructive">
                {errors.endDate.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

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
