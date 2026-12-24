import type {
  FieldErrors,
  SubmitHandler,
  UseFormHandleSubmit,
  UseFormRegister,
} from "react-hook-form";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FournisseurContactEditField as ContactEditField } from "@/features/fournisseur/components/FournisseurContactEditField";
import type {
  CreateFournisseurFormData,
  CreateFournisseurFormInput,
} from "@/features/fournisseur/schemas";
import type { FournisseurType } from "@/features/fournisseur/types";

export function FournisseurContactEditForm({
  type,
  inDialog,
  isPending,
  isError,
  register,
  errors,
  handleSubmit,
  onSubmit,
  onCancel,
}: {
  type: FournisseurType;
  inDialog: boolean;
  isPending: boolean;
  isError: boolean;
  register: UseFormRegister<CreateFournisseurFormInput>;
  errors: FieldErrors<CreateFournisseurFormInput>;
  handleSubmit: UseFormHandleSubmit<
    CreateFournisseurFormInput,
    CreateFournisseurFormData
  >;
  onSubmit: SubmitHandler<CreateFournisseurFormData>;
  onCancel: () => void;
}) {
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-4 grid gap-4 sm:grid-cols-2"
    >
      <input type="hidden" {...register("type")} />
      {type === "MATERIAUX" ? (
        <>
          <ContactEditField
            label="Nom de la société *"
            name="companyName"
            register={register}
            error={errors.companyName?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Prénom du commercial *"
            name="commercialFirstName"
            register={register}
            error={errors.commercialFirstName?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Nom du commercial *"
            name="commercialLastName"
            register={register}
            error={errors.commercialLastName?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Téléphone du commercial"
            name="commercialPhone"
            type="tel"
            register={register}
            error={errors.commercialPhone?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Adresse mail du commercial"
            name="commercialEmail"
            type="email"
            register={register}
            error={errors.commercialEmail?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Domaine"
            name="domaine"
            register={register}
            error={errors.domaine?.message}
            inDialog={inDialog}
          />
        </>
      ) : (
        <>
          <ContactEditField
            label="Nom *"
            name="lastName"
            register={register}
            error={errors.lastName?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Prénom *"
            name="firstName"
            register={register}
            error={errors.firstName?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Téléphone"
            name="phone"
            type="tel"
            register={register}
            error={errors.phone?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Adresse mail"
            name="email"
            type="email"
            register={register}
            error={errors.email?.message}
            inDialog={inDialog}
          />
          <ContactEditField
            label="Fonction"
            name="fonction"
            register={register}
            error={errors.fonction?.message}
            inDialog={inDialog}
          />
        </>
      )}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button type="submit" disabled={isPending}>
          <Save aria-hidden="true" className="size-4" />
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          <X aria-hidden="true" className="size-4" />
          Annuler
        </Button>
      </div>
      {isError && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          Impossible de modifier les coordonnées. Réessayez.
        </p>
      )}
    </form>
  );
}
