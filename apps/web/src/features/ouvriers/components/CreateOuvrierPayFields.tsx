import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateOuvrierFieldsProps } from "@/features/ouvriers/components/create-form.types";
import { OuvrierFormSection } from "@/features/ouvriers/components/OuvrierFormSection";
import { formControlClassName } from "@/lib/form-styles";

export function CreateOuvrierPayFields({
  register,
  errors,
  inDialog,
}: CreateOuvrierFieldsProps) {
  return (
    <OuvrierFormSection title="Rémunération" inDialog={inDialog}>
      <div className="max-w-xs space-y-1.5">
        <Label htmlFor="tauxHoraire">Taux horaire brut (€/h) *</Label>
        <Input
          id="tauxHoraire"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="15.50"
          className={inDialog ? formControlClassName : undefined}
          {...register("tauxHoraire")}
        />
        {errors.tauxHoraire && (
          <p className="text-xs text-destructive">
            {errors.tauxHoraire.message}
          </p>
        )}
        <p
          className={
            inDialog ? "text-xs text-[#74766E]" : "text-xs text-stone-500"
          }
        >
          Utilisé pour le calcul du coût main d&apos;œuvre sur les chantiers
        </p>
      </div>
    </OuvrierFormSection>
  );
}
