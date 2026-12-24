import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";

type EditChantierGuaranteeFieldsProps = CreateChantierFieldsProps & {
  budgetTotal: number;
  estimatedMargin: number;
  guaranteeActive: boolean;
  guaranteeRate: number;
  sellingPrice: number;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function EditChantierGuaranteeFields({
  register,
  errors,
  budgetTotal,
  estimatedMargin,
  guaranteeActive,
  guaranteeRate,
  sellingPrice,
}: EditChantierGuaranteeFieldsProps) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
          <p className="text-sm font-medium">Budget total (calculé)</p>
          <span className="text-sm font-bold tabular-nums">
            {formatCurrency(budgetTotal)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
          <p className="text-sm font-medium">Marge visée (calculée)</p>
          <span className="text-sm font-bold tabular-nums">
            {formatCurrency(estimatedMargin)}
          </span>
        </div>
      </div>
      <div className="space-y-3 rounded-lg border border-stone-200 p-4">
        <label className="flex items-start gap-3 text-sm font-medium text-stone-800">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-orange-600"
            {...register("retenueGarantieActive")}
          />
          Appliquer une retenue de garantie
        </label>
        {guaranteeActive && (
          <div className="space-y-1.5">
            <Label htmlFor="edit-taux-retenue">
              Pourcentage du prix de vente HT *
            </Label>
            <Input
              id="edit-taux-retenue"
              type="number"
              min="0.01"
              max="99.99"
              step="0.01"
              aria-invalid={!!errors.tauxRetenueGarantie}
              {...register("tauxRetenueGarantie", {
                setValueAs: (value: string) =>
                  value === "" ? 0 : Number(value),
              })}
            />
            <p className="text-xs text-muted-foreground">
              Plafond des tâches :{" "}
              {(100 - (Number(guaranteeRate) || 0)).toLocaleString("fr-FR")}
              %. Retenue estimée :{" "}
              {new Intl.NumberFormat("fr-FR", {
                style: "currency",
                currency: "EUR",
              }).format(
                ((Number(sellingPrice) || 0) *
                  (Number(guaranteeRate) || 0)) /
                  100,
              )}{" "}
              HT.
            </p>
            {errors.tauxRetenueGarantie && (
              <p className="text-xs text-destructive">
                {errors.tauxRetenueGarantie.message}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
