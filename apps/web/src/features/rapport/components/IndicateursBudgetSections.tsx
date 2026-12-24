"use client";

import type { SuiviTache, SuiviBudgetaire } from "@/features/rapport/types";
import { SuiviBudgetaireRow } from "@/features/rapport/components/SuiviBudgetaireRow";
import { SuiviTachesTable } from "@/features/rapport/components/SuiviTachesTable";

export function IndicateursBudgetSections({
  suiviMainOeuvre,
  suiviMateriaux,
  suivisTaches,
  isLoading,
}: {
  suiviMainOeuvre: SuiviBudgetaire;
  suiviMateriaux: SuiviBudgetaire;
  suivisTaches: SuiviTache[];
  isLoading: boolean;
}) {
  return (
    <>
      <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
        <h2 className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D86E3B]">
          Suivi budgétaire
        </h2>
        <div className="space-y-2">
          <SuiviBudgetaireRow label="Main d'œuvre" suivi={suiviMainOeuvre} />
          <SuiviBudgetaireRow label="Matériaux" suivi={suiviMateriaux} />
        </div>
      </section>
      <section className="order-5 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5 lg:col-span-2">
        <h2 className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D86E3B]">
          Suivi budgétaire par tâche
        </h2>
        {isLoading ? (
          <div className="h-24 animate-pulse rounded-lg bg-[#EAE9E3]" />
        ) : (
          <SuiviTachesTable suivis={suivisTaches} />
        )}
      </section>
    </>
  );
}
