import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateOuvrierFieldsProps } from "@/features/ouvriers/components/create-form.types";
import { OuvrierFormSection } from "@/features/ouvriers/components/OuvrierFormSection";
import { formControlClassName } from "@/lib/form-styles";

export function CreateOuvrierAdministrativeFields({
  register,
  inDialog,
}: CreateOuvrierFieldsProps) {
  return (
    <OuvrierFormSection title="Administratif" inDialog={inDialog}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="numeroCv">N° carte vitale</Label>
          <Input
            id="numeroCv"
            placeholder="1 80 01 75 …"
            className={inDialog ? formControlClassName : undefined}
            {...register("numeroCv")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="mutuelle">Mutuelle</Label>
          <Input
            id="mutuelle"
            placeholder="Nom de la mutuelle"
            className={inDialog ? formControlClassName : undefined}
            {...register("mutuelle")}
          />
        </div>
      </div>
    </OuvrierFormSection>
  );
}
