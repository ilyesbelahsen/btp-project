"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import {
  CreateNoteFraisSchema,
  type CreateNoteFraisFormData,
  type CreateNoteFraisFormInput,
} from "@/features/note-frais/schemas";
import { useCreateNoteFrais } from "@/features/note-frais/hooks/useNotesFrais";
import {
  NOTE_FRAIS_CATEGORIES,
  NOTE_FRAIS_CATEGORIE_LABELS,
} from "@/features/note-frais/types";

function getLocalDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60_000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

export function CreateNoteFraisForm() {
  const mutation = useCreateNoteFrais();
  const { data: chantiers, isLoading, isError } = useChantiers();
  const defaultValues = {
    chantierId: "",
    categorie: "TRANSPORT",
    montant: "",
    date: getLocalDate(),
    description: "",
  } as const;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateNoteFraisFormInput, unknown, CreateNoteFraisFormData>({
    resolver: zodResolver(CreateNoteFraisSchema),
    defaultValues,
  });

  function submit(formData: CreateNoteFraisFormData) {
    mutation.mutate(formData, { onSuccess: () => reset(defaultValues) });
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <PlusCircle className="h-4 w-4 text-[#D86E3B]" />
        <h2 className="text-sm font-medium text-[#252823]">
          Déclarer une dépense
        </h2>
      </div>
      {isError && (
        <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          Impossible de charger les chantiers. Réessayez plus tard.
        </p>
      )}
      {(chantiers?.length ?? 0) === 0 && !isLoading && !isError && (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Aucun chantier accessible pour rattacher cette note de frais.
        </p>
      )}
      {mutation.isError && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          La note de frais n&apos;a pas pu être enregistrée. Vérifiez le
          chantier et réessayez.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 sm:col-span-2">
          <Label
            htmlFor="note-frais-chantier"
            className="text-xs text-[#41443D]"
          >
            Chantier *
          </Label>
          <Select
            id="note-frais-chantier"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            disabled={isLoading || isError || (chantiers?.length ?? 0) === 0}
            {...register("chantierId")}
          >
            <option value="">
              {isLoading
                ? "Chargement des chantiers…"
                : "Sélectionner un chantier"}
            </option>
            {chantiers?.map((chantier) => (
              <option key={chantier.id} value={chantier.id}>
                {chantier.name}
              </option>
            ))}
          </Select>
          {errors.chantierId && (
            <p className="text-xs text-destructive">
              {errors.chantierId.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label
            htmlFor="note-frais-categorie"
            className="text-xs text-[#41443D]"
          >
            Catégorie *
          </Label>
          <Select
            id="note-frais-categorie"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            {...register("categorie")}
          >
            {NOTE_FRAIS_CATEGORIES.map((categorie) => (
              <option key={categorie} value={categorie}>
                {NOTE_FRAIS_CATEGORIE_LABELS[categorie]}
              </option>
            ))}
          </Select>
          {errors.categorie && (
            <p className="text-xs text-destructive">
              {errors.categorie.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label
            htmlFor="note-frais-montant"
            className="text-xs text-[#41443D]"
          >
            Montant (€) *
          </Label>
          <Input
            id="note-frais-montant"
            type="number"
            min="0.01"
            step="0.01"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            {...register("montant")}
          />
          {errors.montant && (
            <p className="text-xs text-destructive">{errors.montant.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="note-frais-date" className="text-xs text-[#41443D]">
            Date de la dépense *
          </Label>
          <Input
            id="note-frais-date"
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
            htmlFor="note-frais-description"
            className="text-xs text-[#41443D]"
          >
            Description *
          </Label>
          <Input
            id="note-frais-description"
            maxLength={500}
            placeholder="Ex. péage, repas lors du déplacement…"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
            {...register("description")}
          />
          {errors.description && (
            <p className="text-xs text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <Label
            htmlFor="note-frais-justificatif"
            className="text-xs text-[#41443D]"
          >
            Reçu justificatif *
          </Label>
          <Input
            id="note-frais-justificatif"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            required
            aria-invalid={Boolean(errors.justificatif)}
            className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] file:mr-3 file:rounded-sm file:border-0 file:bg-[#F5EDE7] file:px-2 file:py-1 file:text-xs file:font-medium file:text-[#41443D]"
            {...register("justificatif")}
          />
          <p className="text-xs text-[#74766E]">
            Formats acceptés : PDF, JPG ou PNG. Taille maximale : 10 Mo.
          </p>
          {errors.justificatif && (
            <p className="text-xs text-destructive">
              {errors.justificatif.message}
            </p>
          )}
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button
          type="submit"
          size="sm"
          className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={
            mutation.isPending ||
            isLoading ||
            isError ||
            (chantiers?.length ?? 0) === 0
          }
        >
          {mutation.isPending ? "Enregistrement…" : "Envoyer la note"}
        </Button>
      </div>
    </form>
  );
}
