"use client";

import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { TacheChantier } from "@/features/chantier/types";
import {
  DEPENSE_CATEGORIE_LABELS,
  DEPENSE_CATEGORIE_SAISIE,
} from "@/features/depense/types";
import type { CreateDepenseFormInput } from "@/features/depense/schemas";
import type { Fournisseur } from "@/features/fournisseur/types";

export function CreateDepenseAssignmentFields({
  register,
  setValue,
  errors,
  taches,
  noTask,
  fournisseurs,
  fournisseursLoading,
  fournisseursError,
  noFournisseur,
  contactLabel,
  contactPluralLabel,
}: {
  register: UseFormRegister<CreateDepenseFormInput>;
  setValue: UseFormSetValue<CreateDepenseFormInput>;
  errors: FieldErrors<CreateDepenseFormInput>;
  taches?: TacheChantier[];
  noTask: boolean;
  fournisseurs?: Fournisseur[];
  fournisseursLoading: boolean;
  fournisseursError: boolean;
  noFournisseur: boolean;
  contactLabel: string;
  contactPluralLabel: string;
}) {
  return (
    <>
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
    </>
  );
}
