"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FournisseurContactField } from "@/features/fournisseur/components/FournisseurContactField";
import type { CreateFournisseurFormInput } from "@/features/fournisseur/schemas";

export function CreateSousTraitanceFields({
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
      <FournisseurContactField
        label="Nom"
        name="lastName"
        register={register}
        error={errors.lastName?.message}
        autoComplete="family-name"
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Prénom"
        name="firstName"
        register={register}
        error={errors.firstName?.message}
        autoComplete="given-name"
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Fonction"
        name="fonction"
        register={register}
        error={errors.fonction?.message}
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Téléphone"
        name="phone"
        register={register}
        error={errors.phone?.message}
        type="tel"
        required
        embedded={embedded}
      />
      <FournisseurContactField
        label="Adresse mail"
        name="email"
        register={register}
        error={errors.email?.message}
        type="email"
        embedded={embedded}
      />
    </>
  );
}
