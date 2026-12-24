"use client";

import { useForm, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateOuvrier } from "@/features/ouvriers/hooks/useOuvriers";
import {
  CreateOuvrierSchema,
  type CreateOuvrierFormData,
  type CreateOuvrierFormInput,
} from "@/features/ouvriers/schemas";
import type { OuvrierDetail } from "@/features/ouvriers/types";

const dialogControlClassName =
  "h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]";

export function EditOuvrierForm({
  ouvrier,
  inDialog = false,
  onCancel,
  onSaved,
}: {
  ouvrier: OuvrierDetail;
  inDialog?: boolean;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const mutation = useUpdateOuvrier(ouvrier.id);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateOuvrierFormInput, unknown, CreateOuvrierFormData>({
    resolver: zodResolver(CreateOuvrierSchema),
    defaultValues: {
      firstName: ouvrier.firstName,
      lastName: ouvrier.lastName,
      email: ouvrier.email,
      tauxHoraire: String(ouvrier.tauxHoraire ?? ""),
      phone: ouvrier.phone ?? "",
      address: ouvrier.address ?? "",
      numeroCv: ouvrier.numeroCv ?? "",
      mutuelle: ouvrier.mutuelle ?? "",
      contactUrgence: ouvrier.contactUrgence ?? "",
    },
  });

  function submit(values: CreateOuvrierFormData) {
    mutation.mutate(
      {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        tauxHoraire: values.tauxHoraire,
        phone: values.phone?.trim() || undefined,
        address: values.address?.trim() || undefined,
        numeroCv: values.numeroCv?.trim() || undefined,
        mutuelle: values.mutuelle?.trim() || undefined,
        contactUrgence: values.contactUrgence?.trim() || undefined,
      },
      { onSuccess: onSaved },
    );
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className={
        inDialog
          ? "space-y-5 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-6"
          : "space-y-5 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6"
      }
    >
      <h2
        className={
          inDialog
            ? "text-sm font-semibold text-[#252823]"
            : "text-sm font-semibold text-stone-900"
        }
      >
        Modifier les coordonnées
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <OuvrierEditField
          label="Prénom *"
          name="firstName"
          register={register}
          error={errors.firstName?.message}
          autoComplete="given-name"
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Nom *"
          name="lastName"
          register={register}
          error={errors.lastName?.message}
          autoComplete="family-name"
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Email *"
          name="email"
          type="email"
          register={register}
          error={errors.email?.message}
          autoComplete="email"
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Téléphone"
          name="phone"
          type="tel"
          register={register}
          autoComplete="tel"
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Adresse"
          name="address"
          register={register}
          autoComplete="street-address"
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Contact d'urgence"
          name="contactUrgence"
          register={register}
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="N° carte vitale"
          name="numeroCv"
          register={register}
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Mutuelle"
          name="mutuelle"
          register={register}
          inDialog={inDialog}
        />
        <OuvrierEditField
          label="Taux horaire brut (€/h) *"
          name="tauxHoraire"
          type="number"
          register={register}
          error={errors.tauxHoraire?.message}
          inDialog={inDialog}
        />
      </div>
      {mutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          Impossible de modifier la fiche. Vérifiez l’adresse email et
          réessayez.
        </p>
      )}
      <div
        className={`flex flex-wrap gap-2 border-t pt-4 ${
          inDialog ? "border-[#DEDED6]" : "border-stone-200"
        }`}
      >
        <Button type="submit" disabled={mutation.isPending}>
          <Save aria-hidden="true" className="size-4" />
          {mutation.isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          <X aria-hidden="true" className="size-4" />
          Annuler
        </Button>
      </div>
    </form>
  );
}

function OuvrierEditField({
  label,
  name,
  register,
  error,
  type = "text",
  autoComplete,
  inDialog = false,
}: {
  label: string;
  name: keyof CreateOuvrierFormInput;
  register: UseFormRegister<CreateOuvrierFormInput>;
  error?: string;
  type?: string;
  autoComplete?: string;
  inDialog?: boolean;
}) {
  const id = `ouvrier-${name}`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        step={name === "tauxHoraire" ? "0.01" : undefined}
        min={name === "tauxHoraire" ? "0.01" : undefined}
        className={inDialog ? dialogControlClassName : undefined}
        {...register(name)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
