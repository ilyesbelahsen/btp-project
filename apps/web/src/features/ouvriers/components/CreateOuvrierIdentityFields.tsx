import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateOuvrierFieldsProps } from "@/features/ouvriers/components/create-form.types";
import { OuvrierFormSection } from "@/features/ouvriers/components/OuvrierFormSection";
import { formControlClassName } from "@/lib/form-styles";

export function CreateOuvrierIdentityFields({
  register,
  errors,
  inDialog,
}: CreateOuvrierFieldsProps) {
  return (
    <OuvrierFormSection title="Identité" inDialog={inDialog}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">Prénom *</Label>
          <Input
            id="firstName"
            className={inDialog ? formControlClassName : undefined}
            {...register("firstName")}
          />
          {errors.firstName && (
            <p className="text-xs text-destructive">
              {errors.firstName.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lastName">Nom *</Label>
          <Input
            id="lastName"
            className={inDialog ? formControlClassName : undefined}
            {...register("lastName")}
          />
          {errors.lastName && (
            <p className="text-xs text-destructive">
              {errors.lastName.message}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email (identifiant de connexion) *</Label>
        <Input
          id="email"
          type="email"
          placeholder="prenom.nom@exemple.fr"
          className={inDialog ? formControlClassName : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="address">Adresse</Label>
        <Input
          id="address"
          placeholder="12 rue des Chênes, 75001 Paris"
          className={inDialog ? formControlClassName : undefined}
          {...register("address")}
        />
      </div>
    </OuvrierFormSection>
  );
}
