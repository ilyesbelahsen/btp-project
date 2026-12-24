import type {
  FieldErrors,
  UseFormRegister,
} from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateOuvrierFormInput } from "@/features/ouvriers/schemas";
import { formControlClassName } from "@/lib/form-styles";

function OuvrierEditField({
  label,
  name,
  register,
  error,
  type = "text",
  autoComplete,
  inDialog,
}: {
  label: string;
  name: keyof CreateOuvrierFormInput;
  register: UseFormRegister<CreateOuvrierFormInput>;
  error?: string;
  type?: string;
  autoComplete?: string;
  inDialog: boolean;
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
        className={inDialog ? formControlClassName : undefined}
        {...register(name)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function EditOuvrierFields({
  register,
  errors,
  inDialog,
}: {
  register: UseFormRegister<CreateOuvrierFormInput>;
  errors: FieldErrors<CreateOuvrierFormInput>;
  inDialog: boolean;
}) {
  return (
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
  );
}
