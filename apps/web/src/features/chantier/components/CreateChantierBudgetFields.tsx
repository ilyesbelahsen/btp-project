import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";
import { formControlClassName } from "@/lib/form-styles";

export function CreateChantierBudgetFields({
  register,
  errors,
}: CreateChantierFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="address">Adresse *</Label>
        <Input
          id="address"
          className={formControlClassName}
          placeholder="12 rue des Cèdres, 75001 Paris"
          aria-invalid={!!errors.address}
          {...register("address")}
        />
        {errors.address && (
          <p className="text-xs text-destructive">{errors.address.message}</p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="budgetMainOeuvre">
            Budget main d&apos;œuvre HT (€) *
          </Label>
          <Input
            id="budgetMainOeuvre"
            className={formControlClassName}
            type="number"
            min={0}
            step={100}
            placeholder="210000"
            aria-invalid={!!errors.budgetMainOeuvre}
            {...register("budgetMainOeuvre", { valueAsNumber: true })}
          />
          <p className="text-xs text-[#74766E]">Interne + sous-traitance</p>
          {errors.budgetMainOeuvre && (
            <p className="text-xs text-destructive">
              {errors.budgetMainOeuvre.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="budgetMateriaux">Budget matériaux HT (€) *</Label>
          <Input
            id="budgetMateriaux"
            className={formControlClassName}
            type="number"
            min={0}
            step={100}
            placeholder="180000"
            aria-invalid={!!errors.budgetMateriaux}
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
        <Label htmlFor="prixVenteHT">Prix de vente HT (€) *</Label>
        <Input
          id="prixVenteHT"
          className={formControlClassName}
          type="number"
          min={0}
          step={100}
          placeholder="528000"
          aria-invalid={!!errors.prixVenteHT}
          {...register("prixVenteHT", { valueAsNumber: true })}
        />
        {errors.prixVenteHT && (
          <p className="text-xs text-destructive">
            {errors.prixVenteHT.message}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="coefficient">Coefficient de calcul *</Label>
        <Input
          id="coefficient"
          className={formControlClassName}
          type="number"
          min={0.01}
          step="0.01"
          placeholder="1.20"
          aria-invalid={!!errors.coefficient}
          {...register("coefficient", { valueAsNumber: true })}
        />
        <p className="text-xs text-[#74766E]">
          Appliqué au budget total pour calculer la marge visée.
        </p>
        {errors.coefficient && (
          <p className="text-xs text-destructive">
            {errors.coefficient.message}
          </p>
        )}
      </div>
    </>
  );
}
