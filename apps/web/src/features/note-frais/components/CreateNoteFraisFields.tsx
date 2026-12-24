import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  NOTE_FRAIS_CATEGORIES,
  NOTE_FRAIS_CATEGORIE_LABELS,
} from "@/features/note-frais/types";
import type { CreateNoteFraisFormInput } from "@/features/note-frais/schemas";

export function CreateNoteFraisFields({
  register,
  errors,
  chantiers,
  isChantiersDisabled,
  isLoading,
}: {
  register: UseFormRegister<CreateNoteFraisFormInput>;
  errors: FieldErrors<CreateNoteFraisFormInput>;
  chantiers: { id: string; name: string }[] | undefined;
  isChantiersDisabled: boolean;
  isLoading: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1 sm:col-span-2">
        <Label htmlFor="note-frais-chantier" className="text-xs text-[#41443D]">
          Chantier *
        </Label>
        <Select
          id="note-frais-chantier"
          className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
          disabled={isChantiersDisabled}
          {...register("chantierId")}
        >
          <option value="">
            {isLoading ? "Chargement des chantiers…" : "Sélectionner un chantier"}
          </option>
          {chantiers?.map((chantier) => (
            <option key={chantier.id} value={chantier.id}>
              {chantier.name}
            </option>
          ))}
        </Select>
        {errors.chantierId && (
          <p className="text-xs text-destructive">{errors.chantierId.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="note-frais-categorie" className="text-xs text-[#41443D]">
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
          <p className="text-xs text-destructive">{errors.categorie.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="note-frais-montant" className="text-xs text-[#41443D]">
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
  );
}
