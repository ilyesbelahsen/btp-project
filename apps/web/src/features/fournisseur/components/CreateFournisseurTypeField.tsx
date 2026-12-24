"use client";

import type { UseFormRegister } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { RequiredMark } from "@/features/fournisseur/components/RequiredMark";
import type { CreateFournisseurFormInput } from "@/features/fournisseur/schemas";
import { formControlClassName } from "@/lib/form-styles";

export function CreateFournisseurTypeField({
  register,
  embedded,
}: {
  register: UseFormRegister<CreateFournisseurFormInput>;
  embedded: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 sm:col-span-2">
      <Label htmlFor="fournisseur-type">
        Type de contact
        <RequiredMark />
      </Label>
      <Select
        id="fournisseur-type"
        required
        className={embedded ? formControlClassName : undefined}
        {...register("type")}
      >
        <option value="MATERIAUX">Fournisseur</option>
        <option value="SOUS_TRAITANCE">Sous-traitant</option>
      </Select>
    </div>
  );
}
