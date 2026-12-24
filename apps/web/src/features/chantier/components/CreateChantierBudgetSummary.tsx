import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";
import { formControlClassName } from "@/lib/form-styles";

export function CreateChantierBudgetSummary({
  register,
  errors,
  budgetTotal,
  estimatedMargin,
  guaranteeActive,
  guaranteeRate,
  sellingPrice,
}: CreateChantierFieldsProps & {
  budgetTotal: number;
  estimatedMargin: number;
  guaranteeActive: boolean;
  guaranteeRate: number;
  sellingPrice: number;
}) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-md border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3">
          <p className="text-sm font-medium text-[#74766E]">
            Budget total (calculé)
          </p>
          <span className="text-sm font-bold tabular-nums text-[#252823]">
            {formatCurrency(budgetTotal)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-md border border-[#E8C2AF] bg-[#F4E6DE] px-4 py-3">
          <p className="text-sm font-medium text-[#252823]">
            Marge visée (calculée)
          </p>
          <span className="text-sm font-bold tabular-nums text-[#252823]">
            {formatCurrency(estimatedMargin)}
          </span>
        </div>
      </div>
      <div className="space-y-3 rounded-md border border-[#DEDED6] p-4">
        <label className="flex items-start gap-3 text-sm font-medium text-[#252823]">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-[#D86E3B]"
            {...register("retenueGarantieActive")}
          />
          Appliquer une retenue de garantie
        </label>
        {guaranteeActive && (
          <div className="space-y-1.5">
            <Label htmlFor="tauxRetenueGarantie">
              Pourcentage du prix de vente HT *
            </Label>
            <Input
              id="tauxRetenueGarantie"
              className={formControlClassName}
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
            <p className="text-xs text-[#74766E]">
              Le plafond des tâches sera de{" "}
              {(100 - (Number(guaranteeRate) || 0)).toLocaleString("fr-FR")}
              %. La retenue estimée est de{" "}
              {formatCurrency(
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
