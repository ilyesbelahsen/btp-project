"use client";

import type { IndicateursChantier } from "@/features/rapport/types";
import { KpiRow } from "@/features/rapport/components/KpiRow";
import { formatMoney } from "@/features/rapport/reporting.utils";

export function IndicateursEconomicParameters({
  indicateurs,
}: {
  indicateurs: IndicateursChantier;
}) {
  return (
    <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5 lg:col-span-2">
      <h2 className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D86E3B]">
        Paramètres économiques
      </h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <KpiRow
          label="Budget main d'œuvre"
          value={formatMoney(indicateurs.budgetMainOeuvre)}
          sublabel="Prévisionnel HT"
        />
        <KpiRow
          label="Budget matériaux"
          value={formatMoney(indicateurs.budgetMateriaux)}
          sublabel="Prévisionnel HT"
        />
        <KpiRow
          label="Budget total"
          value={formatMoney(indicateurs.budgetTotal)}
          sublabel="Main d'œuvre + matériaux"
        />
        <KpiRow
          label="Coefficient"
          value={indicateurs.coefficient.toFixed(2)}
          sublabel="Coefficient de calcul"
        />
        <KpiRow
          label="Charge fixe"
          value={formatMoney(indicateurs.chargeFixe)}
          sublabel="Budget × (coefficient - 1)"
        />
        <KpiRow
          label="Marge visée"
          value={formatMoney(indicateurs.margeVisee)}
          sublabel="Prix de vente - budget × coefficient"
        />
      </div>
    </section>
  );
}
