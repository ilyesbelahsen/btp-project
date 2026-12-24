"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useCreateDepense } from "@/features/depense/hooks/useDepenses";
import { useFournisseurs } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateDepenseSchema,
  type CreateDepenseFormData,
  type CreateDepenseFormInput,
} from "@/features/depense/schemas";
import {
  DEPENSE_CATEGORIE_LABELS,
  DEPENSE_CATEGORIE_SAISIE,
} from "@/features/depense/types";
import type { FournisseurType } from "@/features/fournisseur/types";
import { useTachesChantier } from "@/features/chantier/hooks/useChantiers";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import { DocumentDraftStatus } from "@/features/document-import/components/DocumentDraftIndicator";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";

type ApiError = {
  response?: { data?: { message?: string | string[] } };
};

function getApiErrorMessage(error: unknown) {
  const message = (error as ApiError).response?.data?.message;
  return Array.isArray(message)
    ? message.join(", ")
    : (message ?? "Impossible d’enregistrer la dépense.");
}

export function CreateDepenseForm({ chantierId }: { chantierId: string }) {
  const mutation = useCreateDepense(chantierId);
  const confirmImport = useConfirmDocumentImport();
  const [importId, setImportId] = useState<string | null>(null);
  const [importDraft, setImportDraft] = useState<DocumentImportDraft | null>(
    null,
  );
  const { data: taches, isLoading } = useTachesChantier(chantierId);
  const defaultValues = {
    categorie: "MATERIEL",
    tacheId: "",
    fournisseurId: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  } as const;
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateDepenseFormInput, unknown, CreateDepenseFormData>({
    resolver: zodResolver(CreateDepenseSchema),
    defaultValues,
  });
  const categorie = useWatch({ control, name: "categorie" });
  const fournisseurType: FournisseurType =
    categorie === "MATERIEL" ? "MATERIAUX" : "SOUS_TRAITANCE";
  const contactLabel =
    fournisseurType === "MATERIAUX" ? "fournisseur" : "sous-traitant";
  const contactPluralLabel =
    fournisseurType === "MATERIAUX" ? "fournisseurs" : "sous-traitants";
  const {
    data: fournisseurs,
    isLoading: fournisseursLoading,
    isError: fournisseursError,
  } = useFournisseurs(fournisseurType);
  const noTask = !isLoading && (taches?.length ?? 0) === 0;
  const noFournisseur =
    !fournisseursLoading &&
    !fournisseursError &&
    (fournisseurs?.length ?? 0) === 0;

  async function submit(input: CreateDepenseFormData) {
    const depense = {
      chantierId,
      tacheId: input.tacheId,
      categorie: input.categorie,
      fournisseurId: input.fournisseurId,
      montant: Number(input.montant),
      date: input.date,
      description: input.description,
    };
    if (importId) {
      try {
        await confirmImport.mutateAsync({
          importId,
          confirmation: {
            depense: {
              tacheId: depense.tacheId,
              categorie: depense.categorie,
              fournisseurId: depense.fournisseurId,
              montant: depense.montant,
              date: depense.date,
              description: depense.description,
            },
          },
        });
        setImportId(null);
        setImportDraft(null);
      } catch {
        return;
      }
    } else {
      await mutation.mutateAsync(depense);
    }
    reset(defaultValues);
  }

  function applyImportedDocument(
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) {
    setImportId(documentImport.id);
    setImportDraft(documentImport.draft);
    if (documentImport.draft.context !== "DEPENSE") return;
    const draft = documentImport.draft.depense;
    if (draft.date.value) setValue("date", draft.date.value.slice(0, 10));
    if (draft.montantType.value === "HT" && draft.montantHT.value !== null) {
      setValue("montant", String(draft.montantHT.value));
    }
    if (draft.description.value) {
      setValue("description", draft.description.value);
    }
    if (draft.categorie.value) {
      setValue("categorie", draft.categorie.value);
      setValue("fournisseurId", "");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        <PlusCircle className="h-4 w-4 text-[#D86E3B]" />
        <span className="text-sm font-medium text-[#252823]">
          Nouvelle dépense
        </span>
      </div>
      <div className="mb-4 space-y-3">
        <DocumentImportPanel
          context="DEPENSE"
          chantierId={chantierId}
          importId={importId}
          onAnalyzed={applyImportedDocument}
          onAbandoned={() => {
            setImportId(null);
            setImportDraft(null);
          }}
        />
        {importDraft?.context === "DEPENSE" && (
          <div className="space-y-2 rounded-md border border-[#DEDED6] bg-[#F6F5F1] p-3 text-xs">
            <p className="font-medium text-[#252823]">
              Vérifiez les données de facture avant l’enregistrement.
            </p>
            <div className="grid gap-1 sm:grid-cols-2">
              {(
                [
                  ["Date", importDraft.depense.date],
                  ["Montant HT", importDraft.depense.montantHT],
                  ["Type de montant", importDraft.depense.montantType],
                  ["Description", importDraft.depense.description],
                  ["Fournisseur", importDraft.depense.fournisseur],
                  ["Catégorie", importDraft.depense.categorie],
                ] as const
              ).map(([fieldName, field]) => (
                <div
                  key={fieldName}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-[#41443D]">{fieldName}</span>
                  <DocumentDraftStatus state={field.state} />
                </div>
              ))}
            </div>
            {importDraft.depense.montantType.value === "TTC" && (
              <p className="font-medium text-amber-800">
                Le document indique un montant TTC. Aucun montant HT n’a été
                calculé ; saisissez le montant HT manuellement.
              </p>
            )}
            {importDraft.depense.fournisseur.value && (
              <p className="text-[#41443D]">
                Fournisseur détecté :{" "}
                <strong>{importDraft.depense.fournisseur.value}</strong>.
                Choisissez le fournisseur enregistré dans votre entreprise
                ci-dessous.
              </p>
            )}
          </div>
        )}
      </div>
      {noTask && (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
          Ce chantier n&apos;a aucune tâche. Ajoutez d&apos;abord une tâche pour
          pouvoir y rattacher une dépense.
        </p>
      )}
      {fournisseursError && (
        <p className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          Impossible de charger les {contactPluralLabel}.
        </p>
      )}
      {(mutation.isError || confirmImport.isError) && (
        <p className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {getApiErrorMessage(mutation.error ?? confirmImport.error)}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 sm:col-span-2">
          <Label htmlFor="depense-tache" className="text-xs text-[#41443D]">
            Tâche *
          </Label>
          <Select
            id="depense-tache"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            disabled={noTask}
            {...register("tacheId")}
          >
            <option value="">Sélectionner une tâche</option>
            {taches?.map((tache) => (
              <option key={tache.id} value={tache.id}>
                {tache.libelle}
              </option>
            ))}
          </Select>
          {errors.tacheId && (
            <p className="text-xs text-destructive">{errors.tacheId.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="depense-categorie" className="text-xs text-[#41443D]">
            Catégorie
          </Label>
          <Select
            id="depense-categorie"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            {...register("categorie", {
              onChange: () => setValue("fournisseurId", ""),
            })}
          >
            {DEPENSE_CATEGORIE_SAISIE.map((value) => (
              <option key={value} value={value}>
                {DEPENSE_CATEGORIE_LABELS[value]}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <Label
            htmlFor="depense-fournisseur"
            className="text-xs text-[#41443D]"
          >
            {contactLabel === "fournisseur" ? "Fournisseur" : "Sous-traitant"} *
          </Label>
          <Select
            id="depense-fournisseur"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            disabled={fournisseursLoading || fournisseursError || noFournisseur}
            {...register("fournisseurId")}
          >
            <option value="">
              {fournisseursLoading
                ? `Chargement des ${contactPluralLabel}…`
                : `Sélectionner un ${contactLabel}`}
            </option>
            {fournisseurs?.map((fournisseur) => (
              <option key={fournisseur.id} value={fournisseur.id}>
                {fournisseur.name}
              </option>
            ))}
          </Select>
          {noFournisseur && (
            <p className="text-xs text-amber-800">
              Aucun {contactLabel} enregistré pour cette catégorie.
            </p>
          )}
          {errors.fournisseurId && (
            <p className="text-xs text-destructive">
              {errors.fournisseurId.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="depense-montant" className="text-xs text-[#41443D]">
            Montant HT (€) *
          </Label>
          <Input
            id="depense-montant"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            type="number"
            step="0.01"
            min="0.01"
            {...register("montant")}
          />
          {errors.montant && (
            <p className="text-xs text-destructive">{errors.montant.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="depense-date" className="text-xs text-[#41443D]">
            Date *
          </Label>
          <Input
            id="depense-date"
            type="date"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            {...register("date")}
          />
          {errors.date && (
            <p className="text-xs text-destructive">{errors.date.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <Label
            htmlFor="depense-description"
            className="text-xs text-[#41443D]"
          >
            Description (optionnel)
          </Label>
          <Input
            id="depense-description"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            {...register("description")}
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button
          type="submit"
          size="sm"
          className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={
            mutation.isPending ||
            confirmImport.isPending ||
            noTask ||
            fournisseursLoading ||
            fournisseursError ||
            noFournisseur
          }
        >
          {mutation.isPending || confirmImport.isPending
            ? "Ajout en cours…"
            : "Ajouter la dépense"}
        </Button>
      </div>
    </form>
  );
}
