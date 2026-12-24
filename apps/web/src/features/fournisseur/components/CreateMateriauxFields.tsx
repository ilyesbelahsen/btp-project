"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FournisseurContactField } from "@/features/fournisseur/components/FournisseurContactField";
import { RequiredMark } from "@/features/fournisseur/components/RequiredMark";
import type { CreateFournisseurFormInput } from "@/features/fournisseur/schemas";
import { formControlClassName } from "@/lib/form-styles";

export function CreateMateriauxFields({
  register,
  errors,
  embedded,
}: {
  register: UseFormRegister<CreateFournisseurFormInput>;
  errors: FieldErrors<CreateFournisseurFormInput>;
  embedded: boolean;
}) {
  return (
    <>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <Label htmlFor="fournisseur-company">
          Nom de la société
          <RequiredMark />
        </Label>
        <Input
          id="fournisseur-company"
          required
          autoComplete="organization"
          className={embedded ? formControlClassName : undefined}
          {...register("companyName")}
        />
        {errors.companyName && (
          <p className="text-xs text-destructive">
            {errors.companyName.message}
          </p>
        )}
      </div>
      <FournisseurContactField
        label="Prénom du commercial"
        name="commercialFirstName"
        register={register}
        error={errors.commercialFirstName?.message}
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Nom du commercial"
        name="commercialLastName"
        register={register}
        error={errors.commercialLastName?.message}
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Téléphone du commercial"
        name="commercialPhone"
        register={register}
        error={errors.commercialPhone?.message}
        type="tel"
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Adresse mail du commercial"
        name="commercialEmail"
        register={register}
        error={errors.commercialEmail?.message}
        type="email"
        embedded={embedded}
      />
      <FournisseurContactField
        label="Domaine d’activité"
        name="domaine"
        register={register}
        error={errors.domaine?.message}
        required
        embedded={embedded}
      />
    </>
  );
}
