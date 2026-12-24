"use client";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { KpiRow } from "@/features/rapport/components/KpiRow";
import type { IndicateursChantier } from "@/features/rapport/types";
import { formatMoney } from "@/features/rapport/reporting.utils";
import { cn } from "@/lib/utils";

export function IndicateursProfitSection({
  indicateurs,
}: {
  indicateurs: IndicateursChantier;
}) {
  const margePositive = indicateurs.margeNette >= 0;
  const rate = indicateurs.tauxRentabilite;
  const iconRate = rate ?? 0;
  const TrendIcon =
    iconRate > 15 ? TrendingUp : iconRate < 0 ? TrendingDown : Minus;

  return (
    <section className="order-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <h2 className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D86E3B]">
        Résultat
      </h2>
      <div className="space-y-2">
        <KpiRow
          label="Marge nette"
          value={formatMoney(indicateurs.margeNette)}
          sublabel="Prix de vente - coefficient × coût total réel"
          variant={margePositive ? "positive" : "negative"}
        />
        {rate !== null && (
          <div
            className={cn(
              "flex items-center justify-between rounded-lg border px-4 py-3",
              rate < 0
                ? "border-red-200 bg-red-50"
                : rate < 15
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50",
            )}
          >
            <div className="flex items-center gap-2">
              <TrendIcon
                className={cn("h-4 w-4", {
                  "text-emerald-600": rate >= 15,
                  "text-amber-600": rate >= 0 && rate < 15,
                  "text-red-700": rate < 0,
                })}
              />
              <p className="text-sm font-medium">Taux de rentabilité</p>
            </div>
            <span
              className={cn("text-sm font-bold tabular-nums", {
                "text-emerald-600": rate >= 15,
                "text-amber-600": rate >= 0 && rate < 15,
                "text-red-700": rate < 0,
              })}
            >
              {rate} %
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
