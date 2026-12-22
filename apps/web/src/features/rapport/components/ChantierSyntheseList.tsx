"use client";

import { useChantiersSynthese } from "@/features/rapport/hooks/useDashboardStats";
import { ChantierSyntheseRow } from "@/features/rapport/components/ChantierSyntheseRow";
import { ChantierSyntheseSkeleton } from "@/features/rapport/components/ChantierSyntheseSkeleton";

export function ChantierSyntheseList() {
  const { data: chantiers, isLoading, isError } = useChantiersSynthese();

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Impossible de charger la synthèse des chantiers.
      </p>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between border-b border-[#DEDED6] pb-4">
        <div>
          <p className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
            <span aria-hidden="true" className="h-px w-[22px] bg-[#D86E3B]" />
            Suivi financier
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-medium leading-[1.12] tracking-[-0.05em] text-[#252823]">
            Synthèse par chantier
          </h2>
        </div>
        <span className="hidden pb-1 font-mono text-[10px] tracking-[0.05em] text-[#74766E] sm:block">
          Marge et consommation
        </span>
      </div>

      {isLoading ? (
        <>
          <ChantierSyntheseSkeleton />
          <ChantierSyntheseSkeleton />
          <ChantierSyntheseSkeleton />
        </>
      ) : !chantiers?.length ? (
        <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-8 text-center text-sm text-[#74766E]">
          Aucun chantier actif pour le moment.
        </p>
      ) : (
        chantiers.map((chantier) => (
          <ChantierSyntheseRow key={chantier.id} chantier={chantier} />
        ))
      )}
    </section>
  );
}
