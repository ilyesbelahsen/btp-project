"use client";

import type { IndicateursChantier } from "@/features/rapport/types";
import { KpiRow } from "@/features/rapport/components/KpiRow";
import { formatMoney } from "@/features/rapport/reporting.utils";

export function IndicateursRevenueCosts({
  indicateurs,
}: {
  indicateurs: IndicateursChantier;
}) {
  return (
    <>
      <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
        <h2 className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D86E3B]">
          Revenus
        </h2>
        <div className="space-y-2">
          <KpiRow
            label="Prix de vente HT"
            value={formatMoney(indicateurs.prixVenteHT)}
          />
        </div>
      </section>
      <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
        <h2 className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D86E3B]">
          Coûts
        </h2>
        <div className="space-y-2">
          <KpiRow
            label="Dépenses réelles"
            value={formatMoney(indicateurs.coutDepenses)}
          />
          <KpiRow
            label="Coût main d'œuvre interne"
            value={formatMoney(indicateurs.coutMainOeuvreMajore)}
            sublabel="Heures × taux × coefficient de zone"
          />
          <div className="flex items-center justify-between rounded-md border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3">
            <p className="text-sm font-semibold text-[#252823]">Coût total</p>
            <span className="text-sm font-semibold tabular-nums text-[#252823]">
              {formatMoney(indicateurs.coutTotal)}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
