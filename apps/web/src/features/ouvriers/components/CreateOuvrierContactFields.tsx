import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateOuvrierFieldsProps } from "@/features/ouvriers/components/create-form.types";
import { OuvrierFormSection } from "@/features/ouvriers/components/OuvrierFormSection";
import { formControlClassName } from "@/lib/form-styles";

export function CreateOuvrierContactFields({
  register,
  inDialog,
}: CreateOuvrierFieldsProps) {
  return (
    <OuvrierFormSection title="Contact" inDialog={inDialog}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Téléphone</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="06 00 00 00 00"
            className={inDialog ? formControlClassName : undefined}
            {...register("phone")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contactUrgence">Contact d&apos;urgence</Label>
          <Input
            id="contactUrgence"
            placeholder="Marie Dupont — 06 99 99 99 99"
            className={inDialog ? formControlClassName : undefined}
            {...register("contactUrgence")}
          />
        </div>
      </div>
    </OuvrierFormSection>
  );
}
