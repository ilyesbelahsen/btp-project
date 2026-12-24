import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";

export function EditChantierBudgetFields({
  register,
  errors,
}: CreateChantierFieldsProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-budget-mo">
            Budget main d&apos;œuvre HT (€) *
          </Label>
          <Input
            id="edit-budget-mo"
            type="number"
            step="0.01"
            min="0"
            {...register("budgetMainOeuvre", { valueAsNumber: true })}
          />
          {errors.budgetMainOeuvre && (
            <p className="text-xs text-destructive">
              {errors.budgetMainOeuvre.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="edit-budget-materiaux">
            Budget matériaux HT (€) *
          </Label>
          <Input
            id="edit-budget-materiaux"
            type="number"
            step="0.01"
            min="0"
            {...register("budgetMateriaux", { valueAsNumber: true })}
          />
          {errors.budgetMateriaux && (
            <p className="text-xs text-destructive">
              {errors.budgetMateriaux.message}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="edit-prix-vente">Prix de vente HT (€) *</Label>
        <Input
          id="edit-prix-vente"
          type="number"
          step="0.01"
          min="0"
          {...register("prixVenteHT", { valueAsNumber: true })}
        />
        {errors.prixVenteHT && (
          <p className="text-xs text-destructive">
            {errors.prixVenteHT.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="edit-coefficient">Coefficient de calcul *</Label>
        <Input
          id="edit-coefficient"
          type="number"
          min="0.01"
          step="0.01"
          {...register("coefficient", { valueAsNumber: true })}
        />
        {errors.coefficient && (
          <p className="text-xs text-destructive">
            {errors.coefficient.message}
          </p>
        )}
      </div>
    </>
  );
}
