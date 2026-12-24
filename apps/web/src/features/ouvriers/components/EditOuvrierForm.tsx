"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUpdateOuvrier } from "@/features/ouvriers/hooks/useOuvriers";
import {
  CreateOuvrierSchema,
  type CreateOuvrierFormData,
  type CreateOuvrierFormInput,
} from "@/features/ouvriers/schemas";
import type { OuvrierDetail } from "@/features/ouvriers/types";
import { EditOuvrierFields } from "@/features/ouvriers/components/EditOuvrierFields";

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
      <EditOuvrierFields
        register={register}
        errors={errors}
        inDialog={inDialog}
      />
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
