"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTachesChantier } from "@/features/chantier/hooks/useChantiers";
import { useConfirmDocumentImport } from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";
import { useCreateDepense } from "@/features/depense/hooks/useDepenses";
import {
  CreateDepenseSchema,
  type CreateDepenseFormData,
  type CreateDepenseFormInput,
} from "@/features/depense/schemas";
import { useFournisseurs } from "@/features/fournisseur/hooks/useFournisseurs";
import type { FournisseurType } from "@/features/fournisseur/types";

export function useCreateDepenseForm(chantierId: string) {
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

  function abandonImport() {
    setImportId(null);
    setImportDraft(null);
  }

  return {
    abandonImport,
    applyImportedDocument,
    confirmImport,
    contactLabel,
    contactPluralLabel,
    errors,
    fournisseurs,
    fournisseursError,
    fournisseursLoading,
    handleSubmit: handleSubmit(submit),
    importDraft,
    importId,
    mutation,
    noFournisseur,
    noTask,
    register,
    setValue,
    taches,
    tachesLoading: isLoading,
  };
}
