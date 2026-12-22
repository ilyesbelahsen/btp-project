"use client";

import { Building2, Euro, TrendingDown, TrendingUp } from "lucide-react";
import { useDashboardStats } from "@/features/rapport/hooks/useDashboardStats";
import { DocumentAiUsageCard } from "@/features/document-import/components/DocumentAiUsageCard";
import { KpiCard, KpiCardSkeleton } from "./KpiCard";
import { ChantierSyntheseList } from "./ChantierSyntheseList";
import { PageHeader } from "@/components/shared/PageHeader";

function formatEur(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function DashboardPage() {
  const { data: stats, isLoading, isError } = useDashboardStats();

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl p-4 text-sm text-destructive sm:p-6">
        Impossible de charger les indicateurs.
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1160px] space-y-8">
        <PageHeader
          eyebrow="Pilotage opérationnel"
          title="Tableau de bord"
          description="Synthèse de l'activité — chantiers actifs"
          action={
            <div className="flex items-center gap-2 text-xs text-[#74766E]">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-emerald-600"
              />
              Données à jour
            </div>
          }
        />

        <section aria-labelledby="indicateurs-title" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="indicateurs-title"
              className="text-base font-medium tracking-[-0.025em] text-[#252823]"
            >
              Indicateurs clés
            </h2>
            <span className="font-mono text-[10px] tracking-[0.06em] text-[#74766E]">
              Vue entreprise
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {isLoading ? (
              <>
                <KpiCardSkeleton />
                <KpiCardSkeleton />
                <KpiCardSkeleton />
                <KpiCardSkeleton />
                <KpiCardSkeleton />
              </>
            ) : (
              <>
                <KpiCard
                  label="Chantiers actifs"
                  value={String(stats?.chantiersActifs ?? 0)}
                  icon={<Building2 className="size-5" />}
                  subtitle="en cours de réalisation"
                />
                <KpiCard
                  label="CA total HT"
                  value={formatEur(stats?.caTotalHT ?? 0)}
                  icon={<Euro className="size-5" />}
                  subtitle="prix de vente cumulé"
                />
                <KpiCard
                  label="Dépenses totales"
                  value={formatEur(stats?.depensesTotales ?? 0)}
                  icon={<TrendingDown className="size-5" />}
                  subtitle="dépenses acceptées"
                />
                <KpiCard
                  label="Coût réel"
                  value={formatEur(stats?.coutTotal ?? 0)}
                  icon={<TrendingDown className="size-5" />}
                  subtitle="dépenses + heures validées"
                />
                <KpiCard
                  label="Marge globale"
                  value={formatEur(stats?.margeGlobale ?? 0)}
                  icon={<TrendingUp className="size-5" />}
                  trend={
                    (stats?.margeGlobale ?? 0) >= 0 ? "positive" : "negative"
                  }
                  subtitle="CA − coût réel"
                />
              </>
            )}
          </div>
        </section>

        <DocumentAiUsageCard />
        <ChantierSyntheseList />
      </div>
    </div>
  );
}
